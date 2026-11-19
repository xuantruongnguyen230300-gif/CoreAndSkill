/**
 * Giá trị trước và sau của một dòng nhật ký, hiện thành khoá–giá trị — MỘT cách chung cho mọi mã thao tác, đúng như
 * đã ghi, không che, không dịch (Design/Screens/13-nhat-ky-hoat-dong.md mục *Giá trị trước và sau hiện thế nào*;
 * ADR-0161 quyết định 5, 8).
 */
export interface MucGiaTri {
  /** Tên khoá nguyên chữ — dữ liệu, không qua khoá dịch. `null` khi gốc không phải đối tượng: màn dùng nhãn "Giá trị". */
  readonly nhan: string | null;
  /** Chữ hiện. Rỗng → màn in "—". */
  readonly giaTri: string;
}

/**
 * `null` khi không có gì để hiện (không ghi, hay đối tượng không có khoá nào) — màn in câu *không ghi*.
 * Đối tượng ở gốc: mỗi khoá cấp một một mục, theo thứ tự trong dữ liệu. Chuỗi: nguyên chữ. Số, `true`, `false`,
 * `null`: chữ JSON. Mảng, đối tượng lồng: chữ JSON gọn một dòng. Gốc không phải đối tượng: một mục không nhãn.
 */
export function sangMucGiaTri(giaTri: unknown): MucGiaTri[] | null {
  if (giaTri === null || giaTri === undefined) return null;
  if (typeof giaTri === 'object' && !Array.isArray(giaTri)) {
    const muc = Object.entries(giaTri).map(([khoa, v]) => ({ nhan: khoa, giaTri: chuoiHoa(v) }));
    return muc.length > 0 ? muc : null;
  }
  return [{ nhan: null, giaTri: chuoiHoa(giaTri) }];
}

function chuoiHoa(v: unknown): string {
  return typeof v === 'string' ? v : (JSON.stringify(v) ?? '');
}
