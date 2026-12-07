import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { TRUY_VAN_DUOI_BP_NAV } from '../../../core/theme/diem-ngat';
import { CoreAppShell } from './app-shell.component';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreBrand } from './brand.component';
import { CoreSidenav } from './sidenav.component';
import { CoreTopbar } from './topbar.component';

/**
 * Design/Components/AppShell.md mục *Thương hiệu* (người dùng chốt 2026-11-17): ô logo vuông bo góc nền màu chủ đạo chữ
 * viết tắt + tên sản phẩm đậm + tên đơn vị nhỏ bên dưới; `logoUrl` thay ô chữ; dải icon chỉ còn ô logo.
 */
@Component({
  imports: [CoreBrand],
  template: `<core-brand
    name="CoreAndSkill"
    shortName="CS"
    [subtitle]="donVi()"
    [logoUrl]="logo()"
  />`,
})
class HostRieng {
  readonly donVi = signal<string | null>('Đơn vị mẫu');
  readonly logo = signal<string | null>(null);
}

@Component({
  imports: [CoreAppShell, CoreTopbar, CoreSidenav, CoreBrand],
  template: `
    <core-app-shell>
      <core-topbar>
        <a coreTopbarStart href="/"
          ><core-brand name="CoreAndSkill" shortName="CS" subtitle="Đơn vị mẫu"
        /></a>
      </core-topbar>
      <core-sidenav [items]="[]" [(collapsed)]="gon" />
      <h1>Trang</h1>
    </core-app-shell>
  `,
})
class HostTrongKhung {
  readonly gon = signal(false);
}

describe('CoreBrand', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslateService()],
    });
  });

  describe('đứng riêng', () => {
    let fixture: ComponentFixture<HostRieng>;
    const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(HostRieng);
      await fixture.whenStable();
    });

    it('mặc định: ô chữ viết tắt (trang trí), tên sản phẩm đậm, tên đơn vị nhỏ bên dưới', () => {
      const o = goc().querySelector('.core-brand__mark')!;
      expect(o.getAttribute('aria-hidden')).toBe('true');
      expect(o.textContent?.trim()).toBe('CS');
      expect(goc().querySelector('img')).toBeNull();
      const ten = goc().querySelector<HTMLElement>('.core-brand__name')!;
      const phu = goc().querySelector<HTMLElement>('.core-brand__subtitle')!;
      expect(ten.textContent?.trim()).toBe('CoreAndSkill');
      expect(phu.textContent?.trim()).toBe('Đơn vị mẫu');
      expect(Number(getComputedStyle(ten).fontWeight)).toBeGreaterThanOrEqual(600);
      // Tên đơn vị nằm DƯỚI tên sản phẩm.
      expect(phu.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        ten.getBoundingClientRect().bottom - 1,
      );
    });

    it('ô logo là hình vuông bo góc theo token, nền màu chủ đạo (không phải màu nhấn đồng), chữ trên nền chủ đạo', () => {
      const o = goc().querySelector<HTMLElement>('.core-brand__mark')!;
      const r = o.getBoundingClientRect();
      expect(r.width).toBeGreaterThan(0);
      expect(r.width).toBe(r.height);
      const kieu = getComputedStyle(o);
      expect(parseFloat(kieu.borderTopLeftRadius)).toBeGreaterThan(0);
      expect(kieu.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-primary'));
      expect(kieu.backgroundColor).not.toBe(
        giaTriToken('backgroundColor', '--core-color-bg-accent'),
      );
      expect(kieu.color).toBe(giaTriToken('color', '--core-color-text-on-primary'));
    });

    it('không có tên đơn vị: không vẽ dòng phụ', async () => {
      fixture.componentInstance.donVi.set(null);
      await fixture.whenStable();
      expect(goc().querySelector('.core-brand__subtitle')).toBeNull();
    });

    it('có logoUrl: ảnh thay ô chữ, alt rỗng; ô không tô nền', async () => {
      fixture.componentInstance.logo.set(
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=',
      );
      await fixture.whenStable();
      const anh = goc().querySelector('.core-brand__mark img')!;
      expect(anh.getAttribute('alt')).toBe('');
      expect(goc().querySelector('.core-brand__initials')).toBeNull();
      const o = goc().querySelector<HTMLElement>('.core-brand__mark')!;
      expect(getComputedStyle(o).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('ngoài khung: luôn đủ chữ, không data-compact', () => {
      expect(goc().querySelector('core-brand')!.hasAttribute('data-compact')).toBe(false);
    });
  });

  describe('trong khung', () => {
    it('dải thu gọn: chỉ còn ô logo, chữ ẩn thị giác nhưng vẫn trong DOM làm tên truy cập', async () => {
      // Cửa sổ ca là 749px nên "dưới 1100px" khớp và dải tự về dải icon: ca cần khổ rộng để thấy dải đầy đủ trước.
      const that = window.matchMedia.bind(window);
      vi.spyOn(window, 'matchMedia').mockImplementation((q: string) =>
        q === TRUY_VAN_DUOI_BP_NAV
          ? ({
              matches: false,
              media: q,
              addEventListener: () => undefined,
              removeEventListener: () => undefined,
            } as unknown as MediaQueryList)
          : that(q),
      );
      const fixture = TestBed.createComponent(HostTrongKhung);
      await fixture.whenStable();
      const goc = fixture.nativeElement as HTMLElement;
      const brand = goc.querySelector('core-brand')!;
      expect(brand.hasAttribute('data-compact')).toBe(false);
      const ten = (): HTMLElement => goc.querySelector<HTMLElement>('.core-brand__name')!;
      expect(ten().getBoundingClientRect().width).toBeGreaterThan(8);

      fixture.componentInstance.gon.set(true);
      await fixture.whenStable();

      expect(brand.hasAttribute('data-compact')).toBe(true);
      expect(goc.querySelector('.core-brand__mark')).not.toBeNull();
      expect(ten().textContent?.trim()).toBe('CoreAndSkill');
      expect(getComputedStyle(ten()).display).not.toBe('none');
      expect(ten().getBoundingClientRect().width).toBeLessThanOrEqual(1);
      expect(goc.querySelector('a[coreTopbarStart]')!.textContent).toContain('Đơn vị mẫu');
    });
  });
});
