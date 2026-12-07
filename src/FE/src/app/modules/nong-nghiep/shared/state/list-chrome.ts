import type { TranslateService } from '@ngx-translate/core';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { ChipLoc } from '../../../../shared/components/list-view/chip-loc';

/**
 * Chip chỉ đọc "Chỉ dữ liệu của nông hộ tôi" của người liên kết nông hộ (spec màn 51): điều kiện hệ thống áp phải hiện
 * (ListScreen.md §3 điều 2); không gỡ được, không đếm vào số trên nút Bộ lọc. Rỗng khi phiên không giới hạn.
 */
export function scopeChips(scoped: boolean, translate: TranslateService): ChipLoc[] {
  if (!scoped) return [];
  return [
    {
      key: 'scope',
      label: translate.instant('nongNghiep.chung.phamVi.nongHoCuaToi') as string,
      removable: false,
      lockReason: translate.instant('nongNghiep.chung.phamVi.lyDo') as string,
    },
  ];
}

/** Hai giá trị của ô lọc Trạng thái (`isActive`): Hoạt động · Ngừng hoạt động (P1-Q21). */
export function activeOptions(translate: TranslateService): CoreComboboxOption[] {
  return [
    { key: 'true', label: translate.instant('nongNghiep.chung.trangThai.active') as string },
    { key: 'false', label: translate.instant('nongNghiep.chung.trangThai.inactive') as string },
  ];
}

/**
 * Chip chỉ đọc "Chỉ dữ liệu của nhóm sản xuất tôi" của người liên kết nông hộ ở màn cấp NHÓM của Pha 4 (kế hoạch thu mua, thu hoạch;
 * spec màn 66, P3). Cùng luật với `scopeChips`: điều kiện hệ thống áp phải hiện, không gỡ được, không đếm vào nút Bộ lọc.
 */
export function groupScopeChips(scoped: boolean, translate: TranslateService): ChipLoc[] {
  if (!scoped) return [];
  return [
    {
      key: 'scope',
      label: translate.instant('nongNghiep.chung.phamVi.nhomCuaToi') as string,
      removable: false,
      lockReason: translate.instant('nongNghiep.chung.phamVi.lyDoNhom') as string,
    },
  ];
}
