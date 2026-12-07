import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import type { ProduceConfigStore } from '../../state/produce-config.store';

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1));

/**
 * Tab *Nghiệp vụ* của trang Cấu hình kho nông sản (spec màn 70, `NSCH-US-03`): năm thẻ xếp dọc — ngày bắt đầu năm tài chính, xuất âm,
 * theo dõi kho theo mùa vụ (KHÔNG có "xuất âm theo mùa vụ"), lô và hạn bảo quản, và mục riêng nông sản *Phân loại sản phẩm*. Ô là
 * Checkbox, không Switch. Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form của `ProduceConfigStore`. Component dumb.
 */
@Component({
  selector: 'app-produce-config-business-tab',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCard,
    CoreCheckbox,
    CoreFormField,
    CoreInput,
    CoreGrid,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produce-config-business-tab.component.html',
  styleUrl: '../../../material-warehouse-config/components/warehouse-config-tab.scss',
})
export class ProduceConfigBusinessTab {
  readonly store = input.required<ProduceConfigStore>();
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly days = DAYS;
  protected readonly months = MONTHS;

  protected locked(name: 'trackByLot' | 'trackBySeason' | 'trackByGrade'): boolean {
    return this.store().locked().has(name);
  }
}
