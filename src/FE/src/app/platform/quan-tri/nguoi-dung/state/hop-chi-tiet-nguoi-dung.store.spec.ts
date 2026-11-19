import { Type, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, firstValueFrom, from, of, throwError } from 'rxjs';
import type { Mock, Mocked } from 'vitest';

import { ApiFailure, ApiFailureError, ApiFieldError } from '../../../../core/http/api-result.model';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../core/toast/toast.service';
import type { YeuCauVaiTroSua } from '../models/nguoi-dung-hop.model';
import { NguoiDung } from '../models/nguoi-dung.model';
import { NguoiDungService } from '../services/nguoi-dung.service';
import { HopChiTietNguoiDungStore } from './hop-chi-tiet-nguoi-dung.store';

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

/** Ô chỉ đọc / đích mang cờ: gửi lại đúng tập vai trò hiện có. */
const GIU: YeuCauVaiTroSua = { kieu: 'giu' };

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

/**
 * Để lại trong store ba tín hiệu dùng chung (`daGui`, `loiHop`, `xungDot`) bằng ĐƯỜNG THẬT của store —
 * chúng chỉ đọc từ ngoài. `guiDatLai` với form rỗng bật `daGui`; `xuLyLoi` là hàm công khai của store.
 */
function datDauVet(store: HopChiTietNguoiDungStore): void {
  store.guiDatLai(NGUOI_DUNG, () => undefined);
  store.xuLyLoi(loiApi('CORE.USER.SOMETHING'), null);
  store.xuLyLoi(loiApi('CORE.CONCURRENCY.CONFLICT'), null);
  expect(store.daGui(), 'tiền điều kiện daGui').toBe(true);
  expect(store.loiHop(), 'tiền điều kiện loiHop').not.toBeNull();
  expect(store.xungDot(), 'tiền điều kiện xungDot').toBe(true);
}

const BAT_BUOC: readonly ApiFieldError[] = [
  { code: 'CORE.VALIDATION.REQUIRED', messageParams: null },
];

describe('HopChiTietNguoiDungStore', () => {
  let service: Mocked<
    Pick<NguoiDungService, 'suaThongTin' | 'datLaiMatKhau' | 'buocDangXuat' | 'khoa' | 'moKhoa'>
  >;
  let toast: Mocked<Pick<ToastService, 'thanhCong' | 'canhBao' | 'loi'>>;
  /** Hộp thông báo lỗi (mất kết nối, lớp xuyên suốt) — ghi lại, không mở hộp thật. Lỗi thường và xung đột đi toast. */
  let benHienLoi: BenHienLoiGhiLai;
  let store: HopChiTietNguoiDungStore;
  let xong: Mock;

  beforeEach(() => {
    service = {
      suaThongTin: vi.fn<NguoiDungService['suaThongTin']>(),
      datLaiMatKhau: vi.fn<NguoiDungService['datLaiMatKhau']>(),
      buocDangXuat: vi.fn<NguoiDungService['buocDangXuat']>(),
      khoa: vi.fn<NguoiDungService['khoa']>(),
      moKhoa: vi.fn<NguoiDungService['moKhoa']>(),
    };
    toast = {
      thanhCong: vi.fn<ToastService['thanhCong']>(),
      canhBao: vi.fn<ToastService['canhBao']>(),
      loi: vi.fn<ToastService['loi']>(),
    };
    const translate = {
      instant: (khoa: string, tham?: Record<string, string>) =>
        tham && Object.keys(tham).length > 0 ? `[${khoa}:${JSON.stringify(tham)}]` : `[${khoa}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HopChiTietNguoiDungStore,
        { provide: NguoiDungService, useValue: service },
        { provide: ToastService, useValue: toast },
        provideBenHienLoiGhiLai(),
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(HopChiTietNguoiDungStore);
    benHienLoi = TestBed.inject(BenHienLoiGhiLai);
    xong = vi.fn();
  });

  describe('Sửa', () => {
    beforeEach(() => store.moHopSua(NGUOI_DUNG));

    it('moHopSua() điền form từ người dùng (email null → chuỗi rỗng) và mở đúng hộp', () => {
      expect(store.hopDangMo()).toBe('sua');
      expect(store.formSua.getRawValue()).toStrictEqual({
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        roleIds: [],
      });

      store.moHopSua({ ...NGUOI_DUNG, email: null });
      expect(store.formSua.controls.email.value).toBe('');
    });

    it('THÀNH CÔNG → đóng hộp, toast, gọi xong(); gửi kèm version của bản ghi', () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      store.formSua.setValue({ email: 'moi@b.vn', fullName: 'An Mới', roleIds: [] });

      store.yeuCauSua(NGUOI_DUNG, GIU, xong);

      expect(service.suaThongTin).toHaveBeenCalledExactlyOnceWith('u1', {
        email: 'moi@b.vn',
        fullName: 'An Mới',
        roleIds: [],
        version: 'v-7',
      });
      expect(store.hopDangMo()).toBeNull();
      expect(store.dangGui()).toBe(false);
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith('[nguoiDung.thongBao.suaThanhCong]');
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('form không hợp lệ → không gọi service, hộp giữ mở, daGui bật, lanGuiSai tăng (đưa focus về ô sai)', () => {
      store.formSua.controls.email.setValue('abc');
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(service.suaThongTin).not.toHaveBeenCalled();
      expect(store.hopDangMo()).toBe('sua');
      expect(store.daGui()).toBe(true);
      expect(store.lanGuiSai()).toBe(1);
      expect(xong).not.toHaveBeenCalled();

      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.lanGuiSai()).toBe(2);
    });

    it('form hợp lệ → lanGuiSai KHÔNG tăng', () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.lanGuiSai()).toBe(0);
    });

    it('đang gửi → dangGui() bật và dong() bị khoá', () => {
      service.suaThongTin.mockReturnValue(new Subject<void>());
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.dangGui()).toBe(true);
      store.dong();
      expect(store.hopDangMo()).toBe('sua');
    });

    it('EMAIL_DUPLICATED → lỗi vào ô email, không banner, hộp giữ mở', () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.USER.EMAIL_DUPLICATED')));
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.formSua.controls.email.errors?.['server']).toStrictEqual([
        '[loi.CORE.USER.EMAIL_DUPLICATED]',
      ]);
      expect(store.loiHop()).toBeNull();
      expect(store.hopDangMo()).toBe('sua');
      expect(store.dangGui()).toBe(false);
      expect(xong).not.toHaveBeenCalled();
    });

    // Mã trùng xuống ô Email, nhưng mã con đi kèm vẫn theo luật chung — không bị nuốt.
    it('EMAIL_DUPLICATED kèm fieldErrors khoá khớp ô khác → CẢ HAI ô mang lỗi, không banner', () => {
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.USER.EMAIL_DUPLICATED', { FullName: BAT_BUOC })),
      );
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.formSua.controls.email.errors?.['server']).toStrictEqual([
        '[loi.CORE.USER.EMAIL_DUPLICATED]',
      ]);
      expect(store.formSua.controls.fullName.errors?.['server']).toStrictEqual([
        '[loi.CORE.VALIDATION.REQUIRED]',
      ]);
      expect(store.loiHop()).toBeNull();
    });

    // Bảng mã gốc → ô thuộc hộp Sửa: hộp Đặt lại không có ô Email, mã đó lên banner của hộp.
    it('EMAIL_DUPLICATED ở hộp Đặt lại mật khẩu → banner mang câu của mã, không ô nào bị đặt lỗi', () => {
      store.moHopDatLai();
      store.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });
      service.datLaiMatKhau.mockReturnValue(throwError(() => loiApi('CORE.USER.EMAIL_DUPLICATED')));
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(store.loiHop()).toBe('[loi.CORE.USER.EMAIL_DUPLICATED]');
      expect(store.formDatLai.controls.tempPassword.errors).toBeNull();
    });

    it('VALIDATION.FAILED có khoá khớp → lỗi vào ô; chỉ khoá lạ → banner mang câu của MÃ CON (§6.2)', () => {
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.VALIDATION.FAILED', { FullName: BAT_BUOC })),
      );
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.formSua.controls.fullName.errors?.['server']).toBeDefined();
      expect(store.loiHop()).toBeNull();

      // Lỗi server nằm lại trên ô tới khi giá trị đổi (form invalid) — mở lại để có form sạch.
      store.moHopSua(NGUOI_DUNG);
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.USER.UPDATE_FAILED', { KhoaLa: BAT_BUOC })),
      );
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.loiHop()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
    });

    // Service tắt toast (MAN_TU_HIEN_LOI) nên hộp là nơi DUY NHẤT hiện lỗi — không được im (§6.2).
    it('UPDATE_FAILED với fieldErrors = null hoặc {} → banner mang câu của mã, không im', () => {
      for (const fieldErrors of [null, {}]) {
        store.moHopSua(NGUOI_DUNG);
        service.suaThongTin.mockReturnValue(
          throwError(() => loiApi('CORE.USER.UPDATE_FAILED', fieldErrors)),
        );
        store.yeuCauSua(NGUOI_DUNG, GIU, xong);
        expect(store.loiHop(), `fieldErrors = ${JSON.stringify(fieldErrors)}`).toBe(
          '[loi.CORE.USER.UPDATE_FAILED]',
        );
      }
    });

    it('CONCURRENCY.CONFLICT → bật xungDot, không banner lỗi', () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.xungDot()).toBe(true);
      expect(store.loiHop()).toBeNull();
    });

    // fe-ui-conventions.md §6.2: store không chọn câu theo một danh sách mã chép từ card. BE thêm
    // `fieldErrors` cho một mã chưa từng có trong danh sách đó thì câu vẫn phải là của MÃ CON.
    it('mã NGOÀI danh sách cũ kèm fieldErrors: khoá khớp → lỗi vào ô; chỉ khoá lạ → banner mang câu của MÃ CON', () => {
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.USER.MA_NGOAI_DANH_SACH', { FullName: BAT_BUOC })),
      );
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.formSua.controls.fullName.errors?.['server']).toStrictEqual([
        '[loi.CORE.VALIDATION.REQUIRED]',
      ]);
      expect(store.loiHop()).toBeNull();

      store.moHopSua(NGUOI_DUNG);
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.USER.MA_NGOAI_DANH_SACH', { KhoaLa: BAT_BUOC })),
      );
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.loiHop()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
    });

    it('mã khác → banner chung theo mã; không phải ApiFailureError → câu dự phòng', () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.USER.SOMETHING')));
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.loiHop()).toBe('[loi.CORE.USER.SOMETHING]');

      service.suaThongTin.mockReturnValue(throwError(() => new Error('boom')));
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(store.loiHop()).toBe('[loi.CORE.CLIENT.NO_CONNECTION]');
    });

    it('loiSua — ô sai được chạm thì hiện câu lỗi; sửa đúng thì hết (tính lại theo sự kiện của form)', () => {
      store.formSua.controls.email.setValue('');
      expect(store.loiSua().email).toBeNull();
      store.formSua.controls.email.markAsTouched();
      expect(store.loiSua().email).toBe('[loi.CORE.CLIENT.VALIDATION_REQUIRED]');
      store.formSua.controls.email.setValue('a@b.vn');
      expect(store.loiSua().email).toBeNull();
    });
  });

  describe('Đặt lại mật khẩu', () => {
    beforeEach(() => store.moHopDatLai());

    it('moHopDatLai() reset ô mật khẩu và mở đúng hộp', () => {
      store.formDatLai.controls.tempPassword.setValue('cu');
      store.moHopDatLai();
      expect(store.formDatLai.controls.tempPassword.value).toBe('');
      expect(store.hopDangMo()).toBe('dat-lai');
    });

    it('THÀNH CÔNG → đóng hộp, toast kèm tên đăng nhập, gửi kèm version', () => {
      service.datLaiMatKhau.mockReturnValue(of(undefined));
      store.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });

      store.guiDatLai(NGUOI_DUNG, xong);

      expect(service.datLaiMatKhau).toHaveBeenCalledExactlyOnceWith('u1', {
        tempPassword: 'Tam-Pass-1',
        version: 'v-7',
      });
      expect(store.hopDangMo()).toBeNull();
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith(
        '[nguoiDung.thongBao.datLaiThanhCong:{"tenDangNhap":"an.nguyen"}]',
      );
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('ô trống → không gọi service, ô hiện lỗi sau khi bấm gửi, lanGuiSai tăng', () => {
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(service.datLaiMatKhau).not.toHaveBeenCalled();
      expect(store.loiMatKhau()).toBe('[loi.CORE.CLIENT.VALIDATION_REQUIRED]');
      expect(store.lanGuiSai()).toBe(1);
    });

    it('RESET_PASSWORD_FAILED có khoá khớp → lỗi vào ô; chỉ khoá lạ → banner mang câu của MÃ CON (§6.2)', () => {
      store.formDatLai.setValue({ tempPassword: 'x' });
      service.datLaiMatKhau.mockReturnValue(
        throwError(() => loiApi('CORE.USER.RESET_PASSWORD_FAILED', { TempPassword: BAT_BUOC })),
      );
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(store.formDatLai.controls.tempPassword.errors?.['server']).toBeDefined();
      expect(store.loiHop()).toBeNull();

      store.moHopDatLai();
      store.formDatLai.setValue({ tempPassword: 'x' });
      service.datLaiMatKhau.mockReturnValue(
        throwError(() => loiApi('CORE.USER.RESET_PASSWORD_FAILED', { KhoaLa: BAT_BUOC })),
      );
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(store.loiHop()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
    });

    it('RESET_PASSWORD_FAILED với fieldErrors = null hoặc {} → banner mang câu của mã, không im', () => {
      for (const fieldErrors of [null, {}]) {
        store.moHopDatLai();
        store.formDatLai.setValue({ tempPassword: 'x' });
        service.datLaiMatKhau.mockReturnValue(
          throwError(() => loiApi('CORE.USER.RESET_PASSWORD_FAILED', fieldErrors)),
        );
        store.guiDatLai(NGUOI_DUNG, xong);
        expect(store.loiHop(), `fieldErrors = ${JSON.stringify(fieldErrors)}`).toBe(
          '[loi.CORE.USER.RESET_PASSWORD_FAILED]',
        );
      }
    });

    it('mã NGOÀI danh sách cũ kèm fieldErrors: khoá khớp → lỗi vào ô; chỉ khoá lạ → banner mang câu của MÃ CON', () => {
      store.formDatLai.setValue({ tempPassword: 'x' });
      service.datLaiMatKhau.mockReturnValue(
        throwError(() => loiApi('CORE.USER.MA_NGOAI_DANH_SACH', { TempPassword: BAT_BUOC })),
      );
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(store.formDatLai.controls.tempPassword.errors?.['server']).toStrictEqual([
        '[loi.CORE.VALIDATION.REQUIRED]',
      ]);
      expect(store.loiHop()).toBeNull();

      store.moHopDatLai();
      store.formDatLai.setValue({ tempPassword: 'x' });
      service.datLaiMatKhau.mockReturnValue(
        throwError(() => loiApi('CORE.USER.MA_NGOAI_DANH_SACH', { KhoaLa: BAT_BUOC })),
      );
      store.guiDatLai(NGUOI_DUNG, xong);
      expect(store.loiHop()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
    });

    // users.md §9: đích là tài khoản vận hành hệ thống cũng nhận mã này (403 nghiệp vụ, không hộp thông báo).
    it('403 RESET_PASSWORD_TARGET_FORBIDDEN → banner trong hộp mang câu của mã, hộp giữ mở', () => {
      store.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });
      service.datLaiMatKhau.mockReturnValue(
        throwError(() => loiApi('CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN')),
      );

      store.guiDatLai(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.USER.RESET_PASSWORD_TARGET_FORBIDDEN]');
      expect(store.hopDangMo()).toBe('dat-lai');
      expect(benHienLoi.daHien).toHaveLength(0);
      expect(toast.loi).not.toHaveBeenCalled();
      expect(toast.canhBao).not.toHaveBeenCalled();
      expect(xong).not.toHaveBeenCalled();
    });
  });

  describe('xuLyLoi dùng chung (cả cho hộp không phải form: khoá, buộc đăng xuất)', () => {
    it('hop = null: CONFLICT vẫn bật xungDot; mã khác → banner; không có ô nào bị chạm', () => {
      store.xuLyLoi(loiApi('CORE.CONCURRENCY.CONFLICT'), null);
      expect(store.xungDot()).toBe(true);

      store.xuLyLoi(loiApi('CORE.USER.EMAIL_DUPLICATED'), null);
      expect(store.loiHop()).toBe('[loi.CORE.USER.EMAIL_DUPLICATED]');
      expect(store.formSua.controls.email.errors?.['server']).toBeUndefined();
    });
  });

  describe('Sửa kèm tập vai trò — một lời gọi (users.md §6, §7; ADR-0159 quyết định 12)', () => {
    const VT_A = { id: 'a', name: 'A', isSystem: false };
    const VT_B = { id: 'b', name: 'B', isSystem: false };
    const CO_HAI_VAI_TRO: NguoiDung = { ...NGUOI_DUNG, roles: [VT_A, VT_B] };
    const SUA = (...tapDich: string[]): YeuCauVaiTroSua => ({ kieu: 'sua', tapDich });

    beforeEach(() => store.moHopSua(CO_HAI_VAI_TRO));

    it('không gỡ vai trò nào → gửi NGAY hồ sơ cùng TOÀN BỘ tập đích và version; thành công đóng hộp, toast, gọi xong()', () => {
      service.suaThongTin.mockReturnValue(of(undefined));

      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b', 'c'), xong);

      expect(service.suaThongTin).toHaveBeenCalledExactlyOnceWith('u1', {
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        roleIds: ['a', 'b', 'c'],
        version: 'v-7',
      });
      expect(store.hopXacNhanGo()).toBeNull();
      expect(store.hopDangMo()).toBeNull();
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith('[nguoiDung.thongBao.suaThanhCong]');
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('CÓ gỡ vai trò → hỏi xác nhận kèm số vai trò gỡ, CHƯA gửi; huỷ thì hộp sửa ở lại, không gửi gì', () => {
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a'), xong);
      expect(store.hopXacNhanGo()).toBe(1);
      expect(service.suaThongTin).not.toHaveBeenCalled();

      store.huyXacNhanGo();

      expect(store.hopXacNhanGo()).toBeNull();
      expect(service.suaThongTin).not.toHaveBeenCalled();
      expect(store.hopDangMo()).toBe('sua');
    });

    it('xác nhận gỡ → gửi đúng tập đích đã chốt lúc bấm, kèm version của bản ghi chốt lúc bấm', () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      store.yeuCauSua({ ...CO_HAI_VAI_TRO, version: 'v-9' }, SUA('b'), xong);
      expect(store.hopXacNhanGo()).toBe(1);

      store.xacNhanGoVaiTro();

      expect(store.hopXacNhanGo()).toBeNull();
      expect(service.suaThongTin).toHaveBeenCalledExactlyOnceWith('u1', {
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        roleIds: ['b'],
        version: 'v-9',
      });
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('xacNhanGoVaiTro() khi chưa có yêu cầu nào → không gửi gì', () => {
      store.xacNhanGoVaiTro();
      expect(service.suaThongTin).not.toHaveBeenCalled();
    });

    it('ô chọn RỖNG (ca sửa được) → KHÔNG gửi, ô Vai trò hiện lỗi "bắt buộc", lanGuiSai tăng (luật S34) — kể cả khi chỉ sửa email', () => {
      store.yeuCauSua({ ...NGUOI_DUNG, roles: [] }, SUA(), xong);

      expect(service.suaThongTin).not.toHaveBeenCalled();
      expect(store.hopXacNhanGo()).toBeNull();
      expect(store.loiSua().roleIds).toBe('[chung.batBuoc]');
      expect(store.lanGuiSai()).toBe(1);
      expect(store.hopDangMo()).toBe('sua');

      store.xoaLoiVaiTro();
      expect(store.loiSua().roleIds).toBeNull();
    });

    it('ca ô chỉ đọc hay đích mang cờ (`giu`) → gửi lại ĐÚNG tập vai trò hiện có, không hỏi gỡ, rỗng được', () => {
      service.suaThongTin.mockReturnValue(of(undefined));

      store.yeuCauSua(CO_HAI_VAI_TRO, GIU, xong);
      expect(service.suaThongTin.mock.calls[0][1].roleIds).toEqual(['a', 'b']);
      expect(store.hopXacNhanGo()).toBeNull();

      store.moHopSua(NGUOI_DUNG);
      store.yeuCauSua({ ...NGUOI_DUNG, hasPermissionBypass: true }, GIU, xong);
      expect(service.suaThongTin.mock.calls[1][1].roleIds).toEqual([]);
    });

    it('CONFLICT → bật xungDot trong hộp sửa (có nút Tải lại), hộp giữ mở, không gọi xong()', () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);

      expect(store.xungDot()).toBe(true);
      expect(store.hopDangMo()).toBe('sua');
      expect(store.dangGui()).toBe(false);
      expect(xong).not.toHaveBeenCalled();
    });

    it('lần gửi trước lỗi (banner) hoặc xung đột → yêu cầu mới có gỡ vai trò KHÔNG mang dấu vết cũ sang hộp hỏi', () => {
      service.suaThongTin.mockReturnValue(throwError(() => loiApi('CORE.USER.ROLE_NOT_FOUND')));
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);
      expect(store.loiHop()).toBe('[loi.CORE.USER.ROLE_NOT_FOUND]');
      store.xuLyLoi(loiApi('CORE.CONCURRENCY.CONFLICT'), 'sua');
      expect(store.xungDot()).toBe(true);

      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a'), xong);

      expect(store.hopXacNhanGo()).toBe(1);
      expect(store.loiHop(), 'loiHop').toBeNull();
      expect(store.xungDot(), 'xungDot').toBe(false);
    });

    // users.md §6: `fieldErrors["RoleIds"]` (REQUIRED, MAX_ITEMS) hiện dưới ô "Vai trò", không ở banner.
    it('VALIDATION.FAILED kèm fieldErrors RoleIds → lỗi nằm dưới ô Vai trò (roleIds), banner trống', () => {
      service.suaThongTin.mockReturnValue(
        throwError(() =>
          loiApi('CORE.VALIDATION.FAILED', {
            RoleIds: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);

      expect(store.loiSua().roleIds).toBe('[loi.CORE.VALIDATION.REQUIRED]');
      expect(store.loiHop()).toBeNull();
      expect(xong).not.toHaveBeenCalled();
    });

    it('mã lỗi khác → banner theo mã; DUPLICATE_ROLE_ENTRY là lỗi dựng payload nên cũng lên banner', () => {
      service.suaThongTin.mockReturnValue(
        throwError(() => loiApi('CORE.USER.DUPLICATE_ROLE_ENTRY')),
      );
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);
      expect(store.loiHop()).toBe('[loi.CORE.USER.DUPLICATE_ROLE_ENTRY]');
    });

    it('đang gửi → dangGui() bật; bấm lần hai không gửi thêm, không mở hộp hỏi gỡ', () => {
      service.suaThongTin.mockReturnValue(new Subject<void>());
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);
      expect(store.dangGui()).toBe(true);

      store.yeuCauSua(CO_HAI_VAI_TRO, SUA('a', 'b'), xong);
      store.yeuCauSua(CO_HAI_VAI_TRO, SUA(), xong);

      expect(service.suaThongTin).toHaveBeenCalledTimes(1);
      expect(store.hopXacNhanGo()).toBeNull();
    });
  });

  describe('Buộc đăng xuất (users.md §14, ADR-0160)', () => {
    it('moXacNhanBuocDangXuat() mở hộp xác nhận và xoá dấu vết của lần trước', () => {
      datDauVet(store);

      store.moXacNhanBuocDangXuat();

      expect(store.hienThiXacNhanBuocDangXuat()).toBe(true);
      expect(store.loiHop()).toBeNull();
      expect(store.xungDot()).toBe(false);
    });

    it('THÀNH CÔNG → đóng hộp, toast kèm tên đăng nhập, gọi xong() (tải lại — thao tác đổi version)', () => {
      service.buocDangXuat.mockReturnValue(of(undefined));
      store.moXacNhanBuocDangXuat();

      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);

      expect(service.buocDangXuat).toHaveBeenCalledExactlyOnceWith('u1');
      expect(store.hienThiXacNhanBuocDangXuat()).toBe(false);
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith(
        '[nguoiDung.thongBao.buocDangXuatThanhCong:{"tenDangNhap":"an.nguyen"}]',
      );
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('lỗi của luật 3, luật 4 (422 CANNOT_LOCK_SELF, 403 SYSTEM_ROLE_LOCK_FORBIDDEN) → khối lỗi trong chính hộp, hộp giữ mở, không tải lại', () => {
      store.moXacNhanBuocDangXuat();

      service.buocDangXuat.mockReturnValue(throwError(() => loiApi('CORE.USER.CANNOT_LOCK_SELF')));
      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);
      expect(store.loiHop()).toBe('[loi.CORE.USER.CANNOT_LOCK_SELF]');

      service.buocDangXuat.mockReturnValue(
        throwError(() => loiApi('CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN')),
      );
      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN]');
      expect(store.hienThiXacNhanBuocDangXuat()).toBe(true);
      expect(benHienLoi.daHien).toHaveLength(0);
      expect(toast.loi).not.toHaveBeenCalled();
      expect(toast.canhBao).not.toHaveBeenCalled();
      expect(xong).not.toHaveBeenCalled();
    });

    it('409 (lần thử lại duy nhất của máy chủ cũng trượt) → câu xung đột ngay trong hộp, không banner warning', () => {
      service.buocDangXuat.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.moXacNhanBuocDangXuat();

      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.CONCURRENCY.CONFLICT]');
      expect(store.xungDot()).toBe(false);
      expect(store.hienThiXacNhanBuocDangXuat()).toBe(true);
    });

    it('huyXacNhanBuocDangXuat() đóng hộp VÀ xoá lỗi; đang gửi thì bị khoá; bấm hai lần chỉ một request', () => {
      const nguon = new Subject<void>();
      service.buocDangXuat.mockReturnValue(nguon);
      store.moXacNhanBuocDangXuat();

      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);
      store.xacNhanBuocDangXuat(NGUOI_DUNG, xong);
      store.huyXacNhanBuocDangXuat();

      expect(service.buocDangXuat).toHaveBeenCalledTimes(1);
      expect(store.hienThiXacNhanBuocDangXuat()).toBe(true);

      nguon.error(loiApi('CORE.USER.CANNOT_LOCK_SELF'));
      expect(store.loiHop()).not.toBeNull();
      store.huyXacNhanBuocDangXuat();
      expect(store.hienThiXacNhanBuocDangXuat()).toBe(false);
      expect(store.loiHop()).toBeNull();
    });
  });

  describe('Khoá', () => {
    it('moXacNhanKhoa() mở hộp xác nhận và xoá dấu vết của lần trước', () => {
      datDauVet(store);

      store.moXacNhanKhoa();

      expect(store.hienThiXacNhanKhoa()).toBe(true);
      expect(store.loiHop()).toBeNull();
      expect(store.xungDot()).toBe(false);
    });

    it('THÀNH CÔNG → đóng hộp xác nhận, toast, gọi xong(); gửi kèm version', () => {
      service.khoa.mockReturnValue(of(undefined));
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(service.khoa).toHaveBeenCalledExactlyOnceWith('u1', { version: 'v-7' });
      expect(store.hienThiXacNhanKhoa()).toBe(false);
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith(
        '[nguoiDung.thongBao.khoaThanhCong:{"tenDangNhap":"an.nguyen"}]',
      );
      expect(xong).toHaveBeenCalledTimes(1);
    });

    // Hộp xác nhận khoá KHÔNG có chỗ hiện `xungDot`, và request mang `MAN_TU_HIEN_LOI` — nên nhánh này là chỗ
    // duy nhất người dùng biết bản ghi đã đổi. Không được im, và không được để gửi lại cùng `version` cũ (xung đột
    // lặp vô tận). Kênh: toast CẢNH BÁO (2026-11-18), cùng câu.
    it('CONFLICT → toast cảnh báo cho người dùng, đóng hộp xác nhận, tải lại (xong()) để lấy version mới', () => {
      service.khoa.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(toast.canhBao).toHaveBeenCalledExactlyOnceWith('[loi.CORE.CONCURRENCY.CONFLICT]');
      expect(benHienLoi.daHien).toHaveLength(0);
      expect(store.hienThiXacNhanKhoa()).toBe(false);
      expect(store.dangGui()).toBe(false);
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('mã lỗi khác → banner trong hộp xác nhận, hộp giữ mở, không tải lại', () => {
      service.khoa.mockReturnValue(throwError(() => loiApi('CORE.USER.CANNOT_LOCK_SELF')));
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.USER.CANNOT_LOCK_SELF]');
      expect(store.hienThiXacNhanKhoa()).toBe(true);
      expect(xong).not.toHaveBeenCalled();
    });

    // Hộp xác nhận không có form nào để gắn `fieldErrors` (§6.2).
    it('mã kèm fieldErrors → banner trong hộp xác nhận mang câu của MÃ CON, không phải mã gốc', () => {
      service.khoa.mockReturnValue(
        throwError(() => loiApi('CORE.USER.MA_NGOAI_DANH_SACH', { KhoaLa: BAT_BUOC })),
      );
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
      expect(store.hienThiXacNhanKhoa()).toBe(true);
      expect(xong).not.toHaveBeenCalled();
    });

    // users.md §2 luật 4: đích là tài khoản vận hành hệ thống thì luôn chặn, cùng mã (403 nghiệp vụ).
    it('403 SYSTEM_ROLE_LOCK_FORBIDDEN → banner trong hộp xác nhận, hộp giữ mở, không hộp thông báo, không tải lại', () => {
      service.khoa.mockReturnValue(
        throwError(() => loiApi('CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN')),
      );
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.USER.SYSTEM_ROLE_LOCK_FORBIDDEN]');
      expect(store.hienThiXacNhanKhoa()).toBe(true);
      expect(benHienLoi.daHien).toHaveLength(0);
      expect(toast.loi).not.toHaveBeenCalled();
      expect(toast.canhBao).not.toHaveBeenCalled();
      expect(xong).not.toHaveBeenCalled();
    });

    it('huyXacNhanKhoa() đóng hộp VÀ xoá lỗi để hộp Sửa/Đặt lại mở sau đó không mang câu của lần khoá', () => {
      service.khoa.mockReturnValue(throwError(() => loiApi('CORE.USER.CANNOT_LOCK_SELF')));
      store.moXacNhanKhoa();
      store.xacNhanKhoa(NGUOI_DUNG, xong);
      expect(store.loiHop()).not.toBeNull();

      store.huyXacNhanKhoa();

      expect(store.hienThiXacNhanKhoa()).toBe(false);
      expect(store.loiHop(), 'ngay sau khi huỷ').toBeNull();
      expect(store.xungDot()).toBe(false);

      store.moHopSua(NGUOI_DUNG);
      expect(store.loiHop(), 'sau khi mở hộp Sửa').toBeNull();
    });

    it('đang gửi → huyXacNhanKhoa() bị khoá', () => {
      service.khoa.mockReturnValue(new Subject<void>());
      store.moXacNhanKhoa();
      store.xacNhanKhoa(NGUOI_DUNG, xong);

      store.huyXacNhanKhoa();

      expect(store.hienThiXacNhanKhoa()).toBe(true);
    });
  });

  describe('Mở khoá', () => {
    it('THÀNH CÔNG → toast kèm tên đăng nhập, gọi xong(); gửi kèm version', () => {
      service.moKhoa.mockReturnValue(of(undefined));

      store.moKhoa(NGUOI_DUNG, xong);

      expect(service.moKhoa).toHaveBeenCalledExactlyOnceWith('u1', { version: 'v-7' });
      expect(toast.thanhCong).toHaveBeenCalledExactlyOnceWith(
        '[nguoiDung.thongBao.moKhoaThanhCong:{"tenDangNhap":"an.nguyen"}]',
      );
      expect(xong).toHaveBeenCalledTimes(1);
    });

    it('bấm đúp: gọi moKhoa() hai lần liên tiếp → chỉ MỘT request; xong thì hạ cờ và cho gửi lại', () => {
      const nguon = new Subject<void>();
      service.moKhoa.mockReturnValue(nguon);

      store.moKhoa(NGUOI_DUNG, xong);
      expect(store.dangGui()).toBe(true);
      store.moKhoa(NGUOI_DUNG, xong);

      expect(service.moKhoa).toHaveBeenCalledTimes(1);

      nguon.next();
      nguon.complete();
      expect(store.dangGui()).toBe(false);
      expect(xong).toHaveBeenCalledTimes(1);

      service.moKhoa.mockReturnValue(of(undefined));
      store.moKhoa(NGUOI_DUNG, xong);
      expect(service.moKhoa).toHaveBeenCalledTimes(2);
    });

    it('lỗi → cờ đang gửi cũng được hạ (không kẹt nút)', () => {
      service.moKhoa.mockReturnValue(throwError(() => loiApi('CORE.USER.SOMETHING')));
      store.moKhoa(NGUOI_DUNG, xong);
      expect(store.dangGui()).toBe(false);
    });

    it('CONFLICT → toast CẢNH BÁO (không phải toast lỗi, không hộp) cùng câu, rồi tải lại', () => {
      service.moKhoa.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));

      store.moKhoa(NGUOI_DUNG, xong);

      expect(toast.canhBao).toHaveBeenCalledExactlyOnceWith('[loi.CORE.CONCURRENCY.CONFLICT]');
      expect(toast.loi).not.toHaveBeenCalled();
      expect(benHienLoi.daHien).toHaveLength(0);
      expect(xong).toHaveBeenCalledTimes(1);
    });

    // Request mang `MAN_TU_HIEN_LOI` nên thông báo này là DUY NHẤT — phải mang traceId (fe-api-client.md §1.1).
    // Kênh (2026-11-18): lỗi 4xx thường là toast LỖI kèm traceId ở dòng chi tiết; mất kết nối vào hộp thông báo.
    it('mã khác → toast lỗi theo mã KÈM traceId; mất mạng → hộp câu dự phòng, traceId null', () => {
      service.moKhoa.mockReturnValue(throwError(() => loiApi('CORE.USER.SOMETHING')));
      store.moKhoa(NGUOI_DUNG, xong);
      expect(toast.loi).toHaveBeenCalledExactlyOnceWith('[loi.CORE.USER.SOMETHING]', {
        details: '[chung.thongBao.maTheoDoi:{"traceId":"t"}]',
      });
      expect(benHienLoi.daHien).toHaveLength(0);

      service.moKhoa.mockReturnValue(throwError(() => new Error('boom')));
      store.moKhoa(NGUOI_DUNG, xong);
      expect(benHienLoi.daHien.at(-1)).toMatchObject({
        cau: '[loi.CORE.CLIENT.NO_CONNECTION]',
        traceId: null,
      });
      expect(benHienLoi.daHien).toHaveLength(1);
      expect(toast.loi).toHaveBeenCalledTimes(1);
      expect(xong).not.toHaveBeenCalled();
    });
  });

  // Hộp Đặt lại mật khẩu chỉ có MỘT ô nhập và nút gửi nằm ngoài <form> → Enter gửi ngầm (ngSubmit
  // là đường sống), và Button chỉ chặn được click. Mọi hàm ghi phải tự chặn khi đang gửi — nếu không,
  // hai POST cùng `version` và POST thứ hai nhận 409 GIẢ sau khi hộp đã đóng.
  describe('chống gửi hai lần — mọi luồng ghi: gọi lần hai khi lần một chưa xong → chỉ MỘT request', () => {
    it('guiSua', () => {
      const nguon = new Subject<void>();
      service.suaThongTin.mockReturnValue(nguon);
      store.moHopSua(NGUOI_DUNG);

      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);

      expect(service.suaThongTin).toHaveBeenCalledTimes(1);
      nguon.next();
      nguon.complete();
      expect(store.dangGui()).toBe(false);
    });

    it('guiDatLai', () => {
      service.datLaiMatKhau.mockReturnValue(new Subject<void>());
      store.moHopDatLai();
      store.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });

      store.guiDatLai(NGUOI_DUNG, xong);
      store.guiDatLai(NGUOI_DUNG, xong);

      expect(service.datLaiMatKhau).toHaveBeenCalledTimes(1);
    });

    it('guiDatLai: lần hai KHÔNG làm hỏng trạng thái của lần một (daGui/loiHop giữ nguyên)', () => {
      service.datLaiMatKhau.mockReturnValue(new Subject<void>());
      store.moHopDatLai();
      store.formDatLai.setValue({ tempPassword: 'Tam-Pass-1' });
      store.guiDatLai(NGUOI_DUNG, xong);
      store.xuLyLoi(loiApi('CORE.USER.SOMETHING'), null);

      store.guiDatLai(NGUOI_DUNG, xong);

      expect(store.loiHop()).toBe('[loi.CORE.USER.SOMETHING]');
    });

    it('yeuCauSua (không gỡ vai trò) và xacNhanGoVaiTro', () => {
      service.suaThongTin.mockReturnValue(new Subject<void>());
      const co = { ...NGUOI_DUNG, roles: [{ id: 'a', name: 'A', isSystem: false }] };
      store.moHopSua(co);

      store.yeuCauSua(co, { kieu: 'sua', tapDich: ['a', 'b'] }, xong);
      store.yeuCauSua(co, { kieu: 'sua', tapDich: ['a', 'b'] }, xong);
      expect(service.suaThongTin).toHaveBeenCalledTimes(1);

      // Đang gửi thì cũng không mở hộp hỏi gỡ.
      store.yeuCauSua(co, { kieu: 'sua', tapDich: ['x'] }, xong);
      expect(store.hopXacNhanGo()).toBeNull();
      expect(service.suaThongTin).toHaveBeenCalledTimes(1);
    });

    it('xacNhanGoVaiTro: xác nhận hai lần liên tiếp → một request', () => {
      service.suaThongTin.mockReturnValue(new Subject<void>());
      const co = { ...NGUOI_DUNG, roles: [{ id: 'a', name: 'A', isSystem: false }] };
      store.moHopSua(co);
      store.yeuCauSua(co, { kieu: 'sua', tapDich: ['b'] }, xong);

      store.xacNhanGoVaiTro();
      store.xacNhanGoVaiTro();

      expect(service.suaThongTin).toHaveBeenCalledTimes(1);
    });

    it('xacNhanGoVaiTro khi đang có một lần ghi khác chạy (dangGui) → không gửi thêm', () => {
      const co = { ...NGUOI_DUNG, roles: [{ id: 'a', name: 'A', isSystem: false }] };
      store.moHopSua(co);
      store.yeuCauSua(co, { kieu: 'sua', tapDich: ['b'] }, xong);
      expect(store.hopXacNhanGo()).toBe(1);
      // Một lần ghi KHÁC (khoá) đang bay → `dangGui` bật bằng đường thật của store.
      service.khoa.mockReturnValue(new Subject<void>());
      store.xacNhanKhoa(NGUOI_DUNG, xong);
      expect(store.dangGui()).toBe(true);

      store.xacNhanGoVaiTro();

      expect(service.suaThongTin).not.toHaveBeenCalled();
    });

    it('xacNhanKhoa', () => {
      service.khoa.mockReturnValue(new Subject<void>());
      store.moXacNhanKhoa();

      store.xacNhanKhoa(NGUOI_DUNG, xong);
      store.xacNhanKhoa(NGUOI_DUNG, xong);

      expect(service.khoa).toHaveBeenCalledTimes(1);
    });

    it('xong một lần thì gửi lại được (cờ hạ)', () => {
      service.suaThongTin.mockReturnValue(of(undefined));
      store.moHopSua(NGUOI_DUNG);
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      store.moHopSua(NGUOI_DUNG);
      store.yeuCauSua(NGUOI_DUNG, GIU, xong);
      expect(service.suaThongTin).toHaveBeenCalledTimes(2);
    });
  });

  describe('mở hộp — không mang dấu vết của lần trước (ba tín hiệu chung: daGui, loiHop, xungDot)', () => {
    const cachMo: readonly [string, (s: HopChiTietNguoiDungStore) => void][] = [
      ['moHopSua', (s) => s.moHopSua(NGUOI_DUNG)],
      ['moHopDatLai', (s) => s.moHopDatLai()],
      ['moXacNhanBuocDangXuat', (s) => s.moXacNhanBuocDangXuat()],
    ];

    for (const [ten, mo] of cachMo) {
      it(`${ten}() xoá lỗi/xung đột/cờ đã-gửi còn sót từ lần khoá hoặc lần mở trước`, () => {
        datDauVet(store);

        mo(store);

        expect(store.daGui(), 'daGui').toBe(false);
        expect(store.loiHop(), 'loiHop').toBeNull();
        expect(store.xungDot(), 'xungDot').toBe(false);
      });
    }
  });

  describe('đóng / hỏi xác nhận huỷ', () => {
    it('dong() reset toàn bộ trạng thái chung của lần mở trước', () => {
      store.moHopSua(NGUOI_DUNG);
      datDauVet(store);

      store.dong();

      expect(store.hopDangMo()).toBeNull();
      expect(store.daGui()).toBe(false);
      expect(store.loiHop()).toBeNull();
      expect(store.xungDot()).toBe(false);
    });

    it('onDismissAttempted() hỏi; huyXacNhanHuy() giữ hộp; xacNhanHuy() đóng hộp', () => {
      store.moHopSua(NGUOI_DUNG);
      store.onDismissAttempted();
      expect(store.hienThiXacNhanHuy()).toBe(true);

      store.huyXacNhanHuy();
      expect(store.hienThiXacNhanHuy()).toBe(false);
      expect(store.hopDangMo()).toBe('sua');

      store.onDismissAttempted();
      store.xacNhanHuy();
      expect(store.hienThiXacNhanHuy()).toBe(false);
      expect(store.hopDangMo()).toBeNull();
    });
  });
});

/** Nạp ĐÚNG `public/i18n/vi.json` — bản dịch giả ở trên in lại khoá nên không thấy tham số bị bỏ quên. */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

class BangDichRongLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * `CORE.USER.EMAIL_DUPLICATED` ở hộp Sửa: câu dưới ô Email đi qua bảng dịch THẬT và `messageParams`
 * đúng khoá của card (contracts/users.md: `{ "Email": "…" }`). Thiếu tham số thì người dùng thấy
 * nguyên chữ `{{Email}}`; thiếu khoá dịch thì đường lùi là câu BE gửi kèm (`dichLoi`), không phải khoá.
 */
describe('HopChiTietNguoiDungStore — câu lỗi trùng email qua bảng dịch thật', () => {
  const TRUNG_EMAIL = new ApiFailureError({
    success: false,
    data: null,
    error: {
      code: 'CORE.USER.EMAIL_DUPLICATED',
      type: 'Conflict',
      message: 'Email an@b.vn already exists.',
      messageParams: { Email: 'an@b.vn' },
      fieldErrors: null,
    },
    traceId: 't',
  });

  async function dung(loader: Type<TranslateLoader>): Promise<HopChiTietNguoiDungStore> {
    const service = { suaThongTin: vi.fn<NguoiDungService['suaThongTin']>() };
    service.suaThongTin.mockReturnValue(throwError(() => TRUNG_EMAIL));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HopChiTietNguoiDungStore,
        { provide: NguoiDungService, useValue: service },
        {
          provide: ToastService,
          useValue: {
            thanhCong: vi.fn<ToastService['thanhCong']>(),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(loader),
        }),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const store = TestBed.inject(HopChiTietNguoiDungStore);
    store.moHopSua(NGUOI_DUNG);
    return store;
  }

  it('câu dưới ô Email mang địa chỉ thật, không còn "{{Email}}"; hộp không có banner', async () => {
    const store = await dung(ViJsonThatLoader);
    store.yeuCauSua(NGUOI_DUNG, GIU, () => undefined);

    expect(store.formSua.controls.email.errors?.['server']).toStrictEqual([
      'Email an@b.vn đã tồn tại.',
    ]);
    expect(store.loiSua().email).toBe('Email an@b.vn đã tồn tại.');
    expect(store.loiHop()).toBeNull();
  });

  it('bảng dịch thiếu khoá → câu dưới ô là câu BE gửi kèm, không phải khoá dịch thô', async () => {
    const store = await dung(BangDichRongLoader);
    store.yeuCauSua(NGUOI_DUNG, GIU, () => undefined);

    expect(store.formSua.controls.email.errors?.['server']).toStrictEqual([
      'Email an@b.vn already exists.',
    ]);
  });
});
