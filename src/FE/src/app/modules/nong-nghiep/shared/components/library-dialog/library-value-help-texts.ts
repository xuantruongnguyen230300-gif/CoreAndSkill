import type { TranslateService } from '@ngx-translate/core';

import type { CoreValueHelpTexts } from '../../../../../shared/components/value-help/public-api';

/**
 * Chữ của `ValueHelp` lấy từ khoá chung `chung.chonGiaTri.*` của Core thay vì chữ mặc định gắn cứng trong component.
 * Tính một lần mỗi lần mở hộp; đổi ngôn ngữ giữa lúc hộp đang mở thì chữ cập nhật ở lần mở sau.
 */
export function libraryValueHelpTexts(translate: TranslateService): Partial<CoreValueHelpTexts> {
  const t = (khoa: string, tham?: Record<string, unknown>): string =>
    translate.instant(`chung.chonGiaTri.${khoa}`, tham) as string;
  return {
    search: t('tim'),
    searchPlaceholder: t('goiY'),
    summary: (hien, tong) =>
      tong === 0
        ? t('khongCoKetQua')
        : hien < tong
          ? t('hienMotPhan', { hien, tong })
          : t('tongKetQua', { tong }),
    selected: (soLuong) => t('daChon', { soLuong }),
    clearSelection: t('boChonTatCa'),
    selectAll: t('chonTatCa'),
    select: (ten) => t('chon', { ten }),
    emptyTitle: (chuoi) =>
      chuoi.trim() ? t('trongTieuDe', { chuoi: chuoi.trim() }) : t('trongChuaCoDuLieu'),
    emptyHint: t('trongGoiY'),
    clearSearch: t('xoaTimKiem'),
  };
}
