import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import {
  CoreValueHelp,
  type CoreValueHelpColumn,
} from '../../../../../shared/components/value-help/public-api';
import type { LibraryDialogColumn, LibraryDialogFilter } from '../../models/library-dialog.model';
import type { LibraryItem } from '../../models/library.model';
import type { LibraryDialogStore, LibraryMode } from '../../state/library-dialog.store';
import { libraryValueHelpTexts } from './library-value-help-texts';

/**
 * Hộp *Thêm từ hệ thống* (spec màn 44, K10): `Dialog` cỡ `lg` — hàng lọc (`Segmented` chưa thêm / đã thêm, cộng một ô lọc
 * phân loại chính nếu màn có), thân `ValueHelp` chọn nhiều, chân [Huỷ] [Thêm]. Chữ riêng của danh mục (tiêu đề, cột phụ,
 * câu "đã có đủ") do màn truyền; mọi chữ chung lấy từ `nongNghiep.chung.tuHeThong.*`. Component dumb (ADR-0049 điều 4):
 * nhận cả `LibraryDialogStore` qua `input()`; mọi danh mục dùng lại cùng một component.
 */
@Component({
  selector: 'app-library-dialog',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreDialogHost,
    CoreEmptyState,
    CoreLiveRegion,
    CoreSegmented,
    CoreTable,
    CoreTableScroll,
    CoreValueHelp,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './library-dialog.component.html',
  styleUrl: './library-dialog.component.scss',
})
export class LibraryDialogComponent {
  readonly store = input.required<LibraryDialogStore>();
  /** Tiêu đề hộp đã dịch — "Thêm nhóm nuôi trồng từ hệ thống". */
  readonly title = input.required<string>();
  /** Tên truy cập của bảng, đã dịch — "Thư viện nhóm nuôi trồng". */
  readonly caption = input.required<string>();
  /** Câu khi đơn vị đã có đủ bản mẫu (`CH-TB-17`), đã dịch — "Đơn vị đã có đủ nhóm nuôi trồng của hệ thống." */
  readonly nothingToAddText = input.required<string>();
  /** Tối đa hai cột phụ sau Mã · Tên. */
  readonly extraColumns = input<readonly LibraryDialogColumn[]>([]);
  readonly filter = input<LibraryDialogFilter | null>(null);

  private readonly translate = inject(TranslateService);

  protected readonly modeOptions = computed<CoreSegmentedOption<LibraryMode>[]>(() => [
    { value: 'pending', label: this.translate.instant('nongNghiep.chung.tuHeThong.chuaThem') },
    { value: 'added', label: this.translate.instant('nongNghiep.chung.tuHeThong.daThem') },
  ]);

  protected readonly columns = computed<readonly CoreValueHelpColumn<LibraryItem>[]>(() => [
    {
      id: 'code',
      header: this.translate.instant('nongNghiep.chung.cot.ma'),
      value: (i) => i.code,
      rowHeader: true,
    },
    {
      id: 'name',
      header: this.translate.instant('nongNghiep.chung.cot.ten'),
      value: (i) => i.name,
    },
    ...this.extraColumns().map((c) => ({
      id: c.field,
      header: c.header,
      value: (i: LibraryItem) => this.columnText(i.fields[c.field], c.i18nPrefix),
    })),
  ]);

  /** Cột mang mã thì dịch mã ra nhãn; mã không có câu dịch giữ nguyên. */
  private columnText(
    raw: string | null | undefined,
    prefix: string | readonly string[] | undefined,
  ): string | null | undefined {
    if (!raw || prefix === undefined) return raw;
    for (const p of typeof prefix === 'string' ? [prefix] : prefix) {
      const key = `${p}.${raw}`;
      const text = this.translate.instant(key) as string;
      if (text !== key) return text;
    }
    return raw;
  }

  /** Tính lại mỗi lần mở hộp (đọc `open()`), để chữ theo ngôn ngữ đang dùng. */
  protected readonly valueHelpTexts = computed(() => {
    this.store().open();
    return libraryValueHelpTexts(this.translate);
  });

  protected readonly itemKey = (item: LibraryItem): string => item.key;
  protected readonly itemLabel = (item: LibraryItem): string => item.name;

  /** `Segmented` có thể phát `undefined` khi chưa chọn gì; hộp luôn có một mục đang chọn nên bỏ qua ca đó. */
  protected onMode(mode: LibraryMode | undefined): void {
    if (mode !== undefined) this.store().setMode(mode);
  }

  /** Ô lọc trả khoá một giá trị hay `null`; kiểu của `Combobox` là `string | null`. */
  protected onFilter(param: string, value: string | null): void {
    this.store().setFilter(param, value);
  }
}
