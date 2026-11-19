import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

import { CoreCombobox } from '../../../../shared/components/combobox/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { PHONG_BAN_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Design/Components/Combobox.md — `core-combobox`. Popup mở khi bấm, gõ hay Enter — không dựng tĩnh. */
@Component({
  selector: 'app-mau-combobox',
  imports: [
    CoreCombobox,
    CoreFormField,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-combobox.component.html',
})
export class MauComboboxComponent {
  protected readonly phongBan = PHONG_BAN_MAU;
  protected readonly khongCo: readonly CoreComboboxOption[] = [];
  /** Một giá trị hai chiều. */
  protected readonly mot = signal<string | null>('NS');
  /** Nhiều giá trị hai chiều — thứ tự chọn, không trùng. */
  protected readonly nhieu = signal<string[]>(['KT', 'KD']);
  /** Chế độ máy chủ: danh sách là nguyên văn thứ trang đưa vào, component không lọc lại. */
  protected readonly tuMay = signal<readonly CoreComboboxOption[]>(PHONG_BAN_MAU.slice(0, 3));
  protected readonly daChonMay = signal<string | null>(null);

  /** Trang giữ một dòng yêu cầu: ở đây "máy chủ" chỉ lọc mảng mẫu theo chữ gõ. */
  protected khiTim(chu: string): void {
    const q = chu.trim().toLowerCase();
    this.tuMay.set(
      q
        ? PHONG_BAN_MAU.filter((o) => o.label.toLowerCase().includes(q))
        : PHONG_BAN_MAU.slice(0, 3),
    );
  }
}
