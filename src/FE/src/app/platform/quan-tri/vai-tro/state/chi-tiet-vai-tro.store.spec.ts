import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError, ApiFieldError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { QuyenThaoTac, QuyenVaiTro } from '../models/quyen-vai-tro.model';
import { VaiTro } from '../models/vai-tro.model';
import { VaiTroService } from '../services/vai-tro.service';
import { ChiTietVaiTroStore } from './chi-tiet-vai-tro.store';

function loiApi(
  code: string,
  messageParams: Record<string, string> | null = null,
  fieldErrors: Record<string, readonly ApiFieldError[]> | null = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: `msg:${code}`, messageParams, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body);
}

const o = (
  id: string,
  action: string,
  granted: boolean,
  tuy: Partial<QuyenThaoTac> = {},
): QuyenThaoTac => ({
  permissionId: id,
  code: `core.x.${action}`,
  action,
  nameKey: `permission.core.x.${action}`,
  isStandard: ['read', 'create', 'update', 'delete', 'export', 'import'].includes(action),
  granted,
  ...tuy,
});

function quyen(version: string, daCap: readonly string[] = ['u-r']): QuyenVaiTro {
  const cap = (id: string): boolean => daCap.includes(id);
  return {
    roleId: 'r1',
    version,
    screens: [
      {
        resourceKey: 'core.user',
        nameKey: 'resource.core.user',
        moduleKey: null,
        displayOrder: 10,
        actions: [
          o('u-r', 'read', cap('u-r')),
          o('u-c', 'create', cap('u-c')),
          o('u-lock', 'lock', cap('u-lock')),
        ],
      },
      {
        resourceKey: 'core.role',
        nameKey: 'resource.core.role',
        moduleKey: null,
        displayOrder: 20,
        actions: [
          o('r-r', 'read', cap('r-r'), { code: 'core.role.read' }),
          o('r-grant', 'grant', cap('r-grant'), { code: 'core.role.grant' }),
        ],
      },
    ],
  };
}

function vaiTro(version: string, tuy: Partial<VaiTro> = {}): VaiTro {
  return {
    id: 'r1',
    name: 'Kế toán',
    description: null,
    isSystem: false,
    userCount: 2,
    createdAt: null,
    version,
    ...tuy,
  };
}

describe('ChiTietVaiTroStore — trang chi tiết vai trò (Design/Screens/11-vai-tro.md)', () => {
  let service: Mocked<Pick<VaiTroService, 'chiTiet' | 'quyen' | 'luuQuyen'>>;
  let auth: { lamMoiPhien: ReturnType<typeof vi.fn> };
  let toast: ToastService;
  let store: ChiTietVaiTroStore;

  beforeEach(() => {
    service = {
      chiTiet: vi.fn<VaiTroService['chiTiet']>(),
      quyen: vi.fn<VaiTroService['quyen']>(),
      luuQuyen: vi.fn<VaiTroService['luuQuyen']>(),
    };
    auth = { lamMoiPhien: vi.fn().mockResolvedValue(undefined) };
    const translate = {
      instant: (khoa: string) => `[${khoa}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ChiTietVaiTroStore,
        { provide: VaiTroService, useValue: service },
        { provide: AuthService, useValue: auth },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ChiTietVaiTroStore);
    toast = TestBed.inject(ToastService);
  });

  function taiXong(daCap: readonly string[] = ['u-r'], version = 'v1', tuy: Partial<VaiTro> = {}) {
    service.chiTiet.mockReturnValue(of(vaiTro(version, tuy)));
    service.quyen.mockReturnValue(of(quyen(version, daCap)));
    store.tai('r1');
  }

  describe('tải trang — MỘT token cho cả hai lời đọc', () => {
    it('hai lời đọc cùng version → trang giữ token đó; bảng bằng mốc; chưa có thay đổi', () => {
      taiXong(['u-r', 'r-r']);

      expect(store.dangTai()).toBe(false);
      expect(store.version()).toBe('v1');
      expect(store.vaiTro()?.name).toBe('Kế toán');
      expect([...store.value()].sort()).toEqual(['r-r', 'u-r']);
      expect(store.coDoi()).toBe(false);
    });

    it('hai version khác nhau (có lượt ghi xen giữa) → đọc lại CẢ HAI một lần và dùng bản sau', () => {
      service.chiTiet
        .mockReturnValueOnce(of(vaiTro('v1')))
        .mockReturnValueOnce(of(vaiTro('v2', { name: 'Tên mới' })));
      service.quyen.mockReturnValueOnce(of(quyen('v2'))).mockReturnValueOnce(of(quyen('v2')));

      store.tai('r1');

      expect(service.chiTiet).toHaveBeenCalledTimes(2);
      expect(service.quyen).toHaveBeenCalledTimes(2);
      expect(store.version()).toBe('v2');
      expect(store.vaiTro()?.name).toBe('Tên mới');
      expect(store.loiTai()).toBeNull();
    });

    it('vẫn lệch sau lần đọc lại → trạng thái lỗi tải, không ghép tên cũ với token mới', () => {
      service.chiTiet.mockReturnValue(of(vaiTro('v1')));
      service.quyen.mockReturnValue(of(quyen('v2')));

      store.tai('r1');

      expect(service.chiTiet).toHaveBeenCalledTimes(2);
      expect(store.loiTai()).not.toBeNull();
      expect(store.vaiTro()).toBeNull();
      expect(store.dangTai()).toBe(false);
    });

    it('404 CORE.ROLE.NOT_FOUND → khongTimThay, không khối lỗi tải', () => {
      service.chiTiet.mockReturnValue(throwError(() => loiApi('CORE.ROLE.NOT_FOUND')));
      service.quyen.mockReturnValue(throwError(() => loiApi('CORE.ROLE.NOT_FOUND')));

      store.tai('r1');

      expect(store.khongTimThay()).toBe(true);
      expect(store.loiTai()).toBeNull();
    });

    it('lỗi khác → khối lỗi tải kèm câu dịch theo mã; thuLaiTai() khi chưa có dữ liệu tải lần đầu lại', () => {
      service.chiTiet.mockReturnValue(throwError(() => loiApi('CORE.RATE_LIMIT.EXCEEDED')));
      service.quyen.mockReturnValue(of(quyen('v1')));
      store.tai('r1');
      expect(store.loiTai()?.than).toBe('[loi.CORE.RATE_LIMIT.EXCEEDED]');

      service.chiTiet.mockReturnValue(of(vaiTro('v1')));
      store.thuLaiTai();

      expect(store.loiTai()).toBeNull();
      expect(store.vaiTro()).not.toBeNull();
    });
  });

  describe('bảng quyền dẫn xuất', () => {
    it('cột chuẩn theo thứ tự xuất hiện, nhóm Core theo permission.group.core, hàng dựng từ danh mục', () => {
      taiXong();

      expect(store.cot().map((c) => c.key)).toEqual(['read', 'create']);
      expect(store.nhom().map((g) => g.key)).toEqual(['core']);
      expect(store.nhom()[0].rows.map((r) => r.key)).toEqual(['core.user', 'core.role']);
    });

    it('vai trò hệ thống: ô core.role.grant khoá kèm lý do; vai trò thường không', () => {
      taiXong(['r-grant'], 'v1', { isSystem: true });
      const grant = store.nhom()[0].rows[1].extras[0];
      expect(grant.lockedReason).toBe('[vaiTro.quyen.lyDoKhoaHeThong]');

      taiXong(['r-grant'], 'v1', { isSystem: false });
      expect(store.nhom()[0].rows[1].extras[0].lockedReason).toBeUndefined();
    });

    it('nhãn bảng mang tên vai trò', () => {
      taiXong();
      expect(store.nhanBang()).toBe('[vaiTro.quyen.nhanBang]');
    });
  });

  describe('huỷ thay đổi, đếm ô gỡ', () => {
    it('đổi ô → coDoi; huyThayDoi() đưa mọi ô về mốc, không gọi máy chủ', () => {
      taiXong(['u-r']);
      store.value.set(['u-r', 'u-c']);
      expect(store.coDoi()).toBe(true);

      store.huyThayDoi();

      expect(store.coDoi()).toBe(false);
      expect([...store.value()]).toEqual(['u-r']);
      expect(service.luuQuyen).not.toHaveBeenCalled();
    });
  });

  describe('lưu quyền — PUT phủ đủ, token của trang', () => {
    it('không ô nào gỡ → gửi ngay: entries phủ MỌI ô của danh mục, kèm version của trang', () => {
      taiXong(['u-r']);
      service.luuQuyen.mockReturnValue(of('v2'));
      store.value.set(['u-r', 'u-c']);

      store.yeuCauLuu();

      expect(store.choXacNhanGo()).toBeNull();
      const [id, payload] = service.luuQuyen.mock.calls[0];
      expect(id).toBe('r1');
      expect(payload.version).toBe('v1');
      expect(payload.entries).toHaveLength(5);
      expect(payload.entries.filter((e) => e.granted).map((e) => e.permissionId)).toEqual([
        'u-r',
        'u-c',
      ]);
    });

    it('thành công → token = version MỚI của response (không GET lại), mốc = tập vừa gửi, toast, làm mới quyền + menu', () => {
      taiXong(['u-r']);
      service.luuQuyen.mockReturnValue(of('v2'));
      store.value.set(['u-r', 'u-c']);

      store.yeuCauLuu();

      expect(store.version()).toBe('v2');
      expect(store.coDoi()).toBe(false);
      expect(service.chiTiet).toHaveBeenCalledTimes(1);
      expect(toast.danhSach().at(-1)?.summary).toBe('[vaiTro.thongBao.luuQuyenThanhCong]');
      expect(auth.lamMoiPhien).toHaveBeenCalledExactlyOnceWith({ napLaiMenu: true });
      expect(store.nhom()[0].rows[0].cells['create'].baseline).toBe(true);
    });

    it('ô tick thêm trong lúc PUT chạy vẫn là thay đổi chưa lưu sau khi PUT xong', () => {
      taiXong(['u-r']);
      const nguon = new Subject<string>();
      service.luuQuyen.mockReturnValue(nguon);
      store.value.set(['u-r', 'u-c']);
      store.yeuCauLuu();

      store.value.set(['u-r', 'u-c', 'u-lock']);
      nguon.next('v2');
      nguon.complete();

      expect(store.coDoi()).toBe(true);
      expect(store.dangLuu()).toBe(false);
    });

    it('gỡ ít nhất một ô đã cấp → KHÔNG gửi, hỏi xác nhận mang SỐ ô gỡ; huỷ thì giữ nguyên thay đổi, xác nhận thì gửi', () => {
      taiXong(['u-r', 'u-c', 'u-lock']);
      service.luuQuyen.mockReturnValue(of('v2'));
      store.value.set(['u-r']);

      store.yeuCauLuu();
      expect(store.choXacNhanGo()).toBe(2);
      expect(service.luuQuyen).not.toHaveBeenCalled();

      store.huyXacNhanGo();
      expect(store.choXacNhanGo()).toBeNull();
      expect([...store.value()]).toEqual(['u-r']);

      store.yeuCauLuu();
      store.xacNhanGo();
      expect(store.choXacNhanGo()).toBeNull();
      expect(service.luuQuyen).toHaveBeenCalledTimes(1);
    });

    it('bấm lưu hai lần khi lần một chưa xong → chỉ một request', () => {
      taiXong(['u-r']);
      service.luuQuyen.mockReturnValue(new Subject<string>());
      store.value.set(['u-r', 'u-c']);

      store.yeuCauLuu();
      store.yeuCauLuu();

      expect(service.luuQuyen).toHaveBeenCalledTimes(1);
    });

    it('sửa tên xong (thayVaiTro) → lượt lưu quyền kế tiếp dùng token MỚI, không nhận 409', () => {
      taiXong(['u-r']);
      service.luuQuyen.mockReturnValue(of('v3'));
      store.thayVaiTro(vaiTro('v2', { name: 'Tên mới' }));
      store.value.set(['u-r', 'u-c']);

      store.yeuCauLuu();

      expect(service.luuQuyen.mock.calls[0][1].version).toBe('v2');
      expect(store.vaiTro()?.name).toBe('Tên mới');
    });
  });

  describe('lỗi khi lưu', () => {
    beforeEach(() => {
      taiXong(['u-r']);
      store.value.set(['u-r', 'u-c']);
    });

    it('409 CORE.CONCURRENCY.CONFLICT → bật xungDot, GIỮ thay đổi, không tự gửi lại', () => {
      service.luuQuyen.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));

      store.yeuCauLuu();

      expect(store.xungDot()).toBe(true);
      expect(store.loiLuu()).toBeNull();
      expect(service.luuQuyen).toHaveBeenCalledTimes(1);
      expect(store.coDoi()).toBe(true);
    });

    it('422 CORE.PERMISSION.NOT_FOUND → câu lỗi, VÀ tô viền đúng ô của messageParams.PermissionId', () => {
      service.luuQuyen.mockReturnValue(
        throwError(() => loiApi('CORE.PERMISSION.NOT_FOUND', { PermissionId: 'u-c' })),
      );

      store.yeuCauLuu();

      expect(store.loiLuu()).toBe('[loi.CORE.PERMISSION.NOT_FOUND]');
      expect(store.oLoi()).toEqual(['u-c']);
      expect(store.xungDot()).toBe(false);
    });

    it('mã khác (429, ENTRIES_INCOMPLETE…) → câu lỗi của mã, thay đổi giữ, lưu lại được', () => {
      service.luuQuyen.mockReturnValue(throwError(() => loiApi('CORE.RATE_LIMIT.EXCEEDED')));

      store.yeuCauLuu();

      expect(store.loiLuu()).toBe('[loi.CORE.RATE_LIMIT.EXCEEDED]');
      expect(store.coDoi()).toBe(true);
      expect(store.dangLuu()).toBe(false);
    });

    it('lỗi không phải ApiFailureError → câu "không kết nối được"', () => {
      service.luuQuyen.mockReturnValue(throwError(() => new Error('mạng')));

      store.yeuCauLuu();

      expect(store.loiLuu()).toBe('[loi.CORE.CLIENT.NO_CONNECTION]');
    });

    it('lần lưu kế bắt đầu từ sạch: xoá câu lỗi, xung đột và ô viền lỗi của lần trước', () => {
      service.luuQuyen.mockReturnValueOnce(
        throwError(() => loiApi('CORE.PERMISSION.NOT_FOUND', { PermissionId: 'u-c' })),
      );
      store.yeuCauLuu();
      service.luuQuyen.mockReturnValueOnce(new Subject<string>());

      store.yeuCauLuu();

      expect(store.loiLuu()).toBeNull();
      expect(store.oLoi()).toEqual([]);
    });
  });

  describe('Tải lại sau 409 — áp lại ô đã đổi lên dữ liệu mới, không tự lưu', () => {
    it('đọc lại cả hai, ô đã đổi giữ giá trị đích, ô không chạm lấy giá trị máy chủ mới; token mới', () => {
      taiXong(['u-r']);
      store.value.set(['u-r', 'u-c']); // người dùng tick thêm u-c
      service.luuQuyen.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
      store.yeuCauLuu();
      // Người kia đã cấp thêm u-lock và đổi tên.
      service.chiTiet.mockReturnValue(of(vaiTro('v9', { name: 'Tên người khác' })));
      service.quyen.mockReturnValue(of(quyen('v9', ['u-r', 'u-lock'])));

      store.taiLaiSauXungDot();

      expect(store.xungDot()).toBe(false);
      expect(store.dangTaiLai()).toBe(false);
      expect(store.version()).toBe('v9');
      expect(store.vaiTro()?.name).toBe('Tên người khác');
      expect([...store.value()].sort()).toEqual(['u-c', 'u-lock', 'u-r']);
      // u-c vẫn là thay đổi chưa lưu; u-lock là của máy chủ nên không mang dấu "đã đổi".
      expect(store.coDoi()).toBe(true);
      expect(service.luuQuyen).toHaveBeenCalledTimes(1);
    });

    it('đọc lại hỏng → câu lỗi vào khu lỗi lưu, thay đổi giữ nguyên', () => {
      taiXong(['u-r']);
      store.value.set(['u-r', 'u-c']);
      service.chiTiet.mockReturnValue(throwError(() => loiApi('CORE.ROLE.NOT_FOUND')));
      service.quyen.mockReturnValue(throwError(() => loiApi('CORE.ROLE.NOT_FOUND')));

      store.taiLaiSauXungDot();

      expect(store.loiLuu()).toBe('[loi.CORE.ROLE.NOT_FOUND]');
      expect([...store.value()].sort()).toEqual(['u-c', 'u-r']);
    });
  });
});
