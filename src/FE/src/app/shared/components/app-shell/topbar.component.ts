import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  OnDestroy,
  OnInit,
  ViewContainerRef,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';

import { CoreButton } from '../button/public-api';
import { CoreIcon } from '../icon/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { taoDichKhung } from './dich';
import { CoreShellState } from './shell-state';

/**
 * Báo gỡ chỗ neo đầu trang KHI view chứa nó bị huỷ — sớm hơn việc Angular huỷ các view con của chỗ neo (ADR-0172 quyết
 * định 2: hàng chính là MỘT view dựng một lần, không được chết theo thanh đầu).
 *
 * Vì sao cần: Angular huỷ cây view theo thứ tự hậu tố — view con trước, rồi mới tới các `ngOnDestroy`, `DestroyRef` của
 * chính `core-topbar` (khai ở view cha của nó). Lúc đó view hàng chính nằm trong chỗ neo đã bị huỷ. Một view lồng
 * (`@if (state)` ở đầu thanh) là anh em ĐỨNG TRƯỚC chỗ neo trong cùng view của `core-topbar`, nên bị dọn trước nó: lệnh
 * `ngOnDestroy` của directive đặt trong view đó chạy khi hàng chính còn sống. Thứ tự anh em = thứ tự khai trong template —
 * đừng dời phần tử mang directive này xuống sau `<ng-container #neo>`. Ca `core-topbar bị huỷ khi đầu trang còn sống` ở
 * `page-header.dau-trang.spec.ts` canh điều đó.
 */
@Directive({ selector: '[coreTopbarNhaNeo]' })
export class CoreTopbarNhaNeo implements OnDestroy {
  readonly nha = input.required<() => void>({ alias: 'coreTopbarNhaNeo' });

  ngOnDestroy(): void {
    this.nha()();
  }
}

/**
 * Thanh đầu của khung (Design/Components/AppShell.md): phủ toàn bề rộng, cao cố định `--core-layout-header-height`.
 * Thứ tự (hành vi 10): nút ☰ → `[coreTopbarStart]` (thương hiệu) → trong thẻ: chỗ neo đầu trang → `[coreTopbarCenter]` →
 * khoảng giãn → `[coreTopbarEnd]` (theme, tài khoản do nơi dựng khung đổ vào).
 *
 * Thẻ (ADR-0172, chỉ trên nhánh dự án): phần bên phải cột thanh bên. Chỗ neo đầu trang là một `ViewContainerRef` khai ở
 * đầu thẻ; `CoreShellState` chèn vào đó hàng chính của `core-page-header` cấp 1 — từ 600px — hay để nó ở lại tại chỗ.
 * Thanh đầu không tự dựng tiêu đề nào: `<h1>` vẫn là của `core-page-header`. Dưới 600px (hay đứng ngoài khung) thẻ phủ
 * trọn bề ngang, chứa cả nút ☰ và thương hiệu, chỗ neo trống.
 *
 * Nút ☰ là đường duy nhất tới điều hướng, ở mọi khổ (hành vi 11): từ 600px đảo dải icon (tạm khi đang tự thu hẹp), dưới 600px mở, đóng dải
 * phủ. Đứng ngoài khung (không có `CoreShellState`) thì không vẽ nút — không có dải nào để điều khiển.
 */
@Component({
  selector: 'core-topbar',
  imports: [CoreButton, CoreIcon, CoreTooltip, CoreTopbarNhaNeo],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'core-topbar',
    '[attr.data-cot]': 'state?.coCot() || null',
    '[attr.data-rail]': 'state?.rail() || null',
  },
})
export class CoreTopbar implements OnInit {
  protected readonly state = inject(CoreShellState, { optional: true });
  private readonly dich = taoDichKhung();
  private readonly neo = viewChild.required('neo', { read: ViewContainerRef });
  private readonly huy = inject(DestroyRef);

  ngOnInit(): void {
    const khung = this.state;
    if (!khung) return;
    const neo = this.neo();
    khung.dangKyNeoDauTrang(neo);
    this.neoDaDangKy = neo;
    // Chỗ dựa cuối: `huyNeoDauTrang` gọi lần hai không lỗi. Đường chính là `nhaNeo` bên dưới (sớm hơn).
    this.huy.onDestroy(() => this.nhaNeo());
  }

  private neoDaDangKy: ViewContainerRef | null = null;

  /** Gỡ chỗ neo khỏi khung, đưa hàng chính của đầu trang về tại chỗ trước khi view của chỗ neo bị huỷ. Gọi lần hai không lỗi. */
  protected readonly nhaNeo = (): void => {
    const neo = this.neoDaDangKy;
    if (neo) this.state?.huyNeoDauTrang(neo);
  };

  /** `aria-expanded` của nút ☰: dải đang đầy đủ (từ 600px) hay dải phủ đang mở (dưới 600px). */
  protected readonly moRong = computed(() => {
    const s = this.state;
    if (!s) return false;
    return s.mobile() ? s.mobileOpen() : !s.rail();
  });

  /** Nhãn nút ☰ — đổi theo chế độ và theo trạng thái (AppShell.md §Accessibility, nút ☰). */
  protected readonly nhan = computed(() => {
    const s = this.state;
    if (s?.mobile())
      return this.dich(s.mobileOpen() ? 'khung.dieuHuong.dongDrawer' : 'khung.dieuHuong.moDrawer');
    return this.dich(s?.rail() ? 'khung.dieuHuong.moRong' : 'khung.dieuHuong.thuGon');
  });

  protected dao(event: Event): void {
    this.state?.toggle(event.currentTarget as HTMLElement);
  }
}
