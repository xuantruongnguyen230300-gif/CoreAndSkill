import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import type { WarehouseConfigStore } from '../../state/warehouse-config.store';

/**
 * Tab *Kiểu kho* của trang Cấu hình kho nguyên vật liệu (spec màn 62). Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form
 * của `WarehouseConfigStore` (`[formGroup]` trỏ cùng một nhóm điều khiển). Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-warehouse-config-type-tab',
  imports: [ReactiveFormsModule, TranslatePipe, CoreCard, CoreRadio, CoreRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-config-type-tab.component.html',
  styleUrl: '../warehouse-config-tab.scss',
})
export class WarehouseConfigTypeTab {
  readonly store = input.required<WarehouseConfigStore>();
  protected lockedHint(): boolean {
    return this.store().locked().has('companyWarehouseType');
  }
}
