import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import type { PagedList } from '../../../../core/http/paged.model';
import type { NguoiDung } from '../../nguoi-dung/models/nguoi-dung.model';
import { NguoiDungService } from '../../nguoi-dung/services/nguoi-dung.service';
import { ThanhVienVaiTroStore } from './thanh-vien-vai-tro.store';

function nguoiDung(id: string): NguoiDung {
  return {
    id,
    userName: `u-${id}`,
    email: null,
    fullName: `Người ${id}`,
    roles: [],
    isLocked: false,
    lockoutEnd: null,
    lockedByAdmin: false,
    mustChangePassword: false,
    hasPermissionBypass: false,
    createdAt: null,
    version: 'v',
  };
}

function trang(tong: number, ...ids: string[]): PagedList<NguoiDung> {
  return { items: ids.map(nguoiDung), page: 1, pageSize: 20, totalCount: tong };
}

describe('ThanhVienVaiTroStore — khu Người dùng của trang chi tiết vai trò', () => {
  let service: Mocked<Pick<NguoiDungService, 'theoVaiTro'>>;
  let store: ThanhVienVaiTroStore;

  beforeEach(() => {
    service = { theoVaiTro: vi.fn<NguoiDungService['theoVaiTro']>() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ThanhVienVaiTroStore,
        { provide: NguoiDungService, useValue: service },
      ],
    });
    store = TestBed.inject(ThanhVienVaiTroStore);
  });

  it('khoiTao() tải trang 1 cỡ 20 của đúng vai trò; có dòng thì ready', () => {
    service.theoVaiTro.mockReturnValue(of(trang(2, 'a', 'b')));

    store.khoiTao('r1');

    expect(service.theoVaiTro).toHaveBeenCalledExactlyOnceWith('r1', 1, 20);
    expect(store.rows().map((r) => r.id)).toEqual(['a', 'b']);
    expect(store.tong()).toBe(2);
    expect(store.trangThai()).toBe('ready');
  });

  it('lần đầu đang tải là loading-first; các lần sau là loading (giữ dòng cũ)', () => {
    const nguon = new Subject<PagedList<NguoiDung>>();
    service.theoVaiTro.mockReturnValue(nguon);
    store.khoiTao('r1');
    expect(store.trangThai()).toBe('loading-first');

    nguon.next(trang(1, 'a'));
    nguon.complete();
    expect(store.trangThai()).toBe('ready');

    const nguon2 = new Subject<PagedList<NguoiDung>>();
    service.theoVaiTro.mockReturnValue(nguon2);
    store.doiTrang({ page: 2, pageSize: 20 });
    expect(store.trangThai()).toBe('loading');
    expect(store.rows().map((r) => r.id)).toEqual(['a']);
  });

  it('không có ai mang vai trò → empty', () => {
    service.theoVaiTro.mockReturnValue(of(trang(0)));

    store.khoiTao('r1');

    expect(store.trangThai()).toBe('empty');
  });

  it('doiTrang() gửi đúng trang và cỡ trang; trang, cỡ trang chỉ nằm trong store (không URL)', () => {
    service.theoVaiTro.mockReturnValue(of(trang(120, 'a')));
    store.khoiTao('r1');

    store.doiTrang({ page: 3, pageSize: 50 });

    expect(service.theoVaiTro).toHaveBeenLastCalledWith('r1', 3, 50);
    expect(store.page()).toBe(3);
    expect(store.pageSize()).toBe(50);
  });

  it('lỗi → error; thuLai() tải lại đúng truy vấn cũ và về ready', () => {
    service.theoVaiTro.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.khoiTao('r1');
    expect(store.trangThai()).toBe('error');

    service.theoVaiTro.mockReturnValue(of(trang(1, 'a')));
    store.thuLai();

    expect(service.theoVaiTro).toHaveBeenLastCalledWith('r1', 1, 20);
    expect(store.trangThai()).toBe('ready');
  });

  it('đổi trang khi lời tìm cũ còn bay → bỏ kết quả cũ, chỉ nhận kết quả của lời tìm mới nhất', () => {
    const cu = new Subject<PagedList<NguoiDung>>();
    const moi = new Subject<PagedList<NguoiDung>>();
    service.theoVaiTro.mockReturnValueOnce(cu).mockReturnValueOnce(moi);
    store.khoiTao('r1');
    store.doiTrang({ page: 2, pageSize: 20 });

    cu.next(trang(40, 'cu'));
    moi.next(trang(40, 'moi'));

    expect(store.rows().map((r) => r.id)).toEqual(['moi']);
  });
});
