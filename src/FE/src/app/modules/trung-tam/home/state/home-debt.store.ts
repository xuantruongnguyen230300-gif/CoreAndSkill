import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import type { HomeBlockView, HomeDebtor } from '../models/home.model';
import { HomeService } from '../services/home.service';

/**
 * Bảng *Học sinh còn nợ nhiều nhất*: tối đa 10 dòng, cộng dồn mọi tháng — KHÔNG theo tháng đang chọn, nên đổi tháng
 * không tải lại nó (Screens/43, *Trạng thái*, đổi tháng). Khối có quyền riêng (`receivables.read`, Q-54): trang chỉ gọi
 * `load()` khi phiên có quyền, store không tự xét. Lỗi chỉ làm hỏng khối này, các khối còn lại vẫn hiện. Cấp ở
 * `providers` của trang — chết cùng màn.
 */
@Injectable()
export class HomeDebtStore {
  private readonly service = inject(HomeService);

  private readonly _debtors = signal<readonly HomeDebtor[]>([]);
  readonly debtors = this._debtors.asReadonly();
  private readonly _view = signal<HomeBlockView>('loading');
  readonly view = this._view.asReadonly();

  private readonly request$ = new Subject<void>();

  constructor() {
    this.request$
      .pipe(
        tap(() => this._view.set('loading')),
        // `catchError` TRONG `switchMap`: một lần lỗi không làm `Subject` complete.
        switchMap(() =>
          this.service.topDebtors().pipe(
            map((d): readonly HomeDebtor[] | null => d),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((d) => {
        if (d === null) {
          this._view.set('error');
          return;
        }
        this._debtors.set(d);
        this._view.set('ready');
      });
  }

  load(): void {
    this.request$.next();
  }

  /** "Thử lại" của khối nợ — chỉ tải lại khối này. */
  retry(): void {
    this.request$.next();
  }
}
