import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../../shared/components/dialog-host/dialog.component';
import { datFocusLucMo } from '../../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../../shared/forms/focus-o-sai-dau-tien';
import type { AttachedFile } from '../../../models/file-attachment.model';
import type { CatalogForm } from '../../models/catalog-form.model';
import type { CatalogFormMode, CatalogSectionDef } from '../../models/catalog-screen.model';
import { CatalogFormFieldsComponent } from '../catalog-form-fields/catalog-form-fields.component';

/**
 * Hộp Thêm / Sửa của màn danh mục (spec màn 44, K3): `Dialog` cỡ `md` hay `lg`, thân bọc `<form>` nên Enter trong ô một
 * dòng gửi form; chân [Huỷ] [Lưu và tạo mới] (chỉ hộp Thêm) [Lưu]. Component dumb (ADR-0049 điều 4): không biết store — trang
 * đọc store rồi truyền GIÁ TRỊ qua `input()` và nghe `output()` để gọi hàm của store.
 */
@Component({
  selector: 'app-catalog-form-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreLiveRegion,
    CatalogFormFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-form-dialog.component.html',
  styleUrl: './catalog-form-dialog.component.scss',
})
export class CatalogFormDialogComponent {
  readonly open = input.required<boolean>();
  /** Tiêu đề đã dịch. */
  readonly title = input.required<string>();
  readonly size = input<'md' | 'lg'>('md');
  readonly mode = input.required<CatalogFormMode>();
  readonly sections = input.required<readonly CatalogSectionDef[]>();
  readonly form = input.required<CatalogForm>();
  readonly errorOf = input.required<(path: string) => string | null>();
  readonly options = input<Partial<Record<string, readonly CoreComboboxOption[]>>>({});
  readonly rowOptions = input<
    (rowsKey: string, index: number, fieldKey: string) => readonly CoreComboboxOption[]
  >(() => []);
  readonly files = input<Partial<Record<string, readonly AttachedFile[]>>>({});
  readonly derived = input<Readonly<Record<string, string>>>({});
  /** Có thay đổi chưa lưu — `Esc` chỉ phát `dismissAttempted` khi đúng như vậy. */
  readonly dirty = input(false);
  /** Lỗi không gắn được vào ô — `Alert` `danger` đầu thân. */
  readonly error = input<string | null>(null);
  readonly saving = input(false);
  /** Bản ghi đã cũ: [Lưu] vô hiệu. */
  readonly stale = input(false);
  readonly failedSubmits = input(0);
  /** Tăng khi form được làm trắng sau [Lưu và tạo mới] — đưa focus về ô đầu. */
  readonly focusTick = input(0);
  readonly confirmDiscard = input(false);
  /** Câu đọc lên khi ô con bị xoá vì đổi ô cha. */
  readonly announcement = input('');

  /** [Lưu] (`false`) hay [Lưu và tạo mới] (`true`). */
  readonly submitted = output<boolean>();
  readonly cancelled = output<void>();
  /** `Esc` khi form CHƯA đổi. */
  readonly closed = output<void>();
  /** `Esc` khi form ĐÃ đổi: hộp ở lại, trang quyết hỏi hay đóng. */
  readonly dismissAttempted = output<void>();
  readonly discardConfirmed = output<void>();
  readonly discardCancelled = output<void>();
  readonly rowAdded = output<string>();
  readonly rowRemoved = output<{ readonly key: string; readonly index: number }>();
  readonly filesChanged = output<{
    readonly key: string;
    readonly files: readonly AttachedFile[];
  }>();

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');
  private readonly injector = inject(Injector);

  constructor() {
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên (K3).
    focusOSaiKhiGuiSai(this.failedSubmits, () => this.formEl()?.nativeElement);
    // Sau [Lưu và tạo mới] hộp không mở lại nên không có focus lúc mở — đặt tay vào ô nhập đầu.
    effect(() => {
      if (this.focusTick() === 0) return;
      untracked(() =>
        afterNextRender(
          () => {
            const first = this.formEl()?.nativeElement.querySelector<HTMLElement>(
              'input:not([disabled]):not([type="file"]), textarea:not([disabled]), select:not([disabled])',
            );
            if (first) datFocusLucMo(first);
          },
          { injector: this.injector },
        ),
      );
    });
  }
}
