import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../../shared/components/dialog-host/dialog.component';
import { CoreTag } from '../../../../../../shared/components/tag/public-api';
import { CoreTable } from '../../../../../../shared/components/table/public-api';
import {
  DisplayDatePipe,
  DisplayTextPipe,
} from '../../../../../../shared/pipes/format/format-pipes';
import {
  CATALOG_SOURCE_LABEL_KEY,
  CATALOG_SOURCE_TONE,
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
  type CatalogRecord,
} from '../../../models/catalog.model';
import type { CatalogDetailView } from '../../models/catalog-view.model';

/**
 * Hộp xem chỉ đọc của màn danh mục (spec màn 44, K8): `Dialog` cỡ `lg`, thân là `Descriptions` hai cột — các mục của màn,
 * rồi Nguồn dữ liệu và Trạng thái (`core-tag`), nhóm *Thông tin hệ thống*, và bảng con (giai đoạn sinh trưởng) nếu có.
 * Chân [Đóng] rồi [Sửa…] (chỉ khi có quyền Sửa). Focus lúc mở vào chính hộp vì thân không có ô nhập. Dumb: nhận nội dung đã
 * dựng, phát `closed`, `editRequested`.
 */
@Component({
  selector: 'app-catalog-detail',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTable,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-detail.component.html',
  styleUrl: './catalog-detail.component.scss',
})
export class CatalogDetailComponent {
  /** Bản ghi đang xem; `null` thì hộp đóng. */
  readonly record = input<CatalogRecord | null>(null);
  readonly view = input<CatalogDetailView | null>(null);
  /** Tiêu đề đã dịch. */
  readonly title = input.required<string>();
  /** `false` ở màn khuôn rút gọn: không dòng *Nguồn dữ liệu*. */
  readonly showSource = input(true);
  /** Có quyền Sửa thì chân mới có [Sửa…]. */
  readonly canEdit = input(false);

  readonly closed = output<void>();
  readonly editRequested = output<void>();

  protected readonly sourceLabel = CATALOG_SOURCE_LABEL_KEY;
  protected readonly sourceTone = CATALOG_SOURCE_TONE;
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;
}
