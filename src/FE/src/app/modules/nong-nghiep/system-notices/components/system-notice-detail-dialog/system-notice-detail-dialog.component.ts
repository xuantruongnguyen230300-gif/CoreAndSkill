import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { SYSTEM_NOTICE_STATUS_TAGS } from '../../../shared/models/status-tags';
import type { SystemNotice } from '../../models/system-notice.model';

/**
 * Hộp xem thông báo hệ thống (K8; spec màn 77): `Dialog` `md`, `Descriptions` hai cột — Mã · Tiêu đề · Nội dung (`full`, giữ
 * xuống dòng) · Đối tượng nhận (`full`) · danh sách người nhận (`full`, đủ) · Trạng thái · Ngày gửi · Hoạt động · Thông tin hệ
 * thống. Chân [Đóng] · [Sửa…] (chỉ khi có quyền Sửa). Dumb: nhận bản ghi đã đọc chi tiết, phát `closed`, `editRequested`.
 */
@Component({
  selector: 'app-system-notice-detail-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './system-notice-detail-dialog.component.html',
})
export class SystemNoticeDetailDialogComponent {
  /** Thông báo đang xem; `null` thì hộp đóng. */
  readonly notice = input<SystemNotice | null>(null);
  readonly canEdit = input(false);
  readonly closed = output<void>();
  readonly editRequested = output<void>();

  protected readonly tags = SYSTEM_NOTICE_STATUS_TAGS;
  /** Tên người nhận cách nhau bằng dấu phẩy, đủ danh sách (không cắt). */
  protected readonly recipientNames = computed(
    () =>
      this.notice()
        ?.recipients.map((r) => r.name)
        .join(', ') ?? '',
  );
}
