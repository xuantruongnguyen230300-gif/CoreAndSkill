import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NguoiDungService } from './nguoi-dung.service';
import { NguoiDungDto } from '../models/nguoi-dung.dto';
import { MAN_TU_HIEN_LOI, CO_TAC_DUNG_PHU } from '../../../../core/http/api-result.model';

const DTO: NguoiDungDto = {
  id: 'u1',
  userName: 'an.nv',
  email: 'an.nv@vd.vn',
  fullName: 'Nguyễn Văn An',
  roles: [{ id: 'r1', name: 'Quản trị hệ thống', isSystem: true }],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: '2026-09-01T03:12:45.120Z',
  version: 'v1',
};

describe('NguoiDungService', () => {
  let service: NguoiDungService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(NguoiDungService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('danhSach() bóc envelope, map DTO → model', () => {
    let ketQua: unknown;
    service.danhSach({ page: 1, pageSize: 20 }).subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/core/users');
    req.flush({
      success: true,
      data: { items: [DTO], page: 1, pageSize: 20, totalCount: 1 },
      error: null,
      traceId: 't',
    });

    expect(ketQua).toStrictEqual({
      items: [
        {
          id: 'u1',
          userName: 'an.nv',
          email: 'an.nv@vd.vn',
          fullName: 'Nguyễn Văn An',
          roles: [{ id: 'r1', name: 'Quản trị hệ thống', isSystem: true }],
          isLocked: false,
          lockoutEnd: null,
          lockedByAdmin: false,
          mustChangePassword: false,
          hasPermissionBypass: false,
          createdAt: new Date(DTO.createdAt as string),
          version: 'v1',
        },
      ],
      page: 1,
      pageSize: 20,
      totalCount: 1,
    });
  });

  it('chiTiet() tắt toast mặc định', () => {
    service.chiTiet('u1').subscribe();
    const req = httpMock.expectOne('/core/users/u1');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: DTO, error: null, traceId: 't' });
  });

  it('tao() gửi POST với đúng payload', () => {
    service
      .tao({
        userName: 'binh.tv',
        email: 'binh.tv@vd.vn',
        fullName: 'Trần Văn Bình',
        tempPassword: 'Abc12345',
        roleIds: [],
      })
      .subscribe();
    const req = httpMock.expectOne('/core/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({
      userName: 'binh.tv',
      email: 'binh.tv@vd.vn',
      fullName: 'Trần Văn Bình',
      tempPassword: 'Abc12345',
      roleIds: [],
    });
    req.flush({ success: true, data: { id: 'u2' }, error: null, traceId: 't' });
  });

  it('suaThongTin() gửi PUT không mang userName, mang TOÀN BỘ tập vai trò đích (users.md §6)', () => {
    service
      .suaThongTin('u1', {
        email: 'moi@vd.vn',
        fullName: 'Tên mới',
        roleIds: ['r1', 'r2'],
        version: 'v1',
      })
      .subscribe();
    const req = httpMock.expectOne('/core/users/u1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual({
      email: 'moi@vd.vn',
      fullName: 'Tên mới',
      roleIds: ['r1', 'r2'],
      version: 'v1',
    });
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });

  it('buocDangXuat() gửi POST /revoke-sessions không thân, không version, mang MAN_TU_HIEN_LOI (users.md §14)', () => {
    service.buocDangXuat('u1').subscribe();
    const req = httpMock.expectOne('/core/users/u1/revoke-sessions');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });

  it('theoVaiTro() gọi GET /users?roleId=&page=&pageSize=, map DTO → model, mang MAN_TU_HIEN_LOI', () => {
    let ketQua: { items: readonly { hasPermissionBypass: boolean }[] } | undefined;
    service.theoVaiTro('r9', 2, 50).subscribe((d) => (ketQua = d));
    const req = httpMock.expectOne(
      (r) => r.url === '/core/users' && r.params.get('roleId') === 'r9',
    );
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('50');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: { items: [DTO], page: 2, pageSize: 50, totalCount: 51 },
      error: null,
      traceId: 't',
    });
    expect(ketQua?.items[0].hasPermissionBypass).toBe(false);
  });

  it('khoa() gửi POST kèm version của bản ghi đích', () => {
    service.khoa('u1', { version: 'v1' }).subscribe();
    const req = httpMock.expectOne('/core/users/u1/lock');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ version: 'v1' });
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });

  it('moKhoa() gửi POST kèm version', () => {
    service.moKhoa('u1', { version: 'v1' }).subscribe();
    const req = httpMock.expectOne('/core/users/u1/unlock');
    expect(req.request.method).toBe('POST');
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });

  it('datLaiMatKhau() gửi POST với tempPassword và version', () => {
    service.datLaiMatKhau('u1', { tempPassword: 'Xyz98765', version: 'v1' }).subscribe();
    const req = httpMock.expectOne('/core/users/u1/reset-password');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ tempPassword: 'Xyz98765', version: 'v1' });
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });

  it('xoa() gửi DELETE không thân tới /core/users/{id}, mang MAN_TU_HIEN_LOI (lỗi hiện trong hộp xác nhận)', () => {
    let xong = false;
    service.xoa('u1').subscribe(() => (xong = true));
    const req = httpMock.expectOne('/core/users/u1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.body).toBeNull();
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: null, error: null, traceId: 't' });
    expect(xong).toBe(true);
  });

  describe('hàng loạt — users.md §13', () => {
    const KET_QUA = {
      success: true,
      data: {
        succeeded: 2,
        failedCount: 0,
        items: [
          { id: 'u1', error: null },
          { id: 'u2', error: null },
        ],
      },
      error: null,
      traceId: 't',
    };

    it('khoaHangLoat() POST bulk-lock { items } mang version từng mục; KHÔNG tắt hộp lỗi của interceptor', () => {
      service
        .khoaHangLoat([
          { id: 'u1', version: 'v1' },
          { id: 'u2', version: 'v2' },
        ])
        .subscribe();
      const req = httpMock.expectOne('/core/users/bulk-lock');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toStrictEqual({
        items: [
          { id: 'u1', version: 'v1' },
          { id: 'u2', version: 'v2' },
        ],
      });
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
      req.flush(KET_QUA);
    });

    it('moKhoaHangLoat() POST bulk-unlock', () => {
      service.moKhoaHangLoat([{ id: 'u1', version: 'v1' }]).subscribe();
      const req = httpMock.expectOne('/core/users/bulk-unlock');
      expect(req.request.method).toBe('POST');
      req.flush(KET_QUA);
    });

    it('xoaHangLoat() POST bulk-delete, mục KHÔNG mang version; kết quả đọc qua chỗ dùng chung (failedCount)', () => {
      let loai: string | undefined;
      service.xoaHangLoat(['u1', 'u2']).subscribe((k) => (loai = k.loai));
      const req = httpMock.expectOne('/core/users/bulk-delete');
      expect(req.request.body).toStrictEqual({ items: [{ id: 'u1' }, { id: 'u2' }] });
      req.flush(KET_QUA);
      expect(loai).toBe('het');
    });
  });

  describe('xuat() — users.md §12, fe-api-client.md §6.4', () => {
    const TRUY_VAN = {
      page: 3,
      pageSize: 50,
      searchText: 'an',
      sortBy: 'fullName',
      sortDescending: true,
      filters: { roleId: 'r1', status: 'locked' },
    };

    it('GET /core/users/export: cùng bộ lọc, tìm, sắp xếp với danh sách; KHÔNG page, pageSize; format=xlsx', () => {
      service.xuat(TRUY_VAN, ['userName']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.method).toBe('GET');
      const p = req.request.params;
      expect(p.get('searchText')).toBe('an');
      expect(p.get('sortBy')).toBe('fullName');
      expect(p.get('sortDescending')).toBe('true');
      expect(p.get('roleId')).toBe('r1');
      expect(p.get('status')).toBe('locked');
      expect(p.get('format')).toBe('xlsx');
      expect(p.has('page')).toBe(false);
      expect(p.has('pageSize')).toBe(false);
      req.flush(new Blob(['x']));
    });

    it('columns lặp khoá, ĐÚNG thứ tự truyền vào', () => {
      service.xuat({ page: 1, pageSize: 20 }, ['status', 'userName', 'roles']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.params.getAll('columns')).toStrictEqual(['status', 'userName', 'roles']);
      req.flush(new Blob(['x']));
    });

    it('thân là blob, quan sát cả phản hồi (để đọc Content-Disposition)', () => {
      service.xuat({ page: 1, pageSize: 20 }, ['userName']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.responseType).toBe('blob');
      req.flush(new Blob(['x']));
    });

    it('mang dấu tác dụng phụ (để gắn X-XSRF-TOKEN) và KHÔNG tắt toast lỗi', () => {
      service.xuat({ page: 1, pageSize: 20 }, ['userName']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.context.get(CO_TAC_DUNG_PHU)).toBe(true);
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
      req.flush(new Blob(['x']));
    });

    it('bỏ tham số trống: không gửi searchText rỗng, không gửi bộ lọc rỗng', () => {
      service
        .xuat(
          { page: 1, pageSize: 20, searchText: '', filters: { roleId: '', status: 'active' } },
          ['userName'],
        )
        .subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.params.has('searchText')).toBe(false);
      expect(req.request.params.has('roleId')).toBe(false);
      expect(req.request.params.get('status')).toBe('active');
      req.flush(new Blob(['x']));
    });

    it('không có cột nào truyền vào → KHÔNG gửi columns (BE hiểu là đủ cột theo thứ tự mặc định)', () => {
      service.xuat({ page: 1, pageSize: 20 }, []).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.params.has('columns')).toBe(false);
      req.flush(new Blob(['x']));
    });

    it('có ids (dòng đã chọn): ids lặp khoá đúng thứ tự, KHÔNG searchText, roleId, status; sắp xếp, cột, format vẫn đi', () => {
      service.xuat(TRUY_VAN, ['userName'], ['u2', 'u1']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      const p = req.request.params;
      expect(p.getAll('ids')).toStrictEqual(['u2', 'u1']);
      expect([...p.keys()].sort()).toStrictEqual(
        ['columns', 'format', 'ids', 'sortBy', 'sortDescending'].sort(),
      );
      req.flush(new Blob(['x']));
    });

    it('chỉ gửi đúng tập khoá của hợp đồng khi không có ids — không ids, không page, không pageSize', () => {
      service.xuat(TRUY_VAN, ['userName', 'email']).subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect([...req.request.params.keys()].sort()).toStrictEqual(
        ['columns', 'format', 'roleId', 'searchText', 'sortBy', 'sortDescending', 'status'].sort(),
      );
      req.flush(new Blob(['x']));
    });

    it('sortDescending=false vẫn được gửi khi có sắp xếp (không bị coi là giá trị trống)', () => {
      service
        .xuat({ page: 1, pageSize: 20, sortBy: 'userName', sortDescending: false }, ['userName'])
        .subscribe();
      const req = httpMock.expectOne((r) => r.url === '/core/users/export');
      expect(req.request.params.get('sortDescending')).toBe('false');
      req.flush(new Blob(['x']));
    });
  });
});
