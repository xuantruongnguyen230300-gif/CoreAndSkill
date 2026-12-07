import { CdkMenu, CdkMenuItemRadio } from '@angular/cdk/menu';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  input,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { chieuRaLopNoi } from '../chuyen-dong-lop-noi';
import { CoreIcon } from '../icon/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { CoreMenuItem } from '../menu/public-api';
import { CoreMenuItemRadio } from '../menu/public-api';
import { CoreMenuSeparator } from '../menu/public-api';
import { CoreMenu } from '../menu/public-api';
import type { UiMenuItem } from './ui-menu-item';

interface MucDaXep {
  readonly muc: UiMenuItem;
  /** Có vạch ngăn đứng ngay trước mục này (mục `danger` đầu tiên, khi còn mục thường đứng trước). */
  readonly vachNganTruoc: boolean;
}

/**
 * Design/Components/Menu.md. Menu **theo dữ liệu** — mặt thứ hai của cùng lớp CDK, CoreAndSkill thêm so với
 * NXT: danh sách hành động sinh từ mảng của màn (menu hàng, menu tài khoản, menu theme). Đặt trong
 * `<ng-template>` của `coreMenuTriggerFor`.
 *
 * - Mục `danger` tự dồn xuống cuối, sau MỘT vạch ngăn; vạch chỉ có khi cả hai nhóm đều có mục.
 * - Mục khoá vẫn hiện, vẫn nhận focus, vẫn nằm trong vòng `↑` `↓`; kích hoạt không phát `selected`. Lý do khoá
 *   hiện bằng `coreTooltip` (hướng `start`).
 * - `selectedKey` khác `null` → menu chọn một giá trị: mọi mục `menuitemradio`, mục trùng khoá nhận focus khi mở;
 *   chọn lại đúng mục đang chọn không phát `selected`.
 * - `items` rỗng → đúng một dòng chữ, không mở menu rỗng không chữ.
 * - Không tiêu đề: người dùng biết đang thao tác dòng nào qua tên truy cập của
 *   nút mở và của hộp menu (`ariaLabel` mang tên đối tượng). Menu tài khoản có đầu riêng theo `ui5-user-menu`.
 *
 * Hộp menu (`[coreMenu]`) là phần tử bên trong chứ không phải phần tử chủ: `CdkMenu` tìm mục bằng
 * `ContentChildren`, mà mục nằm trong view của component này thì không là nội dung chiếu của phần tử chủ.
 * Phần tử chủ `core-menu-list` là `display: contents`.
 */
@Component({
  selector: 'core-menu-list',
  imports: [
    TranslatePipe,
    CoreIcon,
    CoreTooltip,
    CoreMenu,
    CoreMenuItem,
    CoreMenuItemRadio,
    CoreMenuSeparator,
  ],
  templateUrl: './menu-list.component.html',
  styleUrl: './menu-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Chủ là phần tử gốc của nội dung menu CDK gỡ bằng `detach()`: chủ giữ hộp tới hết chiều ra (ADR-0173 qđ 4.1) — hộp là
  // con cháu nên không tự được Angular giữ. Hoạt cảnh vẽ ở hộp, theo dấu `data-ra` của chủ (menu.scss).
  host: { '(animate.leave)': 'chieuRa($event)' },
})
export class CoreMenuList {
  protected readonly chieuRa = chieuRaLopNoi;

  /** Mục. Rỗng thì hiện dòng chữ của trạng thái `empty`. */
  readonly items = input<readonly UiMenuItem[]>([]);
  /** Bắt buộc, không mặc định: một menu không nhãn là một menu vô danh với trình đọc màn hình. */
  readonly ariaLabel = input.required<string>();
  /** Khác `null` → menu chọn một giá trị. */
  readonly selectedKey = input<string | null>(null);

  /** Khoá của mục được chọn. Không phát khi mục đang khoá; không phát khi chọn lại mục đang `aria-checked`. */
  readonly selected = output<string>();

  protected readonly trong = computed(() => this.items().length === 0);
  protected readonly laRadio = computed(() => this.selectedKey() !== null);
  protected readonly sapXep = computed<readonly MucDaXep[]>(() => {
    const thuong = this.items().filter((m) => !m.danger);
    const nguyHiem = this.items().filter((m) => m.danger);
    return [
      ...thuong.map((muc) => ({ muc, vachNganTruoc: false })),
      ...nguyHiem.map((muc, i) => ({ muc, vachNganTruoc: i === 0 && thuong.length > 0 })),
    ];
  });

  private readonly menu = viewChild(CdkMenu);
  private readonly cacMucRadio = viewChildren(CdkMenuItemRadio);

  constructor() {
    // CDK mặc định focus mục đầu (và trigger gọi nó đồng bộ lúc mở); menu chọn một giá trị phải đặt lại focus vào
    // mục đang chọn. Menu rỗng không cần nhánh riêng: dòng chữ rỗng là một mục `menuitem` khoá nên CDK focus nó,
    // `Escape` và `Tab` còn đóng được menu.
    afterNextRender(() => {
      const dangChon = this.cacMucRadio().find((m) => m.checked);
      if (dangChon) {
        this.menu()?.setActiveMenuItem(dangChon);
      }
    });
  }

  protected lyDoKhoa(muc: UiMenuItem): string {
    return muc.disabled ? (muc.disabledReason ?? '') : '';
  }

  protected chon(muc: UiMenuItem): void {
    if (muc.disabled || muc.key === this.selectedKey()) {
      return;
    }
    this.selected.emit(muc.key);
  }
}
