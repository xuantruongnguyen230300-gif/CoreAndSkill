import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { REQUISITION_STATUS_TAGS } from '../../../shared/models/status-tags';
import type { DiseaseDiary } from '../../models/disease-diary.model';

/** Ca của khối *Quy định xử lý* (spec màn 58): có quy định khớp, mùa vụ chưa chọn quy định, hay quy định không hợp với bệnh. */
export type RegulationCase = 'match' | 'none' | 'noMatch';

/** Độ dài mô tả quy định hiện gọn trước khi bấm "Xem thêm". */
const CLAMP = 240;

/**
 * Hộp xem nhật ký (spec màn 58, mục *Hộp xem nhật ký và yêu cầu cấp phát vật tư*): `Dialog` `lg`, thân `Descriptions` hai cột,
 * khối *Quy định xử lý* (chỉ để tham khảo, ba ca) và chân [Đóng] · [Yêu cầu cấp phát vật tư…] (chỉ khi Không yêu cầu hay Từ chối
 * và có quyền). Nhật ký không Sửa, không Xoá. Dumb: nhận nhật ký đã đọc chi tiết, phát `closed`, `requestRequested`.
 */
@Component({
  selector: 'app-disease-diary-detail-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreIcon,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './disease-diary-detail-dialog.component.html',
  styleUrl: './disease-diary-detail-dialog.component.scss',
})
export class DiseaseDiaryDetailDialogComponent {
  /** Nhật ký đang xem; `null` thì hộp đóng. */
  readonly diary = input<DiseaseDiary | null>(null);
  readonly regulationCase = input<RegulationCase>('none');
  /** Nút [Yêu cầu cấp phát vật tư…]: có quyền và trạng thái là Không yêu cầu hay Từ chối. */
  readonly canRequest = input(false);
  /** Tài khoản liên kết nông hộ không thấy dòng Nông hộ (đã cố định). */
  readonly scoped = input(false);

  readonly closed = output<void>();
  readonly requestRequested = output<void>();

  protected readonly tags = REQUISITION_STATUS_TAGS;
  /** Mô tả của hộp: "{{dịch bệnh}} — {{vườn}}". */
  protected readonly description = computed(() => {
    const d = this.diary();
    return d === null ? null : `${d.diseaseName} — ${d.plotName}`;
  });
  protected readonly expanded = signal(false);

  /** Mô tả quy định: gọn tới `CLAMP` ký tự, "Xem thêm" mở rộng tại chỗ. */
  protected clamped(text: string): { text: string; cut: boolean } {
    return !this.expanded() && text.length > CLAMP
      ? { text: `${text.slice(0, CLAMP).trimEnd()}…`, cut: true }
      : { text, cut: false };
  }

  protected toggle(): void {
    this.expanded.update((v) => !v);
  }
}
