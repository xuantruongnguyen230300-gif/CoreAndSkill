import { Injectable, computed, signal } from '@angular/core';

/**
 * Trạng thái chung của một khung ứng dụng (Design/Components/AppShell.md §API dự kiến, `ShellState`): khung cấp,
 * thanh đầu và dải điều hướng đọc. Một bản cho mỗi `core-app-shell`.
 */
@Injectable()
export class CoreShellState {
  /** Khung hẹp dưới `$bp-sm` (600px): dải điều hướng thành dải phủ. */
  readonly mobile = signal(false);
  /** Dải phủ đang mở — chỉ có nghĩa khi `mobile`. */
  readonly mobileOpen = signal(false);
  /** Lựa chọn thu gọn ĐÃ LƯU của người dùng. Dải đọc và ghi qua `model` `collapsed` của nó; nút ☰ đọc để đặt nhãn. */
  readonly collapsed = signal(false);
  /** Khung hẹp từ 600px tới dưới 1100px (hành vi 14): dải tự về dải icon mà KHÔNG ghi `collapsed`. */
  readonly autoNarrow = signal(false);
  /** Ghi đè TẠM khi tự thu hẹp — ☰ bấm lúc này chỉ đổi giá trị này, không ghi nhớ; khung đổi khổ thì về `null`. */
  readonly tamRail = signal<boolean | null>(null);
  /** Dải đang là dải icon: ghi đè tạm, rồi tự thu hẹp hay lựa chọn đã lưu; dưới 600px luôn là dải phủ nên không. */
  readonly rail = computed(() => this.railVoi(this.collapsed()));
  /** Tuyến hiện tại do nơi dựng khung truyền vào khung (`activeRoute`); dải đọc khi không có input riêng. */
  readonly activeRoute = signal('');
  /** Id của `<nav>` của dải — đích `aria-controls` của nút ☰. */
  readonly navId = signal<string | null>(null);
  /** Phần tử nhận lại focus khi dải phủ đóng — nút ☰. */
  returnFocus: HTMLElement | null = null;
  /** Dải đăng ký cách đảo `model` `collapsed` của nó, để nút ☰ đổi được giá trị hai chiều mà nơi dựng khung ghi nhớ. */
  private daoDai: (() => void) | null = null;

  dangKyDai(dao: (() => void) | null): void {
    this.daoDai = dao;
  }

  /** Như `rail` nhưng với `collapsed` do dải đưa vào — không trễ một nhịp so với `model` của dải. */
  railVoi(collapsed: boolean): boolean {
    return !this.mobile() && (this.tamRail() ?? (this.autoNarrow() || collapsed));
  }

  /**
   * Nút ☰ (hành vi 11, 14): từ 600px đảo dải icon — khi đang tự thu hẹp chỉ đổi tạm, không ghi nhớ; dưới 600px mở,
   * đóng dải phủ.
   */
  toggle(trigger?: HTMLElement | null): void {
    if (this.mobile()) {
      if (this.mobileOpen()) this.close();
      else this.open(trigger);
      return;
    }
    if (this.autoNarrow()) {
      this.tamRail.set(!this.rail());
      return;
    }
    if (this.daoDai) this.daoDai();
    else this.collapsed.update((c) => !c);
  }

  open(trigger?: HTMLElement | null): void {
    this.returnFocus = trigger ?? null;
    this.mobileOpen.set(true);
  }

  close(): void {
    this.mobileOpen.set(false);
  }
}

/** Phần tử chủ của khung → trạng thái của nó. Tìm theo DOM, không theo DI: xem `coreShellStateOf`. */
const SHELLS = new WeakMap<Element, CoreShellState>();

export function dangKyKhung(host: Element, state: CoreShellState): void {
  SHELLS.set(host, state);
}

/**
 * Trạng thái của khung gần nhất THEO DOM chứa `el`, hay `null`. DI không trả lời được câu này: nội dung chiếu qua
 * một component bọc khung inject từ nơi nó được khai, nên trượt khung của lớp bọc hay với tới khung ngoài.
 */
export function coreShellStateOf(el: Element): CoreShellState | null {
  const shell = el.parentElement?.closest('.core-app-shell');
  return (shell && SHELLS.get(shell)) || null;
}
