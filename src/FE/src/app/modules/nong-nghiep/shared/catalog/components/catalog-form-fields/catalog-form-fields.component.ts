import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { type AbstractControl, FormArray } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import type { CoreComboboxOption } from '../../../../../../shared/components/combobox/public-api';
import {
  CoreGrid,
  type CoreResponsiveSpan,
  type CoreSpanValue,
} from '../../../../../../shared/components/layout/public-api';
import type { AttachedFile } from '../../../models/file-attachment.model';
import { FileAttachmentsComponent } from '../../../components/file-attachments/file-attachments.component';
import { RepeatRowsComponent } from '../../../components/repeat-rows/repeat-rows.component';
import type { CatalogForm } from '../../models/catalog-form.model';
import type {
  CatalogFieldDef,
  CatalogFormMode,
  CatalogRowsDef,
  CatalogSectionDef,
} from '../../models/catalog-screen.model';
import { CatalogFieldComponent } from '../catalog-field/catalog-field.component';

/** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md); ba cột cho phần thời gian. */
const HALF: CoreResponsiveSpan = { base: 'full', sm: 6 };
const THIRD: CoreResponsiveSpan = { base: 'full', sm: 4 };

/**
 * Nội dung MỘT phần của form danh mục (spec màn 44, K3–K6): lưới các ô, khối dòng lặp, khối tệp đính kèm — theo
 * `CatalogSectionDef`. Dùng cho cả hộp (một phần không tiêu đề) lẫn trang riêng (mỗi phần một `core-object-page-section`,
 * bọc ngoài bởi trang). Dumb: nhận form và hàm tra câu lỗi, phát việc thêm, xoá dòng và đổi tệp; không biết store.
 */
@Component({
  selector: 'app-catalog-form-fields',
  imports: [
    TranslatePipe,
    CoreGrid,
    CatalogFieldComponent,
    FileAttachmentsComponent,
    RepeatRowsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-form-fields.component.html',
  styleUrl: './catalog-form-fields.component.scss',
})
export class CatalogFormFieldsComponent {
  readonly section = input.required<CatalogSectionDef>();
  readonly mode = input.required<CatalogFormMode>();
  readonly form = input.required<CatalogForm>();
  /** Tra câu lỗi đang hiện của một ô theo đường dẫn control (`name`, `stages.0.name`). */
  readonly errorOf = input.required<(path: string) => string | null>();
  readonly options = input<Partial<Record<string, readonly CoreComboboxOption[]>>>({});
  /**
   * Danh sách của ô `combobox` trong dòng lặp theo (khoá khối, số dòng, khoá ô) — hàm của store, vì danh sách phụ thuộc giá
   * trị các dòng khác và ô cha cùng dòng.
   */
  readonly rowOptions = input<
    (rowsKey: string, index: number, fieldKey: string) => readonly CoreComboboxOption[]
  >(() => []);
  readonly files = input<Partial<Record<string, readonly AttachedFile[]>>>({});
  /** Chữ của các ô `derived` theo khoá ô. */
  readonly derived = input<Readonly<Record<string, string>>>({});
  /** Tiền tố `id` của ô nhập, để focus và nối nhãn. */
  readonly idPrefix = input('catalog-form');

  readonly rowAdded = output<string>();
  readonly rowRemoved = output<{ readonly key: string; readonly index: number }>();
  readonly filesChanged = output<{
    readonly key: string;
    readonly files: readonly AttachedFile[];
  }>();

  private readonly translate = inject(TranslateService);

  protected readonly visibleFields = computed(() =>
    (this.section().fields ?? []).filter((f) => f.mode === undefined || f.mode === this.mode()),
  );
  protected readonly rows = computed<CatalogRowsDef | null>(() => {
    const r = this.section().rows;
    return r && (r.mode === undefined || r.mode === this.mode()) ? r : null;
  });
  protected readonly rowsArray = computed<FormArray | null>(() => {
    const r = this.rows();
    const a = r ? this.form().get(r.key) : null;
    return a instanceof FormArray ? a : null;
  });

  protected control(key: string): AbstractControl {
    return this.form().get(key) as AbstractControl;
  }

  /** Ô chỉ đọc ở form Sửa (`readonlyInEdit`): control đã khoá nhưng không phải vì thiếu ô cha. */
  protected readonlyField(f: CatalogFieldDef): boolean {
    return f.readonlyInEdit === true && this.mode() === 'edit';
  }

  protected spanOf(f: CatalogFieldDef): CoreSpanValue | CoreResponsiveSpan {
    if (this.section().thirds) return THIRD;
    return f.span === 'full' ? 'full' : HALF;
  }

  /** Ô trong một dòng lặp: ba ô thành ba cột, còn lại hai cột (một cột khi hẹp). */
  protected rowSpan(r: CatalogRowsDef): CoreResponsiveSpan {
    return r.fields.length === 3 ? THIRD : HALF;
  }

  /** Ô của dòng chiếm cả hàng khi khai `span: 'full'`, còn lại theo số ô của dòng. */
  protected rowFieldSpan(
    r: CatalogRowsDef,
    f: CatalogFieldDef,
  ): CoreSpanValue | CoreResponsiveSpan {
    return f.span === 'full' ? 'full' : this.rowSpan(r);
  }

  protected rowControl(row: AbstractControl, key: string): AbstractControl {
    return row.get(key) as AbstractControl;
  }

  protected parentLabel(f: CatalogFieldDef): string {
    return f.parentLabelKey
      ? (this.translate.instant(f.parentLabelKey) as string).toLocaleLowerCase('vi')
      : '';
  }
}
