import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreCheckbox } from '../../../../../../shared/components/checkbox/public-api';
import {
  CoreCombobox,
  type CoreComboboxOption,
} from '../../../../../../shared/components/combobox/public-api';
import {
  CoreFormField,
  CoreInput,
} from '../../../../../../shared/components/form-field/public-api';
import {
  CoreSpan,
  type CoreResponsiveSpan,
  type CoreSpanValue,
} from '../../../../../../shared/components/layout/public-api';
import type { CatalogFieldDef } from '../../models/catalog-screen.model';

/**
 * MỘT ô của form danh mục (spec màn 44, K3, K7), vẽ theo `CatalogFieldDef`: chữ một dòng, nhiều dòng kèm bộ đếm, danh sách cố
 * định (`select` gốc), danh sách theo dữ liệu (`Combobox`, một hay nhiều giá trị), số nguyên, ô tick, ô chỉ đọc suy ra. Dumb: nhận control, câu lỗi, danh sách; không
 * biết form, store hay cấu hình của cả màn. Phần tử gốc là chính `core-form-field` để `coreSpan` xếp đúng ô của `core-grid`.
 */
@Component({
  selector: 'app-catalog-field',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCheckbox,
    CoreCombobox,
    CoreFormField,
    CoreInput,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-field.component.html',
  styleUrl: './catalog-field.component.scss',
})
export class CatalogFieldComponent {
  readonly def = input.required<CatalogFieldDef>();
  readonly control = input.required<AbstractControl>();
  /** `id` của ô nhập — để focus và nối nhãn. */
  readonly inputId = input.required<string>();
  /** Câu lỗi đang hiện dưới ô, `null` là không có. */
  readonly error = input<string | null>(null);
  /** Danh sách của `Combobox`; ô khác bỏ qua. */
  readonly options = input<readonly CoreComboboxOption[]>([]);
  readonly span = input<CoreSpanValue | CoreResponsiveSpan>('full');
  /** Nhãn của ô cha đã dịch — câu "Chọn {{truongCha}} trước." của ô phụ thuộc. */
  readonly parentLabel = input<string>('');
  /** Ô chỉ đọc ở form Sửa: không hiện câu "Chọn … trước." dù control đã khoá. */
  readonly readonlyField = input(false);
  /** Chữ của ô `derived` (suy ra từ bản ghi đang chọn ở ô khác). */
  readonly derivedText = input<string>('');
}
