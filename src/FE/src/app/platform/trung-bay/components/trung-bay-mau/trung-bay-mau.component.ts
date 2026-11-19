import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * Một mẫu: component thật trong khung, kèm nhãn nói đây là biến thể hay trạng thái nào. `nhan` là
 * định danh của API (`primary`, `sm`) hay một câu đã dịch. `rong` cho mẫu cần chỗ rộng (lịch, alert).
 * Component dumb, chỉ vẽ khung.
 */
@Component({
  selector: 'app-trung-bay-mau',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trung-bay-mau.component.html',
  styleUrl: './trung-bay-mau.component.scss',
  host: { '[attr.data-rong]': 'rong() || null', '[attr.data-ca-hang]': 'caHang() || null' },
})
export class TrungBayMauComponent {
  /** Nhãn dưới mẫu. */
  readonly nhan = input.required<string>();
  /** Mẫu chiếm cả hàng khi đủ chỗ. */
  readonly rong = input(false, { transform: booleanAttribute });
  /** Mẫu chiếm trọn một hàng — cho mẫu cần bề rộng cả vùng nội dung (bảng, đầu trang, dải phân trang). */
  readonly caHang = input(false, { transform: booleanAttribute });
}
