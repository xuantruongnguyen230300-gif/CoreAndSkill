import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { DisplayFileSizePipe } from '../../../../../shared/pipes/format/format-pipes';
import type { DocumentAttachment } from '../../models/document-attachment.model';

/**
 * Danh sách tệp đính kèm CHỈ ĐỌC của trang xem chứng từ (spec màn 44 K8; thẻ `document-attachments.md` §4): mỗi hàng một tệp — biểu
 * tượng, tên là nút kiểu liên kết, dung lượng. Bấm tên phát `download` với `id` tệp; nơi dùng tải `Blob` qua `DocumentFilesService`
 * rồi lưu (không mở thẳng URL API — endpoint đòi `X-XSRF-TOKEN`). Không có nút Gỡ: chứng từ khoá thì không thêm, không bớt tệp (§5).
 * Dumb (F11): không inject service.
 */
@Component({
  selector: 'app-attachment-links',
  imports: [CoreIcon, DisplayFileSizePipe, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './attachment-links.component.html',
  styleUrl: './attachment-links.component.scss',
})
export class AttachmentLinksComponent {
  readonly files = input.required<readonly DocumentAttachment[]>();
  /** `id` của tệp người dùng bấm tên để tải về. */
  readonly download = output<string>();
}
