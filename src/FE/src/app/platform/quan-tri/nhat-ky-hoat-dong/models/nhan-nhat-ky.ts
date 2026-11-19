/**
 * Nhãn thao tác và nhãn loại đối tượng của màn Nhật ký hoạt động (Design/Screens/13-nhat-ky-hoat-dong.md bảng
 * *Nhãn thao tác*, *Nhãn loại đối tượng*; ADR-0161 quyết định 9; luật F86). Khoá là tiền tố nối NGUYÊN mã — dấu chấm
 * của mã thành tầng của khoá, nên trong tệp JSON khoá lồng theo từng đoạn của mã (fe-ui-conventions.md §5.3).
 * Hàm thuần: chỉ cần một `instant`, nên test không dựng `TranslateService`.
 */
export interface DichNhanh {
  instant(khoa: string): unknown;
}

export const TIEN_TO_THAO_TAC = 'nhatKy.thaoTac';
export const TIEN_TO_DOI_TUONG = 'nhatKy.doiTuong';

/** Một mã thao tác kèm nhãn — mục của ô lọc *loại thao tác*. */
export interface MaKemNhan {
  readonly ma: string;
  readonly nhan: string;
}

/**
 * Nhãn dịch của `ma` dưới `tienTo`; thiếu khoá thì chính mã thô — dòng của module chưa khai nhãn vẫn đọc được.
 * Khoá trỏ vào một nhánh (không phải câu) cũng coi là thiếu.
 */
export function nhanHoacMa(dich: DichNhanh, tienTo: string, ma: string): string {
  const khoa = `${tienTo}.${ma}`;
  const nhan = dich.instant(khoa);
  return typeof nhan === 'string' && nhan !== khoa && nhan !== '' ? nhan : ma;
}

/**
 * Mọi mã thao tác có nhãn, dựng từ chính nhánh `nhatKy.thaoTac` đã nạp: mỗi khoá lá là một mục, mã là đường dẫn nối
 * dấu chấm. Thêm nhãn là thêm lựa chọn — không danh mục mã thứ hai. Sắp theo nhãn, `Intl.Collator('vi')`.
 */
export function lietKeThaoTac(dich: DichNhanh): MaKemNhan[] {
  const goc = dich.instant(TIEN_TO_THAO_TAC);
  const ket: MaKemNhan[] = [];
  duyetNhanh(goc, '', ket);
  const sapXep = new Intl.Collator('vi');
  return ket.sort((a, b) => sapXep.compare(a.nhan, b.nhan));
}

function duyetNhanh(nut: unknown, duongDan: string, ket: MaKemNhan[]): void {
  if (typeof nut === 'string') {
    // Khoá chưa nạp: `instant` trả về chính khoá — không phải nhãn.
    if (duongDan !== '' && nut !== '') ket.push({ ma: duongDan, nhan: nut });
    return;
  }
  if (nut === null || typeof nut !== 'object') return;
  for (const [khoa, con] of Object.entries(nut)) {
    duyetNhanh(con, duongDan === '' ? khoa : `${duongDan}.${khoa}`, ket);
  }
}
