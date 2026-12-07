import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan, type CoreResponsiveSpan } from '../../../../../shared/components/layout/public-api';
import type { WarehouseConfigStore } from '../../state/warehouse-config.store';

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));

/**
 * Tab *Nghiệp vụ* của trang Cấu hình kho nguyên vật liệu (spec màn 62). Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form
 * của `WarehouseConfigStore` (`[formGroup]` trỏ cùng một nhóm điều khiển). Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-warehouse-config-business-tab',
  imports: [ReactiveFormsModule, TranslatePipe, CoreCard, CoreCheckbox, CoreFormField, CoreInput, CoreGrid, CoreSpan],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-config-business-tab.component.html',
  styleUrl: '../warehouse-config-tab.scss',
})
export class WarehouseConfigBusinessTab {
  readonly store = input.required<WarehouseConfigStore>();
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly days = DAYS;
  protected readonly months = MONTHS;

  protected lockedHint(name: 'trackByLot' | 'trackBySeason'): boolean {
    return this.store().locked().has(name);
  }
}
