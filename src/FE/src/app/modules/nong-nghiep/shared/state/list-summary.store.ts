import { Injectable, signal } from '@angular/core';
import { type Observable, Subscription } from 'rxjs';

import type { CoreCardState } from '../../../../shared/components/card/public-api';
import type { PageQuery } from '../../../../core/http/paged.model';

/**
 * Dải tổng của một màn danh sách (spec màn 52, C2): số do máy chủ tính trên TOÀN BỘ bản ghi khớp bộ lọc. Nhận từ khoá và bộ lọc
 * của truy vấn (không trang, không sắp xếp). Lần đầu `loading`; các lần sau GIỮ số cũ tới khi số mới về (`state` vẫn `ready`);
 * hỏng thì `error` kèm nút thử lại ở dải. Lượt tải cũ bị huỷ khi lượt mới đã đi. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ListSummaryStore<S> {
  private loader: ((query: PageQuery) => Observable<S>) | null = null;
  private sub: Subscription | null = null;
  private last: PageQuery | null = null;

  private readonly _value = signal<S | null>(null);
  readonly value = this._value.asReadonly();
  private readonly _state = signal<CoreCardState>('loading');
  readonly state = this._state.asReadonly();

  connect(loader: (query: PageQuery) => Observable<S>): void {
    this.loader = loader;
  }

  /** Tải theo từ khoá và bộ lọc; truy vấn y hệt lần trước thì thôi (đổi trang, đổi sắp xếp không đổi số). */
  load(query: Pick<PageQuery, 'searchText' | 'filters'>): void {
    const next: PageQuery = { page: 1, pageSize: 1, ...query };
    if (this.last !== null && sameScope(this.last, next) && this._state() !== 'error') return;
    this.last = next;
    this.run(next);
  }

  /** Nút thử lại, hay sau một thao tác ghi làm đổi số (Khởi chạy, Huỷ). */
  reload(): void {
    if (this.last !== null) this.run(this.last);
  }

  private run(query: PageQuery): void {
    if (this.loader === null) return;
    this.sub?.unsubscribe();
    if (this._value() === null) this._state.set('loading');
    this.sub = this.loader(query).subscribe({
      next: (v) => {
        this._value.set(v);
        this._state.set('ready');
      },
      error: () => this._state.set('error'),
    });
  }
}

function sameScope(a: PageQuery, b: PageQuery): boolean {
  return (
    (a.searchText ?? '') === (b.searchText ?? '') &&
    JSON.stringify(a.filters ?? {}) === JSON.stringify(b.filters ?? {})
  );
}
