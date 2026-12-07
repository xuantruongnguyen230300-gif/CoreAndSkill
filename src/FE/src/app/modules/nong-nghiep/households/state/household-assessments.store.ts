import { Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import type { DataGridState } from '../../../../shared/components/data-grid/public-api';
import type { CorePageState } from '../../../../shared/components/pagination/public-api';
import type { HouseholdAssessment } from '../models/household-assessment.model';
import { HouseholdAssessmentsService } from '../services/household-assessments.service';

/** Cỡ trang mặc định của lưới — hai mươi dòng một trang (spec màn 50). */
const PAGE_SIZE: CorePageState['pageSize'] = 20;

interface Request {
  readonly householdId: string;
  readonly page: number;
  readonly pageSize: CorePageState['pageSize'];
}

/**
 * Section *Các lần đánh giá* của chi tiết nông hộ (spec màn 50, DG-AC-03.2): trang số và cỡ trang giữ TRONG store, KHÔNG lên URL
 * — URL của trang chi tiết đã là của lưới Vườn (`ListStateStore`), hai lưới chung một cặp `page`/`pageSize` sẽ đổi trang lẫn
 * nhau. Không tìm, không lọc, không sắp xếp do người dùng (không Toolbar): sắp `completedAt` giảm dần cố định ở service. Lời
 * đọc mới HUỶ lời cũ (`switchMap`, fe-api-client.md §6.1). Cấp ở `providers` của component — chết cùng section.
 */
@Injectable()
export class HouseholdAssessmentsStore {
  private readonly service = inject(HouseholdAssessmentsService);

  private readonly _rows = signal<readonly HouseholdAssessment[]>([]);
  readonly rows = this._rows.asReadonly();
  private readonly _totalCount = signal(0);
  readonly totalCount = this._totalCount.asReadonly();
  private readonly _page = signal(1);
  readonly page = this._page.asReadonly();
  private readonly _pageSize = signal(PAGE_SIZE);
  readonly pageSize = this._pageSize.asReadonly();
  private readonly _state = signal<DataGridState>('loading-first');
  /** Trạng thái thân lưới: lần đầu `loading-first`; đổi trang giữ dòng cũ (`loading`); rỗng, lỗi riêng khối. */
  readonly state = this._state.asReadonly();

  private householdId: string | null = null;
  private readonly request$ = new Subject<Request>();

  constructor() {
    this.request$
      .pipe(
        tap(() => this._state.set(this._rows().length === 0 ? 'loading-first' : 'loading')),
        // `catchError` TRONG `switchMap`: một lần lỗi không làm `Subject` complete.
        switchMap((r) =>
          this.service.list(r.householdId, r.page, r.pageSize).pipe(
            map((list) => ({ list, r })),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((result) => {
        if (result === null) {
          this._state.set('error');
          return;
        }
        this._rows.set(result.list.items);
        this._totalCount.set(result.list.totalCount);
        this._page.set(result.r.page);
        this._pageSize.set(result.r.pageSize);
        this._state.set(result.list.totalCount === 0 ? 'empty' : 'ready');
      });
  }

  /** Nạp trang đầu cho một nông hộ (cũng dùng khi hộ đang mở đổi). */
  load(householdId: string): void {
    this.householdId = householdId;
    this._rows.set([]);
    this.request(1, PAGE_SIZE);
  }

  /** Đổi trang hay cỡ trang của `Pagination` (đổi cỡ thì về trang 1 — `DataGrid` đã tính, store theo đúng giá trị nhận). */
  setPaging(change: CorePageState): void {
    this.request(change.page, change.pageSize);
  }

  /** "Thử lại" riêng khối: giữ trang đang xem. */
  retry(): void {
    this.request(this._page(), this._pageSize());
  }

  private request(page: number, pageSize: CorePageState['pageSize']): void {
    if (this.householdId === null) return;
    this.request$.next({ householdId: this.householdId, page, pageSize });
  }
}
