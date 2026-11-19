import localeVi from '@angular/common/locales/vi';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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
import { ShellComponent } from './shell.component';

datKhungRong();

/**
 * Design/Screens/00-khung-ung-dung.md — dải "Đang làm việc trong đơn vị … — Thoát" (ADR-0159 quyết định 19, 20): hiện
 * theo `workingTenant` của phiên, hàng riêng dưới thanh đầu ngoài vùng cuộn, "Thoát" hỏi trước khi còn thay đổi chưa lưu,
 * gọi `leave`, về trang đầu; câu `aria-live` khi chế độ đổi.
 */
class LoaderLamViec extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khung: {
        lamViec: {
          dang: 'Đang làm việc trong đơn vị {{tenDonVi}} ({{maDonVi}}).',
          thoat: 'Thoát',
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

describe('ShellComponent — dải làm việc trong đơn vị', () => {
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
    goc(f).querySelector<HTMLButtonElement>('core-alert button');
  const vungThongBao = (f: ComponentFixture<ShellComponent>): string =>
    goc(f).querySelector<HTMLElement>('div[role="status"]')?.textContent?.trim() ?? '';

  beforeEach(() => {
    thoatDonVi.mockReset();
    thoatDonVi.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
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

  it('không làm việc trong đơn vị → không có dải', async () => {
    const fixture = await dung(phienThuong);

    expect(goc(fixture).querySelector('core-alert')).toBeNull();
  });

  it('đang làm việc → dải warning mang tên và mã đơn vị, nằm ngoài vùng cuộn <main>, có nút Thoát', async () => {
    const fixture = await dung(phienLamViec);

    const alert = goc(fixture).querySelector<HTMLElement>('core-alert');
    expect(alert, 'phải có dải').not.toBeNull();
    expect(alert!.getAttribute('data-tone')).toBe('warning');
    expect(alert!.textContent).toContain('Đang làm việc trong đơn vị Sở Giáo dục (sgd).');
    expect(alert!.closest('main'), 'dải không được trong vùng cuộn').toBeNull();
    expect(nutThoat(fixture)?.textContent?.trim()).toBe('Thoát');
  });

  it('bấm Thoát: gọi leave đúng một lần rồi về trang đầu sau đăng nhập', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    await fixture.whenStable();

    expect(thoatDonVi).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/', { onSameUrlNavigation: 'reload' });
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

  it('leave hỏng: không điều hướng, dải ở lại và bấm Thoát lại được', async () => {
    thoatDonVi.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = await dung(phienLamViec);

    nutThoat(fixture)!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(navigate).not.toHaveBeenCalled();
    expect(goc(fixture).querySelector('core-alert')).not.toBeNull();
    expect(nutThoat(fixture)!.disabled).toBe(false);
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
