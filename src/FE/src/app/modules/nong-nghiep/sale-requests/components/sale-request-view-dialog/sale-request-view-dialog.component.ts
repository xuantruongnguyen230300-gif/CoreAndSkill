import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { SALE_REQUEST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { unitLabel } from '../../../shared/state/summary-text';
import type { SaleRequest } from '../../models/sale-request.model';

/**
 * Hộp xem, Xác nhận và Từ chối (spec màn 69, mục *Hộp xem*): `Dialog` `lg`, `Descriptions` hai cột (mã, tên, sản phẩm, nhóm và nông hộ —
 * không vẽ cho tài khoản liên kết, mùa vụ, vườn, số lượng dự kiến, ngày dự kiến, ngày gửi, ghi chú, người và ngày xử lý, lý do từ chối),
 * thông tin hệ thống; chân [Đóng] · [Từ chối…] · [Xác nhận…] — hai nút sau CHỈ khi có quyền Xác nhận VÀ phiếu Chờ tiếp nhận (nông hộ
 * không có). Component dumb.
 */
@Component({
  selector: 'app-sale-request-view-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreIcon,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sale-request-view-dialog.component.html',
  styles: `
    :host {
      display: contents;
    }
    .sale-request-view__group {
      margin-block-start: var(--core-space-gap-lg);
    }
    .sale-request-view__title {
      margin: 0 0 var(--core-space-gap-md);
      font: var(--core-typography-heading-sm-weight) var(--core-typography-heading-sm-size) /
        var(--core-typography-leading) var(--core-font-family-sans);
      color: var(--core-color-text-strong);
    }
  `,
})
export class SaleRequestViewDialogComponent {
  readonly record = input<SaleRequest | null>(null);
  /** Có quyền Xác nhận (nút chỉ hiện khi phiếu còn Chờ tiếp nhận). */
  readonly canHandle = input(false);
  /** Tài khoản liên kết nông hộ: không vẽ dòng Nhóm sản xuất, Nông hộ. */
  readonly scoped = input(false);
  readonly closed = output<void>();
  readonly confirmRequested = output<void>();
  readonly rejectRequested = output<void>();

  private readonly translate = inject(TranslateService);
  protected readonly tag = computed(
    () => SALE_REQUEST_STATUS_TAGS[this.record()?.status ?? 'pending'],
  );
  protected readonly pending = computed(() => this.record()?.status === 'pending');
  protected readonly handled = computed(() => {
    const s = this.record()?.status;
    return s === 'confirmed' || s === 'rejected';
  });
  protected readonly title = computed(
    () =>
      this.translate.instant('nongNghiep.saleRequests.detail.title', {
        code: this.record()?.code ?? '',
      }) as string,
  );
  protected readonly unit = computed(() => {
    const u = this.record()?.unit;
    return u ? unitLabel(this.translate, u) : '';
  });
}
