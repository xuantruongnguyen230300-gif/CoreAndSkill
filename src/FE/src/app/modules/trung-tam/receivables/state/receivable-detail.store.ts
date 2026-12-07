import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize, type Subscription } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { RECEIVABLE_ERROR, type Receivable } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';

/** Lần tải hỏng: `message` là `null` với lớp lỗi xuyên suốt — interceptor đã hiện câu đó kèm `traceId`, khối lỗi chỉ còn tiêu đề và Thử lại. */
export interface ReceivableLoadError {
  readonly message: string | null;
}

/**
 * Chi tiết một khoản (Screens/42, mục *Chi tiết khoản phải thu*): đọc bản ghi, phân biệt "không tìm thấy" (thân trang là
 * `EmptyState` `record-not-found`) với "tải hỏng" (khối lỗi kèm Thử lại). Lần tải đầu mới tính là "đang tải" cho thẻ
 * `state="loading"`; tải lại sau một thao tác (ghi nhận, sửa, đánh dấu, huỷ giao dịch) giữ nội dung cũ, không thay bằng thanh
 * giữ chỗ. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ReceivableDetailStore {
  private readonly service = inject(ReceivablesService);
  private readonly translate = inject(TranslateService);

  private readonly _item = signal<Receivable | null>(null);
  readonly item = this._item.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<ReceivableLoadError | null>(null);
  /** Lần tải hỏng không phải "không tìm thấy"; `null` là không lỗi. */
  readonly loadError = this._loadError.asReadonly();
  /** Lần tải đầu chưa xong — hai thẻ ở `state="loading"`. */
  readonly firstLoad = computed(() => this._loading() && this._item() === null);

  private id = '';
  private sub: Subscription | null = null;

  load(id: string): void {
    this.id = id;
    this.fetch();
  }

  /** Tải lại cùng khoản, GIỮ nội dung cũ tới khi bản mới về — sau một thao tác, và nút Thử lại. */
  reload(): void {
    this.fetch();
  }

  private fetch(): void {
    // Lượt tải mới huỷ lượt cũ — trước khi đặt `loading`, kẻo `finalize` của lượt cũ hạ cờ vừa dựng.
    this.sub?.unsubscribe();
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(false);
    this.sub = this.service
      .get(this.id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (r) => this._item.set(r),
        error: (err: unknown) => {
          if (
            err instanceof ApiFailureError &&
            err.body?.error.code === RECEIVABLE_ERROR.notFound
          ) {
            this._item.set(null);
            this._notFound.set(true);
          } else {
            this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
          }
        },
      });
  }
}
