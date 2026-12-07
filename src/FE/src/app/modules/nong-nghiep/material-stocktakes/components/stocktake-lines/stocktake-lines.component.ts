import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CorePagination } from '../../../../../shared/components/pagination/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import { unitLabel } from '../../../shared/state/summary-text';
import { type MaterialItemType, STOCK_ITEM_TYPES } from '../../../shared/stock/models/stock.model';
import { gradePath } from '../../../shared/stock/services/stock-lookup.service';
import type { StocktakeRowValue } from '../../services/stocktakes.mapper';
import {
  type RowErrors,
  STOCKTAKE_FIELD_ID,
  type StocktakeFormStore,
  stocktakeRowId,
} from '../../state/stocktake-form.store';

/**
 * Bảng nhập tồn thực tế của đợt kiểm kê (spec màn 64 mục 4; ngoại lệ có tên `nghiep-vu`): hàng công cụ [Lấy dữ liệu sổ sách] và ô tìm
 * cục bộ; cột chỉ đọc Tên, Lô, Hạn, ĐVT, Tồn sổ sách; cột nhập Tồn thực tế, Lý do (`aria-label` thay nhãn lặp); cột tính Chênh lệch (dấu và
 * chữ Thừa, Thiếu); chân bảng đếm dòng chênh; từ 100 dòng phân trang cục bộ. Tách khỏi trang để mỗi tệp vừa ngưỡng. Component dumb: nút
 * [Lấy dữ liệu sổ sách] chỉ phát `loadBookRequested` — hộp xác nhận lấy lại ở trang.
 */
@Component({
  selector: 'app-stocktake-lines',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CorePagination,
    CoreTable,
    CoreTableScroll,
    CoreTag,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stocktake-lines.component.html',
  styleUrl: './stocktake-lines.component.scss',
})
export class StocktakeLinesComponent {
  readonly store = input.required<StocktakeFormStore>();
  readonly loadBookRequested = output<void>();
  private readonly translate = inject(TranslateService);
  protected readonly ids = STOCKTAKE_FIELD_ID;
  protected readonly rowId = stocktakeRowId;

  /** Ô lọc Loại vật tư: bốn danh mục vật tư (VTKK-AC-01.11); kho nông sản chỉ có một loại nên không vẽ ô. */
  protected readonly typeOptions = computed(() =>
    STOCK_ITEM_TYPES.map((t) => ({
      key: t,
      label: this.translate.instant(`nongNghiep.priceBank.group.${t}`) as string,
    })),
  );

  protected setItemType(value: MaterialItemType | null): void {
    this.store().setItemType(value);
  }

  protected k(path: string): string {
    return this.store().k(path);
  }

  /** Đường dẫn đầy đủ của phân loại: "Loại 1 › Hạng A". */
  protected grade(row: StocktakeRowValue): string {
    return row.gradeName ? gradePath(row.gradeParentName ?? null, row.gradeName) : '';
  }

  protected row(index: number): StocktakeRowValue {
    return this.store().rows()[index];
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  protected unit(code: string): string {
    return unitLabel(this.translate, code);
  }

  /** Chữ chênh lệch có dấu: "Thừa 5" / "Thiếu 3" (không chỉ màu). */
  protected diffText(row: StocktakeRowValue): string {
    const diff = this.store().diffOf(row);
    if (diff === null || diff === 0) return '';
    return this.translate.instant(
      diff > 0 ? this.store().k('form.diff.over') : this.store().k('form.diff.under'),
      { n: Math.abs(diff) },
    ) as string;
  }

  protected diffTone(row: StocktakeRowValue): 'warning' | 'danger' | null {
    const diff = this.store().diffOf(row);
    if (diff === null || diff === 0) return null;
    return diff > 0 ? 'warning' : 'danger';
  }

  protected actualLabel(row: StocktakeRowValue): string {
    return this.translate.instant(this.store().k('form.line.actualLabel'), {
      item: row.itemName,
      lot: row.lotNo ?? '',
    }) as string;
  }

  protected reasonLabel(row: StocktakeRowValue): string {
    return this.translate.instant(this.store().k('form.line.reasonLabel'), {
      item: row.itemName,
      lot: row.lotNo ?? '',
    }) as string;
  }

  /** Ô Tồn thực tế được mô tả bởi lỗi mức dòng (không còn trong sổ — spec màn 64) rồi lỗi của chính ô; `null` khi không lỗi. */
  protected actualDescribedBy(index: number, e: RowErrors): string | null {
    const ids = [
      e.line !== null ? `${stocktakeRowId(index, 'line')}-error` : null,
      e.actual !== null ? `${stocktakeRowId(index, 'actual')}-error` : null,
    ].filter((id): id is string => id !== null);
    return ids.length > 0 ? ids.join(' ') : null;
  }

  protected onActual(index: number, event: Event): void {
    this.store().setActual(index, (event.target as HTMLInputElement).value);
  }

  protected onReason(index: number, event: Event): void {
    this.store().setReason(index, (event.target as HTMLInputElement).value);
  }
}
