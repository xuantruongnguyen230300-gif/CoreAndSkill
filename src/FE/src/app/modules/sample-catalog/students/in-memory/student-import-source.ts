import { HttpHeaders, HttpResponse } from '@angular/common/http';
import type { TranslateService } from '@ngx-translate/core';
import {
  Observable,
  concat,
  defer,
  from,
  map,
  mergeMap,
  of,
  switchMap,
  throwError,
  timer,
} from 'rxjs';

import { ApiFailureError, type ApiFailure } from '../../../../core/http/api-result.model';
import { nhanHoaThamSoLechCot } from '../../../../core/nhap-tep/nhan-cot';
import { KHOA_NHAN_COT_LOI } from '../../../../core/nhap-tep/phan-trinh-bay';
import type {
  KetQuaNhap,
  NguonNhapTep,
  SuKienNhap,
} from '../../../../core/nhap-tep/nhap-tep.model';
import { STUDENT_FIELDS } from '../models/student-fields';
import type { StudentCreateOutcome, StudentsService } from '../services/students.service';
import {
  IMPORT_ERROR,
  IMPORT_LIMITS,
  TEMPLATE_FILE_NAME,
  buildErrorFile,
  buildTemplateFile,
  checkStudentFile,
  errorFileName,
  errorRowsTable,
  isFileError,
  type CheckedFile,
  type FailedRow,
  type FileError,
  type RowError,
  type ImportContext,
} from './student-import';

/** Khoá cột `errors` — tiêu đề dự phòng của cột lỗi khi nhãn vắng; cả hai đều bị bỏ qua im lặng khi nhập lại. */
const ERROR_COLUMN_FALLBACK = 'errors';

/** Độ trễ giả giữa các sự kiện tiến độ (ADR-0155 quyết định 12): đủ dài để thanh đang chạy hiện ra. */
export const IMPORT_PROGRESS_MS = 400;

/** Điều nguồn cần từ bên ngoài — service dữ liệu mẫu, dịch, "hôm nay" và đồng hồ. */
export interface StudentImportDeps {
  readonly service: Pick<StudentsService, 'createMany' | 'existingCodes'>;
  readonly translate: TranslateService;
  /** Hôm nay `yyyy-MM-dd` — ngày so của tuổi và giá trị của ô Ngày nhập học để trống (BR-30). */
  readonly today: () => string;
  readonly now?: () => Date;
}

/** Loại lỗi (`type`) của từng mã lỗi cả tệp — exports.md §2.2 bảng *Lỗi*. */
const FILE_FAILURE_TYPE: Readonly<Record<string, string>> = {
  [IMPORT_ERROR.tooManyRows]: 'BusinessRule',
};

/**
 * Lỗi cả tệp cùng hình phản hồi lỗi của máy chủ, nhưng `status` là 0: lỗi dựng tay không qua HTTP, nên không interceptor
 * nào đã hiện nó — `NhapTepService` hiện (quyết định 23). Mang HTTP thật (400, 422) thì service coi là đã hiện rồi.
 */
function failureOf(error: FileError, translate: TranslateService): ApiFailureError {
  const type = FILE_FAILURE_TYPE[error.code] ?? 'Validation';
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: error.code,
      type,
      message: error.code,
      // `COLUMNS_MISMATCH` nêu NHÃN cột, không khoá kỹ thuật; khoá không có trong khai báo trường giữ nguyên.
      messageParams: nhanHoaThamSoLechCot(error.messageParams, STUDENT_FIELDS, translate),
      fieldErrors:
        error.code === IMPORT_ERROR.unreadable
          ? { File: [{ code: error.code, messageParams: null }] }
          : null,
    },
    traceId: 'sample-catalog',
  };
  return new ApiFailureError(body, 0);
}

const attachment = (name: string): HttpHeaders =>
  new HttpHeaders({ 'Content-Disposition': `attachment; filename="${name}"` });

/**
 * Nguồn nhập trong bộ nhớ của module ví dụ (ADR-0158 quyết định 26): cùng kiểu `NguonNhapTep` với nguồn HTTP, không giả
 * tầng HTTP. Mọi việc nặng là hàm thuần ở `student-import.ts`; ở đây chỉ nối chúng thành luồng của nguồn:
 * `execute` đọc và kiểm cả tệp, lỗi cả tệp ném trước khi ghi dòng nào, rồi ghi các dòng đúng qua đường tạo của service,
 * dựng tệp dòng lỗi `.xlsx` giữ trong bộ nhớ theo một id mà `downloadResultFile` tải lại. Tệp sống tới khi tải lại trang.
 */
export function createStudentImportSource(deps: StudentImportDeps): NguonNhapTep {
  const t = (key: string): string => deps.translate.instant(key) as string;
  const errorFiles = new Map<string, { blob: Blob; name: string }>();
  let nextFileId = 1;

  const context = (): ImportContext => ({
    existingCodes: deps.service.existingCodes(),
    today: deps.today(),
    translate: t,
    silentHeaders: [t(KHOA_NHAN_COT_LOI), ERROR_COLUMN_FALLBACK],
  });

  /** Câu của một lỗi — dựng từ mã và tham số ở nhánh `loi.*`, như mọi lỗi khác. */
  const describe = (e: RowError): string =>
    deps.translate.instant(`loi.${e.code}`, e.messageParams ?? undefined) as string;

  /** Dòng bị bước ghi từ chối (mã vừa bị dùng giữa hai bước) thành dòng lỗi trùng mã, theo thứ tự tệp. */
  const withRejected = (
    checked: CheckedFile,
    outcomes: readonly StudentCreateOutcome[],
  ): FailedRow[] => {
    const rejected = checked.valid.flatMap((v, i): FailedRow[] =>
      'error' in outcomes[i]
        ? [
            {
              row: v.row,
              values: v.values,
              errors: [{ field: null, code: IMPORT_ERROR.duplicateRow, messageParams: null }],
            },
          ]
        : [],
    );
    return [...checked.failed, ...rejected].sort((a, b) => a.row - b.row);
  };

  const finish = (
    checked: CheckedFile,
    outcomes: readonly StudentCreateOutcome[],
  ): Observable<SuKienNhap> => {
    const failed = withRejected(checked, outcomes);
    const result = (resultFileId: string | null): SuKienNhap => ({
      type: 'result',
      result: toResult(checked, outcomes, failed.length, resultFileId),
    });
    if (failed.length === 0) return of(result(null));
    const table = errorRowsTable(failed, t, t(KHOA_NHAN_COT_LOI), describe);
    return from(buildErrorFile(table)).pipe(
      map((blob) => {
        const id = `import-errors-${nextFileId++}`;
        errorFiles.set(id, { blob, name: errorFileName(deps.now?.() ?? new Date()) });
        return result(id);
      }),
    );
  };

  const progress = (percent: number): SuKienNhap => ({
    type: 'progress',
    status: 'running',
    percent,
  });

  const write = (checked: CheckedFile): Observable<SuKienNhap> =>
    concat(
      of(progress(30)),
      timer(IMPORT_PROGRESS_MS).pipe(map(() => progress(60))),
      (checked.valid.length === 0
        ? of<readonly StudentCreateOutcome[]>([])
        : deps.service.createMany(checked.valid.map((v) => v.input))
      ).pipe(mergeMap((outcomes) => concat(of(progress(90)), finish(checked, outcomes)))),
    );

  return {
    limits: IMPORT_LIMITS,
    downloadTemplate: () =>
      from(buildTemplateFile(t)).pipe(
        map((body) => new HttpResponse({ body, headers: attachment(TEMPLATE_FILE_NAME) })),
      ),
    execute: (file) =>
      defer(() => from(checkStudentFile(file, context()))).pipe(
        switchMap((checked) =>
          isFileError(checked) ? throwError(() => failureOf(checked, deps.translate)) : write(checked),
        ),
      ),
    downloadResultFile: (fileId) => {
      const file = errorFiles.get(fileId);
      return file
        ? of(new HttpResponse({ body: file.blob, headers: attachment(file.name) }))
        : throwError(() => new Error(`Không có tệp dòng lỗi ${fileId}.`));
    },
  };
}

/** Kết quả việc nhập: số dòng, số đã thêm, số không ghi, cột bị bỏ qua, id tệp dòng lỗi (exports.md §2.2). */
function toResult(
  checked: CheckedFile,
  outcomes: readonly StudentCreateOutcome[],
  failedCount: number,
  resultFileId: string | null,
): KetQuaNhap {
  return {
    totalRows: checked.totalRows,
    succeeded: outcomes.filter((o) => 'student' in o).length,
    failedCount,
    ignoredColumns: checked.ignoredColumns,
    resultFileId,
  };
}
