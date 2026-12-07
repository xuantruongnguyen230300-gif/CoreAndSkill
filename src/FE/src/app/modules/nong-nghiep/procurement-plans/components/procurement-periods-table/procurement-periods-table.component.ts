import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import type { ProcurementPeriod } from '../../models/procurement-plan.model';

/**
 * Bảng *Các đợt thu mua* chỉ đọc của trang xem kế hoạch (spec màn 66): `<table>` thật cùng lớp `coreTable`, `<caption>` ẩn; số căn
 * phải; đơn giá trống là "—". Dumb: nhận danh sách đợt qua `input()`.
 */
@Component({
  selector: 'app-procurement-periods-table',
  imports: [TranslatePipe, CoreTable, CoreTableScroll, DisplayNumberPipe, DisplayTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-table-scroll [label]="'nongNghiep.procurementPlans.detail.batches' | translate">
      <table coreTable>
        <caption class="core-visually-hidden">
          {{
            'nongNghiep.procurementPlans.detail.batches' | translate
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ 'nongNghiep.procurementPlans.form.batch.name' | translate }}</th>
            <th scope="col">
              {{ 'nongNghiep.procurementPlans.form.batch.startDate' | translate }}
            </th>
            <th scope="col">{{ 'nongNghiep.procurementPlans.form.batch.endDate' | translate }}</th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.procurementPlans.form.batch.forecast' | translate }}
            </th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.procurementPlans.form.batch.plannedQty' | translate }}
            </th>
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.procurementPlans.form.batch.unitPrice' | translate }}
            </th>
            <th scope="col">{{ 'nongNghiep.procurementPlans.form.batch.owner' | translate }}</th>
          </tr>
        </thead>
        <tbody>
          @for (p of periods(); track p.id) {
            <tr>
              <th scope="row">{{ p.name }}</th>
              <td>{{ date(p.startDate) }}</td>
              <td>{{ date(p.endDate) }}</td>
              <td class="core-table__num">
                @if (p.forecastQuantity !== null) {
                  {{ p.forecastQuantity | coreNumber: { maximumFractionDigits: 4 } }}
                } @else {
                  {{ '' | coreText }}
                }
              </td>
              <td class="core-table__num">
                @if (p.plannedQuantity !== null) {
                  {{ p.plannedQuantity | coreNumber: { maximumFractionDigits: 4 } }}
                } @else {
                  {{ '' | coreText }}
                }
              </td>
              <td class="core-table__num">
                @if (p.unitPrice !== null) {
                  {{ p.unitPrice | coreNumber: { maximumFractionDigits: 0 } }}
                } @else {
                  {{ '' | coreText }}
                }
              </td>
              <td>{{ p.responsibleName | coreText }}</td>
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="7">
                {{ 'nongNghiep.procurementPlans.form.batch.empty' | translate }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </core-table-scroll>
  `,
})
export class ProcurementPeriodsTableComponent {
  readonly periods = input.required<readonly ProcurementPeriod[]>();

  protected date(iso: string): string {
    return dateText(iso);
  }
}
