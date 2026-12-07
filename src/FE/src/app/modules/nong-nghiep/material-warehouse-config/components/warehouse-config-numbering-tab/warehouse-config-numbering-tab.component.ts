import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan, type CoreResponsiveSpan } from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import {
  SEPARATOR_OPTIONS,
  WAREHOUSE_DOC_TYPES,
  type WarehouseDocType,
} from '../../models/warehouse-config.model';
import type { WarehouseConfigStore } from '../../state/warehouse-config.store';

const DIGITS = Array.from({ length: 10 }, (_, i) => String(i + 1));

/**
 * Tab *Sinh mã tự động* của trang Cấu hình kho nguyên vật liệu (spec màn 62). Tách khỏi trang để mỗi tệp vừa ngưỡng; ô nhập vẫn thuộc form
 * của `WarehouseConfigStore` (`[formGroup]` trỏ cùng một nhóm điều khiển). Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-warehouse-config-numbering-tab',
  imports: [ReactiveFormsModule, TranslatePipe, CoreCheckbox, CoreFormField, CoreInput, CoreGrid, CoreSpan, CoreRadio, CoreRadioGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './warehouse-config-numbering-tab.component.html',
  styleUrl: '../warehouse-config-tab.scss',
})
export class WarehouseConfigNumberingTab {
  readonly store = input.required<WarehouseConfigStore>();
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };
  protected readonly digitOptions = DIGITS;
  protected readonly separators = SEPARATOR_OPTIONS;
  protected readonly docTypes = WAREHOUSE_DOC_TYPES;

  protected docName(type: WarehouseDocType): string {
    return this.store().docTypeName(type);
  }
}
