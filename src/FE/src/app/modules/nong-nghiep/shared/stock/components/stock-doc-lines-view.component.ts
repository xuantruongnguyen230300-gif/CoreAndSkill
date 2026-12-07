import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { DisplayNumberPipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { dateText } from '../../models/date-text';
import { gradePath } from '../services/stock-lookup.service';
import { unitLabel } from '../../state/summary-text';
import type { StockConfig, StockLine } from '../models/stock.model';

/**
 * Bảng dòng hàng CHỈ ĐỌC của trang xem chứng từ (khuôn `61-…` CT3): `<table>` thật cùng lớp `coreTable`, `<caption>` ẩn, cột theo công
 * tắc cấu hình và loại phiếu; số lượng căn phải kèm đơn vị. Component dumb (ADR-0049 điều 4).
 */
@Component({
  selector: 'app-stock-doc-lines-view',
  imports: [TranslatePipe, CoreTable, CoreTableScroll, CoreTag, DisplayNumberPipe, DisplayTextPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-table-scroll [label]="'nongNghiep.chung.chungTu.section.dong' | translate">
      <table coreTable>
        <caption class="core-visually-hidden">
          {{
            'nongNghiep.chung.chungTu.section.dong' | translate
          }}
        </caption>
        <thead>
          <tr>
            @if (!produce() || kind() === 'transfer') {
              <th scope="col">{{ warehouseLabel() | translate }}</th>
            }
            <th scope="col">{{ itemLabelKey() | translate }}</th>
            @if (showGrade()) {
              <th scope="col">{{ 'nongNghiep.chung.nongSan.dong.phanLoai' | translate }}</th>
            }
            @if (showCol('lot')) {
              <th scope="col">{{ 'nongNghiep.chung.chungTu.dong.soLo' | translate }}</th>
            }
            @if (showCol('expiry')) {
              <th scope="col">{{ 'nongNghiep.chung.chungTu.dong.hanDung' | translate }}</th>
            }
            @if (showCol('season')) {
              <th scope="col">{{ 'nongNghiep.chung.chungTu.dong.mauVu' | translate }}</th>
            }
            @if (kind() === 'transfer') {
              <th scope="col">
                {{ ('nongNghiep.' + i18n() + '.form.line.toWarehouse') | translate }}
              </th>
            }
            <th scope="col" class="core-table__num">
              {{ 'nongNghiep.chung.chungTu.dong.soLuong' | translate }}
            </th>
            <th scope="col">{{ 'nongNghiep.chung.chungTu.dong.donViTinh' | translate }}</th>
            @if (showReason()) {
              <th scope="col">{{ 'nongNghiep.chung.nongSan.dong.lyDoHuy' | translate }}</th>
            }
            @if (receiveStatus() !== null) {
              <th scope="col">{{ ('nongNghiep.' + i18n() + '.view.receiveStatus') | translate }}</th>
            }
            @if (showAvailable()) {
              <th scope="col" class="core-table__num">
                {{ 'nongNghiep.chung.chungTu.dong.tonKho' | translate }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (line of lines(); track line.id) {
            <tr>
              @if (!produce() || kind() === 'transfer') {
                <td>{{ line.warehouseName | coreText }}</td>
              }
              <th scope="row">{{ line.itemName }} ({{ line.itemCode }})</th>
              @if (showGrade()) {
                <td>{{ grade(line) | coreText }}</td>
              }
              @if (showCol('lot')) {
                <td>{{ line.lotNo | coreText }}</td>
              }
              @if (showCol('expiry')) {
                <td>{{ date(line.expiryDate) | coreText }}</td>
              }
              @if (showCol('season')) {
                <td>{{ seasonName()(line.seasonId) | coreText }}</td>
              }
              @if (kind() === 'transfer') {
                <td>{{ line.counterWarehouseName | coreText }}</td>
              }
              <td class="core-table__num">
                {{ line.quantity | coreNumber: { maximumFractionDigits: 4 } }}
              </td>
              <td>{{ unit(line) }}</td>
              @if (showReason()) {
                <td>{{ line.reason | coreText }}</td>
              }
              @if (receiveStatus(); as rs) {
                <td>
                  <core-tag [tone]="rs.tone">{{ rs.labelKey | translate }}</core-tag>
                  @if (rs.noteKey) {
                    <small>{{ rs.noteKey | translate }}</small>
                  }
                </td>
              }
              @if (showAvailable()) {
                <td class="core-table__num">
                  @if (line.available !== null) {
                    {{ line.available | coreNumber: { maximumFractionDigits: 4 } }}
                  } @else {
                    {{ '' | coreText }}
                  }
                </td>
              }
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="8">{{ 'nongNghiep.chung.khongCoDuLieu' | translate }}</td>
            </tr>
          }
        </tbody>
      </table>
    </core-table-scroll>
  `,
})
export class StockDocLinesViewComponent {
  readonly lines = input.required<readonly StockLine[]>();
  readonly kind = input.required<'receipt' | 'issue' | 'transfer' | 'opening'>();
  readonly i18n = input.required<string>();
  readonly config = input.required<StockConfig>();
  readonly seasonName = input<(id: string | null) => string>(() => '');
  /** Cột Tồn kho chỉ có ở phiếu xuất, điều chuyển còn Khởi tạo (card §1.1: `available`). */
  readonly draft = input(false);
  /** Kho nông sản: cột Kho ở đầu phiếu không lặp; cột theo công tắc HOẶC theo giá trị có ở bất kỳ dòng nào (spec màn 71 *Cần chốt* 5). */
  readonly produce = input(false);
  /** Điều chuyển nông sản đã thực hiện: cột "Tình trạng nhận hàng" theo phiếu nhập liên kết. */
  readonly receiveStatus = input<{
    readonly tone: 'warning' | 'success' | 'danger';
    readonly labelKey: string;
    readonly noteKey: string | null;
  } | null>(null);

  private readonly translate = inject(TranslateService);
  protected readonly showAvailable = computed(() => this.kind() !== 'receipt' && this.draft());
  protected readonly warehouseLabel = computed(
    () =>
      `nongNghiep.${this.i18n()}.form.line.${this.kind() === 'transfer' ? 'fromWarehouse' : 'warehouse'}`,
  );

  protected showCol(col: 'lot' | 'expiry' | 'season'): boolean {
    const c = this.config();
    if (!this.produce()) {
      return col === 'lot' ? c.trackByLot : col === 'expiry' ? c.trackExpiry : c.trackBySeason;
    }
    const on = col === 'lot' ? c.trackByLot : col === 'expiry' ? c.trackExpiry : c.trackBySeason;
    const field = col === 'lot' ? 'lotNo' : col === 'expiry' ? 'expiryDate' : 'seasonId';
    return on || this.lines().some((l) => l[field] !== null);
  }

  protected readonly showGrade = computed(
    () => this.produce() && (this.config().trackByGrade || this.lines().some((l) => l.gradeId !== null)),
  );
  protected readonly showReason = computed(
    () => this.produce() && this.lines().some((l) => l.reason !== null && l.reason !== ''),
  );
  protected readonly itemLabelKey = computed(() =>
    this.produce()
      ? 'nongNghiep.chung.nongSan.dong.sanPham'
      : 'nongNghiep.chung.chungTu.dong.matHang',
  );

  protected grade(line: StockLine): string {
    return line.gradeName === null ? '' : gradePath(line.gradeParentName, line.gradeName);
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  protected unit(line: StockLine): string {
    return unitLabel(this.translate, line.unit);
  }
}
