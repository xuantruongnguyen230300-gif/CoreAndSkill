import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { HARVEST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { unitLabel } from '../../../shared/state/summary-text';
import type { HarvestDetail } from '../../models/harvest.model';

/**
 * Hộp xem lần thu hoạch (spec màn 67, mục *Hộp xem*): `Dialog` `lg`, `Descriptions` hai cột — Lần thu hoạch (chỉ chế độ theo kế
 * hoạch), Nhóm sản xuất (không vẽ cho tài khoản liên kết), Mùa vụ, Loại, hai ngày, Tổng nông hộ, Số lần thu hoạch, sản lượng, Trạng
 * thái, rồi khối *Sản lượng theo nông hộ* (bảng thật: Nông hộ, Sản lượng đã thu mua; tài khoản liên kết nông hộ chỉ MỘT dòng — của
 * hộ mình, `TH-BR-05`; 0 dòng thì "Không có dữ liệu"); chân chỉ [Đóng] (bản đầu chỉ xem). Dữ liệu từ `GET harvests/{id}?mode=`. Component dumb.
 */
@Component({
  selector: 'app-harvest-view-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTable,
    CoreTableScroll,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './harvest-view-dialog.component.html',
  styles: `
    :host {
      display: contents;
    }
    .harvest-view__title {
      margin: var(--core-space-gap-lg) 0 var(--core-space-gap-md);
      font: var(--core-typography-heading-sm-weight) var(--core-typography-heading-sm-size) /
        var(--core-typography-leading) var(--core-font-family-sans);
      color: var(--core-color-text-strong);
    }
  `,
})
export class HarvestViewDialogComponent {
  /** Dòng đang xem; `null` thì hộp đóng. */
  readonly record = input<HarvestDetail | null>(null);
  /** Tài khoản liên kết nông hộ không thấy dòng Nhóm sản xuất (đã cố định). */
  readonly scoped = input(false);
  readonly closed = output<void>();

  private readonly translate = inject(TranslateService);
  protected readonly tag = computed(() => HARVEST_STATUS_TAGS[this.record()?.status ?? 'upcoming']);
  protected readonly unit = computed(() => {
    const u = this.record()?.unit;
    return u ? unitLabel(this.translate, u) : '';
  });
}
