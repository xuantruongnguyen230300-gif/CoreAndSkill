import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { type AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { dateText } from '../../models/date-text';
import { PRICE_CLASS_BY_GROUP } from '../../catalog/models/catalog-units';
import { RepeatRowsComponent } from '../../components/repeat-rows/repeat-rows.component';
import { UnitSuffixComponent } from '../../components/unit-suffix/unit-suffix.component';
import { STOCK_ITEM_TYPES, type MaterialItemType } from '../models/stock.model';
import { type StockDocFormStore, type StockLineGroup, stockLineId } from '../state/stock-doc-form.store';

/**
 * Khối "Danh sách hàng" của form chứng từ kho (khuôn `61-…` CT4): hàng lọc Danh mục, Loại vật tư rồi khối dòng lặp K5 — mỗi dòng
 * một `core-grid` các ô theo công tắc cấu hình, nhãn thật ở từng dòng. Ngoại lệ có tên `nghiep-vu` của spec 61 (tới chín ô mỗi
 * dòng, chưa có lưới sửa tại chỗ). Component dumb: đọc `StockDocFormStore` qua `input()`, không inject service dữ liệu.
 * Phiếu xuất cấp phát sinh từ yêu cầu: Mặt hàng chỉ đọc, không thêm/xoá dòng (spec màn 64 mục 2).
 */
@Component({
  selector: 'app-stock-doc-lines',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreCombobox,
    CoreDatePicker,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreSpan,
    CoreTag,
    RepeatRowsComponent,
    UnitSuffixComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stock-doc-lines.component.html',
  styleUrl: './stock-doc-lines.component.scss',
})
export class StockDocLinesComponent {
  readonly store = input.required<StockDocFormStore>();
  protected readonly translate = inject(TranslateService);
  protected readonly third: CoreResponsiveSpan = { base: 'full', sm: 6, lg: 4 };
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly lineId = stockLineId;

  protected readonly categoryOptions = computed(() =>
    STOCK_ITEM_TYPES.map((t) => ({
      key: t,
      label: this.translate.instant(`nongNghiep.priceBank.group.${t}`) as string,
    })),
  );

  protected readonly classOptions = computed(() => {
    const cat = this.store().category();
    if (cat === null) return [];
    return PRICE_CLASS_BY_GROUP[cat].map((o) => ({
      key: o.value,
      label: this.translate.instant(o.labelKey) as string,
    }));
  });

  protected setCategory(value: MaterialItemType | null): void {
    this.store().setCategory(value);
  }

  protected row(control: AbstractControl): StockLineGroup {
    return control as StockLineGroup;
  }

  /** Khoá dịch nhãn ô theo loại phiếu: nhập "Kho nhập", xuất "Kho xuất", điều chuyển "Kho xuất" + "Kho nhập" (CT12). */
  protected warehouseLabel(): string {
    const s = this.store();
    const key = s.kind === 'transfer' ? 'fromWarehouse' : 'warehouse';
    return `nongNghiep.${s.screen.i18n}.form.line.${key}`;
  }

  protected quantityLabelKey(): string {
    const s = this.store();
    return s.kind === 'opening'
      ? `nongNghiep.${s.screen.i18n}.form.line.quantity`
      : 'nongNghiep.chung.chungTu.dong.soLuong';
  }

  protected counterOptions(row: StockLineGroup) {
    const own = row.controls.warehouseId.value;
    return this.store().warehouseOptions().filter((o) => o.key !== own);
  }

  protected expiryText(row: StockLineGroup): string {
    return dateText(row.controls.expiryDate.value);
  }

  protected itemText(row: StockLineGroup): string {
    const i = this.store().itemOf(row);
    return i ? `${i.name} (${i.code})` : '';
  }

  /** Ô phụ thuộc Kho xuất: disabled tới khi chọn kho (phiếu xuất, điều chuyển). */
  protected needsWarehouse(row: StockLineGroup): boolean {
    return this.dependent() && !row.controls.warehouseId.value;
  }

  protected needsItem(row: StockLineGroup): boolean {
    return this.dependent() && !row.controls.itemKey.value;
  }

  /** Xuất, điều chuyển: ô phụ thuộc theo thứ tự Kho → Mặt hàng → Lô (K7). */
  private dependent(): boolean {
    const kind = this.store().kind;
    return kind === 'issue' || kind === 'transfer';
  }

  /** Ô Lô chờ ô Phân loại (kho nông sản bật quản lý theo phân loại): phân loại là một phần của bộ chọn lô (NS2). */
  protected needsGrade(row: StockLineGroup): boolean {
    return this.dependent() && this.store().showGrade() && !row.controls.gradeId.value;
  }

  /** Ô Lô nên hiện hướng dẫn "chọn … trước" nào: Mặt hàng, rồi Phân loại. */
  protected lotHint(row: StockLineGroup): string | undefined {
    if (this.needsItem(row)) return this.hintFor(this.itemLabelKey());
    if (this.needsGrade(row)) return this.hintFor('nongNghiep.chung.nongSan.dong.phanLoai');
    return undefined;
  }

  /** Nhãn ô Mặt hàng: vật tư "Mặt hàng"; nông sản "Sản phẩm" (NS1). */
  protected itemLabelKey(): string {
    return this.store().produce
      ? 'nongNghiep.chung.nongSan.dong.sanPham'
      : 'nongNghiep.chung.chungTu.dong.matHang';
  }

  protected hintFor(parentLabelKey: string): string {
    return this.translate.instant('nongNghiep.chung.chon.chonTruoc', {
      truongCha: (this.translate.instant(parentLabelKey) as string).toLowerCase(),
    }) as string;
  }
}
