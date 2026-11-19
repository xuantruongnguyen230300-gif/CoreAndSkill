import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { CoreValueHelp } from '../../../../shared/components/value-help/public-api';
import type { CoreValueHelpColumn } from '../../../../shared/components/value-help/public-api';
import { PHONG_BAN_MAU } from '../../models/mau-du-lieu.model';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/ValueHelp.md — `core-value-help`. Bảng chọn giá trị từ một danh mục: chọn một (hàng giá trị
 * hiện tại mang `aria-current="true"` và dấu ✓), chọn nhiều, đang tải, rỗng và không có kết quả. Dữ liệu là
 * danh mục phòng ban giả; component tự lọc cục bộ.
 */
@Component({
  selector: 'app-mau-value-help',
  imports: [CoreValueHelp, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-value-help.component.html',
})
export class MauValueHelpComponent {
  protected readonly phongBan = PHONG_BAN_MAU;
  protected readonly mot = signal<string | null>(null);
  protected readonly timMot = signal('');
  protected readonly nhieu = signal<string[]>(['KT']);
  protected readonly daChon = signal<string | null>(null);

  protected readonly khoaCua = (o: CoreComboboxOption): string => o.key;
  protected readonly nhanCua = (o: CoreComboboxOption): string => o.label;

  protected readonly cot = computed<readonly CoreValueHelpColumn<CoreComboboxOption>[]>(() => [
    {
      id: 'ten',
      header: 'Tên phòng ban',
      value: (o) => o.label,
      rowHeader: true,
    },
    {
      id: 'ma',
      header: 'Mã',
      value: (o) => o.key,
    },
    {
      id: 'khoi',
      header: 'Khối',
      value: (o) => o.group,
    },
  ]);
}
