import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreFooter } from './footer.component';

/** Design/Components/Footer.md §Phiên bản hiển thị (Q59). */
describe('CoreFooter — phiên bản', () => {
  let fixture: ComponentFixture<CoreFooter>;
  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoreFooter],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(CoreFooter);
  });

  it('có mã: hiện sau bản quyền, ngăn bằng dấu · aria-hidden', () => {
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.componentRef.setInput('version', 'Phiên bản ac807bd');
    fixture.detectChanges();

    const dsSpan = Array.from(root().querySelectorAll('.footer__trai > span'));
    expect(dsSpan.map((s) => s.textContent)).toStrictEqual([
      '© 2026 Core',
      '·',
      'Phiên bản ac807bd',
    ]);
    expect(dsSpan[1].getAttribute('aria-hidden')).toBe('true');
  });

  it('version = null: ẩn cả phần phiên bản lẫn dấu ·', () => {
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.componentRef.setInput('version', null);
    fixture.detectChanges();

    expect(root().textContent).not.toContain('·');
    expect(root().querySelectorAll('.footer__trai > span').length).toBe(1);
  });

  it('không có bản quyền, chỉ có phiên bản: không có dấu · thừa', () => {
    fixture.componentRef.setInput('version', 'Phiên bản ac807bd');
    fixture.detectChanges();

    expect(root().textContent).not.toContain('·');
  });
});

describe('CoreFooter — biến thể sidebar', () => {
  it('hai dòng (bản quyền, phiên bản), không dấu ·', async () => {
    await TestBed.configureTestingModule({
      imports: [CoreFooter],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(CoreFooter);
    fixture.componentRef.setInput('variant', 'sidebar');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.componentRef.setInput('version', 'Phiên bản ac807bd');
    fixture.detectChanges();

    const goc = fixture.nativeElement as HTMLElement;
    const dsSpan = Array.from(goc.querySelectorAll('.footer__trai > span'));
    expect(dsSpan.map((s) => s.textContent)).toStrictEqual(['© 2026 Core', 'Phiên bản ac807bd']);
    expect(goc.querySelector('footer')?.classList.contains('footer--sidebar')).toBe(true);
  });

  // Bộ Pastel (ADR-0170, Footer.md mục *Biến thể*, hàng `sidebar`): chân dải là MỘT HỘP trên cột tối — nền trong mờ,
  // viền quanh, bo `--core-radius-control`, cả hai dòng chữ theo `--core-footer-sidebar-text`; so với bí danh ngữ nghĩa.
  it('hộp trên cột tối: nền, viền, bo góc, chữ theo token của cột; không làm mờ phía sau', async () => {
    await TestBed.configureTestingModule({
      imports: [CoreFooter],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(CoreFooter);
    document.body.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('variant', 'sidebar');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.componentRef.setInput('version', 'Phiên bản ac807bd');
    fixture.detectChanges();

    const kieu = getComputedStyle(
      (fixture.nativeElement as HTMLElement).querySelector('footer') as HTMLElement,
    );
    expect(kieu.backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-sidebar-footer'),
    );
    expect(kieu.borderTopColor).toBe(giaTriToken('borderTopColor', '--core-color-border-sidebar'));
    expect(kieu.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-control'),
    );
    expect(kieu.color).toBe(giaTriToken('color', '--core-color-text-on-sidebar'));
    expect(kieu.backdropFilter).toBe('none');
    (fixture.nativeElement as HTMLElement).remove();
  });
});

/** Design/Components/Footer.md §Accessibility, dòng *Liên kết* — sửa lỗi cũ `target="null"`, `rel="null"`. */
describe('CoreFooter — liên kết', () => {
  let fixture: ComponentFixture<CoreFooter>;
  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const lienKet = (): HTMLAnchorElement[] => Array.from(goc().querySelectorAll('footer nav a'));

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

  it('liên kết nội bộ không mang thuộc tính target lẫn rel — không bao giờ là chuỗi "null"', () => {
    const [noiBo] = lienKet();
    expect(noiBo.getAttribute('target')).toBeNull();
    expect(noiBo.getAttribute('rel')).toBeNull();
    expect(noiBo.hasAttribute('target')).toBe(false);
    expect(noiBo.hasAttribute('rel')).toBe(false);
  });

  it('liên kết ra ngoài mang đủ target="_blank" và rel="noopener"', () => {
    const [, ngoai] = lienKet();
    expect(ngoai.getAttribute('target')).toBe('_blank');
    expect(ngoai.getAttribute('rel')).toBe('noopener');
  });

  it('icon liên kết ngoài là core-icon popup-window (SAP-icons, thay external-link của Tabler theo bảng tên icon của công cụ chép), trang trí', () => {
    const [, ngoai] = lienKet();
    const icon = ngoai.querySelector('core-icon');
    expect(icon?.getAttribute('data-icon')).toBe('popup-window');
    expect(icon?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(ngoai.querySelector('i')).toBeNull();
  });

  it('vùng bấm mỗi liên kết ≥ 24×24px dù chữ nhỏ', () => {
    for (const a of lienKet()) {
      const r = a.getBoundingClientRect();
      expect(r.height, a.textContent ?? '').toBeGreaterThanOrEqual(24);
      expect(r.width, a.textContent ?? '').toBeGreaterThanOrEqual(24);
    }
  });
});

/** Design/Components/Footer.md §Trạng thái, dòng `empty`, và §Biến thể. */
describe('CoreFooter — trống và vạch', () => {
  let fixture: ComponentFixture<CoreFooter>;
  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoreFooter],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(CoreFooter);
  });

  it('không truyền gì → không render phần tử nào, không để lại dải trống mang vạch', () => {
    fixture.detectChanges();
    expect(goc().querySelector('footer')).toBeNull();
    expect(goc().children.length).toBe(0);
  });

  it('chỉ có liên kết mà biến thể không vẽ liên kết (compact) → vẫn không render dải trống', () => {
    fixture.componentRef.setInput('variant', 'compact');
    fixture.componentRef.setInput('links', [{ label: 'Trợ giúp', href: '/tro-giup' }]);
    fixture.detectChanges();
    expect(goc().querySelector('footer')).toBeNull();
  });

  it('full và compact có vạch trên khi showDivider bật; tắt thì không', () => {
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    for (const variant of ['full', 'compact'] as const) {
      fixture.componentRef.setInput('variant', variant);
      fixture.componentRef.setInput('showDivider', true);
      fixture.detectChanges();
      const dai = goc().querySelector('footer') as HTMLElement;
      expect(getComputedStyle(dai).borderBlockStartWidth, variant).toBe('1px');
      fixture.componentRef.setInput('showDivider', false);
      fixture.detectChanges();
      expect(getComputedStyle(dai).borderBlockStartWidth, variant).toBe('0px');
    }
  });

  it('auth không vạch dù showDivider mặc định true; sidebar không vẽ vạch trên riêng — viền quanh hộp thay nó (Pastel, ADR-0170)', () => {
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.componentRef.setInput('variant', 'auth');
    fixture.detectChanges();
    const dai = (): HTMLElement => goc().querySelector('footer') as HTMLElement;
    expect(getComputedStyle(dai()).borderBlockStartWidth, 'auth').toBe('0px');
    fixture.componentRef.setInput('variant', 'sidebar');
    fixture.detectChanges();
    for (const canh of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(getComputedStyle(dai())[`border${canh}Width`], canh).toBe('1px');
      expect(getComputedStyle(dai())[`border${canh}Style`], canh).toBe('solid');
    }
  });

  it('nền trong suốt — lấy nền của vùng chứa', () => {
    fixture.componentRef.setInput('copyright', '© 2026 Core');
    fixture.detectChanges();
    expect(getComputedStyle(goc().querySelector('footer') as HTMLElement).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)',
    );
  });
});
