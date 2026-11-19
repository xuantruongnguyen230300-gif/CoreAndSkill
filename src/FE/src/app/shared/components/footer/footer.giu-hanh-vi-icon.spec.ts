import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoreFooter } from './footer.component';

/**
 * Ghim hành vi icon của Footer trước khi gỡ PrimeIcons (bước 2.0b, ADR-0131 quyết định 17): chỉ
 * liên kết ngoài (`external`) mang icon, icon là trang trí và không đổi tên liên kết. Khẳng định
 * theo `aria-hidden` — KHÔNG theo tên lớp của bộ icon cũ.
 *
 * Phải sửa khi thay: không có chỗ nào ở spec này.
 */
describe('CoreFooter — hành vi icon của liên kết ngoài', () => {
  let fixture: ComponentFixture<CoreFooter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoreFooter],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(CoreFooter);
    fixture.componentRef.setInput('links', [
      { label: 'Điều khoản', href: '/dieu-khoan' },
      { label: 'Trợ giúp', href: 'https://tro-giup.example', external: true },
    ]);
    fixture.detectChanges();
  });

  const lienKet = (): HTMLAnchorElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('footer nav a'));

  it('liên kết nội bộ không có icon; liên kết ngoài có đúng một icon trang trí', () => {
    const [noiBo, ngoai] = lienKet();

    expect(noiBo.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(ngoai.querySelectorAll('[aria-hidden="true"]').length).toBe(1);
  });

  it('icon không đổi tên liên kết: chữ của liên kết đúng là nhãn', () => {
    expect(lienKet().map((a) => a.textContent?.trim())).toStrictEqual(['Điều khoản', 'Trợ giúp']);
  });

  it('chỉ liên kết ngoài mới có icon: số liên kết có icon bằng số liên kết external', () => {
    expect(lienKet().filter((a) => a.querySelector('[aria-hidden="true"]') !== null).length).toBe(
      1,
    );
  });
});
