import { CdkScrollable } from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { TRUY_VAN_DUOI_BP_NAV, TRUY_VAN_DUOI_BP_SM } from '../../../core/theme/diem-ngat';
import { taoDichKhung } from './dich';
import { CoreShellState, dangKyKhung } from './shell-state';

let soKhung = 0;

/**
 * Khung ứng dụng (Design/Components/AppShell.md): thanh đầu phủ toàn bề rộng, dưới nó dải điều hướng và vùng nội
 * dung cuộn riêng. Từ 600px tới dưới 1100px dải tự về dải icon, không ghi lựa chọn đã lưu; dưới 600px dải thành
 * dải phủ toàn bề rộng hàng dưới thanh đầu — không lớp mờ, không hộp thoại: thanh đầu vẫn dùng được, chỉ `<main>`
 * `inert`.
 *
 * Mã riêng của CoreAndSkill (ngoại lệ mã NL-100). Component dumb: tuyến hiện tại đi vào qua `activeRoute`; ghi nhớ
 * lựa chọn thu gọn là việc của tầng smart.
 */
@Component({
  selector: 'core-app-shell',
  imports: [CdkScrollable],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CoreShellState],
  host: {
    class: 'core-app-shell',
    '[attr.data-mobile]': 'state.mobile() || null',
    '[attr.data-scroll]': 'scroll()',
    '(keydown.escape)': 'dongPhu()',
  },
})
export class CoreAppShell {
  protected readonly state = inject(CoreShellState);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** `container`: chỉ vùng nội dung cuộn (màn làm việc). `page`: cả tài liệu cuộn, thanh đầu và dải dính. */
  readonly scroll = input<'container' | 'page'>('container');
  /**
   * Tuyến hiện tại, đã bỏ gốc — nơi dựng khung đọc từ router (khung không tự nghe `Router`). Đổi giá trị là tín
   * hiệu "đổi tuyến": dải phủ đóng (hành vi 3).
   */
  readonly activeRoute = input('');

  /** Khung nằm trong một `<main>` khác (trang trưng bày): không thêm landmark thứ hai, không liên kết bỏ qua. */
  protected readonly nested = signal(false);
  protected readonly dangPhu = computed(() => this.state.mobile() && this.state.mobileOpen());
  protected readonly mainId = `core-main-${soKhung++}`;
  protected readonly dich = taoDichKhung();

  constructor() {
    dangKyKhung(this.host, this.state);
    this.theoDoiKhoHep();
    this.theoDoiTuThuHep();

    let tuyenTruoc: string | undefined;
    effect(() => {
      const tuyen = this.activeRoute();
      untracked(() => {
        this.state.activeRoute.set(tuyen);
        if (tuyenTruoc !== undefined && tuyen !== tuyenTruoc) this.state.close();
        tuyenTruoc = tuyen;
      });
    });

    afterNextRender(() => {
      this.nested.set(!!this.host.parentElement?.closest('main, [role="main"]'));
    });

    // Hành vi 4: mở dải phủ thì focus vào điểm dừng của cây; đóng thì trả focus về nút ☰.
    let moTruoc = false;
    effect(() => {
      const mo = this.dangPhu();
      if (mo === moTruoc) return;
      moTruoc = mo;
      queueMicrotask(() => {
        if (mo) {
          // Mục đang chọn trước (`aria-current`), không có thì điểm dừng đầu của cây.
          (
            this.host.querySelector<HTMLElement>('.core-app-shell__nav [aria-current="page"]') ??
            this.host.querySelector<HTMLElement>(
              '.core-app-shell__nav [tabindex="0"], .core-app-shell__nav a[href], .core-app-shell__nav button',
            )
          )?.focus();
        } else {
          this.state.returnFocus?.focus();
          this.state.returnFocus = null;
        }
      });
    });
  }

  protected dongPhu(): void {
    if (this.dangPhu()) this.state.close();
  }

  protected focusMain(event: Event): void {
    event.preventDefault();
    this.host.querySelector<HTMLElement>(`#${this.mainId}`)?.focus();
  }

  /** Dưới 600px dải thành dải phủ; lên từ 600px thì dải phủ đóng (hành vi 3). */
  private theoDoiKhoHep(): void {
    if (typeof matchMedia !== 'function') return;
    const truyVan = matchMedia(TRUY_VAN_DUOI_BP_SM);
    const ap = (hep: boolean): void => {
      this.state.mobile.set(hep);
      if (!hep) this.state.close();
    };
    ap(truyVan.matches);
    const khiDoi = (e: MediaQueryListEvent): void => ap(e.matches);
    truyVan.addEventListener('change', khiDoi);
    inject(DestroyRef).onDestroy(() => truyVan.removeEventListener('change', khiDoi));
  }

  /**
   * Hành vi 14: dưới `$bp-nav` (1100px) dải về dải icon mà KHÔNG ghi `collapsed` đã lưu; rộng trở lại thì áp lại lựa
   * chọn đã lưu. Đổi khổ qua ngưỡng bỏ ghi đè tạm của nút ☰.
   */
  private theoDoiTuThuHep(): void {
    if (typeof matchMedia !== 'function') return;
    const truyVan = matchMedia(TRUY_VAN_DUOI_BP_NAV);
    const ap = (hep: boolean): void => {
      if (hep === this.state.autoNarrow()) return;
      this.state.autoNarrow.set(hep);
      this.state.tamRail.set(null);
    };
    ap(truyVan.matches);
    const khiDoi = (e: MediaQueryListEvent): void => ap(e.matches);
    truyVan.addEventListener('change', khiDoi);
    inject(DestroyRef).onDestroy(() => truyVan.removeEventListener('change', khiDoi));
  }
}
