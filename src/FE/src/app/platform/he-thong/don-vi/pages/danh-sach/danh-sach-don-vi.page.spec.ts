import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import { ToastService } from '../../../../../core/toast/toast.service';
import { ScreenExtColumn, provideCoreScreenExt } from '../../../../config/core-screen-ext';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA, PHIEN_GIA } from './danh-sach-don-vi.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { thongBao: { maTheoDoi: 'Mã theo dõi: {{traceId}}' } } });
  }
}

const DON_VI: DonVi = {
  id: 'dv-1',
  code: 'ABC',
  name: 'Đơn vị ABC',
  isActive: true,
  createdAt: null,
};
const TRANG: PagedList<DonVi> = { items: [DON_VI], page: 1, pageSize: 20, totalCount: 1 };

function loiApi(code: string): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'NotFound',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body);
}

/** Bề mặt protected của page mà spec cần chạm — không có DOM hộp thoại nào phải bấm thật. */
interface PageTest {
  moXacNhanNgung(dv: DonVi): void;
  xacNhanNgung(): void;
  loiXacNhanNgung(): string | null;
  quanTriHop: {
    moKhoiPhuc(dv: DonVi): void;
    moTaoQuanTri(dv: DonVi): void;
    formKhoiPhuc: {
      setValue(v: { userName: string; tempPassword: string; goLaiMa: string }): void;
    };
    formTaoQuanTri: {
      setValue(v: {
        userName: string;
        email: string;
        fullName: string;
        tempPassword: string;
        goLaiMa: string;
      }): void;
    };
  };
  guiKhoiPhuc(): void;
  guiTaoQuanTri(): void;
}

describe('DanhSachDonViPage — CORE.TENANT.NOT_FOUND tải lại danh sách (Screen 20, "Mã lỗi → chỗ hiện")', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let service: Mocked<
    Pick<DonViService, 'danhSach' | 'datTrangThai' | 'khoiPhucQuanTri' | 'taoQuanTriMoi' | 'tao'>
  >;
  let page: PageTest;

  beforeEach(async () => {
    service = {
      danhSach: vi.fn(),
      datTrangThai: vi.fn(),
      khoiPhucQuanTri: vi.fn(),
      taoQuanTriMoi: vi.fn(),
      tao: vi.fn(),
    };
    service.danhSach.mockReturnValue(of(TRANG));

    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideBenHienLoiGhiLai(),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DanhSachDonViPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
  });

  async function choTaiLai(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
  }

  it('điểm xuất phát: danh sách được tải đúng một lần', () => {
    expect(service.danhSach).toHaveBeenCalledTimes(1);
  });

  // Định tuyến lỗi (2026-11-18): lỗi 4xx nghiệp vụ của thao tác không có chỗ tại chỗ → toast lỗi; nghiệp vụ giữ: câu, traceId của
  // envelope (dòng chi tiết), tải lại danh sách.
  it('bật lại → lỗi: toast lỗi mang traceId của envelope (fe-api-client.md §1.1) VÀ tải lại danh sách; không hộp', async () => {
    const toast = TestBed.inject(ToastService);
    service.datTrangThai.mockReturnValue(throwError(() => loiApi('CORE.TENANT.NOT_FOUND')));
    (page as unknown as { onChonMenu(k: string, dv: DonVi): void }).onChonMenu('bat-lai', DON_VI);
    await choTaiLai();

    expect(toast.danhSach()).toHaveLength(1);
    expect(toast.danhSach()[0]).toMatchObject({
      tone: 'loi',
      summary: 'msg:CORE.TENANT.NOT_FOUND',
      details: 'Mã theo dõi: t',
    });
    expect(TestBed.inject(BenHienLoiGhiLai).daHien).toHaveLength(0);
    expect(service.danhSach).toHaveBeenCalledTimes(2);
  });

  it('bật lại → mất kết nối (không có envelope): hộp lỗi không có traceId', async () => {
    service.datTrangThai.mockReturnValue(throwError(() => new ApiFailureError(null)));
    (page as unknown as { onChonMenu(k: string, dv: DonVi): void }).onChonMenu('bat-lai', DON_VI);
    await choTaiLai();

    const loi = TestBed.inject(BenHienLoiGhiLai).daHien;
    expect(loi).toHaveLength(1);
    expect(loi[0].traceId).toBeNull();
  });

  it('ngưng hoạt động → NOT_FOUND: banner trong hộp xác nhận VÀ tải lại danh sách', async () => {
    service.datTrangThai.mockReturnValue(throwError(() => loiApi('CORE.TENANT.NOT_FOUND')));
    page.moXacNhanNgung(DON_VI);
    page.xacNhanNgung();
    await choTaiLai();

    expect(page.loiXacNhanNgung()).not.toBeNull();
    expect(service.danhSach).toHaveBeenCalledTimes(2);
  });

  it('ngưng hoạt động → lỗi khác (SYSTEM_IMMUTABLE): banner nhưng KHÔNG tải lại danh sách', async () => {
    service.datTrangThai.mockReturnValue(throwError(() => loiApi('CORE.TENANT.SYSTEM_IMMUTABLE')));
    page.moXacNhanNgung(DON_VI);
    page.xacNhanNgung();
    await choTaiLai();

    expect(page.loiXacNhanNgung()).not.toBeNull();
    expect(service.danhSach).toHaveBeenCalledTimes(1);
  });

  it('khôi phục quản trị → NOT_FOUND: tải lại danh sách', async () => {
    service.khoiPhucQuanTri.mockReturnValue(throwError(() => loiApi('CORE.TENANT.NOT_FOUND')));
    page.quanTriHop.moKhoiPhuc(DON_VI);
    page.quanTriHop.formKhoiPhuc.setValue({
      userName: 'admin',
      tempPassword: 'Tam-Pass-1',
      goLaiMa: 'ABC',
    });
    page.guiKhoiPhuc();
    await choTaiLai();

    expect(service.danhSach).toHaveBeenCalledTimes(2);
  });

  it('tạo quản trị mới → NOT_FOUND: tải lại danh sách', async () => {
    service.taoQuanTriMoi.mockReturnValue(throwError(() => loiApi('CORE.TENANT.NOT_FOUND')));
    page.quanTriHop.moTaoQuanTri(DON_VI);
    page.quanTriHop.formTaoQuanTri.setValue({
      userName: 'admin2',
      email: 'a@b.vn',
      fullName: 'Quản Trị',
      tempPassword: 'Tam-Pass-1',
      goLaiMa: 'ABC',
    });
    page.guiTaoQuanTri();
    await choTaiLai();

    expect(service.danhSach).toHaveBeenCalledTimes(2);
  });
});

/**
 * fe-ui-conventions.md §6.2 — hộp xác nhận ngưng không có form: banner `danger` trong hộp xác nhận (`core-dialog-confirm`)
 * lấy câu từ `fieldErrorsText`, page không tự chọn câu của mã gốc. tenants.md (PATCH trạng thái, mã
 * dùng chung) trả `CORE.VALIDATION.FAILED` kèm `fieldErrors["IsActive"]`. Ca "bật lại" hiện ở Toast —
 * ngoài §6.2, không kiểm ở đây.
 */
describe('DanhSachDonViPage — câu của banner lỗi trong hộp ngưng hoạt động (fe-ui-conventions.md §6.2)', () => {
  const CAU_GOC_VALIDATION = 'Kiểm tra lại các trường được đánh dấu.';
  const CAU_REQUIRED = 'Trường này là bắt buộc.';
  const CAU_SYSTEM_IMMUTABLE = 'Không được thay đổi trạng thái hoạt động của đơn vị hệ thống.';

  class CauLoiLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({
        loi: {
          CORE: {
            VALIDATION: { FAILED: CAU_GOC_VALIDATION, REQUIRED: CAU_REQUIRED },
            TENANT: { SYSTEM_IMMUTABLE: CAU_SYSTEM_IMMUTABLE },
          },
        },
      });
    }
  }

  function loi(code: string, fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
    return new ApiFailureError({
      success: false,
      data: null,
      error: { code, type: 'Validation', message: `msg:${code}`, messageParams: null, fieldErrors },
      traceId: 't',
    });
  }

  let service: Mocked<Pick<DonViService, 'danhSach' | 'datTrangThai'>>;
  let fixture: ComponentFixture<DanhSachDonViPage>;

  beforeEach(async () => {
    service = { danhSach: vi.fn(), datTrangThai: vi.fn() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(CauLoiLoader),
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DanhSachDonViPage);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  });

  /** Xác nhận ngưng với lỗi cho trước, rồi đọc thân banner trong hộp xác nhận — thứ người dùng thấy. */
  async function ngungHong(err: ApiFailureError): Promise<string | undefined> {
    service.datTrangThai.mockReturnValue(throwError(() => err));
    const page = fixture.componentInstance as unknown as PageTest;
    page.moXacNhanNgung(DON_VI);
    page.xacNhanNgung();
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    // Hộp xác nhận dựng ở lớp phủ, ngoài cây của màn.
    const tim = (): Element | null =>
      document.querySelector('[role="alertdialog"] .core-dialog__error-text');
    for (let i = 0; i < 100 && !tim(); i++) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
    return tim()?.textContent?.trim();
  }

  it('VALIDATION.FAILED kèm fieldErrors["IsActive"] → banner trong hộp hiện câu của MÃ CON, không phải câu mã gốc', async () => {
    const cau = await ngungHong(
      loi('CORE.VALIDATION.FAILED', {
        IsActive: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
      }),
    );

    expect(cau).toBe(CAU_REQUIRED);
    expect(cau).not.toContain(CAU_GOC_VALIDATION);
  });

  it('không kèm fieldErrors (SYSTEM_IMMUTABLE) → câu của mã gốc như cũ', async () => {
    expect(await ngungHong(loi('CORE.TENANT.SYSTEM_IMMUTABLE', null))).toBe(CAU_SYSTEM_IMMUTABLE);
  });
});

/**
 * Nối page ↔ store ↔ component hộp bằng DOM thật (ADR-0049 điều 4): component hộp là dumb, nên chỉ có
 * chỗ này chứng minh page truyền ĐÚNG giá trị xuống và nối ĐÚNG output về hàm của store.
 */
describe('DanhSachDonViPage — nối store với component hộp (component dumb)', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let service: Mocked<Pick<DonViService, 'danhSach' | 'tao'>>;

  interface NoiTest {
    taoHop: { hienThi(): boolean; loiChung(): string | null; dangLuu(): boolean };
    quanTriHop: { dangMo(): string | null; moKhoiPhuc(dv: DonVi): void };
    moHopTao(): void;
  }
  let page: NoiTest;

  beforeEach(async () => {
    service = { danhSach: vi.fn(), tao: vi.fn() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DanhSachDonViPage);
    page = fixture.componentInstance as unknown as NoiTest;
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
  }

  /** Hộp thoại dựng ở lớp phủ qua `effect`: chờ điều kiện đúng, vẽ lại giữa các lần thử. */
  async function choDen<T>(layGiaTri: () => T | null | undefined, moTa: string): Promise<T> {
    for (let i = 0; i < 150; i++) {
      fixture.detectChanges();
      TestBed.tick();
      const v = layGiaTri();
      if (v) return v;
      await new Promise((xong) => setTimeout(xong, 20));
    }
    throw new Error(`Hết thời gian chờ: ${moTa}`);
  }

  it('mở hộp Tạo (store) → component hộp hiện form; bấm gửi form trống → store nhận submit, ô sai đầu tiên có focus và hiện lỗi', async () => {
    expect(document.getElementById('dv-tao-ma')).toBeNull();

    page.moHopTao();
    await choDen(() => document.getElementById('dv-tao-ma'), 'hộp tạo hiện');
    expect(document.getElementById('dv-tao-ma')).not.toBeNull();

    document.querySelector('form.don-vi-form-nhom')!.dispatchEvent(new Event('submit'));
    await veLai();

    expect(service.tao).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe('dv-tao-ma');
    // Dòng lỗi nằm trong field chứa ô — thông điệp trạng thái `error` của `core-form-field` (Fiori value state).
    expect(
      document
        .getElementById('dv-tao-ma')!
        .closest('core-form-field')!
        .querySelector('.core-form-field__message[data-status="error"]'),
    ).not.toBeNull();
  });

  it('hộp tạo phát closed (Huỷ khi form chưa đổi) → page gọi dongHop của store → hộp đóng', async () => {
    page.moHopTao();
    await choDen(() => document.querySelector('[role="dialog"]'), 'hộp tạo hiện');
    expect(page.taoHop.hienThi()).toBe(true);

    // Nút Huỷ đứng SAU nút chính ở chân hộp (Dialog.md *Biến thể*); form chưa đổi nên đóng ngay, không hỏi.
    const huy = [
      ...document.querySelectorAll<HTMLButtonElement>(
        '[role="dialog"] .core-dialog__footer button',
      ),
    ].find((n) => n.textContent?.trim() === 'chung.huy')!;
    huy.click();
    await choDen(() => document.querySelector('[role="dialog"]') === null, 'hộp tạo đóng');

    expect(page.taoHop.hienThi()).toBe(false);
  });

  it('mở hộp khôi phục từ store → component hộp quản trị hiện ô "gõ lại mã" của hộp đó', async () => {
    page.quanTriHop.moKhoiPhuc(DON_VI);
    await choDen(() => document.getElementById('dv-kp-go-lai-ma'), 'hộp khôi phục hiện');
    expect(document.getElementById('dv-kp-go-lai-ma')).not.toBeNull();
    expect(document.getElementById('dv-tq-go-lai-ma')).toBeNull();
  });
});

/**
 * V-3 — mở menu hàng B khi menu hàng A đang mở. Bản PrimeNG cũ phát `openChange(false)` muộn của A SAU
 * click của nút B nên logic của page phải gác (`onMoMenu`/`onDongMenu`/`mucMoMenuId`); các hàm đó hết
 * cùng `app-menu` cũ. Menu mới là `[coreMenuTriggerFor]` của CDK: một lớp phủ tại một thời điểm, nút mang
 * `aria-expanded`. Ba ca giữ NGUYÊN ý (mở B thay A và ở lại · đóng chính menu đang mở · bấm lại nút đang mở
 * thì đóng), đổi phép đo từ trạng thái trong page sang DOM thật — nơi duy nhất còn quan sát được hành vi này.
 */
describe('DanhSachDonViPage — menu hàng: mở menu hàng B khi hàng A đang mở, đóng, bật/tắt', () => {
  const DON_VI_B: DonVi = { ...DON_VI, id: 'dv-2', code: 'XYZ', name: 'Đơn vị XYZ' };
  class NhanMenuLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({ donVi: { menu: { moMenu: 'Mo menu {{ten}}' } } });
    }
  }
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    const service: Mocked<Pick<DonViService, 'danhSach'>> = { danhSach: vi.fn() };
    service.danhSach.mockReturnValue(
      of({ items: [DON_VI, DON_VI_B], page: 1, pageSize: 20, totalCount: 2 } as PagedList<DonVi>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(NhanMenuLoader),
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
  });

  async function choDen(dieuKien: () => boolean, moTa: string): Promise<void> {
    for (let i = 0; i < 150; i++) {
      fixture.detectChanges();
      if (dieuKien()) return;
      await new Promise((xong) => setTimeout(xong, 20));
    }
    throw new Error(`Hết thời gian chờ: ${moTa}`);
  }

  const nutMenu = (ten: string): HTMLButtonElement =>
    el.querySelector<HTMLButtonElement>(`button[aria-label="Mo menu ${ten}"]`)!;
  const nhanMenuDangMo = (): (string | null)[] =>
    Array.from(document.querySelectorAll('[role="menu"]')).map((m) => m.getAttribute('aria-label'));

  it('mở A, mở B → còn ĐÚNG MỘT menu, là của B, và nó ở lại', async () => {
    nutMenu(DON_VI.name).click();
    await choDen(() => nhanMenuDangMo().length === 1, 'menu hàng A hiện');
    expect(nhanMenuDangMo()).toStrictEqual([`Mo menu ${DON_VI.name}`]);
    expect(nutMenu(DON_VI.name).getAttribute('aria-expanded')).toBe('true');

    nutMenu(DON_VI_B.name).click();
    await choDen(
      () => nhanMenuDangMo().length === 1 && nhanMenuDangMo()[0] === `Mo menu ${DON_VI_B.name}`,
      'menu hàng B thay menu hàng A',
    );
    await new Promise((xong) => setTimeout(xong, 300));
    fixture.detectChanges();

    expect(nhanMenuDangMo()).toStrictEqual([`Mo menu ${DON_VI_B.name}`]);
    expect(nutMenu(DON_VI_B.name).getAttribute('aria-expanded')).toBe('true');
    expect(nutMenu(DON_VI.name).getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape đóng CHÍNH menu đang mở → không còn menu, nút aria-expanded=false', async () => {
    nutMenu(DON_VI.name).click();
    await choDen(() => nhanMenuDangMo().length === 1, 'menu hàng A hiện');

    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }),
    );
    await choDen(() => nhanMenuDangMo().length === 0, 'menu đóng sau Escape');

    expect(nhanMenuDangMo()).toStrictEqual([]);
    expect(nutMenu(DON_VI.name).getAttribute('aria-expanded')).toBe('false');
  });

  it('bấm lại nút hàng đang mở → đóng (bật/tắt giữ nguyên)', async () => {
    nutMenu(DON_VI.name).click();
    await choDen(() => nhanMenuDangMo().length === 1, 'menu hàng A hiện');

    nutMenu(DON_VI.name).click();
    await choDen(() => nhanMenuDangMo().length === 0, 'menu đóng khi bấm lại nút');

    expect(nutMenu(DON_VI.name).getAttribute('aria-expanded')).toBe('false');
  });
});

/**
 * fe-architecture.md §2.7 luật 2 + DataGrid.md: cột thêm nối sau cột dữ liệu của Core, cột hành động (ghim phải) vẫn
 * đứng cuối; tiêu đề cột do lưới dịch từ `labelKey`, ô là `value(row)` qua MỘT mẫu `coreDataGridCell` lặp theo
 * danh sách.
 */
describe('DanhSachDonViPage — seam CORE_SCREEN_EXT khoá "tenants"', () => {
  class DuAnTranslateLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({ duAn: { cot: { maRieng: 'Mã riêng' } } });
    }
  }

  async function cauHinh(cot: readonly ScreenExtColumn<DonVi>[]): Promise<void> {
    const service: Mocked<Pick<DonViService, 'danhSach'>> = { danhSach: vi.fn() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DuAnTranslateLoader),
        }),
        provideCoreScreenExt(() => ({ tenants: { columns: cot } })),
      ],
    }).compileComponents();
  }

  async function dungMan(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(DanhSachDonViPage);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const tieuDeCot = (el: HTMLElement): (string | undefined)[] =>
    Array.from(el.querySelectorAll('thead th')).map((th) => th.textContent?.trim());

  it('dự án khai cột → cột hiện sau "donVi.cot.ngayTao", trước cột hành động; tiêu đề đã dịch, ô là value(row)', async () => {
    await cauHinh([{ key: 'maRieng', headerKey: 'duAn.cot.maRieng', value: (r) => `EXT-${r.id}` }]);
    const el = await dungMan();

    expect(tieuDeCot(el).slice(-3)).toStrictEqual([
      'donVi.cot.ngayTao',
      'Mã riêng',
      'chung.luoi.thaoTac',
    ]);
    expect(el.querySelector('td[data-col="maRieng"]')?.textContent?.trim()).toBe('EXT-dv-1');
    expect(el.querySelector('tbody tr[data-row] > :last-child')?.classList).toContain(
      'o-hanh-dong',
    );
  });

  it('cột dự án không có nút sắp xếp (sortBy chỉ nhận allowlist của endpoint Core)', async () => {
    await cauHinh([{ key: 'maRieng', headerKey: 'duAn.cot.maRieng', value: () => 'x' }]);
    const el = await dungMan();

    expect(el.querySelector('th[data-col="maRieng"] button')).toBeNull();
    expect(el.querySelector('th[data-col="code"] button')).not.toBeNull();
  });

  // Screens/20 §Responsive: bảng không ẩn cột, không dồn cột xuống dòng con — hẹp thì cuộn ngang trong vùng lưới. Khung
  // nhìn của unit test (749px) hẹp hơn tổng bề rộng cột.
  it('khung hẹp (749px): đủ bốn cột + cột hành động, không dòng con; vùng lưới tự cuộn ngang', async () => {
    await cauHinh([]);
    const el = await dungMan();
    document.body.appendChild(el);

    expect(tieuDeCot(el)).toStrictEqual([
      'donVi.cot.ma',
      'donVi.cot.ten',
      'donVi.cot.trangThai',
      'donVi.cot.ngayTao',
      'chung.luoi.thaoTac',
    ]);
    expect(el.querySelector('[data-popin], .table__popin-nhan')).toBeNull();
    const vung = el.querySelector<HTMLElement>('.vung-cuon')!;
    expect(getComputedStyle(vung).overflowX).toBe('auto');
    el.remove();
  });

  // V-03 — fe-architecture.md §2.7 luật 6 (ADR-0084). Tập khoá lấy từ chính bảng đã dựng (cột hành động
  // không nằm trong `cot`), không chép tay: Core thêm cột mà quên đưa vào phép kiểm thì đỏ.
  it('V-03: cột dự án trùng BẤT KỲ khoá cột Core nào đang vẽ → dựng màn ném Error nêu "tenants" và khoá', async () => {
    await cauHinh([]);
    const goc = TestBed.createComponent(DanhSachDonViPage);
    goc.detectChanges();
    const cacKhoa = (
      goc.componentInstance as unknown as { cot: readonly { key: string }[] }
    ).cot.map((c) => c.key);
    // Cột hành động là `rowActionsTemplate` của `core-data-grid`, không phải một khoá trong `cot`.
    expect(cacKhoa).not.toContain('hanhDong');

    for (const khoa of cacKhoa) {
      TestBed.resetTestingModule();
      await cauHinh([{ key: khoa, headerKey: 'duAn.cot.maRieng', value: () => 'x' }]);
      // Bắt lỗi vào biến rồi khẳng định từng điều (thay cho `toThrowMatching` của Jasmine).
      let loi: unknown;
      try {
        TestBed.createComponent(DanhSachDonViPage);
      } catch (e) {
        loi = e;
      }
      expect(loi, khoa).toBeDefined();
      expect(loi, khoa).toBeInstanceOf(Error);
      expect((loi as Error).message, khoa).toContain('"tenants"');
      expect((loi as Error).message, khoa).toContain(`"${khoa}"`);
    }
  });
});
