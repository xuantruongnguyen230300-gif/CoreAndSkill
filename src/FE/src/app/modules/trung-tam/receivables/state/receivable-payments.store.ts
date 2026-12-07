import { Injectable, inject, signal } from '@angular/core';
import type { Subscription } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { RECEIVABLE_PERMISSION } from '../models/receivable-permissions';
import type { Payment } from '../models/receivable.model';
import { ReceivablesService } from '../services/receivables.service';

/** Ba chỗ của thẻ Giao dịch thu: đang tải lần đầu, đã có (kể cả rỗng), hay tải hỏng. */
export type PaymentsView = 'loading' | 'ready' | 'error';

/**
 * Giao dịch thu chưa huỷ của một khoản — nguồn của `Timeline` ở trang chi tiết, mới nhất trước (Screens/42, mục *Chi tiết
 * khoản phải thu*). Đòi quyền Xem giao dịch thu: thiếu thì không gửi lời gọi (khỏi nhận 403) và thẻ không vẽ. Lỗi riêng của
 * việc tải giao dịch chỉ làm thẻ này `state="error"`, thẻ Thông tin giữ nguyên. Tải lại sau thao tác giữ danh sách cũ. Cấp ở
 * `providers` của trang chi tiết (ADR-0049).
 */
@Injectable()
export class ReceivablePaymentsStore {
  private readonly service = inject(ReceivablesService);
  private readonly auth = inject(AuthService);

  private readonly _payments = signal<readonly Payment[]>([]);
  readonly payments = this._payments.asReadonly();
  private readonly _view = signal<PaymentsView>('loading');
  readonly view = this._view.asReadonly();

  private id = '';
  private sub: Subscription | null = null;

  /** Tải giao dịch của khoản `id`; thiếu quyền xem thì không làm gì. */
  load(id: string): void {
    this.id = id;
    this.fetch();
  }

  reload(): void {
    this.fetch();
  }

  private fetch(): void {
    if (!this.auth.coQuyen(RECEIVABLE_PERMISSION.paymentsRead)) return;
    if (this._view() === 'error') this._view.set('loading');
    // Lượt tải mới huỷ lượt cũ: một lần tải lại nhanh sau thao tác không để bản cũ về sau ghi đè bản mới.
    this.sub?.unsubscribe();
    this.sub = this.service.payments(this.id).subscribe({
      next: (list) => {
        this._payments.set(list);
        this._view.set('ready');
      },
      error: () => this._view.set('error'),
    });
  }
}
