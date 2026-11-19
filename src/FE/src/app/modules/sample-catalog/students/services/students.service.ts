import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, defer, from, map, switchMap, timer } from 'rxjs';

import { ApiFailureError, type ApiFailure } from '../../../../core/http/api-result.model';
import type { PageQuery, PagedList } from '../../../../core/http/paged.model';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { studentsCsv, studentsFileName, studentsTable } from '../in-memory/student-csv';
import { matchStudents, pageOf, sortStudents } from '../in-memory/student-query';
import { seedStudents } from '../in-memory/student-seed';
import { FILE_MIME, writeWorkbook, type FileFormat } from '../in-memory/student-spreadsheet';
import {
  STUDENT_CLASSES,
  STUDENT_ERROR,
  type Student,
  type StudentInput,
} from '../models/student.model';

/** Kết quả ghi một học sinh của `createMany`: đã thêm, hay bị từ chối kèm lỗi (mã trùng). */
export type StudentCreateOutcome =
  { readonly student: Student } | { readonly error: ApiFailureError };

/**
 * Độ trễ giả (ADR-0155 quyết định 12; spec màn *Cần chốt* 6, phiên chính chốt): lần tải danh sách đầu kéo quá khoảng trễ
 * của LW14 (1000 ms) để thấy hàng giữ chỗ của `DataGrid`; mọi lời gọi sau đủ dài để thấy trạng thái `loading`.
 */
export const FIRST_LIST_LATENCY_MS = 1200;
export const LATENCY_MS = 300;

/**
 * Dữ liệu học sinh của module ví dụ — chữ ký cùng hình service HTTP của màn Core (`list` trả `PagedList` đúng kiểu
 * `ListStateStore.connect()` nhận; lỗi nghiệp vụ là `ApiFailureError` mang `fieldErrors`), thân đọc ghi trong bộ nhớ
 * qua `in-memory/` (ADR-0155 quyết định 12, 13). Dữ liệu sống tới khi tải lại trang (BR-01).
 *
 * Module thật thay sang HTTP bằng cách viết lại thân các phương thức (gọi API, mapper DTO ↔ model) rồi xoá
 * `in-memory/`; trang, store, component không đổi. Cấp ở `providers` của tuyến gốc của feature: một thể hiện cho danh
 * sách, form lẫn chi tiết.
 */
@Injectable()
export class StudentsService {
  private readonly translate = inject(TranslateService);
  private readonly records: Student[] = seedStudents();
  private nextId = this.records.length + 1;
  private listCalls = 0;

  list(q: PageQuery): Observable<PagedList<Student>> {
    return defer(() =>
      this.respond(
        () => pageOf(matchStudents(this.students(), q), q),
        this.listCalls++ === 0 ? FIRST_LIST_LATENCY_MS : LATENCY_MS,
      ),
    );
  }

  get(id: string): Observable<Student> {
    return this.respond(() => this.find(id));
  }

  create(input: StudentInput): Observable<Student> {
    return this.respond(() => this.insert(input));
  }

  /**
   * Ghi nhiều học sinh trong MỘT lượt, mỗi học sinh qua đúng đường của `create` (chuẩn hoá, khoá trùng, suy khối): nhập
   * từ tệp không đợi độ trễ giả của từng học sinh. Mỗi mục trả học sinh đã thêm, hay lỗi của riêng nó — một mục hỏng
   * không làm hỏng mục khác (BR-32).
   */
  createMany(inputs: readonly StudentInput[]): Observable<readonly StudentCreateOutcome[]> {
    return this.respond(() =>
      inputs.map((input): StudentCreateOutcome => {
        try {
          return { student: this.insert(input) };
        } catch (err) {
          if (err instanceof ApiFailureError) return { error: err };
          throw err;
        }
      }),
    );
  }

  private insert(input: StudentInput): Student {
    const data = normalize(input);
    if (this.records.some((s) => s.code === data.code)) throw duplicated(data.code);
    const student = withGrade({ ...data, id: `st-${String(this.nextId++).padStart(4, '0')}` });
    this.records.push(student);
    return student;
  }

  /** Mã không đổi (BR-02). */
  update(id: string, input: StudentInput): Observable<Student> {
    return this.respond(() => {
      const before = this.find(id);
      const after = withGrade({ ...normalize(input), id, code: before.code });
      this.records[this.records.indexOf(before)] = after;
      return after;
    });
  }

  delete(id: string): Observable<void> {
    return this.respond(() => {
      this.find(id);
      this.remove([id]);
    });
  }

  /** Mã đang có, chữ hoa — để tệp nhập nhận ra dòng trùng mã (BR-31). Mã đã xoá không còn ở đây. */
  existingCodes(): ReadonlySet<string> {
    return new Set(this.records.map((s) => s.code.toUpperCase()));
  }

  /** Xoá hàng loạt (BR-22). Mục không còn thì bỏ qua — không làm hỏng cả lượt. Trả mã các mục đã xoá. */
  deleteMany(ids: readonly string[]): Observable<readonly string[]> {
    return this.respond(() => this.remove(ids));
  }

  /**
   * Tệp xuất (BR-24, ADR-0158 quyết định 34), cùng hình phản hồi của endpoint xuất — trang lưu bằng `luuTepXuat` như màn
   * Core. Có `ids`: đúng các học sinh đó; không có: mọi dòng khớp tìm + lọc. Dòng theo sắp xếp của `q`. Cả ba định dạng
   * vô hiệu hoá ô công thức (wiki 15 §5.4): `csv` thêm `'` phía trước, `xlsx`/`xls` ghi ô kiểu văn bản.
   */
  export(
    q: PageQuery,
    ids?: readonly string[],
    format: FileFormat = 'csv',
  ): Observable<HttpResponse<Blob>> {
    const rows$ = this.respond(() =>
      ids
        ? sortStudents(
            this.students().filter((s) => ids.includes(s.id)),
            q.sortBy,
            q.sortDescending,
          )
        : matchStudents(this.students(), q),
    );
    const t = (key: string): string => this.translate.instant(key) as string;
    return rows$.pipe(
      switchMap((rows) =>
        format === 'csv'
          ? from([new Blob([studentsCsv(rows, t)], { type: FILE_MIME.csv })])
          : from(writeWorkbook(studentsTable(rows, t), format)),
      ),
      map(
        (body) =>
          new HttpResponse({
            body,
            headers: new HttpHeaders({
              'Content-Disposition': `attachment; filename="${studentsFileName(coreTodayIso(), format)}"`,
            }),
          }),
      ),
    );
  }

  private students(): Student[] {
    return [...this.records];
  }

  private find(id: string): Student {
    const student = this.records.find((s) => s.id === id);
    if (!student) throw failure(404, STUDENT_ERROR.notFound);
    return student;
  }

  private remove(ids: readonly string[]): readonly string[] {
    const done = this.records.filter((s) => ids.includes(s.id)).map((s) => s.id);
    for (const id of done) {
      this.records.splice(
        this.records.findIndex((s) => s.id === id),
        1,
      );
    }
    return done;
  }

  /** Mọi lời gọi bất đồng bộ qua một độ trễ hằng; việc chạy lúc trả lời, nên huỷ trước đó thì không ghi gì. */
  private respond<T>(work: () => T, ms = LATENCY_MS): Observable<T> {
    return timer(ms).pipe(map(() => work()));
  }
}

/** Chuẩn hoá như máy chủ: mã chữ hoa (BR-02), họ tên gộp khoảng trắng (BR-03), chuỗi tuỳ chọn rỗng thành `null`. */
function normalize(input: StudentInput): StudentInput {
  const optional = (v: string | null): string | null => (v?.trim() ? v.trim() : null);
  return {
    ...input,
    code: input.code.trim().toUpperCase(),
    name: input.name.trim().replace(/\s+/g, ' '),
    phone: input.phone.trim(),
    email: optional(input.email),
    address: optional(input.address),
    note: input.note?.trim() ? input.note : null,
  };
}

function withGrade(s: Omit<Student, 'grade'>): Student {
  return { ...s, grade: STUDENT_CLASSES.find((c) => c.name === s.className)?.grade ?? 0 };
}

/** Lỗi cùng hình phản hồi thất bại trên dây (`ApiFailureError` của `core/http/`) — không kiểu lỗi mới. */
function failure(
  status: number,
  code: string,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'SampleData', message: code, messageParams: null, fieldErrors },
    traceId: 'sample-catalog',
  };
  return new ApiFailureError(body, status);
}

/** Mã trùng: gắn vào ô Mã qua `fieldErrors` (TB-07, AC-08.5). */
function duplicated(code: string): ApiFailureError {
  return failure(409, STUDENT_ERROR.codeDuplicated, {
    Code: [{ code: STUDENT_ERROR.codeDuplicated, messageParams: { code } }],
  });
}
