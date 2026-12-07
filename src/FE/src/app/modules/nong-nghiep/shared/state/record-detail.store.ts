import { computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import type { RecordLoadError } from './record-form.store';

/**
 * Gốc của store trang chi tiết một bản ghi (nhóm sản xuất, nông hộ): đọc bản ghi, phân biệt "không tìm thấy" (thân trang
 * là `EmptyState` `record-not-found`, `CH-TB-11`) với "tải hỏng" (khối lỗi kèm Thử lại). Lần tải đầu mới tính là "đang
 * tải" cho lớp phủ bận; tải lại khi đã có dữ liệu giữ dữ liệu cũ. Cấp ở `providers` của trang (ADR-0049).
 */
export abstract class RecordDetailStore<M> {
  protected readonly translate = inject(TranslateService);

  protected abstract readonly notFoundCode: string;
  protected abstract fetch(id: string): Observable<M>;

  private readonly _item = signal<M | null>(null);
  readonly item = this._item.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<RecordLoadError | null>(null);
  readonly loadError = this._loadError.asReadonly();
  /** Lần tải đầu chưa xong — lớp phủ bận chờ quá một giây rồi mới hiện. */
  readonly firstLoad = computed(() => this._loading() && this._item() === null);

  private id = '';

  load(id: string): void {
    this.id = id;
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(false);
    this.fetch(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (m) => this._item.set(m),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === this.notFoundCode) {
            this._item.set(null);
            this._notFound.set(true);
          } else {
            this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
          }
        },
      });
  }

  /** Nút Thử lại; sau một thao tác ghi (ngừng hoạt động…) cũng tải lại bằng đây. */
  retry(): void {
    this.load(this.id);
  }
}
