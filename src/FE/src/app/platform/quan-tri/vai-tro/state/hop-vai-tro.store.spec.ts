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
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError, ApiFieldError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { VaiTro } from '../models/vai-tro.model';
import { VaiTroService } from '../services/vai-tro.service';
import { HopVaiTroStore } from './hop-vai-tro.store';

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

function vaiTro(name: string, version = 'v1'): VaiTro {
  return {
    id: 'r1',
    name,
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version,
  };
}

describe('HopVaiTroStore', () => {
  let service: Mocked<Pick<VaiTroService, 'tao' | 'sua' | 'chiTiet'>>;
  let toast: ToastService;
  let store: HopVaiTroStore;

  beforeEach(() => {
    service = {
      tao: vi.fn<VaiTroService['tao']>(),
      sua: vi.fn<VaiTroService['sua']>(),
      chiTiet: vi.fn<VaiTroService['chiTiet']>(),
    };
    const translate = {
      instant: (khoa: string) => `[${khoa}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HopVaiTroStore,
        { provide: VaiTroService, useValue: service },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(HopVaiTroStore);
    toast = TestBed.inject(ToastService);
  });

  describe('mở hộp', () => {
    it('moHopTao() → hộp hiện, ô tên trống, không ở chế độ sửa, tiêu đề "tạo"', () => {
      store.moHopTao();
      expect(store.hienThi()).toBe(true);
      expect(store.dangSua()).toBeNull();
      expect(store.form.getRawValue().name).toBe('');
      expect(store.tieuDe()).toBe('[vaiTro.form.tieuDeTao]');
    });

    it('moHopSua() → ô mang tên hiện tại, tiêu đề "đổi tên"; mở lại không mang dấu vết lần trước', () => {
      // `daGui` + `loi` bằng một lần gửi lỗi thật; `xungDot` bằng một lần gửi xung đột thật.
      store.moHopSua(vaiTro('Cũ'));
      service.sua.mockReturnValue(throwError(() => loiApi('CORE.ROLE.SOMETHING')));
      store.gui({});
      expect(store.daGui()).toBe(true);
      expect(store.loi()).not.toBeNull();

      store.moHopSua(vaiTro('Kế toán'));

      expect(store.form.getRawValue().name).toBe('Kế toán');
      expect(store.tieuDe()).toBe('[vaiTro.form.tieuDeSua]');
      expect(store.daGui()).toBe(false);
      expect(store.loi()).toBeNull();
      expect(store.xungDot()).toBe(false);

      service.sua.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.gui({});
      expect(store.xungDot()).toBe(true);

      store.moHopTao();

      expect(store.xungDot()).toBe(false);
    });
  });

  describe('gui()', () => {
    it('form trống → không gọi service, lỗi bắt buộc hiện ở ô', () => {
      store.moHopTao();
      store.gui({});
      expect(service.tao).not.toHaveBeenCalled();
      expect(store.loiTen()).toBe('[loi.CORE.CLIENT.VALIDATION_REQUIRED]');
    });

    it('tên vai trò dài 257 ký tự → không gọi service, lỗi độ dài hiện ở ô; 256 ký tự thì gửi', () => {
      store.moHopTao();
      store.form.controls.name.setValue('a'.repeat(257));
      store.gui({});
      expect(service.tao).not.toHaveBeenCalled();
      expect(store.loiTen()).toBe('[loi.CORE.CLIENT.VALIDATION_MAXLENGTH]');

      service.tao.mockReturnValue(of({ id: 'r9' }));
      store.form.controls.name.setValue('a'.repeat(256));
      store.gui({});
      expect(service.tao).toHaveBeenCalledTimes(1);
    });

    it('tạo thành công → hộp đóng, toast thành công, xong nhận null', () => {
      service.tao.mockReturnValue(of({ id: 'r9' }));
      const xong = vi.fn();
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({ daTao: xong });

      expect(service.tao).toHaveBeenCalledExactlyOnceWith({
        name: 'Kế toán',
        description: undefined,
      });
      expect(store.hienThi()).toBe(false);
      expect(store.dangLuu()).toBe(false);
      // Toast chỉ còn thành công, thông tin (Toast.md Q3): có toast mang câu là đủ, không còn trường vai.
      expect(toast.danhSach().at(-1)?.summary).toBe('[vaiTro.thongBao.taoThanhCong]');
      expect(xong).toHaveBeenCalledExactlyOnceWith('r9');
    });

    it('đổi tên thành công → gửi kèm version, xong nhận vai trò mới', () => {
      const moi = vaiTro('Kế toán trưởng', 'v2');
      service.sua.mockReturnValue(of(moi));
      const xong = vi.fn();
      store.moHopSua(vaiTro('Kế toán'));
      store.form.setValue({ name: 'Kế toán trưởng', description: '' });

      store.gui({ daSua: xong });

      expect(service.sua).toHaveBeenCalledExactlyOnceWith('r1', {
        name: 'Kế toán trưởng',
        description: undefined,
        version: 'v1',
      });
      expect(toast.danhSach().at(-1)?.summary).toBe('[vaiTro.thongBao.suaThanhCong]');
      expect(xong).toHaveBeenCalledExactlyOnceWith(moi);
    });

    it('đang lưu → gửi lần hai bị chặn, dong() bị khoá', () => {
      const nguon = new Subject<{ id: string }>();
      service.tao.mockReturnValue(nguon);
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({});
      store.gui({});
      store.dong();

      expect(service.tao).toHaveBeenCalledTimes(1);
      expect(store.hienThi()).toBe(true);
      nguon.next({ id: 'r9' });
      nguon.complete();
      expect(store.dangLuu()).toBe(false);
    });

    it('409 CONCURRENCY.CONFLICT → bật xungDot, hộp vẫn mở, ô giữ tên đang nhập', () => {
      service.sua.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.moHopSua(vaiTro('Kế toán'));
      store.form.setValue({ name: 'Tên mới', description: '' });

      store.gui({});

      expect(store.xungDot()).toBe(true);
      expect(store.hienThi()).toBe(true);
      expect(store.form.getRawValue().name).toBe('Tên mới');
    });

    it('409 ROLE.NAME_DUPLICATE → lỗi nằm ở ô tên, không banner', () => {
      service.tao.mockReturnValue(throwError(() => loiApi('CORE.ROLE.NAME_DUPLICATE')));
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({});

      expect(store.loiTen()).toBe('[loi.CORE.ROLE.NAME_DUPLICATE]');
      expect(store.loi()).toBeNull();
    });

    it('lỗi không phải ApiFailureError → banner "không kết nối được"', () => {
      service.tao.mockReturnValue(throwError(() => new Error('mạng')));
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({});

      expect(store.loi()).toBe('[loi.CORE.CLIENT.NO_CONNECTION]');
    });

    it('mã khác → banner mang câu của chính mã', () => {
      service.tao.mockReturnValue(throwError(() => loiApi('CORE.ROLE.KHAC')));
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({});

      expect(store.loi()).toBe('[loi.CORE.ROLE.KHAC]');
    });

    // fe-ui-conventions.md §6.1/§6.2: mọi mã đi qua `applyFormFailure`, không lọc theo danh sách mã.
    it('mã NGOÀI danh sách cũ kèm fieldErrors: khoá khớp → lỗi vào ô tên; chỉ khoá lạ → banner mang câu của MÃ CON', () => {
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });
      service.tao.mockReturnValue(
        throwError(() =>
          loiApi('CORE.ROLE.KHAC', {
            Name: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );

      store.gui({});

      expect(store.loiTen()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
      expect(store.loi()).toBeNull();

      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });
      service.tao.mockReturnValue(
        throwError(() =>
          loiApi('CORE.ROLE.KHAC', {
            KhoaLa: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );

      store.gui({});

      expect(store.loi()).toBe('[loi.CORE.VALIDATION.REQUIRED]');
    });
  });

  describe('mô tả vai trò (roles.md §2, §3; ADR-0159 quyết định 11)', () => {
    it('hộp sửa nạp mô tả hiện có và LUÔN gửi cả hai trường cùng version — không hộp chỉ gửi tên', () => {
      service.sua.mockReturnValue(of(vaiTro('Kế toán', 'v2')));
      store.moHopSua({ ...vaiTro('Kế toán'), description: 'Duyệt chứng từ' });
      expect(store.form.getRawValue().description).toBe('Duyệt chứng từ');

      store.form.controls.name.setValue('Kế toán trưởng');
      store.gui({});

      expect(service.sua).toHaveBeenCalledExactlyOnceWith('r1', {
        name: 'Kế toán trưởng',
        description: 'Duyệt chứng từ',
        version: 'v1',
      });
    });

    it('mô tả rỗng hay chỉ khoảng trắng đi như vắng (BE ghi null)', () => {
      service.tao.mockReturnValue(of({ id: 'r9' }));
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '   ' });

      store.gui({});

      expect(service.tao).toHaveBeenCalledExactlyOnceWith({
        name: 'Kế toán',
        description: undefined,
      });
    });

    it('mô tả 501 ký tự → không gọi service, lỗi độ dài hiện ở ô mô tả; 500 ký tự thì gửi', () => {
      service.tao.mockReturnValue(of({ id: 'r9' }));
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: 'a'.repeat(501) });
      store.gui({});
      expect(service.tao).not.toHaveBeenCalled();
      expect(store.loiMoTa()).toBe('[loi.CORE.CLIENT.VALIDATION_MAXLENGTH]');

      store.form.controls.description.setValue('a'.repeat(500));
      store.gui({});
      expect(service.tao).toHaveBeenCalledTimes(1);
    });

    it('vai trò hệ thống: ô tên chỉ đọc; vai trò thường và hộp tạo thì không', () => {
      store.moHopSua({ ...vaiTro('Quản trị'), isSystem: true });
      expect(store.tenChiDoc()).toBe(true);
      store.moHopSua(vaiTro('Kế toán'));
      expect(store.tenChiDoc()).toBe(false);
      store.moHopTao();
      expect(store.tenChiDoc()).toBe(false);
    });

    it('tạo xong báo id vai trò mới để page mở trang chi tiết', () => {
      service.tao.mockReturnValue(of({ id: 'r-moi' }));
      const daTao = vi.fn();
      store.moHopTao();
      store.form.setValue({ name: 'Kế toán', description: '' });

      store.gui({ daTao });

      expect(daTao).toHaveBeenCalledExactlyOnceWith('r-moi');
    });
  });

  describe('taiLaiSauXungDot()', () => {
    it('nạp tên từ máy chủ, tắt xungDot, tăng lanNapLai, gọi tải lại danh sách', () => {
      service.sua.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      service.chiTiet.mockReturnValue(of(vaiTro('Tên của người khác', 'v2')));
      const taiLaiDanhSach = vi.fn();
      store.moHopSua(vaiTro('Kế toán'));
      store.form.setValue({ name: 'Tên mới', description: '' });
      store.gui({});

      store.taiLaiSauXungDot(taiLaiDanhSach);

      expect(taiLaiDanhSach).toHaveBeenCalledTimes(1);
      expect(store.xungDot()).toBe(false);
      expect(store.form.getRawValue().name).toBe('Tên của người khác');
      expect(store.dangSua()?.version).toBe('v2');
      expect(store.lanNapLai()).toBe(1);
      expect(store.dangLuu()).toBe(false);
    });

    it('nạp cả mô tả mới và báo bản mới cho nơi dùng (trang chi tiết thay token của trang)', () => {
      service.sua.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      const moi = { ...vaiTro('Tên của người khác', 'v2'), description: 'Mô tả của người khác' };
      service.chiTiet.mockReturnValue(of(moi));
      const khiNap = vi.fn();
      store.moHopSua(vaiTro('Kế toán'));
      store.form.setValue({ name: 'Tên mới', description: 'Mô tả đang gõ' });
      store.gui({});

      store.taiLaiSauXungDot(() => undefined, khiNap);

      expect(store.form.getRawValue()).toStrictEqual({
        name: 'Tên của người khác',
        description: 'Mô tả của người khác',
      });
      expect(store.form.dirty).toBe(false);
      expect(khiNap).toHaveBeenCalledExactlyOnceWith(moi);
    });

    it('không ở chế độ sửa → không làm gì', () => {
      store.moHopTao();
      const taiLaiDanhSach = vi.fn();
      store.taiLaiSauXungDot(taiLaiDanhSach);
      expect(taiLaiDanhSach).not.toHaveBeenCalled();
      expect(service.chiTiet).not.toHaveBeenCalled();
    });
  });

  describe('xác nhận huỷ', () => {
    it('onDismissAttempted → hỏi; xacNhanHuy → đóng hộp; huyXacNhanHuy → giữ hộp', () => {
      store.moHopTao();
      store.onDismissAttempted();
      expect(store.hienThiXacNhanHuy()).toBe(true);

      store.huyXacNhanHuy();
      expect(store.hienThiXacNhanHuy()).toBe(false);
      expect(store.hienThi()).toBe(true);

      store.onDismissAttempted();
      store.xacNhanHuy();
      expect(store.hienThiXacNhanHuy()).toBe(false);
      expect(store.hienThi()).toBe(false);
    });
  });

  // Nút "Huỷ" ở chân đi cùng bảng *Hành vi khi người dùng đóng* của Dialog.md — đầu hộp không còn nút ✕ (Fiori), Huỷ
  // là đường đóng bằng chuột duy nhất nên phải giữ ý nghĩa cũ của ✕: không mất chữ đã gõ khi chưa hỏi.
  describe('huy() — nút Huỷ ở chân hộp', () => {
    it('form chưa sửa → đóng hộp, không hỏi', () => {
      store.moHopTao();

      store.huy();

      expect(store.hienThi()).toBe(false);
      expect(store.hienThiXacNhanHuy()).toBe(false);
    });

    it('form đã sửa → KHÔNG đóng, hỏi "rời trang?"; chữ đã gõ còn nguyên', () => {
      store.moHopTao();
      store.form.controls.name.setValue('Thu ngân');
      store.form.markAsDirty();

      store.huy();

      expect(store.hienThi()).toBe(true);
      expect(store.hienThiXacNhanHuy()).toBe(true);
      expect(store.form.getRawValue().name).toBe('Thu ngân');
      expect(service.tao).not.toHaveBeenCalled();
    });

    it('đang lưu → không đóng, không hỏi', () => {
      service.tao.mockReturnValue(new Subject<{ id: string }>());
      store.moHopTao();
      store.form.controls.name.setValue('Kế toán');
      store.form.markAsDirty();
      store.gui({});

      store.huy();

      expect(store.hienThi()).toBe(true);
      expect(store.hienThiXacNhanHuy()).toBe(false);
    });
  });
});

/** Nạp ĐÚNG `public/i18n/vi.json` — bản dịch giả ở trên in lại khoá nên không thấy câu thật. */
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
 * `CORE.ROLE.NAME_DUPLICATE` dưới ô "Tên vai trò" (Design/Screens/11-vai-tro.md, bảng Mã lỗi → chỗ
 * hiện): câu đi qua `dichLoi` — bảng dịch thật cho câu thật; thiếu khoá dịch thì đường lùi là câu BE
 * gửi kèm, không phải khoá dịch thô.
 */
describe('HopVaiTroStore — NAME_DUPLICATE qua bảng dịch thật', () => {
  const TRUNG_TEN = new ApiFailureError({
    success: false,
    data: null,
    error: {
      code: 'CORE.ROLE.NAME_DUPLICATE',
      type: 'Conflict',
      message: 'Role name already exists.',
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  });

  async function dung(loader: Type<TranslateLoader>): Promise<HopVaiTroStore> {
    const service = { tao: vi.fn<VaiTroService['tao']>() };
    service.tao.mockReturnValue(throwError(() => TRUNG_TEN));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        HopVaiTroStore,
        { provide: VaiTroService, useValue: service },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(loader),
        }),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const store = TestBed.inject(HopVaiTroStore);
    store.moHopTao();
    store.form.setValue({ name: 'Kế toán', description: '' });
    return store;
  }

  it('câu dưới ô tên là câu thật của bảng dịch; không banner', async () => {
    const store = await dung(ViJsonThatLoader);
    store.gui({});
    expect(store.loiTen()).toBe('Tên vai trò đã tồn tại trong đơn vị.');
    expect(store.loi()).toBeNull();
  });

  it('bảng dịch thiếu khoá → câu dưới ô là câu BE gửi kèm, không phải khoá dịch thô', async () => {
    const store = await dung(BangDichRongLoader);
    store.gui({});
    expect(store.loiTen()).toBe('Role name already exists.');
  });
});
