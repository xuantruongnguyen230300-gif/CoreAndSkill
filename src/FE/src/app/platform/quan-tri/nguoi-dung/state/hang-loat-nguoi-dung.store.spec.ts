import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, TimeoutError, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { KetQuaHangLoat } from '../../../../core/http/hang-loat';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../core/toast/toast.service';
import type { DialogNotifyConfig } from '../../../../shared/components/dialog-host/dialog.types';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { NguoiDungService } from '../services/nguoi-dung.service';
import {
  HangLoatNguoiDungStore,
  type SauHangLoat,
  laHanhDongHangLoat,
  mucHangLoat,
} from './hang-loat-nguoi-dung.store';

// Screens/10 bảng *Cấu hình `toolbarConfig.bulk`*: thứ tự, `variant`, khoá hỏi xác nhận, quyền → `hidden`.
describe('mucHangLoat() / laHanhDongHangLoat()', () => {
  it('ba mục đúng thứ tự; Khoá neutral có hỏi kèm mô tả; Mở khoá neutral không hỏi; Xoá danger có hỏi kèm mô tả', () => {
    const muc = mucHangLoat({ khoa: true, xoa: true });
    expect(
      muc.map((m) => [m.id, m.variant, m.confirmKey ?? null, m.confirmMessageKey ?? null]),
    ).toEqual([
      ['khoa', 'neutral', 'nguoiDung.hangLoat.khoa.tieuDe', 'nguoiDung.hangLoat.khoa.moTa'],
      ['mo-khoa', 'neutral', null, null],
      ['xoa', 'danger', 'nguoiDung.hangLoat.xoa.tieuDe', 'nguoiDung.hangLoat.xoa.moTa'],
    ]);
    expect(muc.every((m) => !m.hidden)).toBe(true);
  });

  it('thiếu core.user.lock → Khoá, Mở khoá `hidden`; thiếu core.user.delete → Xoá `hidden`', () => {
    expect(mucHangLoat({ khoa: false, xoa: true }).map((m) => !!m.hidden)).toEqual([
      true,
      true,
      false,
    ]);
    expect(mucHangLoat({ khoa: true, xoa: false }).map((m) => !!m.hidden)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('chỉ ba id hàng loạt được nhận; id khác (them, xuat) thì không', () => {
    expect(['khoa', 'mo-khoa', 'xoa', 'them', 'xuat'].map(laHanhDongHangLoat)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });
});

/** Dịch giả: in khoá kèm tham số — đọc được câu nào, tham số nào tới nơi. */
const TRANSLATE = {
  instant: (khoa: string, tham?: Record<string, unknown>) =>
    tham && Object.keys(tham).length > 0 ? `${khoa}${JSON.stringify(tham)}` : khoa,
};

const ANH_CHUP: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  ['u1', { version: 'v1', userName: 'an' }],
  ['u2', { version: 'v2', userName: 'binh' }],
  ['u3', { version: 'v3', userName: 'chi' }],
]);

function ketQua(rieng: Partial<KetQuaHangLoat>): KetQuaHangLoat {
  return {
    loai: 'het',
    tong: 3,
    soThanhCong: 3,
    soHong: 0,
    idThanhCong: ['u1', 'u2', 'u3'],
    hong: [],
    traceId: 'tr-1',
    ...rieng,
  };
}

const loiMuc = (code: string) => ({
  code,
  type: 'BusinessRule',
  message: `msg:${code}`,
  messageParams: null,
});

/**
 * Design/Screens/10-nguoi-dung.md *Kết quả* và *Lỗi của cả request* (ADR-0145 quyết định 9, ADR-0154 quyết định 7, 8):
 * mục xong rời lựa chọn, mục hỏng ở lại; toast khi không mục nào hỏng, hộp thông báo khi có; mọi ca tải lại giữ trang.
 */
describe('HangLoatNguoiDungStore', () => {
  let store: HangLoatNguoiDungStore;
  let service: Mocked<Pick<NguoiDungService, 'khoaHangLoat' | 'moKhoaHangLoat' | 'xoaHangLoat'>>;
  let notify: Mocked<Pick<DialogService, 'notify'>>;
  let dongHop: Subject<string>;
  let sau: { boChon: ReturnType<typeof vi.fn>; taiLai: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = {
      khoaHangLoat: vi.fn<NguoiDungService['khoaHangLoat']>(),
      moKhoaHangLoat: vi.fn<NguoiDungService['moKhoaHangLoat']>(),
      xoaHangLoat: vi.fn<NguoiDungService['xoaHangLoat']>(),
    };
    dongHop = new Subject<string>();
    notify = { notify: vi.fn<DialogService['notify']>().mockReturnValue(dongHop) };
    sau = { boChon: vi.fn(), taiLai: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideBenHienLoiGhiLai(),
        HangLoatNguoiDungStore,
        { provide: NguoiDungService, useValue: service },
        { provide: DialogService, useValue: notify },
        { provide: TranslateService, useValue: TRANSLATE },
      ],
    });
    store = TestBed.inject(HangLoatNguoiDungStore);
  });

  const chay = (id: 'khoa' | 'mo-khoa' | 'xoa', khoa = ['u1', 'u2', 'u3']): void =>
    store.chay(id, khoa, ANH_CHUP, sau as unknown as SauHangLoat);

  it('khoá gửi version từ ảnh chụp lúc chọn, đúng thứ tự; xoá gửi danh sách id', () => {
    service.khoaHangLoat.mockReturnValue(of(ketQua({})));
    service.xoaHangLoat.mockReturnValue(of(ketQua({})));
    chay('khoa', ['u2', 'u1']);
    expect(service.khoaHangLoat).toHaveBeenCalledExactlyOnceWith([
      { id: 'u2', version: 'v2' },
      { id: 'u1', version: 'v1' },
    ]);
    chay('xoa', ['u3']);
    expect(service.xoaHangLoat).toHaveBeenCalledExactlyOnceWith(['u3']);
  });

  it('không mục nào hỏng → toast có số mục, bỏ chọn mọi id đã gửi, tải lại; không hộp thông báo', () => {
    service.moKhoaHangLoat.mockReturnValue(of(ketQua({})));
    chay('mo-khoa');
    expect(sau.boChon).toHaveBeenCalledExactlyOnceWith(['u1', 'u2', 'u3']);
    expect(TestBed.inject(ToastService).danhSach().at(-1)?.summary).toBe(
      'nguoiDung.hangLoat.thanhCong{"viec":"nguoiDung.hangLoat.viec.moKhoa","n":3}',
    );
    expect(sau.taiLai).toHaveBeenCalledTimes(1);
    expect(notify.notify).not.toHaveBeenCalled();
  });

  it('một phần hỏng → bỏ chọn ĐÚNG id thành công (id hỏng ở lại); hộp `warning` tiêu đề thành công/tổng; tải lại SAU khi hộp đóng', () => {
    service.khoaHangLoat.mockReturnValue(
      of(
        ketQua({
          loai: 'mot-phan',
          soThanhCong: 1,
          soHong: 2,
          idThanhCong: ['u2'],
          hong: [
            { id: 'u1', error: loiMuc('CORE.USER.CANNOT_LOCK_SELF') },
            { id: 'u3', error: loiMuc('CORE.USER.CANNOT_LOCK_SELF') },
          ],
        }),
      ),
    );
    chay('khoa');
    expect(sau.boChon).toHaveBeenCalledExactlyOnceWith(['u2']);
    const cfg = notify.notify.mock.calls[0]![0] as DialogNotifyConfig;
    expect(cfg.tone).toBe('warning');
    expect(cfg.title).toBe(
      'nguoiDung.hangLoat.motPhan.tieuDe{"viec":"nguoiDung.hangLoat.viec.khoa","thanhCong":1,"tong":3}',
    );
    // Một lý do → câu lý do nằm luôn ở thân.
    expect(cfg.message).toContain('nguoiDung.hangLoat.loi.motLyDo');
    expect(cfg.message).toContain('CORE.USER.CANNOT_LOCK_SELF');
    // Chi tiết: mỗi tài khoản hỏng một dòng — tên đăng nhập từ ảnh chụp —, dòng cuối là mã theo dõi.
    const dong = cfg.details!.split('\n');
    expect(dong).toHaveLength(3);
    expect(dong[0]).toContain('"tenDangNhap":"an"');
    expect(dong[1]).toContain('"tenDangNhap":"chi"');
    expect(dong[2]).toBe('chung.thongBao.maTheoDoi{"traceId":"tr-1"}');
    expect(sau.taiLai).not.toHaveBeenCalled();

    dongHop.next('close');
    expect(sau.taiLai).toHaveBeenCalledTimes(1);
  });

  it('không mục nào thành công, nhiều lý do → hộp `danger` tiêu đề "không … được", thân nói số lý do', () => {
    service.xoaHangLoat.mockReturnValue(
      of(
        ketQua({
          loai: 'khong-muc',
          tong: 2,
          soThanhCong: 0,
          soHong: 2,
          idThanhCong: [],
          hong: [
            { id: 'u1', error: loiMuc('CORE.USER.CANNOT_DELETE_SELF') },
            { id: 'u2', error: loiMuc('CORE.USER.DELETE_TARGET_FORBIDDEN') },
          ],
        }),
      ),
    );
    chay('xoa', ['u1', 'u2']);
    expect(sau.boChon).toHaveBeenCalledExactlyOnceWith([]);
    const cfg = notify.notify.mock.calls[0]![0] as DialogNotifyConfig;
    expect(cfg.tone).toBe('danger');
    expect(cfg.title).toBe(
      'nguoiDung.hangLoat.khongMuc.tieuDe{"viec":"nguoiDung.hangLoat.viec.xoa"}',
    );
    expect(cfg.message).toContain('nguoiDung.hangLoat.loi.nhieuLyDo');
    expect(cfg.message).toContain('"soLyDo":2');
  });

  it('đang chạy: `ban` bật đúng nút đã bấm; bấm lặp bị bỏ qua; xong thì tắt', () => {
    const tra = new Subject<KetQuaHangLoat>();
    service.khoaHangLoat.mockReturnValue(tra);
    chay('khoa');
    expect(store.ban()).toStrictEqual({ khoa: true });
    chay('khoa');
    chay('xoa');
    expect(service.khoaHangLoat).toHaveBeenCalledTimes(1);
    expect(service.xoaHangLoat).not.toHaveBeenCalled();
    tra.next(ketQua({}));
    tra.complete();
    expect(store.ban()).toStrictEqual({});
  });

  it('lỗi của cả request (403, 429…) → lựa chọn giữ, KHÔNG tải lại (hộp lỗi là của interceptor)', () => {
    service.khoaHangLoat.mockReturnValue(throwError(() => new ApiFailureError(null, 429)));
    chay('khoa');
    expect(sau.boChon).not.toHaveBeenCalled();
    expect(sau.taiLai).not.toHaveBeenCalled();
    expect(store.ban()).toStrictEqual({});
  });

  it('mất kết nối (status 0, không envelope) → tải lại giữ trang, GIỮ lựa chọn, không gửi lại', () => {
    service.xoaHangLoat.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
    chay('xoa');
    expect(sau.taiLai).toHaveBeenCalledTimes(1);
    expect(sau.boChon).not.toHaveBeenCalled();
    expect(service.xoaHangLoat).toHaveBeenCalledTimes(1);
  });

  it('hết hạn chờ → hộp lỗi qua cổng hiện lỗi, tải lại, giữ lựa chọn', () => {
    service.moKhoaHangLoat.mockReturnValue(throwError(() => new TimeoutError()));
    chay('mo-khoa');
    expect(TestBed.inject(BenHienLoiGhiLai).daHien).toHaveLength(1);
    expect(sau.taiLai).toHaveBeenCalledTimes(1);
    expect(sau.boChon).not.toHaveBeenCalled();
  });
});
