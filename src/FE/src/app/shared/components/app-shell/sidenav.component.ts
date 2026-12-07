import type { ConnectedPosition } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { CoreIcon } from '../icon/public-api';
import {
  CoreMenu,
  CoreMenuItem,
  CoreMenuLabel,
  CoreMenuSeparator,
  CoreMenuTrigger,
} from '../menu/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import { type CoreNavItem, chuaTuyen, khopTuyen } from './nav-item';
import { taoDichKhung } from './dich';
import { CoreShellState } from './shell-state';
import { type NutHien, xuLyPhim } from './sidenav-phim';

let soDai = 0;

/**
 * Dải điều hướng (Design/Components/AppShell.md §`CoreSidenav`). Dải đầy đủ là cây `role="tree"` một điểm dừng Tab,
 * phím mũi tên ở `sidenav-phim.ts` (bản đồ phím ở AppShell.md); dải icon là `menubar` dọc, mục cha mở flyout. Mục lá
 * là `<a routerLink>` thật. Chọn mục ở dải phủ (dưới 600px) thì dải đóng.
 */
@Component({
  selector: 'core-sidenav',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    CoreIcon,
    CoreTooltip,
    CoreMenu,
    CoreMenuItem,
    CoreMenuLabel,
    CoreMenuSeparator,
    CoreMenuTrigger,
  ],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'core-sidenav',
    '[attr.data-rail]': 'rail() || null',
    '[attr.data-mobile]': 'mobile() || null',
    '[attr.data-trong-cot]': 'shell?.coCot() || null',
    '[attr.data-doi-dai]': 'shell?.doiDai() || null',
  },
})
export class CoreSidenav {
  protected readonly shell = inject(CoreShellState, { optional: true });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Cây tối đa hai cấp, nhãn đã dịch. Rỗng khi menu còn tải — khung dựng ngay. */
  readonly items = input<CoreNavItem[]>([]);
  /** Tuyến hiện tại; `null` thì đọc của khung (`CoreShellState.activeRoute`), không có khung thì chuỗi rỗng. */
  readonly activeRoute = input<string | null>(null);
  /** Dải icon, hai chiều; ghi nhớ là việc của nơi dựng khung. Bị bỏ qua dưới 600px. */
  readonly collapsed = model(false);
  /** Tên landmark `<nav>`; `null` dùng khoá `khung.dieuHuong.nhan`. */
  readonly label = input<string | null>(null);

  protected readonly navId = `core-sidenav-${soDai++}`;
  private readonly dich = taoDichKhung();
  protected readonly nhanNav = computed(() => this.label() ?? this.dich('khung.dieuHuong.nhan'));
  protected readonly mobile = computed(() => !!this.shell?.mobile());
  protected readonly rail = computed(() =>
    this.shell ? this.shell.railVoi(this.collapsed()) : this.collapsed(),
  );
  protected readonly tuyen = computed(() => this.activeRoute() ?? this.shell?.activeRoute() ?? '');
  private readonly boiCanhPhim = {
    host: this.host,
    hien: () => this.hien(),
    rail: () => this.rail(),
    moNhom: (khoa: string, item: CoreNavItem) => this.moNhom(khoa, item),
    daoNhom: (khoa: string, item: CoreNavItem, event?: Event) => this.daoNhom(khoa, item, event),
  };
  protected readonly flyoutPositions: ConnectedPosition[] = [
    { originX: 'end', originY: 'top', overlayX: 'start', overlayY: 'top' },
    { originX: 'end', originY: 'bottom', overlayX: 'start', overlayY: 'bottom' },
  ];

  /** Nhóm người dùng đã tự mở, đóng — thắng việc tự mở theo tuyến hiện tại. */
  private readonly daDao = signal<Record<string, boolean>>({});
  /** Mục vừa nhận focus — điểm dừng Tab đi theo nó (roving tabindex). */
  private readonly dangFocus = signal<string | null>(null);

  /** Mục đang hiện theo thứ tự đọc — cây đầy đủ: mục cấp một và con của nhóm đang mở; dải icon: chỉ cấp một. */
  protected readonly hien = computed<NutHien[]>(() => {
    const kq: NutHien[] = [];
    this.items().forEach((item, i) => {
      if (item.heading && !item.children?.length) return;
      const khoa = `g${i}`;
      kq.push({ khoa, item, cap: 1, cha: null });
      if (this.rail() || !item.children?.length || !this.moNhom(khoa, item)) return;
      item.children.forEach((con, j) => {
        if (!con.heading) kq.push({ khoa: `${khoa}-${j}`, item: con, cap: 2, cha: khoa });
      });
    });
    return kq;
  });

  /** Điểm dừng Tab duy nhất: mục vừa focus, rồi mục đang chọn (hay nhóm đóng chứa nó), rồi mục đầu. */
  protected readonly diemTab = computed(() => {
    const hien = this.hien();
    const f = this.dangFocus();
    if (f && hien.some((n) => n.khoa === f)) return f;
    return (
      (hien.find((n) => this.dangChon(n.item) || this.hinhChonNhom(n.khoa, n.item)) ?? hien[0])
        ?.khoa ?? null
    );
  });

  constructor() {
    effect(() => this.shell?.navId.set(this.navId));
    effect(() => {
      const thuGon = this.collapsed();
      untracked(() => this.shell?.collapsed.set(thuGon));
    });
    this.shell?.dangKyDai(() => this.collapsed.update((c) => !c));
    // Pha bắt: chạy TRƯỚC bộ nghe của nút mở flyout (CdkMenuTrigger mở menu bằng ↓ khi không có menu cha), để ↑ ↓
    // ở dải icon đi giữa mục như `menubar` dọc.
    const nghe = (e: KeyboardEvent): void => xuLyPhim(e, this.boiCanhPhim);
    this.host.addEventListener('keydown', nghe, true);
    inject(DestroyRef).onDestroy(() => {
      this.host.removeEventListener('keydown', nghe, true);
      this.shell?.dangKyDai(null);
    });
  }

  protected dangChon(item: CoreNavItem): boolean {
    return (
      !item.children?.length && !item.disabled && khopTuyen(item.link, this.tuyen(), item.exact)
    );
  }

  /** Nhóm đóng (hay ở dải icon) chứa mục đang chọn thì mang hình chọn. */
  protected hinhChonNhom(khoa: string, item: CoreNavItem): boolean {
    return (
      !!item.children?.length &&
      (this.rail() || !this.moNhom(khoa, item)) &&
      chuaTuyen(item, this.tuyen())
    );
  }

  /** Nhóm tự mở khi chứa tuyến hiện tại, tới khi người dùng tự mở, đóng; tiêu đề nhóm mặc định mở (hành vi 12). */
  protected moNhom(khoa: string, item: CoreNavItem): boolean {
    return this.daDao()[khoa] ?? (!!item.heading || chuaTuyen(item, this.tuyen()));
  }

  protected daoNhom(khoa: string, item: CoreNavItem, event?: Event): void {
    event?.preventDefault();
    const mo = !this.moNhom(khoa, item);
    this.daDao.update((d) => ({ ...d, [khoa]: mo }));
  }

  protected khiFocus(khoa: string): void {
    this.dangFocus.set(khoa);
  }

  /** Chọn một mục lá: ở dải phủ thì đóng dải . */
  protected khiChon(): void {
    if (this.mobile()) this.shell?.close();
  }

  /** Mục disabled ở dải icon nêu cả tên lẫn lý do — nhãn không hiện. */
  protected loiChuVoHieu(item: CoreNavItem): string {
    return [this.rail() ? item.label : '', item.hint].filter(Boolean).join(' — ');
  }

  protected phanTuCon(item: CoreNavItem): CoreNavItem[] {
    return (item.children ?? []).flatMap((c) =>
      c.children?.length ? [{ ...c, heading: true, children: undefined }, ...c.children] : [c],
    );
  }
}
