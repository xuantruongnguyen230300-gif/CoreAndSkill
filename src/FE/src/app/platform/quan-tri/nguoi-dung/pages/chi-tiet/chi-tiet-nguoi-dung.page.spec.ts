import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, defer, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import {
  ApiFailure,
  ApiFailureError,
  ApiFieldError,
} from '../../../../../core/http/api-result.model';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../../core/toast/toast.service';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { choChuyenDongXong } from '../../../../../shared/components/chuyen-dong.testing';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { HopSuaNguoiDungComponent } from '../../components/hop-sua-nguoi-dung/hop-sua-nguoi-dung.component';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { ChiTietNguoiDungPage } from './chi-tiet-nguoi-dung.page';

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
  // Tài khoản không mang cờ cần ít nhất một vai trò (luật S34): hộp Sửa không lưu được khi ô vai trò rỗng.
  roles: [{ id: 'kt', name: 'Kế toán', isSystem: false }],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};

function loiApi(
  code: string,
  fieldErrors: Record<string, readonly ApiFieldError[]> | null = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body);
}

/** Bề mặt protected của page mà spec cần chạm. */
interface PageTest {
  moHopSua(): void;
  guiSua(): void;
  guiDatLai(): void;
  ganVaiTro: { chon(v: readonly string[]): void };
  hop: { moHopDatLai(): void; formDatLai: { setValue(v: { tempPassword: string }): void } };
}

/**
 * Page nối store ↔ component hộp qua `input()` trên các component OnPush. Đây là chỗ một lỗi CHỈ
 * hiện ra khi chạy nối cả chuỗi: lỗi server gắn vào control (không phải signal) sau khi gửi —
 * nếu chuỗi nối làm giá trị câu lỗi không tới được component, ô không hiện gì dù store đúng.
 */
describe('ChiTietNguoiDungPage — lỗi của hộp thoại phải HIỆN trên màn (store → page → component OnPush)', () => {
  let fixture: ComponentFixture<ChiTietNguoiDungPage>;
  let service: Mocked<
    Pick<
      NguoiDungService,
      'chiTiet' | 'suaThongTin' | 'datLaiMatKhau' | 'buocDangXuat' | 'khoa' | 'moKhoa'
    >
  >;
  let page: PageTest;
  let toast: ToastService;
  /** Quyền của người xem và id của chính họ — mặc định đủ quyền, người khác. `dungLai()` để áp giá trị mới. */
  let coQuyen: (ma: string) => boolean;
  let tuMinh: string;
  /** Phiên của người xem là tài khoản vận hành đang làm việc trong đơn vị (`workingTenant`) — mặc định không. */
  let dangLamViecTrongDonVi: boolean;

  beforeEach(async () => {
    coQuyen = () => true;
    tuMinh = 'nguoi-khac';
    dangLamViecTrongDonVi = false;
    service = {
      chiTiet: vi.fn<NguoiDungService['chiTiet']>(),
      suaThongTin: vi.fn<NguoiDungService['suaThongTin']>(),
      datLaiMatKhau: vi.fn<NguoiDungService['datLaiMatKhau']>(),
      buocDangXuat: vi.fn<NguoiDungService['buocDangXuat']>(),
      khoa: vi.fn<NguoiDungService['khoa']>(),
      moKhoa: vi.fn<NguoiDungService['moKhoa']>(),
    };
    service.chiTiet.mockReturnValue(of(NGUOI_DUNG));
    const auth = {
      nguoiDung: () => ({ id: tuMinh, workingTenant: dangLamViecTrongDonVi }),
      coQuyen: (ma: string) => coQuyen(ma),
    };

    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideBenHienLoiGhiLai(),
        { provide: NguoiDungService, useValue: service },
        { provide: AuthService, useValue: auth },
        {
          provide: VaiTroService,
          useValue: { timKiem: vi.fn<VaiTroService['timKiem']>() },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'u1' }) } },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();

    toast = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(ChiTietNguoiDungPage);
    page = fixture.componentInstance as unknown as PageTest;
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /**
   * Chờ điều kiện đúng — lớp nổi dựng và gỡ sau một nhịp vẽ, nên không đo ngay sau `onDinh`.
   */
  async function choDen(dieuKien: () => boolean, toiDaMs = 2000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
  }

  it('điểm xuất phát: chi tiết được tải và hộp Sửa đóng', () => {
    expect(service.chiTiet).toHaveBeenCalledTimes(1);
    expect(document.getElementById('ndsua-email')).toBeNull();
  });

  it('Sửa → EMAIL_DUPLICATED: câu lỗi hiện ở ô email của hộp, hộp giữ mở', async () => {
    service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.USER.EMAIL_DUPLICATED')));
    page.moHopSua();
    await veLai();

    expect(document.getElementById('ndsua-email')).not.toBeNull();

    page.guiSua();
    await veLai();

    // Bảng dịch rỗng → câu là đường lùi của `dichLoi`: câu BE gửi kèm, không phải khoá dịch thô.
    expect(document.body.textContent).toContain('msg:CORE.USER.EMAIL_DUPLICATED');
    expect(document.body.textContent).not.toContain('loi.CORE.USER.EMAIL_DUPLICATED');
  });

  it('Sửa → xung đột đồng thời: banner xung đột với nút Tải lại hiện trong hộp', async () => {
    service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
    page.moHopSua();
    await veLai();

    page.guiSua();
    await veLai();

    expect(document.body.textContent).toContain('loi.CORE.CONCURRENCY.CONFLICT');
    expect(document.body.textContent).toContain('nguoiDung.hanhDong.taiLai');
  });

  it('Đặt lại mật khẩu → RESET_PASSWORD_FAILED (khoá khớp): câu lỗi hiện ở ô mật khẩu tạm', async () => {
    service.datLaiMatKhau.mockReturnValue(
      throwError(() =>
        loiApi('CORE.USER.RESET_PASSWORD_FAILED', {
          TempPassword: [{ code: 'CORE.USER.PASSWORD_TOO_WEAK', messageParams: null }],
        }),
      ),
    );
    page.hop.moHopDatLai();
    await veLai();
    page.hop.formDatLai.setValue({ tempPassword: 'yeu' });

    page.guiDatLai();
    await veLai();

    expect(document.body.textContent).toContain('loi.CORE.USER.PASSWORD_TOO_WEAK');
  });

  // ---- Nối (binding) giữa template và store: gỡ một dòng binding thì ca tương ứng đỏ ----

  /** Nút thật trong DOM theo nhãn (khoá dịch — loader giả trả nguyên khoá). */
  function nut(nhan: string, goc: ParentNode = document): HTMLButtonElement {
    const thay = Array.from(goc.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === nhan,
    );
    if (!thay) throw new Error(`Không có nút "${nhan}" trong DOM`);
    return thay;
  }

  /**
   * Hành động phụ (Đặt lại mật khẩu, Khoá, Mở khoá) nay nằm trong menu ⋯ ở đầu trang (Screens/10 §Sơ đồ bố cục):
   * mở menu bằng nút ⋯ thật rồi bấm mục theo nhãn (khoá dịch — loader giả trả nguyên khoá).
   */
  async function chonMenu(nhan: string): Promise<void> {
    const nutMenu = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'core-page-header button[aria-haspopup="menu"]',
    );
    expect(nutMenu, 'nút ⋯ ở đầu trang').not.toBeNull();
    nutMenu!.click();
    await choDen(() => document.querySelector('[role="menu"]') !== null);
    nut(nhan, document.querySelector<HTMLElement>('[role="menu"]')!).click();
    await veLai();
  }

  /** Dựng lại trang với dữ liệu chi tiết khác — bỏ bản dựng của beforeEach để DOM không bị đôi. */
  function dungLai(): void {
    fixture.destroy();
    service.chiTiet.mockClear();
    fixture = TestBed.createComponent(ChiTietNguoiDungPage);
    page = fixture.componentInstance as unknown as PageTest;
  }

  /** Hộp xác nhận ĐANG MỞ: hộp đang ở chiều ra (pane mang `data-ra`, `inert`) coi như đã đóng — chỉ còn chờ hoạt cảnh gỡ. */
  const hopXacNhan = (): HTMLElement | null =>
    document.querySelector('.cdk-overlay-pane:not([data-ra]) [role="alertdialog"]');

  it('Đặt lại mật khẩu (form MỘT ô): Enter hai lần liên tiếp = hai sự kiện submit → chỉ MỘT request', async () => {
    service.datLaiMatKhau.mockReturnValue(new Subject<void>());
    page.hop.moHopDatLai();
    await veLai();
    page.hop.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });
    const form = document.getElementById('nddat-mk')?.closest('form');
    expect(form, 'form của hộp Đặt lại').toBeTruthy();

    form!.dispatchEvent(new Event('submit', { cancelable: true }));
    form!.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(service.datLaiMatKhau).toHaveBeenCalledTimes(1);
  });

  it('Sửa → xung đột → bấm nút "Tải lại" thật: tải lại chi tiết và đóng hộp (nối (thuLai))', async () => {
    service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
    page.moHopSua();
    await veLai();
    page.guiSua();
    await veLai();
    expect(service.chiTiet).toHaveBeenCalledTimes(1);

    nut('nguoiDung.hanhDong.taiLai').click();
    await veLai();

    expect(service.chiTiet).toHaveBeenCalledTimes(2);
    await choDen(() => document.getElementById('ndsua-email') === null);
    expect(document.getElementById('ndsua-email')).toBeNull();
  });

  it('Khoá → 409: người dùng THẤY cảnh báo, hộp xác nhận đóng, chi tiết được tải lại (không im, không lặp version cũ)', async () => {
    service.khoa.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
    await chonMenu('nguoiDung.hanhDong.khoa');
    expect(hopXacNhan()?.textContent).toContain('nguoiDung.khoa.moTa');

    nut('nguoiDung.khoa.xacNhan', hopXacNhan()!).click();
    await veLai();

    expect(service.khoa).toHaveBeenCalledExactlyOnceWith('u1', { version: 'v-7' });
    // Định tuyến lỗi (2026-11-18): cảnh báo xung đột là toast `canhBao`, cùng câu — không hộp.
    expect(toast.danhSach().at(-1)).toMatchObject({
      tone: 'canhBao',
      summary: 'loi.CORE.CONCURRENCY.CONFLICT',
    });
    expect(TestBed.inject(BenHienLoiGhiLai).daHien).toHaveLength(0);
    expect(hopXacNhan()).toBeNull();
    expect(service.chiTiet).toHaveBeenCalledTimes(2);
  });

  it('Khoá lỗi mã khác → câu lỗi hiện TRONG hộp xác nhận; huỷ rồi mở Sửa → hộp Sửa không mang câu đó', async () => {
    service.khoa.mockReturnValue(throwError(() => loiApi('CORE.USER.LOCK_FAILED')));
    await chonMenu('nguoiDung.hanhDong.khoa');
    nut('nguoiDung.khoa.xacNhan', hopXacNhan()!).click();
    await veLai();
    expect(hopXacNhan()?.textContent).toContain('msg:CORE.USER.LOCK_FAILED');

    nut('chung.huy', hopXacNhan()!).click();
    await veLai();
    expect(hopXacNhan()).toBeNull();
    // Hộp ra có chiều ra: còn trong DOM tới hết hoạt cảnh rồi mới gỡ.
    await choChuyenDongXong();
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();

    nut('nguoiDung.hanhDong.sua').click();
    await veLai();

    expect(document.getElementById('ndsua-email')).not.toBeNull();
    expect(document.body.textContent).not.toContain('msg:CORE.USER.LOCK_FAILED');
  });

  it('Mở hộp Sửa rồi cố đóng khi còn thay đổi → hỏi xác nhận huỷ; xác nhận thì đóng hộp (nối (dismissAttempted))', async () => {
    page.moHopSua();
    await veLai();
    const hop = fixture.debugElement.query(By.directive(HopSuaNguoiDungComponent));

    hop.componentInstance.dismissAttempted.emit();
    await veLai();
    expect(hopXacNhan()?.textContent).toContain('chung.roiTrang.tieuDe');

    nut('chung.roiTrang.xacNhan', hopXacNhan()!).click();
    await veLai();

    expect(hopXacNhan()).toBeNull();
    await choDen(() => document.getElementById('ndsua-email') === null);
    expect(document.getElementById('ndsua-email')).toBeNull();
  });

  describe('Sửa kèm vai trò — gỡ bớt vai trò phải hỏi xác nhận (ADR-0159 quyết định 12)', () => {
    const VT_A = { id: 'a', name: 'A', isSystem: false };
    const VT_B = { id: 'b', name: 'B', isSystem: false };

    beforeEach(async () => {
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, roles: [VT_A, VT_B] }));
      dungLai();
      await veLai();
    });

    it('mở hộp Sửa (đủ quyền gán vai trò và xem vai trò) → hộp có ô chọn vai trò nạp sẵn vai trò hiện có; gửi ngay khi không gỡ', async () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      page.moHopSua();
      await veLai();
      expect(document.querySelector('[role="combobox"]')).not.toBeNull();
      expect(document.getElementById('nddat-mk')).toBeNull();

      page.guiSua();
      await veLai();

      expect(service.suaThongTin).toHaveBeenCalledExactlyOnceWith('u1', {
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        roleIds: ['a', 'b'],
        version: 'v-7',
      });
      expect(hopXacNhan()).toBeNull();
    });

    it('bỏ một vai trò rồi bấm Lưu → hộp xác nhận hiện; xác nhận mới gửi đúng tập còn lại (nối (confirmed))', async () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      page.moHopSua();
      await veLai();
      page.ganVaiTro.chon(['a']);

      page.guiSua();
      await veLai();
      expect(hopXacNhan()?.textContent).toContain('nguoiDung.goVaiTro.moTa');
      expect(service.suaThongTin).not.toHaveBeenCalled();

      nut('nguoiDung.goVaiTro.xacNhan', hopXacNhan()!).click();
      await veLai();

      expect(service.suaThongTin).toHaveBeenCalledExactlyOnceWith('u1', {
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        roleIds: ['a'],
        version: 'v-7',
      });
      expect(hopXacNhan()).toBeNull();
    });

    it('bỏ một vai trò rồi bấm Huỷ ở hộp xác nhận → không gửi gì, hộp Sửa ở lại (nối (cancelled))', async () => {
      page.moHopSua();
      await veLai();
      page.ganVaiTro.chon(['a']);
      page.guiSua();
      await veLai();

      nut('chung.huy', hopXacNhan()!).click();
      await veLai();

      expect(service.suaThongTin).not.toHaveBeenCalled();
      expect(hopXacNhan()).toBeNull();
      expect(document.getElementById('ndsua-email')).not.toBeNull();
    });

    it('bỏ hết vai trò rồi bấm Lưu → KHÔNG gửi, ô Vai trò báo "bắt buộc" (luật S34)', async () => {
      page.moHopSua();
      await veLai();
      page.ganVaiTro.chon([]);

      page.guiSua();
      await veLai();

      expect(service.suaThongTin).not.toHaveBeenCalled();
      expect(hopXacNhan()).toBeNull();
      expect(document.body.textContent).toContain('chung.batBuoc');
    });

    it('gửi lỗi → sửa lại (vẫn có gỡ) → bấm Lưu: hộp xác nhận gỡ KHÔNG mang câu lỗi của lần trước', async () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.USER.ROLE_NOT_FOUND')));
      page.moHopSua();
      await veLai();
      page.ganVaiTro.chon(['a']);
      page.guiSua();
      await veLai();
      nut('nguoiDung.goVaiTro.xacNhan', hopXacNhan()!).click();
      await veLai();
      expect(document.body.textContent).toContain('msg:CORE.USER.ROLE_NOT_FOUND');
      expect(hopXacNhan()).toBeNull();

      page.ganVaiTro.chon(['b']);
      page.guiSua();
      await veLai();

      expect(hopXacNhan()?.textContent).toContain('nguoiDung.goVaiTro.moTa');
      expect(hopXacNhan()?.textContent).not.toContain('msg:CORE.USER.ROLE_NOT_FOUND');
    });

    // users.md §7 (ADR-0082) — Tải lại = đóng hộp + GET chi tiết; lần sửa kế tiếp phải mang `version` của GET đó,
    // không lặp `version` cũ (409 mãi).
    it('sửa → 409 → bấm Tải lại thật: tải lại chi tiết; lần sửa kế gửi version của GET mới', async () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      page.moHopSua();
      await veLai();
      page.guiSua();
      await veLai();
      expect(document.body.textContent).toContain('loi.CORE.CONCURRENCY.CONFLICT');
      expect(service.suaThongTin.mock.calls[0][1].version).toBe('v-7');

      const soLanTai = service.chiTiet.mock.calls.length;
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, roles: [VT_A, VT_B], version: 'v-8' }));
      nut('nguoiDung.hanhDong.taiLai').click();
      await veLai();
      expect(service.chiTiet).toHaveBeenCalledTimes(soLanTai + 1);

      service.suaThongTin.mockClear();
      service.suaThongTin.mockReturnValue(of(undefined));
      page.moHopSua();
      await veLai();
      page.guiSua();
      await veLai();

      expect(service.suaThongTin.mock.calls[0][1]).toMatchObject({
        roleIds: ['a', 'b'],
        version: 'v-8',
      });
    });
  });

  // Ô "Vai trò" của hộp Sửa theo đúng MỘT trong ba ca (Screens/10).
  describe('ô "Vai trò" của hộp Sửa — ba ca', () => {
    it('thiếu quyền gán vai trò: ô CHỈ ĐỌC (không ẩn), kèm gợi ý; gửi lại đúng tập vai trò hiện có, không hỏi gỡ', async () => {
      coQuyen = (ma) => ma !== 'core.user.assign-role';
      service.chiTiet.mockReturnValue(
        of({ ...NGUOI_DUNG, roles: [{ id: 'a', name: 'A', isSystem: false }] }),
      );
      service.suaThongTin.mockReturnValue(of(undefined));
      dungLai();
      await veLai();

      page.moHopSua();
      await veLai();
      expect(document.body.textContent).toContain('nguoiDung.form.vaiTroChiDoc');
      expect(document.getElementById('ndsua-toan-quyen')).toBeNull();

      page.guiSua();
      await veLai();

      expect(hopXacNhan()).toBeNull();
      expect(service.suaThongTin.mock.calls[0][1].roleIds).toEqual(['a']);
    });

    it('thiếu quyền xem vai trò (core.role.read) cũng chỉ đọc — nguồn tìm cần khoá đó', async () => {
      coQuyen = (ma) => ma !== 'core.role.read';
      dungLai();
      await veLai();

      page.moHopSua();
      await veLai();

      expect(document.body.textContent).toContain('nguoiDung.form.vaiTroChiDoc');
    });

    it('đích mang cờ quản trị đơn vị: không combobox, chữ "Toàn quyền — quản trị đơn vị"; gửi roleIds rỗng được', async () => {
      // Tài khoản quản trị đơn vị không mang vai trò (toàn quyền không qua vai trò); hộp gửi lại ĐÚNG tập hiện có — rỗng.
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true, roles: [] }));
      service.suaThongTin.mockReturnValue(of(undefined));
      dungLai();
      await veLai();

      page.moHopSua();
      await veLai();
      const o = document.getElementById('ndsua-toan-quyen') as HTMLInputElement | null;
      expect(o?.value).toBe('nguoiDung.vaiTro.toanQuyen');
      expect(document.querySelector('[role="combobox"]')).toBeNull();

      page.guiSua();
      await veLai();

      expect(service.suaThongTin.mock.calls[0][1].roleIds).toEqual([]);
    });

    it('phần Vai trò của trang: tài khoản mang cờ hiện một dòng "Toàn quyền", không danh sách, không nút gán riêng', async () => {
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));
      dungLai();
      await veLai();

      const phan = (fixture.nativeElement as HTMLElement).querySelector('#vai-tro');
      expect(phan?.textContent).toContain('nguoiDung.vaiTro.toanQuyen');
      expect(phan?.querySelector('button')).toBeNull();
    });
  });

  describe('Buộc đăng xuất (ADR-0160 quyết định 3)', () => {
    const muc = (): string[] =>
      Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]')).map(
        (m) => m.textContent?.trim() ?? '',
      );
    async function moMenu(): Promise<void> {
      const nutMenu = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
        'core-page-header button[aria-haspopup="menu"]',
      );
      nutMenu!.click();
      await choDen(() => document.querySelector('[role="menu"]') !== null);
    }

    it('menu ⋯ có "Buộc đăng xuất…" sau Khoá; bấm → hộp xác nhận warning nêu tên đăng nhập; xác nhận gọi revoke-sessions rồi tải lại', async () => {
      service.buocDangXuat.mockReturnValue(of(undefined));
      await chonMenu('nguoiDung.hanhDong.buocDangXuat');
      expect(hopXacNhan()?.textContent).toContain('nguoiDung.buocDangXuat.moTa');
      expect(service.buocDangXuat).not.toHaveBeenCalled();

      nut('nguoiDung.buocDangXuat.xacNhan', hopXacNhan()!).click();
      await veLai();

      expect(service.buocDangXuat).toHaveBeenCalledExactlyOnceWith('u1');
      expect(hopXacNhan()).toBeNull();
      expect(toast.danhSach().at(-1)?.summary).toContain(
        'nguoiDung.thongBao.buocDangXuatThanhCong',
      );
      expect(service.chiTiet).toHaveBeenCalledTimes(2);
    });

    it('lỗi của luật 4 (403) → khối lỗi trong chính hộp, hộp không tự đóng, không tải lại', async () => {
      service.buocDangXuat.mockReturnValue(
        throwError(() => loiApi('CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN')),
      );
      await chonMenu('nguoiDung.hanhDong.buocDangXuat');

      nut('nguoiDung.buocDangXuat.xacNhan', hopXacNhan()!).click();
      await veLai();

      expect(hopXacNhan()?.textContent).toContain('msg:CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN');
      expect(service.chiTiet).toHaveBeenCalledTimes(1);
    });

    it('thiếu core.user.lock → không có mục; xem CHÍNH MÌNH → không có mục', async () => {
      coQuyen = (ma) => ma !== 'core.user.lock';
      dungLai();
      await veLai();
      await moMenu();
      expect(muc()).not.toContain('nguoiDung.hanhDong.buocDangXuat');
      expect(muc()).not.toContain('nguoiDung.hanhDong.khoa');
    });

    it('xem chính mình: menu không có Buộc đăng xuất, Khoá, Đặt lại mật khẩu, Xoá', async () => {
      tuMinh = 'u1';
      dungLai();
      await veLai();

      const nutMenu = (fixture.nativeElement as HTMLElement).querySelector(
        'core-page-header button[aria-haspopup="menu"]',
      );
      expect(nutMenu, 'chỉ còn mục Mở khoá nên không có menu khi không khoá').toBeNull();
    });

    it('đích mang cờ quản trị đơn vị: menu KHÔNG có Khoá, Đặt lại mật khẩu, Xoá, Buộc đăng xuất', async () => {
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));
      dungLai();
      await veLai();

      const nutMenu = (fixture.nativeElement as HTMLElement).querySelector(
        'core-page-header button[aria-haspopup="menu"]',
      );
      expect(nutMenu).toBeNull();
    });

    it('đích mang cờ nhưng đang bị khoá tự động: vẫn có "Mở khoá" (luật 4 không chặn mở khoá)', async () => {
      service.chiTiet.mockReturnValue(
        of({ ...NGUOI_DUNG, hasPermissionBypass: true, isLocked: true }),
      );
      dungLai();
      await veLai();
      await moMenu();

      expect(muc()).toEqual(['nguoiDung.hanhDong.moKhoa']);
    });

    // Ngoại lệ tài khoản vận hành (users.md §2 luật 4–6; ADR-0159 quyết định 19): người xem `workingTenant: true` vẫn
    // thao tác được với đích mang cờ quản trị đơn vị.
    describe('người xem là tài khoản vận hành đang làm việc trong đơn vị (workingTenant)', () => {
      const BON_MUC_GHI = [
        'nguoiDung.hanhDong.buocDangXuat',
        'nguoiDung.hanhDong.datLaiMatKhau',
        'nguoiDung.hanhDong.khoa',
        'nguoiDung.hanhDong.xoa',
      ];

      it('đích mang cờ, người xem workingTenant=true, đủ quyền → menu có ĐỦ Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá', async () => {
        dangLamViecTrongDonVi = true;
        service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));
        dungLai();
        await veLai();
        await moMenu();

        expect([...muc()].sort()).toEqual(BON_MUC_GHI);
      });

      it('đích mang cờ và ĐANG KHOÁ, người xem workingTenant=true → có Mở khoá, KHÔNG có Khoá; ba mục còn lại vẫn có', async () => {
        dangLamViecTrongDonVi = true;
        service.chiTiet.mockReturnValue(
          of({ ...NGUOI_DUNG, hasPermissionBypass: true, isLocked: true }),
        );
        dungLai();
        await veLai();
        await moMenu();

        expect(muc()).toContain('nguoiDung.hanhDong.moKhoa');
        expect(muc()).not.toContain('nguoiDung.hanhDong.khoa');
        expect([...muc()].sort()).toEqual(
          [
            'nguoiDung.hanhDong.buocDangXuat',
            'nguoiDung.hanhDong.datLaiMatKhau',
            'nguoiDung.hanhDong.moKhoa',
            'nguoiDung.hanhDong.xoa',
          ].sort(),
        );
      });

      it('workingTenant=true nhưng thiếu quyền → vẫn không hiện mục mà quyền đó cấp (ngoại lệ chỉ gỡ vế cờ, không gỡ quyền)', async () => {
        dangLamViecTrongDonVi = true;
        coQuyen = (ma) => ma === 'core.user.lock';
        service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));
        dungLai();
        await veLai();
        await moMenu();

        expect([...muc()].sort()).toEqual([
          'nguoiDung.hanhDong.buocDangXuat',
          'nguoiDung.hanhDong.khoa',
        ]);
      });

      it('đích KHÔNG mang cờ, người xem workingTenant=true → menu như người xem thường (cờ workingTenant không thêm gì)', async () => {
        dangLamViecTrongDonVi = true;
        dungLai();
        await veLai();
        await moMenu();

        expect([...muc()].sort()).toEqual(BON_MUC_GHI);
      });
    });

    it('đích mang cờ, người xem là quản trị thường (workingTenant=false), đủ quyền → không có Khoá, Buộc đăng xuất, Đặt lại mật khẩu, Xoá (không có nút ⋯)', async () => {
      dangLamViecTrongDonVi = false;
      service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, hasPermissionBypass: true }));
      dungLai();
      await veLai();

      expect(
        (fixture.nativeElement as HTMLElement).querySelector(
          'core-page-header button[aria-haspopup="menu"]',
        ),
      ).toBeNull();
    });
  });

  it('Mở khoá: đang gửi thì nút chuyển sang trạng thái tải và bấm thêm không phát request thứ hai', async () => {
    service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, isLocked: true }));
    service.moKhoa.mockReturnValue(new Subject<void>());
    dungLai();
    await veLai();

    await chonMenu('nguoiDung.hanhDong.moKhoa');

    // Mục menu không có trạng thái tải: nút ⋯ (nơi mở menu) mang `aria-busy` (Button.md hàng 7) và chặn mở lại
    // menu — bấm thêm không phát request thứ hai.
    const nutMenu = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'core-page-header button[aria-haspopup="menu"][aria-busy="true"]',
    );
    expect(nutMenu, 'nút ⋯ phải ở trạng thái loading').not.toBeNull();
    nutMenu?.click();
    await veLai();
    expect(document.querySelector('[role="menu"]'), 'menu không mở lại khi đang gửi').toBeNull();
    expect(service.moKhoa).toHaveBeenCalledTimes(1);
  });

  // fe-api-client.md §6.1 — component tự subscribe thì phải huỷ khi bị huỷ.
  describe('rời màn — GET chi tiết không sống quá màn', () => {
    it('GET chi tiết đang bay khi rời màn → request bị huỷ', async () => {
      let daHuy = false;
      service.chiTiet.mockReturnValue(new Observable<NguoiDung>(() => () => (daHuy = true)));
      dungLai();
      await veLai();
      expect(daHuy, 'GET còn đang bay trước khi rời màn').toBe(false);

      fixture.destroy();

      expect(daHuy).toBe(true);
    });

    it('PUT (Sửa) xong SAU khi đã rời màn → không bắn GET chi tiết nào', async () => {
      const put = new Subject<void>();
      service.suaThongTin.mockReturnValue(put);
      page.moHopSua();
      await veLai();
      page.guiSua();
      expect(service.suaThongTin).toHaveBeenCalledTimes(1);

      let soLanGet = 0;
      service.chiTiet.mockReturnValue(
        defer(() => {
          soLanGet++;
          return of(NGUOI_DUNG);
        }),
      );
      fixture.destroy();
      put.next();
      put.complete();

      // Ca không rỗng: nhánh thành công của PUT (nơi gọi `xong` → tải lại chi tiết) đã thật sự chạy.
      expect(toast.danhSach().at(-1)?.summary).toBe('nguoiDung.thongBao.suaThanhCong');
      expect(soLanGet, 'GET bắn ra sau khi màn đã huỷ').toBe(0);
    });
  });

  it('Mở khoá → 409: cảnh báo và tải lại (mở khoá đối xứng với khoá)', async () => {
    service.chiTiet.mockReturnValue(of({ ...NGUOI_DUNG, isLocked: true }));
    service.moKhoa.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
    dungLai();
    await veLai();

    await chonMenu('nguoiDung.hanhDong.moKhoa');

    expect(toast.danhSach().at(-1)).toMatchObject({
      tone: 'canhBao',
      summary: 'loi.CORE.CONCURRENCY.CONFLICT',
    });
    expect(service.chiTiet).toHaveBeenCalledTimes(2); // lần dựng lại + lần tải lại sau xung đột
  });
});

/**
 * Design/Screens/10-nguoi-dung.md §Trạng thái màn chi tiết, dòng "lỗi": tải hỏng lý do khác
 * `NOT_FOUND` → `Alert` `danger` (kèm nút thử lại ở `[coreAlertActions]`) trong CẢ HAI phần của `ObjectPage`; tiêu đề
 * `nguoiDung.chiTietTrang.loiTai` luôn có; thân là câu `dichLoiChoMan` — lớp lỗi xuyên suốt thì
 * không thân (chi tiết và `traceId` ở toast); `PageHeader` vẫn hiện để quay lại được.
 */
describe('ChiTietNguoiDungPage — tải chi tiết hỏng', () => {
  let fixture: ComponentFixture<ChiTietNguoiDungPage>;
  let service: Mocked<Pick<NguoiDungService, 'chiTiet'>>;

  function loiTai(code: string, status: number): ApiFailureError {
    const body: ApiFailure = {
      success: false,
      data: null,
      error: { code, type: 'X', message: `msg:${code}`, messageParams: null, fieldErrors: null },
      traceId: 't',
    };
    return new ApiFailureError(body, status);
  }

  async function dung(loi: ApiFailureError): Promise<HTMLElement> {
    service = { chiTiet: vi.fn<NguoiDungService['chiTiet']>() };
    service.chiTiet.mockReturnValue(throwError(() => loi));
    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'khac' }), coQuyen: () => true },
        },
        {
          provide: VaiTroService,
          useValue: { timKiem: vi.fn<VaiTroService['timKiem']>() },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'u1' }) } },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ChiTietNguoiDungPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /** Các phần của Object Page đang mang khối lỗi tải (`Alert` `danger`). */
  function thePhanLoi(goc: HTMLElement): HTMLElement[] {
    return Array.from(goc.querySelectorAll<HTMLElement>('section.core-object-page-section')).filter(
      (p) => p.querySelector('core-alert[data-tone="danger"]') !== null,
    );
  }

  function tieuDeLoi(the: HTMLElement): string {
    return the.querySelector('.core-alert__title')?.textContent?.trim() ?? '';
  }

  function cauLoi(the: HTMLElement): string {
    return the.querySelector('.core-alert__message')?.textContent?.trim() ?? '';
  }

  it('lớp xuyên suốt (500) → CẢ HAI phần mang khối lỗi: tiêu đề cố định, không thân, có Thử lại', async () => {
    const goc = await dung(loiTai('CORE.SYSTEM.UNEXPECTED', 500));

    const the = thePhanLoi(goc);
    expect(the.length, 'hai phần, mỗi phần một khối lỗi').toBe(2);
    expect(the.map((t) => t.querySelector('h2')?.textContent?.trim())).toStrictEqual([
      'nguoiDung.chiTietTrang.theThongTin',
      'nguoiDung.chiTietTrang.theVaiTro',
    ]);
    for (const t of the) {
      expect(tieuDeLoi(t)).toBe('nguoiDung.chiTietTrang.loiTai');
      expect(cauLoi(t), 'lớp xuyên suốt: khối lỗi không có thân').toBe('');
      expect(t.textContent).not.toContain('msg:');
      expect(t.querySelector('button[coreButton]')?.textContent?.trim()).toBe('chung.thuLai');
    }
    expect(goc.querySelector('core-page-header'), 'PageHeader vẫn hiện').not.toBeNull();
  });

  it('lỗi thường (422, mã khác NOT_FOUND) → thân mang câu dịch theo mã', async () => {
    const goc = await dung(loiTai('CORE.USER.MA_THU', 422));

    for (const t of thePhanLoi(goc)) {
      expect(tieuDeLoi(t)).toContain('nguoiDung.chiTietTrang.loiTai');
      expect(cauLoi(t)).toContain('msg:CORE.USER.MA_THU');
    }
    expect(thePhanLoi(goc).length).toBe(2);
  });

  it('bấm Thử lại → gọi lại GET chi tiết; về được thì hai phần hiện dữ liệu', async () => {
    const goc = await dung(loiTai('CORE.SYSTEM.UNEXPECTED', 500));
    service.chiTiet.mockReturnValue(of(NGUOI_DUNG));

    thePhanLoi(goc)[0]?.querySelector<HTMLButtonElement>('button[coreButton]')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(service.chiTiet).toHaveBeenCalledTimes(2);
    expect(thePhanLoi(goc).length).toBe(0);
    expect(goc.querySelector('app-the-thong-tin-nguoi-dung')).not.toBeNull();
  });
});
