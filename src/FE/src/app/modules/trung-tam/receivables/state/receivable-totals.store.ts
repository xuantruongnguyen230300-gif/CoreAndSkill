import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import type { PageQuery } from '../../../../core/http/paged.model';
import type { ReceivableTotals } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';

/** Ba chỗ của dải tổng: lần đầu chưa có số, có số (kể cả khi đang tải lại), hay tải hỏng. */
export type TotalsView = 'loading' | 'ready' | 'error';

/**
 * Dải tổng của màn Học phí: ba số của TOÀN BỘ khoản khớp từ khoá và bộ lọc, mọi trang, do máy chủ tính (HP-AC-04.5). Trang
 * gọi `load` mỗi lần danh sách tải — cùng truy vấn, cùng lượt tải lại sau một thao tác — nên hai nơi luôn đồng bộ. Request
 * mới HUỶ request cũ (`switchMap`, fe-api-client.md §6.1); các lần sau lần đầu GIỮ số cũ tới khi số mới về (spec, mục
 * *Trạng thái*). Cấp ở `providers` của trang, cùng `ListStateStore` — chết cùng màn.
 */
@Injectable()
export class ReceivableTotalsStore {
  private readonly service = inject(ReceivablesService);

  private readonly _totals = signal<ReceivableTotals | null>(null);
  readonly totals = this._totals.asReadonly();
  private readonly _view = signal<TotalsView>('loading');
  readonly view = this._view.asReadonly();

  private readonly request$ = new Subject<Pick<PageQuery, 'searchText' | 'filters'>>();

  constructor() {
    this.request$
      .pipe(
        tap(() => {
          // Chưa có số nào, hay vừa lỗi (Thử lại) thì thanh giữ chỗ; có rồi thì giữ số cũ, chỉ đổi khi số mới về.
          if (this._totals() === null || this._view() === 'error') this._view.set('loading');
        }),
        // `catchError` TRONG `switchMap`: một lần lỗi không làm `Subject` complete.
        switchMap((q) =>
          this.service.totals(q).pipe(
            map((t): ReceivableTotals | null => t),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((t) => {
        if (t === null) {
          this._view.set('error');
          return;
        }
        this._totals.set(t);
        this._view.set('ready');
      });
  }

  /** Tải ba tổng theo từ khoá và bộ lọc của truy vấn danh sách đang chạy. */
  load(q: Pick<PageQuery, 'searchText' | 'filters'>): void {
    this.request$.next({ searchText: q.searchText, filters: q.filters });
  }
}
