import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/**
 * Một component của trang trưng bày = một `<section>` có `h2` là tên component. `ma` là id ổn định của
 * section (tên entry point, ví dụ `form-field`) — mục lục của trang và ca lưới e2e/axe nhắm theo id đó.
 * Thêm một component vào trang là thêm một `app-trung-bay-muc` (xem `models/trung-bay.model.ts`).
 * `tuongTac` thêm dòng nhắc trạng thái không dựng tĩnh được (hover, focus-visible): rê chuột hay Tab
 * để xem, không giả lập. Component dumb, chỉ vẽ khung.
 */
@Component({
  selector: 'app-trung-bay-muc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trung-bay-muc.component.html',
  styleUrl: './trung-bay-muc.component.scss',
})
export class TrungBayMucComponent {
  /** Id của `<section>`; ổn định theo tên entry point. */
  readonly ma = input.required<string>();
  /** Tên component. */
  readonly tieuDe = input.required<string>();
  /** Một câu nói trang đang trưng bày gì. */
  readonly moTa = input<string | null>(null);
  /** Component có trạng thái chỉ thấy khi tương tác (hover, focus-visible). */
  readonly tuongTac = input(false, { transform: booleanAttribute });

  protected readonly idTieuDe = computed(() => `${this.ma()}-tieu-de`);
}
