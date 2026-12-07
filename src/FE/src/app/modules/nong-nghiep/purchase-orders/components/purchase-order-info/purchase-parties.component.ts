import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';

/** Bên bán: hồ sơ nông hộ đọc ghép lúc truy vấn (card `purchase-orders.md` §0), không chụp lại. */
export interface PurchaseSeller {
  readonly code: string;
  readonly name: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
}

/**
 * Hai khối *Bên bán* và *Bên mua* chỉ đọc của phiếu thu mua (spec màn 68): bên bán là hồ sơ nông hộ (mã, tên, số điện thoại, email,
 * địa chỉ — tự điền khi chọn nông hộ), bên mua là đơn vị đang đăng nhập (FE tự điền, lấy tên nhóm sản xuất của phiếu); chưa chọn thì
 * "—". Dùng chung cho form và trang xem. Dumb: nhận giá trị qua `input()`.
 */
@Component({
  selector: 'app-purchase-parties',
  imports: [TranslatePipe, CoreDescription, CoreDescriptions, DisplayTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3 class="purchase-parties__title">
      {{ 'nongNghiep.purchaseOrders.form.seller.title' | translate }}
    </h3>
    <dl coreDescriptions [columns]="2">
      <div coreDescription [label]="'nongNghiep.purchaseOrders.form.seller.code' | translate">
        {{ seller()?.code | coreText }}
      </div>
      <div coreDescription [label]="'nongNghiep.purchaseOrders.form.seller.name' | translate">
        {{ seller()?.name | coreText }}
      </div>
      <div coreDescription [label]="'nongNghiep.purchaseOrders.form.seller.phone' | translate">
        {{ seller()?.phone | coreText }}
      </div>
      <div coreDescription [label]="'nongNghiep.purchaseOrders.form.seller.email' | translate">
        {{ seller()?.email | coreText }}
      </div>
      <div
        coreDescription
        full
        [label]="'nongNghiep.purchaseOrders.form.seller.address' | translate"
      >
        {{ seller()?.address | coreText }}
      </div>
    </dl>
    <h3 class="purchase-parties__title">
      {{ 'nongNghiep.purchaseOrders.form.buyer.title' | translate }}
    </h3>
    <dl coreDescriptions [columns]="2">
      <div coreDescription [label]="'nongNghiep.purchaseOrders.form.field.group' | translate">
        {{ buyerName() | coreText }}
      </div>
    </dl>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--core-space-gap-md);
    }
    .purchase-parties__title {
      margin: 0;
      font: var(--core-typography-heading-sm-weight) var(--core-typography-heading-sm-size) /
        var(--core-typography-leading) var(--core-font-family-sans);
      color: var(--core-color-text-strong);
    }
  `,
})
export class PurchasePartiesComponent {
  readonly seller = input<PurchaseSeller | null>(null);
  readonly buyerName = input('');
}
