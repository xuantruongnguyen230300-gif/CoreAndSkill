import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';

import { CoreCheckbox } from '../../../../shared/components/checkbox/public-api';
import { CoreCombobox } from '../../../../shared/components/combobox/public-api';
import { CoreFilterChips, type CoreFilterChip } from '../../../../shared/components/filter/public-api';
import { CoreFilterState } from '../../../../shared/components/filter/public-api';
import { CoreFilter } from '../../../../shared/components/filter/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { CoreInline } from '../../../../shared/components/layout/public-api';
import { PHONG_BAN_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Điều kiện lọc của mẫu: một phòng ban (hay không chọn) và cờ "đang hoạt động". */
interface DieuKienLoc {
  phongBan: string | null;
  hoatDong: boolean;
}

/**
 * Design/Components/Filter.md — `core-filter` (nút cộng panel neo) và `core-filter-chips` (điều kiện đang áp
 * thành chip). Bộ lọc đầu bấm thử được trên một `CoreFilterState`: Áp dụng ghi vào điều kiện đang áp, chip gỡ
 * từng điều kiện hoặc xoá hết. Panel mở bằng nút thật.
 */
@Component({
  selector: 'app-mau-filter',
  imports: [
    NgTemplateOutlet,
    CoreCheckbox,
    CoreCombobox,
    CoreFilterChips,
    CoreFilter,
    CoreFormField,
    CoreInline,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-filter.component.html',
  styleUrl: './mau-filter.component.scss',
})
export class MauFilterComponent {
  protected readonly phongBan = PHONG_BAN_MAU;
  protected readonly loc = new CoreFilterState<DieuKienLoc>({ phongBan: null, hoatDong: false });

  /** Chip của điều kiện đang áp: chỉ điều kiện khác mặc định mới thành chip. */
  protected readonly chip = computed<CoreFilterChip[]>(() => {
    const ap = this.loc.applied();
    const ra: CoreFilterChip[] = [];
    if (ap.phongBan !== null) {
      ra.push({
        key: 'phongBan',
        label: `Phòng ban: ${PHONG_BAN_MAU.find((o) => o.key === ap.phongBan)?.label ?? ap.phongBan}`,
      });
    }
    if (ap.hoatDong) {
      ra.push({ key: 'hoatDong', label: 'Hoạt động' });
    }
    return ra;
  });

  /** Ba chip cố định: gỡ được có giá trị, và chip không có giá trị. */
  protected readonly chipTinh = computed<CoreFilterChip[]>(() => [
    { key: 'phongBan', label: 'Phòng ban: Kế toán' },
    { key: 'trangThai', label: 'Trạng thái: Hoạt động' },
    { key: 'coGhiChu', label: 'Có ghi chú' },
  ]);

  protected goChip(khoa: string): void {
    if (khoa === 'phongBan' || khoa === 'hoatDong') this.loc.clear(khoa);
  }
}
