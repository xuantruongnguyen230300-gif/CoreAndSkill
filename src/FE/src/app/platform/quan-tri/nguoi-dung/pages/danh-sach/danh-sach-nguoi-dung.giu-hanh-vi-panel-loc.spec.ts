import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';

/**
 * GHIM HÀNH VI của bảng lọc ở mức nơi dùng (ADR-0131 quyết định 17; bảng lọc nay là panel neo dưới nút của
 * `core-filter`, thay `Drawer` của `FilterPanel` — Filter.md hàng 39): màn danh sách người dùng dựng thật
 * (page + Search + Filter + chip), chỉ `NguoiDungService`/`VaiTroService`/`ListViewsService` bị thay.
 * Chỉ chạm vai trò ARIA, `aria-*`, focus, URL (nguồn sự thật của bộ lọc) và phần tử tại một điểm ảnh.
 *
 * Phần e2e `e2e/man/10-nguoi-dung.spec.ts` (nhóm "bảng lọc") đã ghim: role/aria-modal/aria-controls,
 * focus vào trường đầu, bẫy Tab, Escape trả focus về nút Lọc, áp lọc, Xoá hết, bỏ nháp. Spec này chỉ
 * thêm những ca chưa có ở mức sống-qua-lượt-thay: bấm nền, Back, huỷ giữa lúc đang đóng, nút Áp dụng
 * đứng ngoài <form> mà vẫn gửi được, và đồng bộ aria-expanded.
 */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: 'an@b.vn',
  fullName: 'Nguyễn An',
  roles: [],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};
const TRANG: PagedList<NguoiDung> = { items: [NGUOI_DUNG], page: 1, pageSize: 20, totalCount: 1 };

@Component({ standalone: true, template: '<p>trang khác</p>' })
class TrangKhacComponent {}

@Component({ standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
class KhungComponent {}

describe('DanhSachNguoiDungPage — giữ hành vi panel lọc (lớp nổi neo của core-filter)', () => {
  let fixture: ComponentFixture<KhungComponent>;
  let router: Router;

  async function nhip(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function choDen(dieuKien: () => boolean, moTa: string, toiDaMs = 3000): Promise<void> {
    // Một nhịp vẽ trước khi đo: việc đóng/mở lớp nổi diễn ra đồng bộ trong sự kiện, còn tín hiệu của màn (nút Lọc) vẽ lại sau.
    await nhip();
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      await nhip();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  // Panel lọc của `core-filter`: popover nổi, hộp `role="dialog"` không modal trong lớp `core-filter-pane`.
  const bang = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('.core-filter-pane [role="dialog"]');
  const nutLoc = (): HTMLButtonElement =>
    document.querySelector<HTMLButtonElement>('core-filter .core-filter__trigger')!;
  // `core-form-field` đặt id của chính nó lên ô — tìm ô "Trạng thái" (ô `select` duy nhất) trong panel.
  const truongTrangThai = (): HTMLSelectElement =>
    document.querySelector<HTMLSelectElement>('.core-filter-pane select')!;

  function nutTheoChu(goc: ParentNode, chu: string): HTMLButtonElement {
    const nut = Array.from(goc.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );
    expect(nut, `không có nút "${chu}"`).toBeDefined();
    return nut as HTMLButtonElement;
  }

  function bamNen(): void {
    const nen = document.elementFromPoint(2, 2);
    expect(nen, 'không có phần tử nào ở góc khung nhìn').not.toBeNull();
    expect(bang()!.contains(nen), 'góc khung nhìn lại nằm trong bảng lọc').toBe(false);
    for (const loai of ['mousedown', 'mouseup', 'click']) {
      nen!.dispatchEvent(new MouseEvent(loai, { bubbles: true, cancelable: true, button: 0 }));
    }
  }

  function nhanEscape(): void {
    const su = new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    // CDK đọc `keyCode` của phím Escape.
    Object.defineProperty(su, 'keyCode', { value: 27 });
    Object.defineProperty(su, 'which', { value: 27 });
    (document.activeElement ?? document.body).dispatchEvent(su);
  }

  async function moBang(): Promise<void> {
    nutLoc().focus();
    nutLoc().click();
    await choDen(() => bang() !== null, 'bảng lọc hiện');
    await choDen(
      () =>
        document.activeElement === bang()?.querySelector('[role="combobox"]') ||
        document.activeElement === truongTrangThai(),
      'focus vào trường đầu tiên',
    );
  }

  beforeEach(async () => {
    const service = { danhSach: vi.fn<NguoiDungService['danhSach']>() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [KhungComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideLocationMocks(),
        LIST_VIEWS_GIA,
        provideRouter([
          { path: '', component: TrangKhacComponent },
          { path: 'khac', component: TrangKhacComponent },
          { path: 'nguoi-dung', component: DanhSachNguoiDungPage },
        ]),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }), coQuyen: () => true },
        },
        {
          provide: VaiTroService,
          useValue: {
            timKiem: vi.fn<VaiTroService['timKiem']>(),
            demVaiTro: vi.fn<VaiTroService['demVaiTro']>().mockReturnValue(of(1)),
            chiTiet: vi.fn<VaiTroService['chiTiet']>(),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(KhungComponent);
    router = TestBed.inject(Router);
    // Không có initialNavigation thì Router không nghe popstate — Location.back() sẽ không làm gì.
    router.initialNavigation();
    await router.navigateByUrl('/nguoi-dung');
    await nhip();
  });

  afterEach(() => {
    fixture.destroy();
    document.body.style.overflow = '';
  });

  it('nút Lọc đồng bộ với bảng: đóng aria-expanded=false, mở aria-expanded=true, bảng là role=dialog mang đúng id', async () => {
    expect(nutLoc().getAttribute('aria-expanded')).toBe('false');
    expect(bang()).toBeNull();

    await moBang();

    expect(nutLoc().getAttribute('aria-expanded')).toBe('true');
    expect(bang()!.getAttribute('role')).toBe('dialog');
    const idTen = bang()!.getAttribute('aria-labelledby');
    expect(document.getElementById(idTen!)?.textContent?.trim()).toBe('nguoiDung.loc.tieuDe');
  });

  it('bấm nền: bảng đóng, focus về nút Lọc, aria-expanded về false, URL không đổi', async () => {
    await moBang();
    const urlTruoc = router.url;

    bamNen();
    await choDen(() => bang() === null, 'bảng lọc đóng');

    expect(document.activeElement).toBe(nutLoc());
    expect(nutLoc().getAttribute('aria-expanded')).toBe('false');
    expect(router.url).toBe(urlTruoc);
  });

  it('bấm nền khi đã chọn dở một trường: bỏ phần chưa áp, URL không đổi, mở lại thấy trường trống', async () => {
    await moBang();
    truongTrangThai().value = 'locked';
    truongTrangThai().dispatchEvent(new Event('change', { bubbles: true }));
    await nhip();

    bamNen();
    await choDen(() => bang() === null, 'bảng lọc đóng');
    expect(router.url).not.toContain('status=');
    await moBang();

    expect(truongTrangThai().value).toBe('');
  });

  it('bấm nút Áp dụng gửi bộ lọc (nút nay nằm trong <form> của panel): URL mang điều kiện, bảng đóng, focus về nút Lọc', async () => {
    await moBang();
    truongTrangThai().value = 'locked';
    truongTrangThai().dispatchEvent(new Event('change', { bubbles: true }));
    await nhip();

    // Chữ nút đi qua bộ dịch: bộ dịch của ca không có khoá `chung.loc.*` nên nút hiện chính khoá.
    const nutAp = nutTheoChu(bang()!, 'chung.loc.apDung');
    expect(nutAp.getAttribute('aria-disabled'), 'đã đổi một trường thì Áp dụng mở khoá').toBeNull();
    nutAp.click();
    await choDen(() => bang() === null, 'bảng lọc đóng');
    // `ListStateStore` gom các lần ghi cùng lượt rồi điều hướng ở microtask — chờ URL, không đọc ngay sau khi panel đóng.
    await choDen(() => router.url.includes('status=locked'), 'URL mang điều kiện');

    expect(document.activeElement).toBe(nutLoc());
    expect(nutLoc().getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape rồi mở lại ngay: mở được lần hai, vẫn focus vào trường đầu (không kẹt sau lần đóng trước)', async () => {
    await moBang();
    nhanEscape();
    await choDen(() => bang() === null, 'bảng lọc đóng');

    await moBang();

    expect(bang()).not.toBeNull();
    expect(nutLoc().getAttribute('aria-expanded')).toBe('true');
  });

  it('bấm Back khi bảng đang mở: màn rời đi, không còn hộp thoại, lớp phủ hay khoá cuộn nền nào ở lại', async () => {
    await router.navigateByUrl('/khac');
    await router.navigateByUrl('/nguoi-dung');
    await nhip();
    await moBang();
    // Panel là popover nổi neo dưới nút, KHÔNG modal (Filter.md, mục Accessibility): không lớp nền, không khoá cuộn nền.
    expect(bang()!.hasAttribute('aria-modal'), 'bảng đang mở không modal').toBe(false);

    TestBed.inject(Location).back();
    await choDen(() => router.url === '/khac', 'Router về /khac');
    await choDen(() => bang() === null, 'bảng lọc biến mất cùng màn');

    expect(document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length).toBe(0);
    expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
  });

  it('rời màn NGAY sau Escape (lúc lớp phủ đang đóng): không để lại lớp phủ và khoá cuộn nền', async () => {
    await router.navigateByUrl('/khac');
    await router.navigateByUrl('/nguoi-dung');
    await nhip();
    await moBang();

    nhanEscape();
    // Không chờ hoạt ảnh đóng xong: huỷ màn ngay trong khe giữa "visible=false" và "đóng xong".
    await router.navigateByUrl('/khac');
    await nhip();
    await choDen(
      () => document.querySelectorAll('[role="dialog"]').length === 0,
      'không còn hộp thoại nào',
    );

    expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
    // Phần tử tại góc khung nhìn không được là lớp phủ còn sót: nó phải là phần tử của màn đích hoặc <body>/<html>.
    const o = document.elementFromPoint(2, 2);
    expect(o?.closest('[role="dialog"]')).toBeNull();
    expect(
      o === document.body || o === document.documentElement || fixture.nativeElement.contains(o),
    ).toBe(true);
  });
});
