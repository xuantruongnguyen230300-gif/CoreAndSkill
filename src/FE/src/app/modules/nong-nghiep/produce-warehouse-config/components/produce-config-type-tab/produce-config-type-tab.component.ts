import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import type { ProduceConfigStore } from '../../state/produce-config.store';

/**
 * Tab *Kiểu kho* của trang Cấu hình kho nông sản (spec màn 70, `NSCH-US-01`): Kho công ty (vật lý hay ảo), Kho nhóm sản xuất — MỘT công
 * tắc bật tắt (khác vật tư: ở đó là RadioGroup một giá trị) — và Kho nông hộ (chỉ kho ảo, chọn sẵn, chỉ đọc). Tách khỏi trang để mỗi tệp
 * vừa ngưỡng; ô nhập vẫn thuộc form của `ProduceConfigStore`. Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-produce-config-type-tab',
  imports: [ReactiveFormsModule, TranslatePipe, CoreCard, CoreCheckbox, CoreRadio, CoreRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produce-config-type-tab.component.html',
  styleUrl: '../../../material-warehouse-config/components/warehouse-config-tab.scss',
})
export class ProduceConfigTypeTab {
  readonly store = input.required<ProduceConfigStore>();

  protected locked(name: 'companyWarehouseType' | 'useGroupWarehouse'): boolean {
    return this.store().locked().has(name);
  }
}
