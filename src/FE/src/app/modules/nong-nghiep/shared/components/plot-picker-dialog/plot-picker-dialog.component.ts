import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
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
  type CoreValueHelpTexts,
} from '../../../../../shared/components/value-help/public-api';
import { addressText } from '../../models/address.model';
import { dateText } from '../../models/date-text';
import type { PlotChoice } from '../../models/plot-choice.model';
import type { PlotPickerMode, PlotPickerStore } from '../../state/plot-picker.store';
import { libraryValueHelpTexts } from '../library-dialog/library-value-help-texts';

/**
 * Hộp chọn nhiều vườn (spec màn 52, C7): `Dialog` `lg` — `Segmented` *Có thể chọn* / *Không chọn được (n)*, thân `ValueHelp`
 * chọn nhiều (chế độ đầu) hay bảng chỉ đọc kèm cột *Đang thuộc mùa vụ* (chế độ hai), chân [Huỷ] [Chọn]. Component dumb về nghiệp
 * vụ (ADR-0049 điều 4): đọc `PlotPickerStore` qua `input()`; mùa vụ và công việc phát sinh dùng lại cùng một component.
 */
@Component({
  selector: 'app-plot-picker-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDialogHost,
    CoreEmptyState,
    CoreSegmented,
    CoreTable,
    CoreTableScroll,
    CoreValueHelp,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plot-picker-dialog.component.html',
  styleUrl: './plot-picker-dialog.component.scss',
})
export class PlotPickerDialogComponent {
  readonly store = input.required<PlotPickerStore>();
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.chung.chonVuon.${key}`, params) as string;
  }

  protected readonly modeOptions = computed<CoreSegmentedOption<PlotPickerMode>[]>(() => [
    { value: 'selectable', label: this.t('coThe') },
    { value: 'blocked', label: this.t('khongThe', { count: this.store().blockedCount() }) },
  ]);

  protected readonly columns = computed<readonly CoreValueHelpColumn<PlotChoice>[]>(() => [
    { id: 'plot', header: this.t('cot.vuon'), value: (p) => p.plotName, rowHeader: true },
    { id: 'household', header: this.t('cot.nongHo'), value: (p) => p.householdName },
    { id: 'address', header: this.t('cot.diaChi'), value: (p) => addressText(p.address) },
    {
      id: 'area',
      header: this.t('cot.dienTich'),
      value: (p) => p.areaHa,
      numeric: true,
    },
  ]);

  /** Tính lại mỗi lần mở hộp (đọc `open()`), để chữ theo ngôn ngữ đang dùng; dòng đếm nêu "vườn". */
  protected readonly valueHelpTexts = computed<Partial<CoreValueHelpTexts>>(() => {
    this.store().open();
    return {
      ...libraryValueHelpTexts(this.translate),
      selected: (count: number) => this.t('daChon', { count }),
    };
  });

  protected readonly itemKey = (p: PlotChoice): string => p.plotId;
  protected readonly itemLabel = (p: PlotChoice): string => p.plotName;

  /** `Segmented` có thể phát `undefined` khi chưa chọn gì; hộp luôn có một mục đang chọn nên bỏ qua ca đó. */
  protected onMode(mode: PlotPickerMode | undefined): void {
    if (mode !== undefined) this.store().setMode(mode);
  }

  protected address(p: PlotChoice): string {
    return addressText(p.address);
  }

  /** Cột *Đang thuộc mùa vụ*: tên mùa vụ và ngày kết thúc dự kiến (`MV-TB-03`); vườn hay nông hộ ngừng thì nêu lý do đó. */
  protected holder(p: PlotChoice): string {
    if (p.reason === 'plotHeld') {
      return this.t('giu', { name: p.heldBySeasonName ?? '', date: dateText(p.heldByEndDate) });
    }
    if (p.reason === 'householdInactive') return this.t('lyDo.householdInactive');
    if (p.reason === 'plotInactive') return this.t('lyDo.plotInactive');
    return '';
  }
}
