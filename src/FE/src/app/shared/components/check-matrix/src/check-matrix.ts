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
import {
  applyBulk,
  bulkState,
  entriesOfColumn,
  entriesOfGroups,
  entriesOfRows,
  isChanged,
  ownLockReason,
  toggleCell,
} from './check-matrix-logic';
import type {
  CheckMatrixAnnouncement,
  CheckMatrixBulkState,
  CheckMatrixCell,
  CheckMatrixColumn,
  CheckMatrixEntry,
  CheckMatrixGroup,
  CheckMatrixRow,
} from './check-matrix.types';

/** Một ô tổng đã tính xong cho template: trạng thái, lý do khoá (`null` là bấm được), phạm vi ô và nhãn đọc lên. */
interface BulkView {
  readonly state: CheckMatrixBulkState;
  readonly lock: string | null;
  readonly entries: readonly CheckMatrixEntry[];
  readonly scope: string;
}

/**
 * Bảng ô đánh dấu hai chiều (Design/Components/CheckMatrix.md): hàng gom theo nhóm, cột chung cộng cột "Khác" cho ô
 * riêng của từng hàng. Component **dumb**: không gọi API, không biết ô nghĩa là gì — nơi dùng dựng `groups`, đọc `value`
 * khi lưu. `<table>` gốc, không `role="grid"`; mỗi ô là một điểm dừng `Tab`. Ô tổng ("chọn tất cả") ở góc bảng, đầu mỗi
 * cột chung, đầu mỗi nhóm và mỗi hàng: bật hay tắt mọi ô đổi được trong phạm vi của nó, tôn trọng ô khoá và cột bắt buộc.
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
  /** Ô tổng ở đầu bảng chỉ có khi có hàng để tác động: lúc tải lần đầu, rỗng hay lỗi, đầu bảng chỉ có chữ. */
  protected readonly hienOTong = computed(() => this.groups().length > 0 && !this.errorTemplate());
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

  /** Ô của cả bảng, của một cột chung, của một hàng, của một nhóm — phạm vi của bốn kiểu ô tổng. */
  protected readonly allEntries = computed(() => entriesOfGroups(this.groups()));
  protected columnEntries(columnKey: string): readonly CheckMatrixEntry[] {
    return entriesOfColumn(this.groups(), columnKey);
  }
  protected rowEntries(row: CheckMatrixRow): readonly CheckMatrixEntry[] {
    return entriesOfRows([row]);
  }
  protected groupEntries(group: CheckMatrixGroup): readonly CheckMatrixEntry[] {
    return entriesOfRows(group.rows);
  }

  /**
   * Dựng một ô tổng. Khoá theo thứ tự như ô thường: chỉ đọc cả bảng, đang tải (cả lần đầu), rồi không còn ô nào đổi được.
   * `none` mà chưa đang tải thì không có ô nào trong phạm vi bấm được (hay bảng rỗng).
   */
  protected bulk(
    entries: readonly CheckMatrixEntry[],
    scope: string,
    dangTaiLai: string,
    khongDoiDuoc: string,
  ): BulkView {
    const state = bulkState(entries, this.valueSet(), this.requiredColumn());
    let lock: string | null = null;
    if (this.readonly()) lock = this.readonlyReason() ?? '';
    else if (this.loading()) lock = dangTaiLai;
    else if (state === 'none') lock = khongDoiDuoc;
    return { state, lock, entries, scope };
  }

  protected onBulk(view: BulkView): void {
    if (view.lock !== null) return;
    const kq = applyBulk(view.entries, this.value(), this.requiredColumn());
    if (kq.count === 0) return;
    this.value.set(kq.value);
    this.announcement.set({
      kind: kq.on ? 'chonNhieu' : 'boNhieu',
      phamVi: view.scope,
      soO: kq.count,
    });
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
