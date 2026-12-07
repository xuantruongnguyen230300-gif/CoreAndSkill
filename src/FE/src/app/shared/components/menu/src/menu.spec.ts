import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { choChuyenDongXong, laDangRa } from '../../chuyen-dong.testing';
import { guiPhim } from '../../phim.testing';
import {
  CoreMenu,
  CoreMenuGroup,
  CoreMenuItem,
  CoreMenuItemRadio,
  CoreMenuLabel,
  CoreMenuTrigger,
} from './menu';

@Component({
  imports: [CoreMenu, CoreMenuGroup, CoreMenuItemRadio, CoreMenuLabel],
  template: `
    <div coreMenu>
      <div coreMenuLabel>Mật độ</div>
      <div coreMenuGroup label="Mật độ">
        @for (d of densities; track d) {
          <button coreMenuItemRadio [checked]="density() === d" (triggered)="density.set(d)">
            {{ d }}
          </button>
        }
      </div>
      <div coreMenuLabel>Sắp xếp</div>
      <div coreMenuGroup label="Sắp xếp">
        @for (s of sorts; track s) {
          <button coreMenuItemRadio [checked]="sort() === s" (triggered)="sort.set(s)">
            {{ s }}
          </button>
        }
      </div>
    </div>
  `,
})
class Host {
  readonly densities = ['Gọn', 'Vừa', 'Rộng'];
  readonly sorts = ['Tên', 'Ngày vào làm'];
  readonly density = signal('Vừa');
  readonly sort = signal('Tên');
}

describe('CoreMenu radio groups', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const item = (name: string) =>
      [...el.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')].find(
        (b) => b.textContent!.trim() === name,
      )!;
    return { fixture, host: fixture.componentInstance, el, item };
  }

  it('exposes named groups of menuitemradio', () => {
    const { el, item } = setup();
    const groups = [...el.querySelectorAll('[role="group"]')];
    expect(groups.map((g) => g.getAttribute('aria-label'))).toEqual(['Mật độ', 'Sắp xếp']);
    expect(item('Vừa').getAttribute('aria-checked')).toBe('true');
    expect(item('Tên').getAttribute('aria-checked')).toBe('true');
  });

  it('choosing in one group does not uncheck the other group', async () => {
    const { fixture, host, item } = setup();
    item('Gọn').click();
    await fixture.whenStable();
    expect(host.density()).toBe('Gọn');
    expect(item('Gọn').getAttribute('aria-checked')).toBe('true');
    expect(item('Vừa').getAttribute('aria-checked')).toBe('false');
    expect(item('Tên').getAttribute('aria-checked')).toBe('true');
  });
});

/**
 * Menu.md, mục liên kết: `coreMenuItem` trên `<a routerLink>` — vai `menuitem`, `Enter` VÀ `Space` đều điều hướng và đóng
 * menu, focus về nút gọi, `Ctrl`+bấm không bị chặn. `Cần chốt` 9: trên `<a>`, CDK chỉ đóng menu khi `Space` (anchor gốc
 * không nhận `Space`), nên mã bù `Space`. Phím là `keydown` tự phát (`guiPhim`, luật F66 — spec không dùng browser mode của Vitest),
 * mang `keyCode` như CDK đọc. Hệ quả: `isTrusted === false`, nên CDK coi Enter trên `<a>` là phím nó phải tự xử lý chứ không phải
 * phím trình duyệt tự bấm — ca Enter dưới đây kiểm phần mã của app (không chặn Enter, mục phát `triggered` một lần, đóng menu,
 * trả focus), KHÔNG kiểm việc trình duyệt tự bấm liên kết khi Enter thật. Phần điều hướng thật (`URL` đổi sang đích sau `Enter`)
 * do ca e2e `Enter trên mục <a routerLink>: URL đổi sang đích, menu đóng, focus về nút gọi` canh, kèm ca đỏ đối chứng, ở
 * `src/FE/e2e/trung-bay/menu-muc-lien-ket.spec.ts` (mẫu: `mau-menu.component.html`, «Mục liên kết · a[routerLink]»).
 */
@Component({
  imports: [CoreMenu, CoreMenuItem, CoreMenuTrigger, RouterLink],
  template: `
    <button type="button" class="nut-goi" [coreMenuTriggerFor]="menu">Thêm</button>
    <ng-template #menu>
      <div coreMenu>
        <a coreMenuItem routerLink="/dich" (triggered)="daChon = daChon + 1">Ma trận</a>
      </div>
    </ng-template>
  `,
})
class HostLienKet {
  daChon = 0;
}

@Component({ template: '' })
class TrangDich {}

describe('CoreMenuItem — mục liên kết trên <a routerLink>', () => {
  const huy: (() => void)[] = [];
  afterEach(() => {
    while (huy.length) huy.pop()!();
  });

  async function mo() {
    TestBed.configureTestingModule({
      animationsEnabled: true, // `animate.leave` tắt sẵn trong TestBed (ADR-0173 qđ 10)
      providers: [provideRouter([{ path: 'dich', component: TrangDich }])],
    });
    const fixture = TestBed.createComponent(HostLienKet);
    document.body.appendChild(fixture.nativeElement);
    huy.push(() => fixture.nativeElement.remove());
    await fixture.whenStable();
    const nut = fixture.nativeElement.querySelector('.nut-goi') as HTMLButtonElement;
    nut.focus();
    guiPhim('Enter');
    await fixture.whenStable();
    const muc = document.querySelector<HTMLAnchorElement>('a[role="menuitem"]')!;
    return { fixture, host: fixture.componentInstance, nut, muc, router: TestBed.inject(Router) };
  }

  it('<a> có href từ routerLink, vai menuitem, focus rơi vào mục khi mở bằng bàn phím', async () => {
    const { muc } = await mo();
    expect(muc.getAttribute('href')).toBe('/dich');
    expect(muc.getAttribute('role')).toBe('menuitem');
    expect(document.activeElement).toBe(muc);
  });

  /** Bắt ở pha bắt của `document` để giữ CHÍNH sự kiện — mục có thể chặn lan truyền, nên trình nghe pha nổi bọt sẽ mù. */
  function ghiPhim(): KeyboardEvent[] {
    const phimDaBam: KeyboardEvent[] = [];
    const ghi = (e: KeyboardEvent): void => void phimDaBam.push(e);
    document.addEventListener('keydown', ghi, true);
    huy.push(() => document.removeEventListener('keydown', ghi, true));
    return phimDaBam;
  }

  it('Space điều hướng, đóng menu, trả focus về nút gọi, phát triggered đúng một lần, không cuộn trang', async () => {
    const { fixture, host, nut, router } = await mo();
    const phimDaBam = ghiPhim();

    guiPhim(' ', { code: 'Space' });
    await fixture.whenStable();

    expect(router.url).toBe('/dich');
    // Focus về nút gọi NGAY, menu còn ở chiều ra (inert) cho tới hết hoạt cảnh.
    expect(document.activeElement).toBe(nut);
    await choChuyenDongXong();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(host.daChon).toBe(1);
    // Space: mã chặn mặc định để trang không cuộn.
    expect(phimDaBam.at(-1)!.defaultPrevented).toBe(true);
  });

  it('Enter: mã không chặn phím (để trình duyệt bấm mục), đóng menu, trả focus về nút gọi, phát triggered đúng một lần', async () => {
    const { fixture, host, nut } = await mo();
    const phimDaBam = ghiPhim();

    guiPhim('Enter', { code: 'Enter' });
    await fixture.whenStable();

    expect(document.activeElement).toBe(nut);
    await choChuyenDongXong();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(host.daChon).toBe(1);
    expect(phimDaBam.at(-1)!.defaultPrevented).toBe(false);
  });

  it('Ctrl+bấm không bị chặn: mã không gọi preventDefault, router không điều hướng', async () => {
    const { muc, router } = await mo();
    let biChan = true;
    const ghi = (e: Event): void => {
      biChan = e.defaultPrevented;
      e.preventDefault(); // chỉ để trình duyệt không mở tab mới trong ca đo
    };
    document.addEventListener('click', ghi);
    huy.push(() => document.removeEventListener('click', ghi));

    muc.dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true, cancelable: true }));

    expect(biChan).toBe(false);
    expect(router.url).toBe('/');
  });
});

/**
 * Menu.md mục *Accessibility* (Escape đóng và trả focus) và mục *Token dùng* (nền rê trên lớp nổi): menu không có mục
 * focus được thì focus ở lại nút mở và phím không đi qua menu — nút mở tự bắt Escape; menu là lớp nổi nên nền rê đọc bậc
 * `-raised` (theme tối sáng hơn nền menu).
 */
@Component({
  imports: [CoreMenu, CoreMenuItem, CoreMenuTrigger],
  template: `
    <button type="button" class="nut-rong" [coreMenuTriggerFor]="rong">Đang tải</button>
    <ng-template #rong><div coreMenu aria-busy="true"></div></ng-template>
    <button type="button" class="nut-muc" [coreMenuTriggerFor]="co">Thao tác</button>
    <ng-template #co>
      <div coreMenu>
        <button coreMenuItem>Sửa</button>
      </div>
    </ng-template>
  `,
})
class HostLopNoi {}

describe('CoreMenu — lớp nổi', () => {
  beforeEach(() => TestBed.configureTestingModule({ animationsEnabled: true }));

  async function mo(lop: string) {
    const fixture = TestBed.createComponent(HostLopNoi);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const nut = fixture.nativeElement.querySelector(lop) as HTMLButtonElement;
    nut.focus();
    nut.click();
    await fixture.whenStable();
    return { fixture, nut };
  }
  afterEach(() => {
    document.documentElement.removeAttribute('data-core-color');
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = ''));
    document.querySelectorAll('.nut-rong, .nut-muc').forEach((n) => n.parentElement?.remove());
  });

  it('menu không có mục focus được: Escape khi focus còn ở nút mở đóng menu, aria-expanded=false', async () => {
    const { fixture, nut } = await mo('.nut-rong');
    expect(nut.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('.core-menu')).not.toBeNull();
    expect(document.activeElement).toBe(nut);

    nut.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(nut);
    await choChuyenDongXong();
    expect(document.querySelector('.core-menu')).toBeNull();
  });

  describe('chiều ra (ADR-0173 quyết định 4.1: menu CDK đóng bằng detach(), animate.leave giữ hộp)', () => {
    it('Escape: hộp còn trong DOM mang inert và data-ra tới hết hoạt cảnh, aria-expanded=false và focus về nút NGAY, rồi hộp gỡ', async () => {
      const { fixture, nut } = await mo('.nut-muc');
      const menu = document.querySelector<HTMLElement>('.core-menu')!;
      await choChuyenDongXong();

      guiPhim('Escape');
      await fixture.whenStable();

      expect(nut.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(nut);
      expect(menu.isConnected, 'hộp còn tới hết chiều ra').toBe(true);
      expect(laDangRa(menu)).toBe(true);
      await choChuyenDongXong();
      expect(menu.isConnected).toBe(false);
    });

    it('bấm mục: hành động chạy NGAY khi bấm (không đợi chiều ra), hộp ra rồi gỡ', async () => {
      const { fixture, nut } = await mo('.nut-muc');
      const menu = document.querySelector<HTMLElement>('.core-menu')!;
      await choChuyenDongXong();
      let nhan = 0;
      menu.querySelector('.core-menu__item')!.addEventListener('click', () => nhan++);

      menu.querySelector<HTMLElement>('.core-menu__item')!.click();
      await fixture.whenStable();

      expect(nhan).toBe(1);
      expect(nut.getAttribute('aria-expanded')).toBe('false');
      expect(laDangRa(menu)).toBe(true);
      await choChuyenDongXong();
      expect(menu.isConnected).toBe(false);
    });

    it('hộp đang ra không nhận focus (inert): focus() vào mục trong nó không có tác dụng', async () => {
      const { fixture } = await mo('.nut-muc');
      const menu = document.querySelector<HTMLElement>('.core-menu')!;
      await choChuyenDongXong();
      guiPhim('Escape');
      await fixture.whenStable();
      const muc = menu.querySelector<HTMLElement>('.core-menu__item')!;
      muc.focus();
      expect(document.activeElement).not.toBe(muc);
      await choChuyenDongXong();
    });

    it('mở lại lúc hộp cũ còn đang ra: hộp cũ gỡ ngay, chỉ còn một hộp, không inert', async () => {
      const { fixture, nut } = await mo('.nut-muc');
      await choChuyenDongXong();
      guiPhim('Escape');
      await fixture.whenStable();
      expect(document.querySelectorAll('.core-menu')).toHaveLength(1);

      nut.click();
      await fixture.whenStable();

      const hop = document.querySelectorAll<HTMLElement>('.core-menu');
      expect(hop).toHaveLength(1);
      expect(laDangRa(hop[0])).toBe(false);
      expect(nut.getAttribute('aria-expanded')).toBe('true');
      await choChuyenDongXong();
      expect(document.querySelectorAll('.core-menu')).toHaveLength(1);
    });
  });

  it('Escape khi menu đóng không bị nút mở chặn', async () => {
    const { nut } = await mo('.nut-muc');
    nut.click();
    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    nut.dispatchEvent(esc);
    expect(esc.defaultPrevented).toBe(false);
  });

  it('menu nằm trong vùng chứa lớp nổi của CDK; theme tối: nền mục khi rê/focus sáng hơn nền menu', async () => {
    document.documentElement.setAttribute('data-core-color', 'dark');
    await mo('.nut-muc');
    const menu = document.querySelector<HTMLElement>('.core-menu')!;
    expect(menu.closest('.cdk-overlay-container')).not.toBeNull();
    const muc = menu.querySelector<HTMLElement>('.core-menu__item')!;
    muc.focus();
    // Nền mục đổi màu theo chuyển tiếp (§7: rê, focus trên mục danh sách chạy `background-color`): đo khi đã xong.
    await choChuyenDongXong();
    const tinh = (e: Element) => getComputedStyle(e).backgroundColor;
    expect(tinh(muc)).toBe(giaTriToken('backgroundColor', '--core-color-bg-surface-raised-hover'));
    expect(tinh(menu)).toBe(giaTriToken('backgroundColor', '--core-color-bg-surface-raised'));
    const chia = (c: string) =>
      c
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number)
        .reduce((a, b) => a + b, 0);
    expect(chia(tinh(muc))).toBeGreaterThan(chia(tinh(menu)));
  });
});

@Component({
  imports: [CoreMenu, CoreMenuItem, CoreMenuItemRadio, CoreMenuGroup],
  template: `
    <div coreMenu class="tron">
      <div coreMenuGroup label="Mật độ">
        <button coreMenuItemRadio [checked]="true">Gọn</button>
      </div>
      <button coreMenuItem>Xuất tệp</button>
    </div>
    <div coreMenu class="chi-lenh">
      <button coreMenuItem>Sửa</button>
    </div>
  `,
})
class HostTron {}

describe('CoreMenu — trộn mục radio và mục lệnh (Menu.md mục Kích thước)', () => {
  /** Toạ độ ngang nơi chữ của mục bắt đầu. */
  const mepChu = (muc: HTMLElement): number => {
    const r = document.createRange();
    const chu = [...muc.childNodes].find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim(),
    )!;
    r.selectNodeContents(chu);
    return r.getBoundingClientRect().left;
  };

  it('hộp có mục radio: mục lệnh chừa cùng cột dấu tick, mép chữ thẳng một đường', () => {
    const fixture = TestBed.createComponent(HostTron);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const radio = el.querySelector<HTMLElement>('.tron [coreMenuItemRadio]')!;
    const lenh = el.querySelector<HTMLElement>('.tron [coreMenuItem]')!;
    expect(Math.abs(mepChu(radio) - mepChu(lenh))).toBeLessThan(0.5);
    fixture.nativeElement.remove();
  });

  it('hộp chỉ có mục lệnh: không chừa cột dấu tick', () => {
    const fixture = TestBed.createComponent(HostTron);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const lenh = el.querySelector<HTMLElement>('.chi-lenh [coreMenuItem]')!;
    const trong = el.querySelector<HTMLElement>('.tron [coreMenuItem]')!;
    expect(mepChu(lenh) - lenh.getBoundingClientRect().left).toBeLessThan(
      mepChu(trong) - trong.getBoundingClientRect().left,
    );
    fixture.nativeElement.remove();
  });
});
