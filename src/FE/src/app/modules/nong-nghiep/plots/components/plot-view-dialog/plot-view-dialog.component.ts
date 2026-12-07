import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
  DisplayUnitPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { addressText } from '../../../shared/models/address.model';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';
import type { Plot } from '../../models/plot.model';

/**
 * Hộp xem vườn (K8) — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách vườn*: `Dialog` cỡ `md`, hai cột —
 * Mã vườn, Nông hộ, Nhóm sản xuất, Tên vườn, Lĩnh vực, Diện tích, Diện tích sản xuất, Năng lực, Địa chỉ, quyền sở hữu,
 * Trạng thái và nhóm *Thông tin hệ thống*. Component dumb: bản ghi đến từ dòng của lưới. [Sửa…] chỉ khi có quyền Sửa.
 */
@Component({
  selector: 'app-plot-view-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    DisplayUnitPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plot-view-dialog.component.html',
  styleUrl: './plot-view-dialog.component.scss',
})
export class PlotViewDialogComponent {
  /** Vườn đang xem; `null` thì hộp đóng. */
  readonly plot = input<Plot | null>(null);
  /** Tên nhóm của nông hộ chủ vườn — card không trả tên, nơi dùng ghép từ danh sách nhóm. */
  readonly groupName = input<string | null>(null);
  /** Có quyền Sửa thì chân mới có [Sửa…]. */
  readonly canEdit = input(false);

  readonly closed = output<void>();
  readonly editRequested = output<void>();

  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected addressText(p: Plot): string {
    return addressText(p.address);
  }
}
