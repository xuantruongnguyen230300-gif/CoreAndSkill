import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import {
  CoreValueHelp,
  type CoreValueHelpColumn,
} from '../../../../../shared/components/value-help/public-api';
import { libraryValueHelpTexts } from '../library-dialog/library-value-help-texts';

/**
 * Hộp chọn nhiều bản ghi từ một danh sách đã tải (K10): `Dialog` cỡ `lg`, thân `ValueHelp` chọn nhiều, tìm tại chỗ theo mọi
 * cột, dòng "Đã chọn n", "Bỏ chọn tất cả"; chân [Huỷ] · [nút thêm] (primary, vô hiệu khi chọn 0). Dùng cho *Chọn nhóm câu
 * hỏi*, *Chọn câu hỏi* của bộ câu hỏi và *Chọn nông hộ* của kế hoạch kiểm soát. Dumb: nhận danh sách và trạng thái qua
 * `input()`; xác nhận phát các bản ghi đã chọn THEO THỨ TỰ CHỌN (khoá trong `values` của `ValueHelp`, thứ tự bấm). Không gọi máy
 * chủ: [Thêm] đưa lựa chọn vào form của màn, chưa lưu gì. Lỗi tải → `EmptyState` lỗi kèm "Thử lại"; không còn gì để chọn →
 * `EmptyState` cỡ gọn, không nút.
 */
@Component({
  selector: 'app-pick-dialog',
  imports: [TranslatePipe, CoreButton, CoreDialogHost, CoreEmptyState, CoreValueHelp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pick-dialog.component.html',
})
export class PickDialogComponent<T> {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  /** Tên truy cập của bảng, đã dịch. */
  readonly caption = input.required<string>();
  readonly confirmLabel = input.required<string>();
  /** Câu khi không còn gì để chọn, đã dịch. */
  readonly emptyText = input.required<string>();
  /** Câu khi tải hỏng, đã dịch. */
  readonly errorText = input.required<string>();
  readonly items = input<readonly T[]>([]);
  readonly columns = input.required<readonly CoreValueHelpColumn<T>[]>();
  readonly itemKey = input.required<(item: T) => string>();
  readonly itemLabel = input.required<(item: T) => string>();
  readonly loading = input(false);
  readonly failed = input(false);

  readonly confirmed = output<readonly T[]>();
  readonly cancelled = output<void>();
  readonly retry = output<void>();

  private readonly translate = inject(TranslateService);
  protected readonly selected = signal<string[]>([]);
  protected readonly texts = computed(() => {
    this.open();
    return libraryValueHelpTexts(this.translate);
  });
  protected readonly empty = computed(() => !this.loading() && this.items().length === 0);

  constructor() {
    // Mỗi lần mở là một lượt chọn mới: không giữ lựa chọn của lần trước.
    effect(() => {
      if (this.open()) untracked(() => this.selected.set([]));
    });
  }

  protected submit(): void {
    const byKey = new Map(this.items().map((item) => [this.itemKey()(item), item]));
    const picked = this.selected()
      .map((key) => byKey.get(key))
      .filter((item): item is T => item !== undefined);
    if (picked.length > 0) this.confirmed.emit(picked);
  }
}
