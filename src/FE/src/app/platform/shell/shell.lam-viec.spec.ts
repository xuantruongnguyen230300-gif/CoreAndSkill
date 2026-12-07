import { provideBoQuaThongBao } from '../notifications/notifications.testing';
import localeVi from '@angular/common/locales/vi';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { CORE_BRANDING } from '../../core/config/core-branding';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { provideCoreI18n } from '../../core/config/core-i18n';
import { ApiFailureError } from '../../core/http/api-result.model';
import { UnsavedChangesService } from '../../core/unsaved-changes/unsaved-changes.service';
import { datKhungRong } from './khung-rong.testing';
import { CoreTooltip } from '../../shared/components/tooltip/public-api';
import { ShellComponent } from './shell.component';

datKhungRong();

/**
 * Design/Screens/00-khung-ung-dung.md — chế độ "làm việc trong đơn vị" (ADR-0159 quyết định 19, 20; người dùng chốt
 * 2026-11-27 bỏ dải thông báo): nút "Thoát" ở vùng cuối thanh đầu, trước nút theme, chỉ hiện theo `workingTenant` của
 * phiên; "Thoát" hỏi trước khi còn thay đổi chưa lưu, gọi `leave`, về trang đầu; câu `aria-live` khi chế độ đổi.
 */
class LoaderLamViec extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khung: {
        lamViec: {
          dang: 'Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}).',
          thoat: 'Thoát',
          thoatNhan: 'Thoát khỏi đơn vị {{tenDonVi}}',
          daVao: 'Đã vào làm việc trong đơn vị {{tenDonVi}}.',
          daThoat: 'Đã thoát khỏi đơn vị {{tenDonVi}}.',
        },
      },
    });
  }
}

interface PhienGia {
  id: string;
  fullName: string;
  userName: string;
  email: string;
  tenantName: string;
  tenantCode: string;
  workingTenant: boolean;
}

const phienThuong: PhienGia = {
  id: 'u-1',
  fullName: 'A',
  userName: 'a',
  email: 'a@x',
  tenantName: 'Hệ thống',
  tenantCode: 'system',
  workingTenant: false,
};

const phienLamViec: PhienGia = {
  ...phienThuong,
  tenantName: 'Sở Giáo dục',
  tenantCode: 'sgd',
  workingTenant: true,
};

describe('ShellComponent — nút Thoát đơn vị ở thanh đầu', () => {
  const nguoiDung = signal<PhienGia | null>(phienThuong);
  const thoatDonVi = vi.fn();

  async function dung(phien: PhienGia): Promise<ComponentFixture<ShellComponent>> {
    nguoiDung.set(phien);
    const fixture = TestBed.createComponent(ShellComponent);
    TestBed.inject(HttpTestingController)
      .expectOne('/core/meta/menu')
      .flush({ success: true, data: [], error: null, traceId: 't' });
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  const goc = (f: ComponentFixture<ShellComponent>): HTMLElement => f.nativeElement as HTMLElement;
  const nutThoat = (f: ComponentFixture<ShellComponent>): HTMLButtonElement | null =>
    goc(f).querySelector<HTMLButtonElement>('header button.thoat-don-vi');
  const vungThongBao = (f: ComponentFixture<ShellComponent>): string =>
    goc(f).querySelector<HTMLElement>('div[role="status"]')?.textContent?.trim() ?? '';

  beforeEach(() => {
    thoatDonVi.mockReset();
    thoatDonVi.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideBoQuaThongBao(),
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideCoreI18n({
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: ['/i18n/'],
        }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderLamViec),
        }),
        { provide: AuthService, useValue: { nguoiDung, thoatDonVi } },
        { provide: CORE_BRANDING, useValue: { name: 'X', shortName: 'X' } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/',
          },
        },
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('không làm việc trong đơn vị → không có nút Thoát', async () => {
    const fixture = await dung(phienThuong);

    expect(nutThoat(fixture)).toBeNull();
  });

  it('đang làm việc → không còn dải thông báo nào (không core-alert, không hàng riêng dưới thanh đầu)', async () => {
    const fixture = await dung(phienLamViec);

    expect(goc(fixture).querySelector('core-alert')).toBeNull();
    expect(goc(fixture).textContent).not.toContain('Đang làm việc trong đơn vị');
    expect(goc(fixture).querySelector('.core-app-shell__dai')?.childElementCount ?? 0).toBe(0);
  });

  it('đang làm việc → nút Thoát ở vùng cuối thanh đầu, đứng trước nút theme, cỡ bằng nút theme', async () => {
    const fixture = await dung(phienLamViec);

    const nut = nutThoat(fixture);
    expect(nut, 'phải có nút Thoát').not.toBeNull();
    expect(nut!.textContent?.trim()).toBe('Thoát');
    expect(nut!.closest('.core-topbar__end'), 'nút nằm ở vùng cuối thanh đầu').not.toBeNull();
    expect(nut!.closest('main'), 'nút không nằm trong vùng cuộn').toBeNull();
    expect(nut!.getAttribute('data-variant')).toBe('secondary');
    expect(nut!.getAttribute('data-size')).toBe('md');
    const theme = goc(fixture).querySelector<HTMLElement>('.thanh-tai-khoan__theme')!;
    expect(
      nut!.compareDocumentPosition(theme) & Node.DOCUMENT_POSITION_FOLLOWING,
      'Thoát đứng trước nút theme',
    ).toBeTruthy();
    expect(nut!.getBoundingClientRect().height).toBeCloseTo(
      theme.getBoundingClientRect().height,
      0,
    );
  });

  it('nút Thoát có tên truy cập nêu đơn vị và lời chú nêu tên, mã đơn vị', async () => {
    const fixture = await dung(phienLamViec);

    const nut = nutThoat(fixture)!;
    expect(nut.getAttribute('aria-label')).toBe('Thoát khỏi đơn vị Sở Giáo dục');
    const loiChu = fixture.debugElement
      .query(By.css('button.thoat-don-vi'))
      .injector.get(CoreTooltip)
      .coreTooltip();
    expect(loiChu).toContain('Đang làm việc trong đơn vị Sở Giáo dục (sgd).');
  });

  it('bấm Thoát: gọi leave đúng một lần rồi về trang đầu sau đăng nhập', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    await fixture.whenStable();

    expect(thoatDonVi).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/', { onSameUrlNavigation: 'reload' });
  });

  it('thoát thành công (đã leave và điều hướng xong): focus vào vùng nội dung chính <main>, không rơi về <body>', async () => {
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);
    const main = goc(fixture).querySelector<HTMLElement>('main')!;
    expect(main.getAttribute('tabindex')).toBe('-1');
    const nut = nutThoat(fixture)!;
    nut.focus();
    expect(document.activeElement).toBe(nut);

    nut.click();
    await fixture.whenStable();

    await vi.waitFor(() => expect(document.activeElement).toBe(main));
  });

  it('huỷ ở hộp "thay đổi chưa lưu": focus ở lại nút Thoát', async () => {
    const thayDoi = TestBed.inject(UnsavedChangesService);
    thayDoi.dangKy(() => true);
    const fixture = await dung(phienLamViec);
    const nut = nutThoat(fixture)!;
    nut.focus();

    nut.click();
    thayDoi.huy();
    await fixture.whenStable();

    expect(document.activeElement).toBe(nut);
  });

  it('leave hỏng: focus ở lại nút Thoát', async () => {
    thoatDonVi.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);
    const nut = nutThoat(fixture)!;
    nut.focus();

    nut.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(document.activeElement).toBe(nut);
  });

  it('còn thay đổi chưa lưu: hỏi TRƯỚC khi gửi; "Ở lại" thì không gửi request', async () => {
    const thayDoi = TestBed.inject(UnsavedChangesService);
    thayDoi.dangKy(() => true);
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    expect(thayDoi.dangHoi()).toBe(true);
    thayDoi.huy();
    await fixture.whenStable();

    expect(thoatDonVi).not.toHaveBeenCalled();
  });

  it('còn thay đổi chưa lưu: "Rời đi" gửi leave và điều hướng không hỏi lần hai', async () => {
    const thayDoi = TestBed.inject(UnsavedChangesService);
    thayDoi.dangKy(() => true);
    let daDongYLucDiChuyen: boolean | null = null;
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockImplementation(() => {
      daDongYLucDiChuyen = thayDoi.daDongYRoiLanNay();
      return Promise.resolve(true);
    });
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    thayDoi.xacNhanRoiDi();
    await fixture.whenStable();

    expect(thoatDonVi).toHaveBeenCalledTimes(1);
    expect(daDongYLucDiChuyen, 'guard phải coi câu trả lời là đã có').toBe(true);
    expect(thayDoi.daDongYRoiLanNay(), 'lời đồng ý không được sót lại sau điều hướng').toBe(false);
  });

  it('leave hỏng: không điều hướng, nút ở lại và bấm Thoát lại được', async () => {
    thoatDonVi.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(navigate).not.toHaveBeenCalled();
    expect(nutThoat(fixture)).not.toBeNull();
    expect(nutThoat(fixture)!.getAttribute('aria-disabled')).toBeNull();
    nutThoat(fixture)!.click();
    await fixture.whenStable();
    expect(thoatDonVi).toHaveBeenCalledTimes(2);
  });

  it('vùng aria-live: im lặng lúc dựng khung; vào đơn vị đọc daVao, thoát đọc daThoat kèm tên đơn vị vừa rời', async () => {
    const fixture = await dung(phienThuong);
    expect(vungThongBao(fixture)).toBe('');

    nguoiDung.set(phienLamViec);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(vungThongBao(fixture)).toBe('Đã vào làm việc trong đơn vị Sở Giáo dục.');

    nguoiDung.set(phienThuong);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(vungThongBao(fixture)).toBe('Đã thoát khỏi đơn vị Sở Giáo dục.');
  });

  it('khởi tạo khung khi đã đang làm việc (tải lại trang): không đọc câu nào', async () => {
    const fixture = await dung(phienLamViec);

    expect(vungThongBao(fixture)).toBe('');
  });

  it('phiên kết thúc khi đang làm việc: không đọc câu thoát', async () => {
    const fixture = await dung(phienLamViec);

    nguoiDung.set(null);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(vungThongBao(fixture)).toBe('');
  });
});
