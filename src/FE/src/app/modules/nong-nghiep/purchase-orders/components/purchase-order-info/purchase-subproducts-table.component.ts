import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { SubProduct } from '../../models/purchase-order.model';

/**
 * Bảng *Sản phẩm phụ* chỉ đọc của trang xem phiếu thu mua (spec màn 68): `<table>` thật cùng lớp `coreTable`, `<caption>` ẩn; số căn
 * phải; 0 dòng là "Không có dữ liệu". Dumb: nhận danh sách qua `input()`.
 */
@Component({
  selector: 'app-purchase-subproducts-table',
  imports: [TranslatePipe, CoreTable, CoreTableScroll, DisplayNumberPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-table-scroll [label]="'nongNghiep.purchaseOrders.form.byproduct.title' | translate">
      <table coreTable>
        <caption class="core-visually-hidden">
          {{
            'nongNghiep.purchaseOrders.form.byproduct.title' | translate
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">
              {{ 'nongNghiep.purchaseOrders.form.byproduct.product' | translate }}
            </th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.purchaseOrders.form.byproduct.quantity' | translate }}
            </th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.purchaseOrders.form.byproduct.price' | translate }}
            </th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.purchaseOrders.detail.byproductAmount' | translate }}
            </th>
          </tr>
        </thead>
        <tbody>
          @for (p of items(); track p.id) {
            <tr>
              <th scope="row">{{ p.agriProductName }}</th>
              <td class="core-table__num">
                {{ p.quantity | coreNumber: { maximumFractionDigits: 4 } }}
              </td>
              <td class="core-table__num">
                {{ p.unitPrice | coreNumber: { maximumFractionDigits: 0 } }}
              </td>
              <td class="core-table__num">
                {{ p.amount | coreNumber: { maximumFractionDigits: 0 } }}
              </td>
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="4">{{ 'nongNghiep.chung.khongCoDuLieu' | translate }}</td>
            </tr>
          }
        </tbody>
      </table>
    </core-table-scroll>
  `,
})
export class PurchaseSubproductsTableComponent {
  readonly items = input.required<readonly SubProduct[]>();
}
