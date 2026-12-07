import { DOCUMENT } from '@angular/common';
import {
  EmbeddedViewRef,
  Injectable,
  OnDestroy,
  ViewContainerRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

/**
 * Hàng chính của một `core-page-header` cấp 1 đăng ký với khung (ADR-0172 quyết định 2): đúng MỘT embedded view dựng
 * một lần trong đời đầu trang; khung chỉ chèn lại chính view đó giữa hai chỗ neo, không dựng thể hiện thứ hai.
 */
export interface CoreDauTrangMuc {
  /** Embedded view duy nhất của hàng chính. */
  readonly view: EmbeddedViewRef<unknown>;
  /** Chỗ neo tại chỗ — giữa đường dẫn và nội dung mặc định của đầu trang. */
  readonly taiCho: ViewContainerRef;
  /** Khung báo hàng chính vừa nằm ở thanh đầu (`true`) hay tại chỗ (`false`). */
  readonly datViTri: (tren: boolean) => void;
}

/**
 * Trạng thái chung của một khung ứng dụng (Design/Components/AppShell.md §API dự kiến, `ShellState`): khung cấp,
 * thanh đầu và dải điều hướng đọc. Một bản cho mỗi `core-app-shell`.
 */
@Injectable()
export class CoreShellState implements OnDestroy {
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
  /**
   * Dải đang đổi bề rộng VÌ NGƯỜI DÙNG BẤM ☰ (ADR-0173, vai `sidebar`): chỉ lúc này bề rộng mới chạy hoạt cảnh. Tự thu hẹp
   * khi khung nhìn qua 1100px, hay áp lại lựa chọn đã lưu lúc khởi động, đổi tức thì (người dùng chốt 2026-11-26) — nên cờ
   * này về `false` trước mọi lần đổi do khổ khung. Gỡ khi hết chuyển tiếp bề rộng (`CoreAppShell.khiChuyenXong`).
   */
  readonly doiDai = signal(false);
  /** Dải đang là dải icon: ghi đè tạm, rồi tự thu hẹp hay lựa chọn đã lưu; dưới 600px luôn là dải phủ nên không. */
  readonly rail = computed(() => this.railVoi(this.collapsed()));
  /** Khung có cột thanh bên cố định (từ 600px); dưới 600px dải thành dải phủ nên không có cột. */
  readonly coCot = computed(() => !this.mobile());
  /** Tuyến hiện tại do nơi dựng khung truyền vào khung (`activeRoute`); dải đọc khi không có input riêng. */
  readonly activeRoute = signal('');
  /** Id của `<nav>` của dải — đích `aria-controls` của nút ☰. */
  readonly navId = signal<string | null>(null);
  /** Phần tử nhận lại focus khi dải phủ đóng — nút ☰. */
  returnFocus: HTMLElement | null = null;
  /** Dải đăng ký cách đảo `model` `collapsed` của nó, để nút ☰ đổi được giá trị hai chiều mà nơi dựng khung ghi nhớ. */
  private daoDai: (() => void) | null = null;

  private readonly doc = inject(DOCUMENT);
  /** Chỗ neo đầu trang của thanh đầu (`core-topbar` đăng ký khi dựng, gỡ khi huỷ). */
  private readonly neoTrenThanh = signal<ViewContainerRef | null>(null);
  /** Đầu trang đủ điều kiện (ADR-0172 quyết định 3) theo thứ tự đăng ký; đứng cuối còn sống thì được chỗ trên thanh đầu. */
  private readonly dauTrang: CoreDauTrangMuc[] = [];
  /** Chỗ chứa hiện tại của hàng chính từng đầu trang — để chỉ chèn lại khi chỗ đổi. */
  private readonly choHienTai = new WeakMap<CoreDauTrangMuc, ViewContainerRef>();
  private dangHuy = false;

  constructor() {
    // Đổi khổ qua 600px, hay chỗ neo vào/ra: dời hàng chính của đầu trang đang giữ chỗ trên thanh đầu. Lần đăng ký đầu
    // tiên không đi qua đây — `dangKyDauTrang` quyết chỗ NGAY, trước lần chèn view đầu tiên.
    effect(() => {
      this.mobile();
      this.neoTrenThanh();
      untracked(() => this.doiChoDauTrang());
    });
  }

  ngOnDestroy(): void {
    this.dangHuy = true;
    this.dauTrang.length = 0;
  }

  /** `core-topbar` khai chỗ neo đầu trang của nó. */
  dangKyNeoDauTrang(neo: ViewContainerRef): void {
    this.neoTrenThanh.set(neo);
    this.doiChoDauTrang();
  }

  /** `core-topbar` bị huỷ: gỡ chỗ neo, hàng chính đang ở đó (nếu còn sống) về tại chỗ. */
  huyNeoDauTrang(neo: ViewContainerRef): void {
    if (this.neoTrenThanh() !== neo) return;
    this.neoTrenThanh.set(null);
    this.doiChoDauTrang();
  }

  /**
   * Đầu trang cấp 1 đăng ký hàng chính của nó và được chèn NGAY vào đúng chỗ — thanh đầu nếu nó là đầu trang đăng ký
   * sau cùng, từ 600px, khung có chỗ neo; không thì tại chỗ. Chỉ khung dời view; đầu trang không tự dời.
   */
  dangKyDauTrang(muc: CoreDauTrangMuc): void {
    if (this.dangHuy) {
      this.chen(muc, muc.taiCho, false);
      return;
    }
    this.dauTrang.push(muc);
    this.doiChoDauTrang();
  }

  /** Đầu trang bị huỷ: gỡ đăng ký; đầu trang còn sống đăng ký sau cùng giờ có thể lên thanh đầu. Gọi lần hai không lỗi. */
  huyDauTrang(muc: CoreDauTrangMuc): void {
    const i = this.dauTrang.indexOf(muc);
    if (i < 0) return;
    this.dauTrang.splice(i, 1);
    this.choHienTai.delete(muc);
    if (!this.dangHuy) this.doiChoDauTrang();
  }

  private doiChoDauTrang(): void {
    if (this.dangHuy) return;
    const neo = this.neoTrenThanh();
    const tren = neo && !this.mobile() ? (this.dauTrang.at(-1) ?? null) : null;
    // Đầu trang rời thanh đầu về chỗ trước: hàng chính của đầu trang mới nhận chỗ sau, nên thanh đầu không có lúc nào
    // giữ hai hàng chính chiếu cùng nội dung.
    for (const muc of this.dauTrang) if (muc !== tren) this.chen(muc, muc.taiCho, false);
    if (tren && neo) this.chen(tren, neo, true);
  }

  /** Chèn lại chính view đó vào `dich`; focus đang ở trong hàng chính thì trả về đúng phần tử đó (quyết định 2). */
  private chen(muc: CoreDauTrangMuc, dich: ViewContainerRef, tren: boolean): void {
    if (muc.view.destroyed || this.choHienTai.get(muc) === dich) return;
    const dangFocus = this.doc.activeElement;
    const giu =
      dangFocus instanceof HTMLElement &&
      muc.view.rootNodes.some((n) => n instanceof Node && n.contains(dangFocus));
    dich.insert(muc.view);
    this.choHienTai.set(muc, dich);
    muc.datViTri(tren);
    if (giu && this.doc.activeElement !== dangFocus) dangFocus.focus({ preventScroll: true });
  }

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
    // Người dùng bấm: đổi bề rộng chạy hoạt cảnh. Cờ đặt TRƯỚC khi đổi dải — hai thuộc tính cùng về DOM một lượt, nên
    // `transition` của kiểu sau đổi có hiệu lực.
    this.doiDai.set(true);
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
