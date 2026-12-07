import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import type { HomeBlockView, HomeOverview } from '../models/home.model';
import { HomeService } from '../services/home.service';
import { canGoNext, canGoPrev, currentMonth, shiftMonth } from './home-month';

/**
 * Mọi khối "theo tháng" của trang chủ doanh thu — năm thẻ số liệu và bốn biểu đồ — đọc một lời gọi `reports/overview`
 * cho tháng đang chọn (TC-BR-02: một nguồn, các khối của cùng một tháng không lệch nhau). Tháng đang chọn là trạng thái
 * của màn, không nằm trên URL (spec 43: chỉ có chọn tháng, không bộ lọc). Request mới HUỶ request cũ (`switchMap`,
 * fe-api-client.md §6.1) nên bấm tháng liên tiếp chỉ áp kết quả của tháng CUỐI (TC-AC-02.2, TC-AC-02.5). Lần đầu và sau
 * lỗi hiện giữ chỗ (`loading`); các lần đổi tháng sau đó GIỮ số cũ, `busy` bật tới khi số mới về, rồi cả lô đổi cùng
 * lúc. Lỗi giữ nguyên tháng đang chọn. Cấp ở `providers` của trang — chết cùng màn.
 */
@Injectable()
export class HomeOverviewStore {
  private readonly service = inject(HomeService);

  /** Hôm nay — căn của dải 24 tháng. */
  readonly today = coreTodayIso();

  private readonly _month = signal(currentMonth(this.today));
  /** Ngày đầu tháng đang chọn; đổi NGAY khi bấm, không chờ số về. */
  readonly month = this._month.asReadonly();
  private readonly _overview = signal<HomeOverview | null>(null);
  readonly overview = this._overview.asReadonly();
  private readonly _view = signal<HomeBlockView>('loading');
  readonly view = this._view.asReadonly();
  private readonly _busy = signal(false);
  /** Đang tải lại tháng khác trong khi vẫn hiện số cũ (làm mờ, `aria-busy`). */
  readonly busy = this._busy.asReadonly();

  private readonly request$ = new Subject<string>();

  constructor() {
    this.request$
      .pipe(
        tap(() => {
          // Chưa có số nào, hay vừa lỗi (Thử lại) thì giữ chỗ; có rồi thì giữ số cũ, chỉ đổi khi số mới về.
          if (this._overview() === null || this._view() === 'error') {
            this._view.set('loading');
            this._busy.set(false);
          } else {
            this._busy.set(true);
          }
        }),
        // `catchError` TRONG `switchMap`: một lần lỗi không làm `Subject` complete.
        switchMap((month) =>
          this.service.overview(month).pipe(
            map((o): HomeOverview | null => o),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((o) => {
        this._busy.set(false);
        if (o === null) {
          this._view.set('error');
          return;
        }
        this._overview.set(o);
        this._view.set('ready');
      });
  }

  /** Tải lần đầu cho tháng đang chọn. */
  load(): void {
    this.request$.next(this._month());
  }

  readonly canPrev = computed(() => canGoPrev(this._month(), this.today));
  readonly canNext = computed(() => canGoNext(this._month(), this.today));

  /** "Tháng trước": không làm gì ở tháng cũ nhất (TC-AC-02.3). */
  prev(): void {
    if (this.canPrev()) this.select(shiftMonth(this._month(), -1));
  }

  /** "Tháng sau": không làm gì ở tháng hiện tại (TC-AC-02.4). */
  next(): void {
    if (this.canNext()) this.select(shiftMonth(this._month(), 1));
  }

  /** Thử lại với đúng tháng đang chọn — cả lô, vì mọi khối cùng một lời gọi. */
  retry(): void {
    this.request$.next(this._month());
  }

  private select(month: string): void {
    this._month.set(month);
    this.request$.next(month);
  }
}
