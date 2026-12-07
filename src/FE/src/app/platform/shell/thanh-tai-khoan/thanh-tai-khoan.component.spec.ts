import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { choChuyenDongXong } from '../../../shared/components/chuyen-dong.testing';
import {
  type AccountMenuItem,
  ThanhTaiKhoanComponent,
  type TopbarUser,
} from './thanh-tai-khoan.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khung: { taiKhoan: { moMenu: 'Tài khoản {{hoTen}}, đơn vị {{tenDonVi}}' } },
      chung: { dong: 'Đóng' },
    });
  }
}

/** Dữ liệu xếp "Đăng xuất" ĐẦU danh sách — menu vẫn phải đặt nó cuối, ở chân. */
const MUC: readonly AccountMenuItem[] = [
  { key: 'dang-xuat', label: 'Đăng xuất', icon: 'log', danger: true },
  { key: 'ho-so', label: 'Hồ sơ cá nhân', icon: 'account' },
];

@Component({
  imports: [ThanhTaiKhoanComponent],
  template: `<app-thanh-tai-khoan
    [user]="user"
    tenantName="Đơn vị mẫu"
    [accountItems]="muc"
    (accountItemSelected)="daChon.set($event)"
  />`,
})
class HostComponent {
  readonly user: TopbarUser = { fullName: 'Nguyễn Văn An', userName: 'an', email: null };
  readonly muc = MUC;
  readonly daChon = signal<string | null>(null);
}

/**
 * Menu tài khoản theo `ui5-user-menu` — Design/Components/AppShell.md mục *Menu tài khoản*, bảng *Danh sách hành vi*
 * hàng 19 (Hồ sơ, rồi Đăng xuất ở CUỐI dù dữ liệu xếp nó trước; chọn → phát khoá, đóng, focus về nút), và
 * Design/Screens/00-khung-ung-dung.md *Sơ đồ bố cục*: lớp nổi có tên, đầu không bấm được, danh sách `role="menu"`,
 * chân là nút "Đăng xuất" — không phải mục menu, không tô đỏ.
 */
describe('ThanhTaiKhoanComponent — menu tài khoản theo ui5-user-menu', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      animationsEnabled: true, // `animate.leave` tắt sẵn trong TestBed (ADR-0173 qđ 10)
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const nutTaiKhoan = (): HTMLButtonElement =>
    goc().querySelector<HTMLButtonElement>('.thanh-tai-khoan__nut')!;
  const lopNoi = (): HTMLElement | null => document.querySelector('.core-popover[role="dialog"]');

  async function mo(): Promise<HTMLElement> {
    nutTaiKhoan().click();
    fixture.detectChanges();
    await fixture.whenStable();
    return lopNoi()!;
  }

  afterEach(() => {
    if (lopNoi()) nutTaiKhoan().click();
  });

  it('nút tài khoản mở lớp nổi kiểu hộp (aria-haspopup="dialog"), có tên ghép họ tên và tên đơn vị', async () => {
    expect(nutTaiKhoan().getAttribute('aria-haspopup')).toBe('dialog');
    const lop = await mo();
    expect(lop).not.toBeNull();
    expect(nutTaiKhoan().getAttribute('aria-expanded')).toBe('true');
    expect(lop.getAttribute('aria-label')).toBe('Tài khoản Nguyễn Văn An, đơn vị Đơn vị mẫu');
  });

  it('đầu: ảnh đại diện cỡ lg, họ tên là heading cấp 2, tên đơn vị — không phần tử nào bấm được', async () => {
    const lop = await mo();
    const dau = lop.querySelector<HTMLElement>('.menu-tai-khoan__dau')!;
    expect(dau.querySelector('core-avatar')?.getAttribute('data-size')).toBe('lg');
    expect(dau.querySelector('h2')?.textContent?.trim()).toBe('Nguyễn Văn An');
    expect(dau.textContent).toContain('Đơn vị mẫu');
    expect(dau.querySelector('button, a, [tabindex]')).toBeNull();
  });

  it('danh sách role="menu" chỉ có mục thường; "Đăng xuất" là nút chân đứng sau danh sách, không phải mục menu', async () => {
    const lop = await mo();
    const menu = lop.querySelector('[role="menu"]')!;
    const muc = Array.from(menu.querySelectorAll('[role="menuitem"]')).map((m) =>
      m.textContent?.trim(),
    );
    expect(muc).toStrictEqual(['Hồ sơ cá nhân']);
    const chan = lop.querySelector('.core-popover__footer button')!;
    expect(chan.textContent?.trim()).toBe('Đăng xuất');
    expect(chan.closest('[role="menu"]')).toBeNull();
    expect(menu.compareDocumentPosition(chan) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(chan.querySelector('core-icon')?.getAttribute('data-icon')).toBe('log');
    // Nút trong suốt — không tô đỏ (Fiori `ui5-user-menu-sign-out-btn`, `design: "Transparent"`).
    expect(chan.getAttribute('data-variant')).toBe('ghost');
  });

  it('chọn "Hồ sơ cá nhân" → phát "ho-so", lớp nổi đóng, focus về nút tài khoản', async () => {
    const lop = await mo();
    lop.querySelector<HTMLButtonElement>('[role="menuitem"]')!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.daChon()).toBe('ho-so');
    // Focus về nút NGAY lúc lệnh đóng; lớp nổi còn ở chiều ra tới hết hoạt cảnh rồi mới gỡ.
    expect(document.activeElement).toBe(nutTaiKhoan());
    await choChuyenDongXong();
    expect(lopNoi()).toBeNull();
  });

  it('mọi bề rộng: lớp nổi neo cạnh nút, không phủ màn hình, không modal, không nút "Đóng"; nội dung giữ: đầu, Hồ sơ, Đăng xuất cuối', async () => {
    const lop = await mo();
    expect(lop.hasAttribute('aria-modal')).toBe(false);
    expect(lop.getAttribute('aria-label')).toBe('Tài khoản Nguyễn Văn An, đơn vị Đơn vị mẫu');
    expect(lop.closest('.core-popover-pane--full')).toBeNull();
    expect(lop.querySelector('.core-popover__close')).toBeNull();
    expect(lop.querySelector('.menu-tai-khoan__dau h2')?.textContent?.trim()).toBe('Nguyễn Văn An');
    const muc = Array.from(lop.querySelectorAll('[role="menu"] [role="menuitem"]')).map((m) =>
      m.textContent?.trim(),
    );
    expect(muc).toStrictEqual(['Hồ sơ cá nhân']);
    expect(lop.querySelector('.core-popover__footer button')?.textContent?.trim()).toBe(
      'Đăng xuất',
    );
  });

  it('bấm nút chân "Đăng xuất" → phát "dang-xuat", lớp nổi đóng, focus về nút tài khoản', async () => {
    const lop = await mo();
    lop.querySelector<HTMLButtonElement>('.core-popover__footer button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.daChon()).toBe('dang-xuat');
    expect(document.activeElement).toBe(nutTaiKhoan());
    await choChuyenDongXong();
    expect(lopNoi()).toBeNull();
  });
});
