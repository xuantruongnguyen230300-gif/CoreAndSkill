import type { CellObject, WorkSheet } from 'xlsx';

/**
 * Đọc và ghi tệp bảng tính của module ví dụ bằng SheetJS Community Edition (ADR-0158 quyết định 27). Chỗ DUY NHẤT trong
 * repo nạp gói: chỉ bằng `import()` động, nên gói không vào bundle khởi động và không vào bản `production` (tệp lắp ráp
 * rỗng thay module, ADR-0155 quyết định 7). Hàm ở đây không biết học sinh — nhận và trả bảng chuỗi.
 */

type XlsxLib = typeof import('xlsx');
let xlsxLib: Promise<XlsxLib> | null = null;

/** Nạp SheetJS một lần. */
export function loadXlsx(): Promise<XlsxLib> {
  return (xlsxLib ??= import('xlsx'));
}

/** Tệp không đọc được: rỗng, hỏng, byte sai bảng mã (BR-28, AC-14.3, AC-14.19e). */
export class UnreadableFileError extends Error {}

/** Một dòng của tệp gốc. `row` đếm theo tệp, dòng đầu tiên là dòng 1 (exports.md §2 luật 8). */
export interface TableRow {
  readonly row: number;
  readonly cells: readonly (string | null)[];
}

/** Bảng đọc từ sheet đầu: dòng không trống đầu tiên là tiêu đề; dòng trống hoàn toàn bị bỏ (luật 6). */
export interface ReadTable {
  readonly headers: readonly string[];
  readonly rows: readonly TableRow[];
}

export type FileFormat = 'csv' | 'xlsx' | 'xls';

const BYTE_ORDER_MARK = {
  utf8: [0xef, 0xbb, 0xbf],
  utf16le: [0xff, 0xfe],
  utf16be: [0xfe, 0xff],
} as const;
const startsWith = (bytes: Uint8Array, mark: readonly number[]): boolean =>
  mark.every((b, i) => bytes[i] === b);

/** `.xlsx` là gói zip (`PK`), `.xls` là tài liệu OLE (`D0 CF 11 E0`) — định dạng theo NỘI DUNG, không theo đuôi (luật 7). */
function isWorkbook(bytes: Uint8Array): boolean {
  return startsWith(bytes, [0x50, 0x4b]) || startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0]);
}

/** UTF-8 có hay không dấu hiệu đầu tệp, hay UTF-16 có dấu hiệu; byte không hợp lệ thì ném lỗi (luật 7). */
function decodeCsv(bytes: Uint8Array): string {
  const decode = (label: string, from: number): string =>
    new TextDecoder(label, { fatal: true }).decode(bytes.subarray(from));
  try {
    if (startsWith(bytes, BYTE_ORDER_MARK.utf8)) return decode('utf-8', 3);
    if (startsWith(bytes, BYTE_ORDER_MARK.utf16le)) return decode('utf-16le', 2);
    if (startsWith(bytes, BYTE_ORDER_MARK.utf16be)) return decode('utf-16be', 2);
    return decode('utf-8', 0);
  } catch {
    throw new UnreadableFileError('Tệp CSV không phải UTF-8 hay UTF-16 hợp lệ.');
  }
}

/** Dấu phân tách dò từ dòng tiêu đề trong `,` `;` tab — ngoài dấu nháy kép; hoà thì theo thứ tự đó (luật 7). */
export function detectSeparator(text: string): string {
  const count: Record<string, number> = { ',': 0, ';': 0, '\t': 0 };
  let quoted = false;
  for (const ch of text) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && (ch === '\n' || ch === '\r')) break;
    else if (!quoted && ch in count) count[ch]++;
  }
  return [',', ';', '\t'].reduce((best, s) => (count[s] > count[best] ? s : best), ',');
}

const pad = (n: number, width: number): string => String(n).padStart(width, '0');

/** Ô CSV bắt đầu bằng `'` theo sau là ký tự công thức thì gỡ đúng một `'` (wiki 15 §5.4, BR-34). */
const FORMULA_QUOTED = /^'[=+\-@\t\r]/;

/**
 * Giá trị một ô thành chuỗi: ô kiểu ngày thành `yyyy-MM-dd` (không qua múi giờ); ô số thành đúng chuỗi chữ số của nó —
 * không tự thêm số 0 đầu đã mất (luật 4); ô trống là `null`.
 */
function cellText(xlsx: XlsxLib, cell: CellObject | undefined, csv: boolean): string | null {
  if (!cell || cell.t === 'z' || cell.v === undefined || cell.v === null) return null;
  if (cell.t === 'n' && typeof cell.v === 'number' && cell.z && xlsx.SSF.is_date(cell.z)) {
    const d = xlsx.SSF.parse_date_code(cell.v) as { y: number; m: number; d: number };
    return `${pad(d.y, 4)}-${pad(d.m, 2)}-${pad(d.d, 2)}`;
  }
  if (cell.t === 'b') return cell.v ? 'true' : 'false';
  if (cell.t === 'e') return cell.w ?? null;
  const text = String(cell.v);
  return csv && FORMULA_QUOTED.test(text) ? text.slice(1) : text;
}

const isBlank = (cells: readonly (string | null)[]): boolean =>
  cells.every((c) => c === null || c.trim() === '');

function tableOf(xlsx: XlsxLib, sheet: WorkSheet, csv: boolean): ReadTable {
  const ref = sheet['!ref'];
  if (!ref) return { headers: [], rows: [] };
  const range = xlsx.utils.decode_range(ref);
  const all: TableRow[] = [];
  for (let r = range.s.r; r <= range.e.r; r++) {
    const cells: (string | null)[] = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      cells.push(cellText(xlsx, sheet[xlsx.utils.encode_cell({ r, c })] as CellObject, csv));
    }
    if (!isBlank(cells)) all.push({ row: r + 1, cells });
  }
  const [header, ...rows] = all;
  return { headers: (header?.cells ?? []).map((h) => h ?? ''), rows };
}

/** Đọc sheet đầu của `.xlsx`, `.xls`, hay một tệp CSV; không đọc được thì ném `UnreadableFileError` (BR-29). */
export async function readTable(bytes: ArrayBuffer): Promise<ReadTable> {
  const data = new Uint8Array(bytes);
  if (data.length === 0) throw new UnreadableFileError('Tệp rỗng.');
  const xlsx = await loadXlsx();
  try {
    const csv = !isWorkbook(data);
    let book;
    if (csv) {
      const text = decodeCsv(data);
      book = xlsx.read(text, { type: 'string', raw: true, FS: detectSeparator(text) });
    } else {
      book = xlsx.read(data, { type: 'array', cellNF: true });
    }
    const sheet = book.Sheets[book.SheetNames[0]] as WorkSheet | undefined;
    if (!sheet) throw new UnreadableFileError('Không có sheet nào.');
    return tableOf(xlsx, sheet, csv);
  } catch (err) {
    throw err instanceof UnreadableFileError ? err : new UnreadableFileError('Không đọc được tệp.');
  }
}

/** Một cột `text` của tệp mẫu định dạng văn bản (`@`) để số 0 đầu không mất (BR-33, AC-14.21). */
export interface WriteOptions {
  /** Chỉ số cột (từ 0) định dạng văn bản. Ô trống của các cột đó mang định dạng, để người dùng gõ vào là chuỗi. */
  readonly textColumns?: readonly number[];
  /** Số dòng trống định dạng văn bản đặt dưới tiêu đề — SheetJS bản Community chưa ghi được kiểu của cả cột. */
  readonly textRows?: number;
}

const MIME: Readonly<Record<FileFormat, string>> = {
  csv: 'text/csv;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
};

/**
 * Ghi bảng chuỗi thành `.xlsx` hay `.xls` (BIFF8). Mọi ô ghi kiểu **văn bản**, giá trị giữ nguyên: bảng tính không tính
 * ô nào như công thức (wiki 15 §5.4). Dòng đầu là tiêu đề.
 */
export async function writeWorkbook(
  table: readonly (readonly string[])[],
  format: Exclude<FileFormat, 'csv'>,
  options: WriteOptions = {},
): Promise<Blob> {
  const xlsx = await loadXlsx();
  const sheet: WorkSheet = {};
  const width = Math.max(0, ...table.map((r) => r.length));
  table.forEach((row, r) =>
    row.forEach((value, c) => {
      sheet[xlsx.utils.encode_cell({ r, c })] = { t: 's', v: value, z: '@' } satisfies CellObject;
    }),
  );
  for (const c of options.textColumns ?? []) {
    for (let r = table.length; r < table.length + (options.textRows ?? 0); r++) {
      sheet[xlsx.utils.encode_cell({ r, c })] = { t: 's', v: '', z: '@' } satisfies CellObject;
    }
  }
  const rows =
    table.length + ((options.textColumns?.length ?? 0) > 0 ? (options.textRows ?? 0) : 0);
  sheet['!ref'] = xlsx.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: Math.max(0, rows - 1), c: Math.max(0, width - 1) },
  });
  const book = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(book, sheet, 'Sheet1');
  const out = xlsx.write(book, {
    bookType: format === 'xls' ? 'biff8' : 'xlsx',
    type: 'array',
  }) as ArrayBuffer;
  return new Blob([out], { type: MIME[format] });
}

export { MIME as FILE_MIME };
