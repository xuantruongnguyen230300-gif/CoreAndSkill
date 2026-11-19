import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CORE_ICONS, type CoreIconData, type CoreIconName } from './sinh-du-lieu-icon';

export type CoreIconSize = 'sm' | 'md' | 'lg';

// Bảng tra theo chuỗi: khoá `CoreIconName` chặt cho `name`, nhưng đường phòng thủ (Icon.md, trạng thái `error`)
// phải chịu được tên không có trong bảng. Gán thẳng, không ép kiểu.
const BANG_TRA: Readonly<Record<string, CoreIconData | undefined>> = CORE_ICONS;

/**
 * Design/Components/Icon.md, Icons.md §1. Mã riêng: vẽ một icon Lucide bằng `<svg viewBox="0 0 24 24">`, mỗi đường
 * của dữ liệu là một `<path>` — nét `currentColor`, không tô, độ dày nét là token (ADR-0144 quyết định 6).
 * Ràng buộc thuộc tính `d`, không `innerHTML`.
 * Giữ hợp đồng mà mã sinh gọi tới: lớp `CoreIcon`, selector `core-icon`, lớp chủ `core-icon` (CSS sinh của
 * tag, form-field… chọn `> .core-icon`), input `name`/`size`/`label`, cỡ kế thừa qua `--core-icon-size`.
 * Trang trí theo mặc định (`aria-hidden`); `label` chỉ cho icon mang nghĩa mà không có chữ đi kèm.
 */
@Component({
  selector: 'core-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
  host: {
    class: 'core-icon',
    '[attr.data-icon]': 'name()',
    '[attr.data-size]': 'size() ?? null',
  },
})
export class CoreIcon {
  /** Tên icon — kiểu hợp các khoá của `CORE_ICONS`, nên gõ sai trong template tĩnh là lỗi lúc build. */
  readonly name = input.required<CoreIconName>();
  /** sm · md · lg. Không đặt thì kế thừa `--core-icon-size` của component chứa icon. */
  readonly size = input<CoreIconSize>();
  /** Tên truy cập, chuỗi đã dịch. Chỉ cho icon mang nghĩa mà không có chữ đi kèm. */
  readonly label = input<string | null>(null);

  /** Dữ liệu của tên; tên không có trong bảng (đường phòng thủ) thì `null` — vẽ `svg` rỗng, không ném lỗi. */
  protected readonly duLieu = computed<CoreIconData | null>(() => BANG_TRA[this.name()] ?? null);
}
