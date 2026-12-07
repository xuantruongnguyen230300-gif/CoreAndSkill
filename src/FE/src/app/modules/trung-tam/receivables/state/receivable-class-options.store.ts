import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import type { ReceivableOption } from '../models/receivable-form.model';
import type { ClassOption } from '../models/receivable.model';
import { ReceivableOptionsService } from '../services/receivable-options.service';

/**
 * Nguồn của ô chọn Lớp (`searchMode="local"`) cho cả panel lọc lẫn hộp Tạo phiếu thu tháng: nạp MỘT lần cho một màn, ở lần
 * mở đầu tiên của hai nơi đó. Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Endpoint `class-options` chỉ đòi
 * quyền Xem khoản phải thu — người đã vào được màn thì luôn gọi được, không cần kiểm khoá riêng. Lần nạp hỏng thì danh
 * sách rỗng và lần mở sau nạp lại.
 */
@Injectable()
export class ReceivableClassOptionsStore {
  private readonly service = inject(ReceivableOptionsService);

  private readonly _classes = signal<readonly ClassOption[]>([]);
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private loaded = false;

  /** Lựa chọn của ô Lớp: tên lớp kèm môn làm mô tả. */
  readonly options = computed<readonly ReceivableOption[]>(() =>
    this._classes().map((c) => ({ key: c.id, label: c.name, description: c.subjectName })),
  );

  /** Nạp nếu chưa nạp; đang nạp hay đã nạp rồi thì không làm gì. */
  ensureLoaded(): void {
    if (this.loaded || this._loading()) return;
    this._loading.set(true);
    this.service
      .classes()
      .pipe(
        catchError(() => of(null)),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((classes) => {
        if (classes === null) return;
        this.loaded = true;
        this._classes.set(classes);
      });
  }
}
