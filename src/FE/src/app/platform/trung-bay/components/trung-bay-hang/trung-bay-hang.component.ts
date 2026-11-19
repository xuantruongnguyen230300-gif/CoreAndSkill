import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let boDemId = 0;

/**
 * Một hàng mẫu trong section: tiêu đề `h3` (nhóm biến thể, nhóm trạng thái) cộng lưới các mẫu
 * `app-trung-bay-mau`. Component dumb, chỉ vẽ khung.
 */
@Component({
  selector: 'app-trung-bay-hang',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trung-bay-hang.component.html',
  styleUrl: './trung-bay-hang.component.scss',
})
export class TrungBayHangComponent {
  /** Tên nhóm mẫu, chuỗi đã dịch. */
  readonly tieuDe = input.required<string>();

  protected readonly idTieuDe = `trung-bay-hang-${boDemId++}`;
}
