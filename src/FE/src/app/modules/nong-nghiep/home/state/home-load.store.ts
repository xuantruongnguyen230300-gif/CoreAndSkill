import { signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import type { HomeView } from '../models/home.model';

/**
 * Gốc của hai store trang chủ (dashboard đơn vị, trang Nông hộ): MỘT lời đọc cho cả trang (card `home.md`, *Ghi chú cho FE*),
 * nên lỗi là lỗi cả lô và "Thử lại" tải lại cả lô (Screens/79 *Cần chốt* 4). Lần đầu và sau lỗi giữ chỗ (`loading`); lời đọc
 * mới HUỶ lời cũ (`switchMap`, fe-api-client.md §6.1). `data` là `null` khi chưa có số — hay khi máy chủ trả `null` (farmer:
 * phiên không còn liên kết nông hộ); phân biệt bằng `view`. Cấp ở `providers` của trang — chết cùng màn.
 */
export abstract class HomeLoadStore<T> {
  private readonly _data = signal<T | null>(null);
  readonly data = this._data.asReadonly();
  private readonly _view = signal<HomeView>('loading');
  readonly view = this._view.asReadonly();

  private readonly request$ = new Subject<void>();

  protected abstract fetch(): Observable<T>;

  constructor() {
    this.request$
      .pipe(
        tap(() => this._view.set('loading')),
        // `catchError` TRONG `switchMap`: một lần lỗi không làm `Subject` complete.
        switchMap(() =>
          this.fetch().pipe(
            map((value) => ({ value })),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        if (result === null) {
          this._view.set('error');
          return;
        }
        this._data.set(result.value);
        this._view.set('ready');
      });
  }

  load(): void {
    this.request$.next();
  }

  /** "Thử lại" — cả lô, vì mọi khối cùng một lời gọi. */
  retry(): void {
    this.request$.next();
  }
}
