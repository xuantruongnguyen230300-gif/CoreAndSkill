import { FocusKeyManager, type FocusableOption } from '@angular/cdk/a11y';

import type { CoreNavItem } from './nav-item';

/** Một mục đang hiện của cây, theo thứ tự đọc: khoá DOM, mục, cấp, khoá của mục cha. */
export interface NutHien {
  readonly khoa: string;
  readonly item: CoreNavItem;
  readonly cap: 1 | 2;
  readonly cha: string | null;
}

/** Phần của dải mà bộ xử lý phím cần: phần tử chủ, các mục đang hiện, trạng thái dải icon, mở/đóng nhóm. */
export interface BoiCanhPhim {
  readonly host: HTMLElement;
  hien(): readonly NutHien[];
  rail(): boolean;
  moNhom(khoa: string, item: CoreNavItem): boolean;
  daoNhom(khoa: string, item: CoreNavItem, event?: Event): void;
}

/** Sự kiện Enter mà `CdkMenuTrigger` đọc được — nó so `keyCode`, trường mà hàm dựng `KeyboardEvent` không nhận. */
function phimEnter(): KeyboardEvent {
  const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  Object.defineProperty(e, 'keyCode', { get: () => 13 });
  return e;
}

function phanTu(host: HTMLElement, khoa: string): HTMLElement | null {
  return host.querySelector<HTMLElement>(`[data-khoa="${khoa}"]`);
}

/**
 * Bàn phím của cây và của `menubar` (AppShell.md §Bản đồ phím). `↑ ↓ Home End` không vòng; `→ +` mở nhóm, `← -`
 * đóng nhóm hay về mục cha; `Space` trên mục lá như `Enter`. Dải icon: `→` trên mục cha mở flyout.
 */
export function xuLyPhim(event: KeyboardEvent, boi: BoiCanhPhim): void {
  const el = (event.target as HTMLElement).closest<HTMLElement>('[data-khoa]');
  if (!el || !boi.host.contains(el) || event.altKey || event.ctrlKey || event.metaKey) return;
  const hien = boi.hien();
  const i = hien.findIndex((n) => n.khoa === el.dataset['khoa']);
  if (i < 0) return;
  const n = hien[i];
  const coCon = !!n.item.children?.length;
  // Mục đang hiện theo thứ tự đọc; bộ quản lý của CDK đi ↑ ↓ Home End không vòng, kể cả qua mục disabled.
  const muc: FocusableOption[] = hien.map((x) => ({
    focus: () => phanTu(boi.host, x.khoa)?.focus(),
  }));
  const quanLy = new FocusKeyManager(muc).skipPredicate(() => false);
  quanLy.updateActiveItem(i);
  const di = (j: number): void => {
    event.preventDefault();
    event.stopPropagation();
    quanLy.setActiveItem(Math.max(0, Math.min(j, muc.length - 1)));
  };
  switch (event.key) {
    case 'ArrowDown':
      return di(i + 1);
    case 'ArrowUp':
      return di(i - 1);
    case 'Home':
      return di(0);
    case 'End':
      return di(muc.length - 1);
    case 'ArrowRight':
    case '+':
      if (boi.rail() && coCon && event.key === 'ArrowRight') {
        // Như Enter của nút mở flyout: mở và đưa focus vào mục đầu của flyout.
        event.preventDefault();
        event.stopPropagation();
        el.dispatchEvent(phimEnter());
        return;
      }
      if (coCon && !boi.moNhom(n.khoa, n.item)) boi.daoNhom(n.khoa, n.item, event);
      return;
    case 'ArrowLeft':
    case '-':
      if (boi.rail()) return;
      if (coCon && boi.moNhom(n.khoa, n.item)) boi.daoNhom(n.khoa, n.item, event);
      else if (n.cha) di(hien.findIndex((x) => x.khoa === n.cha));
      return;
    case ' ':
      if (el instanceof HTMLAnchorElement) {
        event.preventDefault();
        el.click();
      }
      return;
  }
}
