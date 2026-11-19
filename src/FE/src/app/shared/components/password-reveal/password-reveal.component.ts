import { ChangeDetectionStrategy, Component, effect, input, model, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { CoreIcon } from '../icon/public-api';

/**
 * Nút hiện/ẩn mật khẩu của ô mật khẩu — mã riêng, giữ chức năng đang có của `FormField` bản trước
 * (`revealable`, mặc định bật cho mọi ô mật khẩu) khi `core-form-field` sinh từ NXT không có nút này
 * (ADR-0141 quyết định 42: mẫu làm mất một chức năng đang có thì giữ chức năng). Đặt vào khe `[coreSuffix]`
 * của `core-form-field`, trỏ `for` vào chính ô: `<core-password-reveal coreSuffix [for]="oMatKhau" />`.
 * Icon `show` · `hide` — Icons.md §5.5. Component dumb: chỉ đổi `type` của ô nó trỏ tới.
 */
@Component({
  selector: 'core-password-reveal',
  imports: [CoreButton, CoreIcon, CoreTooltip, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './password-reveal.component.html',
  styleUrl: './password-reveal.component.scss',
})
export class CorePasswordReveal {
  /** Ô mật khẩu mà nút điều khiển. */
  readonly for = input.required<HTMLInputElement>();

  /**
   * Mật khẩu đang hiện dạng chữ. Hai chiều — `[(visible)]` — để nơi ghép đổi sang chế độ hiện từ bên ngoài, như ô mật
   * khẩu tạm vừa sinh mật khẩu (`core-temp-password-field`).
   */
  readonly visible = model(false);
  /**
   * Ô đang khoá (form khoá lúc gửi) thì nút khoá kèm. Đọc `disabled` của ô qua signal: thuộc tính DOM không phải
   * signal nên component `OnPush` không tự vẽ lại khi form khoá ô — quan sát thuộc tính `disabled` của chính ô.
   */
  protected readonly khoa = signal(false);

  constructor() {
    effect(() => {
      this.for().type = this.visible() ? 'text' : 'password';
    });
    effect((onCleanup) => {
      const o = this.for();
      this.khoa.set(o.disabled);
      const quanSat = new MutationObserver(() => this.khoa.set(o.disabled));
      quanSat.observe(o, { attributes: true, attributeFilter: ['disabled'] });
      onCleanup(() => quanSat.disconnect());
    });
  }

  protected dao(): void {
    this.visible.update((v) => !v);
  }
}
