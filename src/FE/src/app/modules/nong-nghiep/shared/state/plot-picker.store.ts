import { Injectable, computed, signal } from '@angular/core';
import type { Subscription } from 'rxjs';

import {
  PLOT_CHOICE_PAGE_SIZE,
  type PlotChoice,
  type PlotChoiceLoader,
} from '../models/plot-choice.model';

/** Hai mục của `Segmented` (spec màn 52, C7): vườn chọn được và vườn không chọn được kèm lý do. */
export type PlotPickerMode = 'selectable' | 'blocked';

/** Ô tìm cắt ở trần của card (100 ký tự). */
const SEARCH_MAX = 100;

/** Việc mở hộp: nguồn vườn, tập đang chọn (đánh dấu sẵn), và nơi nhận lựa chọn. */
export interface PlotPickerConfig {
  readonly loader: PlotChoiceLoader;
  /** Vườn đã chọn từ trước — đánh dấu sẵn; [Chọn] trả LẠI cả tập (thay toàn bộ, card `seasons.md` §7). */
  readonly initial: readonly PlotChoice[];
  /** [Chọn] đưa lựa chọn vào form của màn gọi, không gọi máy chủ (C7). */
  readonly picked: (selected: readonly PlotChoice[]) => void;
}

/**
 * Hộp chọn nhiều vườn (spec màn 52, C7) — VIẾT MỘT LẦN cho mọi nơi dùng: màn gọi cấp store ở `providers` và đưa nguồn
 * (`loader`) vào `open`. Dữ liệu là một trang tối đa 200 vườn của máy chủ (ô tìm gửi `search`); lựa chọn giữ theo `plotId` và
 * sống qua các lần tìm, đổi chế độ. `ValueHelp` không có mục xám nên vườn không chọn được là bảng chỉ đọc ở chế độ riêng.
 * Số "Không chọn được (n)" đọc một lần lúc mở (tổng của nhóm, không theo ô tìm).
 */
@Injectable()
export class PlotPickerStore {
  private config: PlotPickerConfig | null = null;
  private loadSub: Subscription | null = null;
  private countSub: Subscription | null = null;

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _mode = signal<PlotPickerMode>('selectable');
  readonly mode = this._mode.asReadonly();
  private readonly _search = signal('');
  readonly search = this._search.asReadonly();
  private readonly _items = signal<readonly PlotChoice[]>([]);
  readonly items = this._items.asReadonly();
  private readonly _total = signal(0);
  readonly total = this._total.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _loadFailed = signal(false);
  readonly loadFailed = this._loadFailed.asReadonly();
  private readonly _blockedCount = signal(0);
  /** Số vườn không chọn được của nhóm — chữ của mục thứ hai của `Segmented`. */
  readonly blockedCount = this._blockedCount.asReadonly();
  private readonly _selectableCount = signal(0);
  private readonly _selected = signal<ReadonlyMap<string, PlotChoice>>(new Map());
  /** Khoá `plotId` đã chọn, theo thứ tự chọn. */
  readonly selectedKeys = computed(() => [...this._selected().keys()]);
  readonly selectedCount = computed(() => this._selected().size);
  /** [Chọn] vô hiệu khi chọn 0 (C7). */
  readonly canSubmit = computed(() => this._selected().size > 0);
  /** Nhóm không có vườn nào (cả hai chế độ): `EmptyState` gọn "Nhóm chưa có vườn nào để chọn." */
  readonly groupEmpty = computed(
    () =>
      !this._loading() &&
      !this._loadFailed() &&
      this._search().trim() === '' &&
      this._items().length === 0 &&
      this._total() === 0 &&
      this._blockedCount() === 0 &&
      this._selectableCount() === 0,
  );

  openFor(config: PlotPickerConfig): void {
    this.config = config;
    this._mode.set('selectable');
    this._search.set('');
    this._items.set([]);
    this._total.set(0);
    this._blockedCount.set(0);
    this._selectableCount.set(0);
    this._loadFailed.set(false);
    this._selected.set(new Map(config.initial.map((p) => [p.plotId, p])));
    this._open.set(true);
    this.load();
    this.loadBlockedCount();
  }

  close(): void {
    this.loadSub?.unsubscribe();
    this.countSub?.unsubscribe();
    this._loading.set(false);
    this._open.set(false);
  }

  setMode(mode: PlotPickerMode): void {
    if (mode === this._mode()) return;
    this._mode.set(mode);
    this.load();
  }

  setSearch(text: string): void {
    const next = text.slice(0, SEARCH_MAX);
    if (next === this._search()) return;
    this._search.set(next);
    this.load();
  }

  /** `ValueHelp` phát tập khoá; vườn mới đến từ trang đang hiện, vườn cũ giữ từ lần chọn trước. */
  setSelected(keys: readonly string[]): void {
    if (this._mode() !== 'selectable') return;
    const known = new Map<string, PlotChoice>();
    for (const p of this._items()) known.set(p.plotId, p);
    const next = new Map<string, PlotChoice>();
    for (const key of keys) {
      const p = known.get(key) ?? this._selected().get(key);
      if (p) next.set(key, p);
    }
    this._selected.set(next);
  }

  clearSelection(): void {
    this._selected.set(new Map());
  }

  reload(): void {
    this.load();
    this.loadBlockedCount();
  }

  /** [Chọn]: đưa tập đã chọn về màn gọi rồi đóng hộp. */
  submit(): void {
    if (!this.canSubmit() || this.config === null) return;
    const picked = [...this._selected().values()];
    const hook = this.config.picked;
    this.close();
    hook(picked);
  }

  private load(): void {
    const config = this.config;
    if (config === null) return;
    this.loadSub?.unsubscribe();
    this._loading.set(true);
    this._loadFailed.set(false);
    this.loadSub = config
      .loader({
        search: this._search(),
        selectable: this._mode() === 'selectable',
        page: 1,
        pageSize: PLOT_CHOICE_PAGE_SIZE,
      })
      .subscribe({
        next: (page) => {
          this._items.set(page.items);
          this._total.set(page.totalCount);
          if (this._mode() === 'selectable' && this._search().trim() === '') {
            this._selectableCount.set(page.totalCount);
          }
          this._loading.set(false);
        },
        error: () => {
          this._items.set([]);
          this._total.set(0);
          this._loading.set(false);
          this._loadFailed.set(true);
        },
      });
  }

  private loadBlockedCount(): void {
    const config = this.config;
    if (config === null) return;
    this.countSub?.unsubscribe();
    this.countSub = config
      .loader({ search: '', selectable: false, page: 1, pageSize: 1 })
      .subscribe({
        next: (page) => this._blockedCount.set(page.totalCount),
        error: () => this._blockedCount.set(0),
      });
  }
}
