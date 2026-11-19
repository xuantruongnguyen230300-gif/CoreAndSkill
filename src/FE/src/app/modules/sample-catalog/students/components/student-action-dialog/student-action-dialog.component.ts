import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import type { StudentActionRequest } from '../../models/student.model';

/**
 * Hộp xác nhận Xoá một học sinh — `core-dialog-confirm`: chân [Huỷ] rồi [Xoá] (`danger`), focus lúc mở vào Huỷ, `Esc`
 * là Huỷ, bấm nền không đóng; đang chạy thì nút hành động `loading`, Huỷ khoá (AC-07.8). Câu theo TB-05 bản một học
 * sinh (spec màn, *Câu chữ* của M-01). Dùng chung cho danh sách và chi tiết. Dumb: mở khi `request` khác `null`, phát
 * lựa chọn của người dùng.
 */
@Component({
  selector: 'app-student-action-dialog',
  imports: [TranslatePipe, CoreDialogConfirm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-action-dialog.component.html',
})
export class StudentActionDialogComponent {
  readonly request = input.required<StudentActionRequest | null>();
  readonly loading = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  /** Tên và mã của lần mở gần nhất — giữ khi hộp đang đóng để chữ không đổi giữa hoạt ảnh đóng. */
  protected readonly params = computed(() => {
    const s = this.request()?.student;
    return { name: s?.name ?? '', code: s?.code ?? '' };
  });
}
