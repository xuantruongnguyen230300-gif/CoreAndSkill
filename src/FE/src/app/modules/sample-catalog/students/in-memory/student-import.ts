import type { AbstractControl, ValidatorFn } from '@angular/forms';

import type { MessageParams } from '../../../../core/http/api-result.model';
import type { GioiHanNhap, KhaiBaoTruong } from '../../../../core/nhap-tep/nhap-tep.model';
import { STUDENT_FIELDS, type StudentFieldKey } from '../models/student-fields';
import { STUDENT_CLASSES, type StudentInput } from '../models/student.model';
import { FIELD_NAME_KEY, MESSAGE, formatRules } from '../state/student-validators';
import {
  UnreadableFileError,
  readTable,
  writeWorkbook,
  type ReadTable,
} from './student-spreadsheet';

/**
 * Đọc, kiểm từng dòng của tệp nhập học sinh — business-rules.md US-14, BR-28 … BR-34, §7.4. Hàm thuần, không ghi gì và
 * không gắn vào bước nào của hộp nhập: nơi gọi tự quyết kiểm trước hay nhập ngay, rồi ghi `valid[].input` qua đường tạo
 * của form (`StudentsService.create`). Lỗi trả theo khuôn `core/nhap-tep/` (mã + tham số, dịch ở nhánh `loi.*`).
 */

/** Giới hạn mặc định của Core, người dùng chốt (BR-28): 20 MB, 50.000 dòng, 100 dòng lỗi trong danh sách. */
export const IMPORT_LIMITS = {
  maxFileBytes: 20 * 1024 * 1024,
  maxRows: 50_000,
} as const satisfies GioiHanNhap;
export const MAX_LISTED_FAILURES = 100;

/** Mã lỗi của nhánh `loi.*` — mã của Core (exports.md §2) và mã riêng của module ví dụ (nhánh `loi.SAMPLE_CATALOG`). */
export const IMPORT_ERROR = {
  tooLarge: 'CORE.FILE.TOO_LARGE',
  tooManyRows: 'CORE.IMPORT.TOO_MANY_ROWS',
  unreadable: 'CORE.VALIDATION.FAILED',
  columnsMismatch: 'CORE.IMPORT.COLUMNS_MISMATCH',
  duplicateRow: 'CORE.IMPORT.DUPLICATE_ROW',
  requiredEnter: 'SAMPLE_CATALOG.STUDENT.REQUIRED_ENTER',
  requiredChoose: 'SAMPLE_CATALOG.STUDENT.REQUIRED_CHOOSE',
  valueNotAccepted: 'SAMPLE_CATALOG.STUDENT.VALUE_NOT_ACCEPTED',
  dateUnreadable: 'SAMPLE_CATALOG.STUDENT.DATE_UNREADABLE',
} as const;

/** Mã của lỗi luật trường — khoá câu của validator của form → mã `loi.*` (BR-30: đúng luật trường đã có). */
const RULE_CODE: Readonly<Record<string, string>> = {
  [MESSAGE.code]: 'SAMPLE_CATALOG.STUDENT.CODE_INVALID',
  [MESSAGE.name]: 'SAMPLE_CATALOG.STUDENT.NAME_INVALID',
  [MESSAGE.email]: 'SAMPLE_CATALOG.STUDENT.EMAIL_INVALID',
  [MESSAGE.phone]: 'SAMPLE_CATALOG.STUDENT.PHONE_INVALID',
  [MESSAGE.birthDate]: 'SAMPLE_CATALOG.STUDENT.BIRTH_DATE_OUT_OF_RANGE',
  [MESSAGE.enrollmentDate]: 'SAMPLE_CATALOG.STUDENT.ENROLLMENT_DATE_OUT_OF_RANGE',
  [MESSAGE.note]: 'SAMPLE_CATALOG.STUDENT.NOTE_TOO_LONG',
  [MESSAGE.address]: 'SAMPLE_CATALOG.STUDENT.ADDRESS_TOO_LONG',
};

/** Một lỗi của một dòng. `field` là khoá cột, `null` khi lỗi thuộc cả dòng; câu dịch từ `code` + `messageParams` ở nhánh `loi.*`. */
export interface RowError {
  readonly field: string | null;
  readonly code: string;
  readonly messageParams: MessageParams | null;
}

/** Một dòng lỗi: `row` là số dòng của tệp GỐC (dòng tiêu đề là dòng 1), `values` là chuỗi gốc từng cột có mặt, MỌI lỗi của dòng. */
export interface FailedRow {
  readonly row: number;
  readonly values: Readonly<Record<string, string | null>> | null;
  readonly errors: readonly RowError[];
}

/** Lỗi cả tệp — không kiểm dòng nào (TB-24 … TB-26, TB-32, TB-33). */
export interface FileError {
  readonly code: string;
  readonly messageParams: MessageParams | null;
}

/** Dịch một khoá (nhãn trường, nhãn giá trị) — `TranslateService.instant` của nơi gọi. */
export type ImportTranslate = (key: string) => string;

export interface ImportContext {
  /** Mã đang có, chữ hoa — dòng trùng bị bỏ qua (BR-31). Mã đã xoá không có trong đây. */
  readonly existingCodes: ReadonlySet<string>;
  /** Hôm nay `yyyy-MM-dd`: ngày so của tuổi và ngày nhập học, và giá trị của ô Ngày nhập học để trống (BR-30). */
  readonly today: string;
  readonly translate: ImportTranslate;
  /**
   * Tiêu đề cột được bỏ qua IM LẶNG — không vào `ignoredColumns`: cột *Lỗi* của tệp dòng lỗi, để nhập lại chính tệp đó
   * không sinh cảnh báo (đề xuất, chờ chốt).
   */
  readonly silentHeaders?: readonly string[];
}

/** Dòng hợp lệ — `input` là đúng dữ liệu của lệnh tạo. */
export interface ValidRow {
  readonly row: number;
  readonly input: StudentInput;
  /** Chuỗi gốc từng cột — để đưa dòng vào tệp dòng lỗi nếu bước ghi từ chối nó (mã vừa bị người khác dùng). */
  readonly values: Readonly<Record<string, string | null>>;
}

/** Kết quả kiểm cả tệp. `failed` là danh sách ĐẦY ĐỦ; nơi gọi cắt ở `MAX_LISTED_FAILURES` khi hiện. */
export interface CheckedFile {
  readonly totalRows: number;
  readonly valid: readonly ValidRow[];
  readonly failed: readonly FailedRow[];
  readonly duplicateCount: number;
  /** Tiêu đề không chỉ trường nào, đúng chữ trong tệp — cảnh báo, không chặn (BR-29, TB-31). */
  readonly ignoredColumns: readonly string[];
}

const norm = (s: string): string => s.trim().toLowerCase();

/** Khớp tiêu đề cột với trường (BR-29): khoá hoặc nhãn, không phân biệt hoa/thường, sau khi cắt khoảng trắng. */
export interface ColumnMapping {
  /** Khoá trường → chỉ số cột trong tệp. */
  readonly byField: ReadonlyMap<StudentFieldKey, number>;
  readonly ignored: readonly string[];
  /** Khoá của cột bắt buộc không có mặt. */
  readonly missing: readonly string[];
  /** Tiêu đề, đúng chữ trong tệp, của cột thứ hai trở đi cùng chỉ một trường. */
  readonly duplicated: readonly string[];
}

export function mapColumns(
  headers: readonly string[],
  fields: readonly KhaiBaoTruong[],
  translate: ImportTranslate,
  silentHeaders: readonly string[] = [],
): ColumnMapping {
  const names = fields.map((f) => ({
    key: f.key as StudentFieldKey,
    names: [norm(f.key), norm(translate(f.labelKey))],
  }));
  const byField = new Map<StudentFieldKey, number>();
  const ignored: string[] = [];
  const duplicated: string[] = [];
  headers.forEach((header, index) => {
    if (header.trim() === '' || silentHeaders.some((h) => norm(h) === norm(header))) return;
    const hit = names.find((n) => n.names.includes(norm(header)));
    if (!hit) ignored.push(header);
    else if (byField.has(hit.key)) duplicated.push(header);
    else byField.set(hit.key, index);
  });
  const missing = fields
    .filter((f) => f.required && !byField.has(f.key as StudentFieldKey))
    .map((f) => f.key);
  return { byField, ignored, missing, duplicated };
}

/** Giới hạn dung lượng và số dòng (BR-28, TB-32, TB-33). Dòng trống hoàn toàn không tính. */
export function checkLimits(fileBytes: number, dataRows?: number): FileError | null {
  if (fileBytes > IMPORT_LIMITS.maxFileBytes) {
    return {
      code: IMPORT_ERROR.tooLarge,
      messageParams: { MaxBytes: String(IMPORT_LIMITS.maxFileBytes) },
    };
  }
  if (dataRows !== undefined && dataRows > IMPORT_LIMITS.maxRows) {
    return {
      code: IMPORT_ERROR.tooManyRows,
      messageParams: { RowCount: String(dataRows), MaxRows: String(IMPORT_LIMITS.maxRows) },
    };
  }
  return null;
}

/** Ngày nhận: `yyyy-MM-dd` hay `dd/MM/yyyy`, phải là ngày có thật; khuôn khác là lỗi (BR-30, TB-30). */
export function parseImportDate(text: string): string | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const vn = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  const [y, m, d] = iso ? [iso[1], iso[2], iso[3]] : vn ? [vn[3], vn[2], vn[1]] : [];
  if (!y) return null;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  const real =
    date.getUTCFullYear() === Number(y) &&
    date.getUTCMonth() === Number(m) - 1 &&
    date.getUTCDate() === Number(d);
  return real ? `${y}-${m}-${d}` : null;
}

/** Chạy một validator của form trên một giá trị: khung điều khiển giả chỉ có `value` và `parent.get` (luật chỉ đọc hai thứ đó). */
function ruleErrorOf(
  validators: readonly ValidatorFn[],
  value: string,
  siblings: Readonly<Record<string, string>>,
): string | null {
  const control = {
    value,
    parent: { get: (name: string) => ({ value: siblings[name] ?? '' }) },
  } as unknown as AbstractControl;
  for (const validate of validators) {
    const errors = validate(control);
    const rule = errors ? Object.values(errors)[0] : undefined;
    const key = (rule as { messageKey?: string } | undefined)?.messageKey;
    if (key) return RULE_CODE[key] ?? null;
  }
  return null;
}

type Cell = string | null;

interface RowOutcome {
  readonly input: StudentInput | null;
  readonly errors: readonly RowError[];
}

/** Giá trị `choice`, `boolean` khớp MÃ hoặc NHÃN, không phân biệt hoa/thường (BR-30; `true`, `false` đã là mã của ô có/không). */
function matchOption(
  field: KhaiBaoTruong,
  text: string,
  translate: ImportTranslate,
): string | null {
  if (field.type !== 'choice' && field.type !== 'boolean') return null;
  const wanted = norm(text);
  const hit = field.options.find(
    (o) => norm(o.code) === wanted || norm(translate(o.labelKey)) === wanted,
  );
  return hit?.code ?? null;
}

const optionsText = (field: KhaiBaoTruong, translate: ImportTranslate): string =>
  field.type === 'choice' || field.type === 'boolean'
    ? field.options.map((o) => translate(o.labelKey)).join(', ')
    : '';

/** Kiểm một dòng bằng đúng luật trường của form (BR-30): mọi lỗi của dòng, mỗi lỗi nêu cột và lý do. */
function checkRow(cells: readonly Cell[], mapping: ColumnMapping, ctx: ImportContext): RowOutcome {
  const errors: RowError[] = [];
  const value: Record<string, string> = {};
  const fail = (field: string, code: string, messageParams: MessageParams | null = null): void => {
    errors.push({ field, code, messageParams });
  };
  for (const field of STUDENT_FIELDS) {
    const key = field.key;
    const at = mapping.byField.get(key);
    const raw = (at === undefined ? null : cells[at])?.trim() ?? '';
    const name = {
      field: ctx.translate(FIELD_NAME_KEY[key as keyof typeof FIELD_NAME_KEY] ?? field.labelKey),
    };
    const choose = field.type === 'choice' || key === 'className';
    if (raw === '') {
      const fallback = defaultOf(key, ctx);
      if (fallback !== null) value[key] = fallback;
      else if (field.required)
        fail(key, choose ? IMPORT_ERROR.requiredChoose : IMPORT_ERROR.requiredEnter, name);
      else value[key] = '';
      continue;
    }
    // Giá trị không đọc được hay ngoài danh sách không vào `value`: luật của ô khác (ngày nhập học so với ngày sinh) không so với rác.
    if (field.type === 'choice' || field.type === 'boolean') {
      const code = matchOption(field, raw, ctx.translate);
      if (code === null)
        fail(key, IMPORT_ERROR.valueNotAccepted, { values: optionsText(field, ctx.translate) });
      else value[key] = code;
    } else if (key === 'className') {
      const hit = STUDENT_CLASSES.find((c) => norm(c.name) === norm(raw));
      if (!hit)
        fail(key, IMPORT_ERROR.valueNotAccepted, {
          values: STUDENT_CLASSES.map((c) => c.name).join(', '),
        });
      else value[key] = hit.name;
    } else if (field.type === 'date') {
      const iso = parseImportDate(raw);
      if (iso === null) fail(key, IMPORT_ERROR.dateUnreadable);
      else value[key] = iso;
    } else {
      value[key] = raw;
    }
  }
  for (const field of STUDENT_FIELDS) {
    const key = field.key;
    const current = value[key];
    if (current === undefined || errors.some((e) => e.field === key)) continue;
    const code = ruleErrorOf(
      formatRules(key, () => ctx.today),
      current,
      value,
    );
    if (code) fail(key, code);
  }
  if (errors.length > 0) return { input: null, errors };
  return { input: inputOf(value), errors };
}

/** Ô trống của cột tuỳ chọn nhận giá trị mặc định của form *Thêm* (BR-07, BR-27, BR-30). */
function defaultOf(key: StudentFieldKey, ctx: ImportContext): string | null {
  if (key === 'status') return 'studying';
  if (key === 'consent') return 'false';
  if (key === 'enrollmentDate') return ctx.today;
  return null;
}

function inputOf(v: Readonly<Record<string, string>>): StudentInput {
  const optional = (s: string): string | null => (s === '' ? null : s);
  return {
    code: v['code'],
    name: v['name'],
    birthDate: v['birthDate'],
    gender: v['gender'] as StudentInput['gender'],
    className: v['className'],
    status: v['status'] as StudentInput['status'],
    phone: v['phone'],
    email: optional(v['email']),
    address: optional(v['address']),
    enrollmentDate: v['enrollmentDate'],
    consent: v['consent'] === 'true',
    note: optional(v['note']),
  };
}

/** Giá trị đã đọc của một dòng, để hiện ở dòng lỗi — chỉ cột có mặt trong tệp và chỉ khoá của trường. */
function valuesOf(
  cells: readonly Cell[],
  mapping: ColumnMapping,
): Readonly<Record<string, string | null>> {
  const out: Record<string, string | null> = {};
  for (const [key, at] of mapping.byField)
    out[key] = cells[at]?.trim() === '' ? null : (cells[at] ?? null);
  return out;
}

const upper = (code: string): string => code.trim().toUpperCase();

/**
 * Kiểm cả bảng đã đọc (BR-30, BR-31). Dòng hợp lệ có mã trùng — mã đang có, hay mã của dòng hợp lệ trước trong tệp —
 * bị bỏ qua, không ghi đè; dòng lỗi KHÔNG chiếm mã. `ignoredColumns` luôn trả, kể cả khi có dòng lỗi.
 */
export function checkTable(table: ReadTable, ctx: ImportContext): CheckedFile | FileError {
  const mapping = mapColumns(table.headers, STUDENT_FIELDS, ctx.translate, ctx.silentHeaders);
  if (mapping.missing.length > 0 || mapping.duplicated.length > 0) {
    const messageParams: Record<string, string> = {};
    if (mapping.missing.length > 0) messageParams['MissingColumns'] = mapping.missing.join(',');
    if (mapping.duplicated.length > 0)
      messageParams['DuplicateColumns'] = mapping.duplicated.join(',');
    return { code: IMPORT_ERROR.columnsMismatch, messageParams };
  }
  const taken = new Set(ctx.existingCodes);
  const valid: ValidRow[] = [];
  const failed: FailedRow[] = [];
  let duplicateCount = 0;
  for (const { row, cells } of table.rows) {
    const { input, errors } = checkRow(cells, mapping, ctx);
    if (!input) {
      failed.push({ row, values: valuesOf(cells, mapping), errors });
    } else if (taken.has(upper(input.code))) {
      duplicateCount++;
      failed.push({
        row,
        values: valuesOf(cells, mapping),
        errors: [{ field: null, code: IMPORT_ERROR.duplicateRow, messageParams: null }],
      });
    } else {
      taken.add(upper(input.code));
      valid.push({ row, input, values: valuesOf(cells, mapping) });
    }
  }
  return {
    totalRows: table.rows.length,
    valid,
    failed,
    duplicateCount,
    ignoredColumns: mapping.ignored,
  };
}

/** Một tệp bị từ chối cả tệp, hay đã kiểm. */
export const isFileError = (r: CheckedFile | FileError): r is FileError => 'code' in r;

/**
 * Đọc rồi kiểm một tệp nhập: dung lượng → đọc → số dòng → tiêu đề → từng dòng. Tệp không đọc được, quá lớn, quá nhiều
 * dòng, sai tiêu đề trả `FileError`. Không ghi gì.
 */
export async function checkStudentFile(
  file: File,
  ctx: ImportContext,
): Promise<CheckedFile | FileError> {
  const tooLarge = checkLimits(file.size);
  if (tooLarge) return tooLarge;
  let table: ReadTable;
  try {
    table = await readTable(await file.arrayBuffer());
  } catch (err) {
    if (err instanceof UnreadableFileError) {
      return { code: IMPORT_ERROR.unreadable, messageParams: { Field: 'File' } };
    }
    throw err;
  }
  return checkLimits(0, table.rows.length) ?? checkTable(table, ctx);
}

/** Bảng của tệp mẫu: MỘT dòng tiêu đề là nhãn của các trường (BR-33). Không dòng ví dụ. */
export function templateTable(translate: ImportTranslate): string[][] {
  return [STUDENT_FIELDS.map((f) => translate(f.labelKey))];
}

/** Cột kiểu `text` của khai báo — định dạng văn bản trong tệp mẫu để số 0 đầu không mất (BR-33). */
export const TEMPLATE_TEXT_COLUMNS: readonly number[] = STUDENT_FIELDS.flatMap((f, i) =>
  f.type === 'text' ? [i] : [],
);

/**
 * Số dòng trống định dạng văn bản đặt dưới tiêu đề của tệp mẫu: SheetJS bản Community không ghi được kiểu của cả cột, nên
 * số 0 đầu của Mã, Số điện thoại chỉ được giữ ở các ô đã định dạng. Lệch nhẹ khỏi "đúng một dòng" của BR-33 — ghi ở báo cáo.
 */
export const TEMPLATE_TEXT_ROWS = 500;

/** Tệp mẫu `.xlsx` (BR-33): một sheet, một dòng tiêu đề là nhãn trường, cột `text` định dạng văn bản, không dòng ví dụ. */
export function buildTemplateFile(translate: ImportTranslate): Promise<Blob> {
  return writeWorkbook(templateTable(translate), 'xlsx', {
    textColumns: TEMPLATE_TEXT_COLUMNS,
    textRows: TEMPLATE_TEXT_ROWS,
  });
}

/** Tên tệp mẫu (BR-33) — khác tên tệp xuất. */
export const TEMPLATE_FILE_NAME = 'hoc-sinh-mau-nhap.xlsx';

/**
 * Bảng của tệp dòng lỗi: đúng các cột của tệp mẫu theo thứ tự (tiêu đề là nhãn), cộng một cột cuối có tiêu đề
 * `errorHeader` chứa MỌI lỗi của dòng, mỗi lỗi *nhãn cột: câu*, nối bằng `; `. Không cột số dòng; dòng theo thứ tự tệp
 * gốc. Giá trị là chuỗi gốc đã đọc; cột vắng trong tệp để trống. Người dùng sửa tệp này rồi nhập lại. `describe` dịch
 * một lỗi từ mã và tham số.
 */
export function errorRowsTable(
  failed: readonly FailedRow[],
  translate: ImportTranslate,
  errorHeader: string,
  describe: (error: RowError) => string,
): string[][] {
  const labelOf = (key: string): string =>
    translate(STUDENT_FIELDS.find((f) => f.key === key)?.labelKey ?? key);
  // Bỏ dấu chấm cuối của câu: nối bằng `; ` mà còn `.` thì ra `.;` (exports.md §2.2: mỗi lỗi *nhãn cột: câu*).
  const sentence = (e: RowError): string => describe(e).replace(/\.\s*$/, '');
  const message = (e: RowError): string =>
    e.field === null ? sentence(e) : `${labelOf(e.field)}: ${sentence(e)}`;
  return [
    [...STUDENT_FIELDS.map((f) => translate(f.labelKey)), errorHeader],
    ...failed.map((r) => [
      ...STUDENT_FIELDS.map((f) => r.values?.[f.key] ?? ''),
      r.errors.map(message).join('; '),
    ]),
  ];
}

/**
 * Tệp dòng lỗi `.xlsx` (đề xuất tạm, architect đang chốt định dạng): mọi ô văn bản, giá trị giữ nguyên nên không ô nào
 * thành công thức.
 */
export function buildErrorFile(table: readonly (readonly string[])[]): Promise<Blob> {
  return writeWorkbook(table, 'xlsx');
}

/**
 * Tên tệp dòng lỗi `hoc-sinh-dong-loi-<yyyyMMdd'T'HHmmss'Z'>.xlsx` — thời điểm UTC, cùng khuôn tên tệp xuất của Core
 * (exports.md §2.2 *Tệp dòng lỗi*, ADR-0158 quyết định 43).
 */
export function errorFileName(now: Date): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15);
  return `hoc-sinh-dong-loi-${stamp}Z.xlsx`;
}
