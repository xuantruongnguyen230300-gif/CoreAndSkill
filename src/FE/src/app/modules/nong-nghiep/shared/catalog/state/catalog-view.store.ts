import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { type CatalogRecord, catalogErrorCode } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';

/**
 * Hộp xem chỉ đọc (K8): đọc MỘT bản ghi bằng endpoint chi tiết rồi mới mở hộp; trong lúc chờ, nút `show` của dòng đó
 * `loading` và bấm lặp (kể cả dòng khác) không gửi thêm. Bản ghi đã xoá thì KHÔNG mở hộp: lỗi không tìm thấy đi đường chung
 * của interceptor và màn tải lại danh sách (`CH-TB-11`). Cấp ở `providers` của trang.
 */
@Injectable()
export class CatalogViewStore {
  private readonly screen = inject(CATALOG_SCREEN);
  private readonly api = inject(this.screen.api);

  private readonly _record = signal<CatalogRecord | null>(null);
  /** Bản ghi đang xem; `null` khi hộp đóng. */
  readonly record = this._record.asReadonly();
  private readonly _loadingId = signal<string | null>(null);
  /** `id` của dòng đang đọc chi tiết. */
  readonly loadingId = this._loadingId.asReadonly();

  open(id: string, onMissing: () => void): void {
    if (this._loadingId() !== null) return;
    this._loadingId.set(id);
    this.api
      .get(id)
      .pipe(finalize(() => this._loadingId.set(null)))
      .subscribe({
        next: (record) => this._record.set(record),
        error: (err: unknown) => {
          if (
            err instanceof ApiFailureError &&
            err.body?.error.code === catalogErrorCode(this.screen.resource, 'NOT_FOUND')
          ) {
            onMissing();
          }
        },
      });
  }

  close(): void {
    this._record.set(null);
  }
}
