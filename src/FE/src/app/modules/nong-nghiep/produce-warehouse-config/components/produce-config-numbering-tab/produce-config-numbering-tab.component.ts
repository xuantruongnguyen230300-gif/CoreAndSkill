import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import {
  SEPARATOR_OPTIONS,
  WAREHOUSE_DOC_TYPES,
  type WarehouseDocType,
} from '../../../material-warehouse-config/models/warehouse-config.model';
import { PRODUCE_DIGIT_OPTIONS } from '../../models/produce-config.model';
import type { ProduceConfigStore } from '../../state/produce-config.store';

/**
 * Tab *Sinh mã tự động* của trang Cấu hình kho nông sản (spec màn 70, `NSCH-US-02`): như vật tư với bốn khác biệt — mã kho và mã phiếu
 * KHÔNG có ô "Độ dài tối đa"; "Số chữ số" chỉ ba giá trị 3, 4, 5; khối bốn dòng cố định (`PNK001`, `PXK001`, `PDCK001`, `PKK001`). Kho
 * công ty là Kho ảo thì mục Mã kho vô hiệu kèm hướng dẫn (không ẩn — `NSCH-AC-02.7`). Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-produce-config-numbering-tab',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCheckbox,
    CoreFormField,
    CoreInput,
    CoreGrid,
    CoreSpan,
    CoreRadio,
    CoreRadioGroup,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './produce-config-numbering-tab.component.html',
  styleUrl: '../../../material-warehouse-config/components/warehouse-config-tab.scss',
})
export class ProduceConfigNumberingTab {
  readonly store = input.required<ProduceConfigStore>();
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };
  protected readonly digitOptions = PRODUCE_DIGIT_OPTIONS;
  protected readonly separators = SEPARATOR_OPTIONS;
  protected readonly docTypes = WAREHOUSE_DOC_TYPES;

  protected docName(type: WarehouseDocType): string {
    return this.store().docTypeName(type);
  }
}
