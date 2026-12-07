import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import { addressText } from '../../../shared/models/address.model';
import type { PlotChoice } from '../../../shared/models/plot-choice.model';
import type { PlotPickerStore } from '../../../shared/state/plot-picker.store';
import { SEASON_FIELD_ID, type SeasonFormStore } from '../../state/season-form.store';

const CHOOSE_ID = 'season-form-plots-choose';

/**
 * Khối *Nông hộ và vườn* của form mùa vụ (spec màn 55): hàng chữ phụ "Đã chọn n vườn của m nông hộ" kèm nút "Chọn vườn…" (mở hộp
 * C7), bảng các vườn đã chọn (`<table>` thật, `<caption>` ẩn) với nút gỡ từng vườn, và dòng lỗi dưới bảng khi máy chủ báo vườn
 * đang bị mùa vụ khác giữ. Mùa vụ Trong mùa vụ: chỉ đọc (không nút, không gỡ). Gỡ vườn thì focus sang nút gỡ của dòng kế, hết thì
 * vào "Chọn vườn…", và đọc lên "Đã gỡ vườn …". Component dumb: thao tác đi qua `SeasonFormStore` và `PlotPickerStore` do trang cấp.
 */
@Component({
  selector: 'app-season-plots-section',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreIcon,
    CoreLiveRegion,
    CoreTable,
    CoreTableScroll,
    CoreTooltip,
    DisplayNumberPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-plots-section.component.html',
  styleUrl: './season-plots-section.component.scss',
})
export class SeasonPlotsSectionComponent {
  readonly store = input.required<SeasonFormStore>();
  readonly picker = input.required<PlotPickerStore>();

  private readonly injector = inject(Injector);
  private readonly translate = inject(TranslateService);
  protected readonly ids = SEASON_FIELD_ID;
  protected readonly chooseId = CHOOSE_ID;

  protected address(p: PlotChoice): string {
    return addressText(p.address);
  }

  /** Hướng dẫn của nút khi chưa chọn nhóm: "Chọn nhóm sản xuất trước." */
  protected chooseHint(): string {
    return this.translate.instant('nongNghiep.chung.chon.chonTruoc', {
      truongCha: (
        this.translate.instant('nongNghiep.seasons.form.field.group') as string
      ).toLowerCase(),
    }) as string;
  }

  protected removeId(plotId: string): string {
    return `season-form-plot-remove-${plotId}`;
  }

  protected choose(): void {
    this.store().openPicker(this.picker());
  }

  protected remove(plotId: string): void {
    const next = this.store().removePlot(plotId);
    afterNextRender(
      () => {
        const target = next === null ? CHOOSE_ID : this.removeId(next);
        document.getElementById(target)?.focus();
      },
      { injector: this.injector },
    );
  }
}
