import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import type { CoreMessageType } from './message';

/** Khoá con của từng loại thông báo dưới `chung.thanhThaoTac.dem.*` và `.loai.*`. */
const KHOA_LOAI: Record<CoreMessageType, string> = {
  error: 'loi',
  warning: 'canhBao',
  info: 'thongTin',
  success: 'thanhCong',
};

/** Hàm dịch của thanh thao tác và danh sách thông báo (Design/Components/ActionBar.md mục *Khoá i18n*). */
export interface ActionBarDich {
  /** Tên landmark khi không truyền `label`. */
  nhan(): string;
  /** Tiêu đề panel: "Thông báo (3)". */
  tieuDe(tong: number): string;
  /** Tên truy cập và chú thích của nút: "Thông báo: 2 lỗi, 1 cảnh báo"; bỏ cụm số 0. */
  tomTat(dem: Record<CoreMessageType, number>, thuTu: readonly CoreMessageType[]): string;
  /** Nhãn nhóm và tiền tố ẩn của mục: "Lỗi". */
  loai(loai: CoreMessageType): string;
  /** Tên của `ul` mỗi nhóm: "Lỗi (2)". */
  nhom(loai: CoreMessageType, so: number): string;
}

/**
 * Gọi trong ngữ cảnh inject. `instant` đọc trạng thái dịch qua signal nên `computed` và template gọi hàm này tính lại
 * khi bảng dịch về hay ngôn ngữ đổi.
 */
export function taoDichThanhThaoTac(): ActionBarDich {
  const dich = inject(TranslateService);
  const t = (khoa: string, tham?: Record<string, unknown>): string =>
    String(dich.instant(`chung.thanhThaoTac.${khoa}`, tham));
  return {
    nhan: () => t('nhan'),
    tieuDe: (tong) => t('tieuDeCoSo', { tong }),
    tomTat: (dem, thuTu) =>
      t('tomTat', {
        chiTiet: thuTu
          .filter((loai) => dem[loai] > 0)
          .map((loai) => t(`dem.${KHOA_LOAI[loai]}`, { so: dem[loai] }))
          .join(', '),
      }),
    loai: (loai) => t(`loai.${KHOA_LOAI[loai]}`),
    nhom: (loai, so) => t('nhomCoSo', { loai: t(`loai.${KHOA_LOAI[loai]}`), so }),
  };
}
