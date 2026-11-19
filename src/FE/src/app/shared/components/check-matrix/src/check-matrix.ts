import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  input,
  isDevMode,
  model,
  signal,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreBusyIndicator } from '../../busy-indicator/public-api';
import { CoreCheckbox } from '../../checkbox/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { isChanged, ownLockReason, toggleCell } from './check-matrix-logic';
import type {
  CheckMatrixAnnouncement,
  CheckMatrixCell,
  CheckMatrixColumn,
  CheckMatrixGroup,
  CheckMatrixRow,
} from './check-matrix.types';

/**
 * Bảng ô đánh dấu hai chiều (Design/Components/CheckMatrix.md): hàng gom theo nhóm, cột chung cộng cột "Khác" cho ô
 * riêng của từng hàng. Component **dumb**: không gọi API, không biết ô nghĩa là gì — nơi dùng dựng `groups`, đọc `value`
 * khi lưu. `<table>` gốc, không `role="grid"`; mỗi ô là một điểm dừng `Tab`.
 */
@Component({
  selector: 'core-check-matrix',
  imports: [NgTemplateOutlet, TranslatePipe, CoreBusyIndicator, CoreCheckbox, CoreTooltip],
  templateUrl: './check-matrix.html',
  styleUrl: './check-matrix.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-check-matrix', '[attr.data-loading]': 'loading() || null' },
})
export class CoreCheckMatrix {
  /** Tên bảng: `<caption>` và tên vùng cuộn. */
  readonly label = input.required<string>();
  /** Tiêu đề cột đầu. */
  readonly rowHeaderLabel = input.required<string>();
  readonly columns = input.required<readonly CheckMatrixColumn[]>();
  /** Tiêu đề cột "Khác"; rỗng mà có hàng mang ô riêng thì bản dev báo lỗi. */
  readonly extraColumnLabel = input('');
  readonly groups = input.required<readonly CheckMatrixGroup[]>();
  /** Khoá các ô đang bật. */
  readonly value = model<readonly string[]>([]);
  /** Khoá cột bắt buộc: bật một ô thì tự bật ô cột này cùng hàng; tắt ô cột này thì tắt cả hàng. `null`: các ô độc lập. */
  readonly requiredColumn = input<string | null>(null);
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly readonlyReason = input<string | null>(null);
  readonly loading = input(false, { transform: booleanAttribute });
  /** Khoá các ô tô viền lỗi. */
  readonly invalid = input<readonly string[]>([]);
  readonly emptyTemplate = input<TemplateRef<unknown> | null>(null);
  readonly errorTemplate = input<TemplateRef<unknown> | null>(null);

  protected readonly announcement = signal<CheckMatrixAnnouncement | null>(null);
  private readonly valueSet = computed(() => new Set(this.value()));
  private readonly invalidSet = computed(() => new Set(this.invalid()));

  protected readonly hasExtras = computed(() =>
    this.groups().some((g) => g.rows.some((r) => r.extras.length > 0)),
  );
  protected readonly colCount = computed(
    () => 1 + this.columns().length + (this.hasExtras() ? 1 : 0),
  );
  /** Chưa có `groups` mà đang tải: thân trống dưới chỉ báo bận. Đã có thì giữ hàng cũ, mờ, khoá ô. */
  protected readonly firstLoad = computed(() => this.loading() && this.groups().length === 0);
  protected readonly reloading = computed(() => this.loading() && this.groups().length > 0);

  constructor() {
    if (isDevMode()) {
      effect(() => {
        if (this.hasExtras() && !this.extraColumnLabel()) {
          console.error('CheckMatrix: có ô riêng mà thiếu `extraColumnLabel`.');
        }
        if (this.readonly() && !this.readonlyReason()) {
          console.error('CheckMatrix: `readonly` mà thiếu `readonlyReason`.');
        }
      });
    }
  }

  protected isOn(cell: CheckMatrixCell): boolean {
    return this.valueSet().has(cell.key);
  }

  protected changed(cell: CheckMatrixCell): boolean {
    return isChanged(cell, this.valueSet());
  }

  protected isInvalid(cell: CheckMatrixCell): boolean {
    return this.invalidSet().has(cell.key);
  }

  /** Lý do ô không đổi được, theo thứ tự: chính ô (hay ô khoá cùng hàng), chỉ đọc cả bảng, đang tải lại; `null` là đổi được. */
  protected lock(row: CheckMatrixRow, cell: CheckMatrixCell, dangTaiLai: string): string | null {
    const rieng = ownLockReason(row, cell, this.valueSet(), this.requiredColumn());
    if (rieng) return rieng;
    if (this.readonly()) return this.readonlyReason() ?? '';
    return this.reloading() ? dangTaiLai : null;
  }

  protected onToggle(row: CheckMatrixRow, cell: CheckMatrixCell, dangTaiLai: string): void {
    if (this.lock(row, cell, dangTaiLai) !== null) return;
    const kq = toggleCell(row, cell, this.value(), this.requiredColumn(), this.columns());
    this.value.set(kq.value);
    this.announcement.set(kq.announcement);
  }
}
