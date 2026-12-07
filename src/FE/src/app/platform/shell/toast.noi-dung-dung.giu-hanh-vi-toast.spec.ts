import localeVi from '@angular/common/locales/vi';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Dialog } from '@angular/cdk/dialog';
import { ApplicationRef, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { provideCoreI18n } from '../../core/config/core-i18n';
import { CORE_ROUTES } from '../../core/config/core-routes';
import { BEN_HIEN_LOI } from '../../core/hien-loi/ben-hien-loi';
import { errorInterceptor } from '../../core/interceptors/error.interceptor';
import { ApiFailure, MAN_TU_HIEN_LOI } from '../../core/http/api-result.model';
import { LoiTaiPhanMaService } from '../../core/navigation/loi-tai-phan-ma';
import { ToastService } from '../../core/toast/toast.service';
import { choChuyenDongXong } from '../../shared/components/chuyen-dong.testing';
import { OverlayStackService } from '../../shared/components/dialog-host/overlay-stack.service';
import { HienLoiBangHopService } from './hien-loi/hien-loi-bang-hop.service';

/**
 * CA GHIM "LỖI TỪ INTERCEPTOR TỚI MÀN HÌNH", MỨC NƠI DÙNG — bước 2.0b của lô gỡ PrimeNG (ADR-0131 quyết định 17).
 * Kênh đổi từ toast sang HỘP THÔNG BÁO LỖI (ADR-0142, Fiori `MessageBox.error`): ca không xoá, chỉ đổi bộ chọn sang
 * hộp, GIỮ giá trị mong đợi — câu, `traceId`, số lần hiện (ADR-0141 quyết định 42). Tên tệp và tên `describe` giữ
 * nguyên vì tài liệu neo vào chúng (`Design/Components/Toast.md`). Một chỗ đổi giá trị theo ADR-0142 quyết định 5:
 * hai lỗi TRÙNG MÃ cùng nhịp nay gộp thành một hộp — ca "hai request lỗi" tách thành hai ca, khác mã và trùng mã.
 * Định tuyến lỗi 2026-11-18: chỉ lớp lỗi xuyên suốt và mất kết nối còn vào hộp; lỗi thường của thao tác (422…) vào toast
 * `loi`, xung đột và siết tần suất (409, 429) vào toast `canhBao` — hai ca đổi sang đọc `ToastService`.
 *
 * Đi từ nơi phát thật (`errorInterceptor` thật, `LoiTaiPhanMaService` thật, `HienLoiBangHopService` thật,
 * `DialogService` thật) tới hộp thật trong lớp nổi và đọc DOM: người dùng thấy gì, trình đọc màn hình đọc gì.
 * Truy vấn theo `role`, `aria-describedby`, chữ, tên nút.
 */

const CAU_SERVER_KHONG_PHAN_HOI = 'Máy chủ tạm thời không phản hồi.';
const CAU_TAI_PHAN_MA_HONG = 'Không tải được phần ứng dụng — tải lại trang.';
const NHAN_TAI_LAI = 'Tải lại trang';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      loi: {
        CORE: {
          CLIENT: {
            NO_CONNECTION: 'Không kết nối được tới máy chủ.',
            SERVER_UNAVAILABLE: CAU_SERVER_KHONG_PHAN_HOI,
            INVALID_RESPONSE: 'Phản hồi không hợp lệ (mã {{maHttp}}).',
            RESOURCE_LOAD_FAILED: CAU_TAI_PHAN_MA_HONG,
          },
        },
      },
      trangLoi: { khongTaiDuoc: { taiLai: NHAN_TAI_LAI } },
      // Tiêu đề, nút Đóng, nút chi tiết và dòng mã theo dõi của hộp lỗi (Dialog.md §Khoá i18n, ADR-0142).
      chung: {
        dong: 'Đóng',
        xemChiTiet: 'Xem chi tiết',
        thongBao: { loi: 'Lỗi', maTheoDoi: 'Mã theo dõi: {{traceId}}' },
      },
    });
  }
}

// Hộp lỗi nằm ở lớp nổi (CDK) — tìm trong cả tài liệu.
const HOP_LOI = '.cdk-dialog-container[role="alertdialog"]';
const cacHop = (): HTMLElement[] => Array.from(document.querySelectorAll<HTMLElement>(HOP_LOI));
const chuCua = (e: HTMLElement): string => (e.textContent ?? '').replace(/\s+/g, ' ').trim();
/** Câu lỗi = mô tả truy cập của hộp (`aria-describedby`). */
const cauCua = (hop: HTMLElement): string =>
  chuCua(document.getElementById(hop.getAttribute('aria-describedby')!)!);
const tenNut = (n: Element): string =>
  (n.getAttribute('aria-label') ?? n.textContent ?? '').replace(/\s+/g, ' ').trim();
const nutChan = (hop: HTMLElement): HTMLButtonElement[] =>
  Array.from(hop.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button'));

async function veXong(): Promise<void> {
  TestBed.tick();
  await TestBed.inject(ApplicationRef).whenStable();
  await new Promise((xong) => setTimeout(xong));
  TestBed.tick();
}

/** Đóng hộp trên cùng bằng nút Đóng ở chân, rồi chờ hết chiều ra: hộp gỡ khỏi DOM, hộp xếp hàng kế mới mở. */
async function dongHop(): Promise<void> {
  nutChan(cacHop().at(-1)!)
    .find((n) => tenNut(n) === 'Đóng')!
    .click();
  await veXong();
  await choChuyenDongXong();
  await veXong();
}

function goLopNoi(): void {
  const stack = TestBed.inject(OverlayStackService);
  for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
}

function envelope(
  code: string,
  message: string,
  traceId: string,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
): ApiFailure {
  return {
    success: false,
    data: null,
    error: { code, type: 'X', message, messageParams: null, fieldErrors },
    traceId,
  };
}

describe('Toast — nơi dùng: lỗi từ interceptor tới màn hình', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  /** Gửi một POST, bỏ qua kết quả lỗi (người gọi không quan tâm — chỉ hộp lỗi quan trọng). */
  function guiLoi(
    status: number,
    than: ApiFailure | string,
    tuyChon: { manTuHienLoi?: boolean } = {},
  ): void {
    const context = new HttpContext().set(MAN_TU_HIEN_LOI, tuyChon.manTuHienLoi ?? false);
    http.post('/thu-loi', {}, { context }).subscribe({ error: () => undefined });
    httpMock.expectOne('/thu-loi').flush(than, { status, statusText: 'X' });
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService },
        provideHttpClient(withInterceptors([errorInterceptor])),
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
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/',
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(TranslateService);
    await veXong();
  });

  afterEach(() => {
    httpMock.verify();
    goLopNoi();
    TestBed.inject(ToastService).clear();
  });

  it('500 lớp xuyên suốt, request MANG MAN_TU_HIEN_LOI → VẪN hiện đúng một hộp lỗi (alertdialog, modal) mang câu lỗi và traceId', async () => {
    guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'Hệ thống gặp sự cố.', 'trace-500'), {
      manTuHienLoi: true,
    });
    await veXong();

    const hop = cacHop();
    expect(hop).toHaveLength(1);
    expect(hop[0].getAttribute('aria-modal')).toBe('true');
    expect(cauCua(hop[0])).toBe('Hệ thống gặp sự cố.');
    expect(chuCua(hop[0])).toContain('trace-500');
  });

  it('502 proxy trả HTML (không envelope) → hộp lỗi mang câu SERVER_UNAVAILABLE, không có traceId, không rò "null"', async () => {
    guiLoi(502, '<html>Bad Gateway</html>');
    await veXong();

    const [hop] = cacHop();
    expect(cacHop()).toHaveLength(1);
    expect(cauCua(hop)).toBe(CAU_SERVER_KHONG_PHAN_HOI);
    expect(hop.querySelector('.core-dialog__details')).toBeNull();
    expect(chuCua(hop)).not.toContain('null');
  });

  it('lỗi nghiệp vụ thường (422, mã FE chưa có khoá) → KHÔNG hộp; toast lỗi mang đúng message của BE, traceId ở dòng chi tiết', async () => {
    guiLoi(422, envelope('CORE.ABC.XYZ', 'BE nói: không được.', 'trace-422'));
    await veXong();

    expect(cacHop()).toHaveLength(0);
    expect(TestBed.inject(ToastService).danhSach()).toMatchObject([
      { tone: 'loi', summary: 'BE nói: không được.', details: 'Mã theo dõi: trace-422' },
    ]);
  });

  it.each([
    [409, 'CORE.CONCURRENCY.CONFLICT'],
    [429, 'CORE.RATE_LIMIT.EXCEEDED'],
  ])('%i %s → KHÔNG hộp; toast cảnh báo', async (status, ma) => {
    guiLoi(status, envelope(ma, 'Thử lại sau.', 'trace-cb'));
    await veXong();

    expect(cacHop()).toHaveLength(0);
    expect(TestBed.inject(ToastService).danhSach()).toMatchObject([
      { tone: 'canhBao', summary: 'Thử lại sau.' },
    ]);
  });

  it('lớp xuyên suốt → hộp, KHÔNG toast', async () => {
    guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'Sự cố.', 'trace-500'));
    await veXong();

    expect(cacHop()).toHaveLength(1);
    expect(TestBed.inject(ToastService).danhSach()).toHaveLength(0);
  });

  it('lỗi kèm fieldErrors (lỗi thuộc về form) → KHÔNG hộp lỗi nào hiện', async () => {
    guiLoi(
      422,
      envelope('CORE.VALIDATION.FAILED', 'Dữ liệu không hợp lệ.', 'trace-v', {
        ten: [{ code: 'REQUIRED', messageParams: null }],
      }),
    );
    await veXong();

    expect(cacHop()).toHaveLength(0);
  });

  it('401 (phiên chết) → KHÔNG hộp lỗi nào hiện', async () => {
    guiLoi(401, envelope('CORE.AUTH.UNAUTHENTICATED', 'Chưa đăng nhập.', 'trace-401'));
    await veXong();

    expect(cacHop()).toHaveLength(0);
  });

  it('hai request lỗi KHÁC MÃ cùng một nhịp → hai hộp lần lượt, không mất cái nào (mỗi lúc một hộp)', async () => {
    guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'Lỗi thứ nhất.', 'trace-a'));
    guiLoi(403, envelope('CORE.AUTH.ORIGIN_REJECTED', 'Lỗi thứ hai.', 'trace-b'));
    await veXong();

    expect(cacHop()).toHaveLength(1);
    expect(cauCua(cacHop()[0])).toBe('Lỗi thứ nhất.');
    expect(chuCua(cacHop()[0])).toContain('trace-a');
    await dongHop();
    expect(cacHop()).toHaveLength(1);
    expect(cauCua(cacHop()[0])).toBe('Lỗi thứ hai.');
    expect(chuCua(cacHop()[0])).toContain('trace-b');
  });

  it('hai request lỗi TRÙNG MÃ cùng một nhịp → một hộp (ADR-0142 quyết định 5 — gộp theo mã)', async () => {
    guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'Lỗi thứ nhất.', 'trace-a'));
    guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'Lỗi thứ hai.', 'trace-b'));
    await veXong();

    expect(cacHop()).toHaveLength(1);
    expect(chuCua(cacHop()[0])).toContain('trace-a');
    await dongHop();
    expect(cacHop()).toHaveLength(0);
  });
});

describe('Toast — nơi dùng: "Tải lại trang" khi tải phần mã hỏng', () => {
  const routes: Routes = [
    { path: 'on', children: [] },
    {
      path: 'hong',
      loadComponent: () =>
        Promise.reject(
          new TypeError('Failed to fetch dynamically imported module: http://x/chunk-ABC.js'),
        ),
    },
  ];

  let router: Router;
  let loiTaiPhanMa: LoiTaiPhanMaService;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService },
        provideRouter(routes),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    TestBed.inject(TranslateService);
    router = TestBed.inject(Router);
    loiTaiPhanMa = TestBed.inject(LoiTaiPhanMaService);
    await veXong();
  });

  afterEach(() => goLopNoi());

  it('điều hướng hỏng SAU khi đã có màn → hộp lỗi (alertdialog) mang câu lỗi và nút "Tải lại trang" ngoài cùng phải của chân', async () => {
    await router.navigateByUrl('/on');
    await router.navigateByUrl('/hong').catch(() => undefined);
    await veXong();

    const hop = cacHop();
    expect(hop).toHaveLength(1);
    expect(cauCua(hop[0])).toBe(CAU_TAI_PHAN_MA_HONG);
    expect(nutChan(hop[0]).map(tenNut).at(-1)).toBe(NHAN_TAI_LAI);
  });

  it('bấm "Tải lại trang" → tải lại toàn trang ĐÚNG MỘT lần dù bấm nhiều lần', async () => {
    // Chặn thật: nếu không, `location.reload()` tải lại chính trang chạy test.
    const taiLai = vi.spyOn(loiTaiPhanMa, 'taiLaiTrang').mockReturnValue(undefined as never);
    await router.navigateByUrl('/on');
    await router.navigateByUrl('/hong').catch(() => undefined);
    await veXong();
    const nut = nutChan(cacHop()[0]).find((n) => tenNut(n) === NHAN_TAI_LAI)!;

    nut.click();
    await veXong();
    nut.click();
    nut.click();
    // Hành động chạy khi hộp phát `closed` — sau chiều ra.
    await choChuyenDongXong();
    await veXong();

    expect(taiLai).toHaveBeenCalledTimes(1);
  });

  it('điều hướng hỏng TRƯỚC khi có màn nào → KHÔNG hộp lỗi (khối toàn trang thay chỗ)', async () => {
    await router.navigateByUrl('/hong').catch(() => undefined);
    await veXong();

    expect(loiTaiPhanMa.khoiToanTrang()).toBe(true);
    expect(cacHop()).toHaveLength(0);
  });
});
