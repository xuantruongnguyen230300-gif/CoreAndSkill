import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { VaiTroService } from './vai-tro.service';
import { VaiTroDto } from '../models/vai-tro.dto';
import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';

const DTO: VaiTroDto = {
  id: 'r1',
  name: 'Quản trị hệ thống',
  description: null,
  isSystem: true,
  userCount: 3,
  createdAt: '2026-09-10T03:12:44.000Z',
  version: '4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34',
};

describe('VaiTroService', () => {
  let service: VaiTroService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(VaiTroService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('danhSach() bóc envelope, map DTO → model, đổi createdAt sang Date', () => {
    let ketQua: unknown;
    service.danhSach({ page: 1, pageSize: 20 }).subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/core/roles');
    req.flush({
      success: true,
      data: { items: [DTO], page: 1, pageSize: 20, totalCount: 1 },
      error: null,
      traceId: 't',
    });

    expect(ketQua).toStrictEqual({
      items: [
        {
          id: 'r1',
          name: 'Quản trị hệ thống',
          description: null,
          isSystem: true,
          userCount: 3,
          createdAt: new Date(DTO.createdAt as string),
          version: '4b1f0c2e-7a3d-4e59-9c86-2d0e5f7a1b34',
        },
      ],
      page: 1,
      pageSize: 20,
      totalCount: 1,
    });
  });

  it('timKiem() gửi searchText và tắt toast mặc định', () => {
    service.timKiem('kt').subscribe();

    const req = httpMock.expectOne(
      (r) => r.url === '/core/roles' && r.params.get('searchText') === 'kt',
    );
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: { items: [], page: 1, pageSize: 20, totalCount: 0 },
      error: null,
      traceId: 't',
    });
  });

  it('tao() gửi POST với đúng payload — tên và mô tả (roles.md §2)', () => {
    service.tao({ name: 'Kế toán trưởng', description: 'Duyệt chứng từ' }).subscribe();
    const req = httpMock.expectOne('/core/roles');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({
      name: 'Kế toán trưởng',
      description: 'Duyệt chứng từ',
    });
    req.flush({ success: true, data: { id: 'r2' }, error: null, traceId: 't' });
  });

  it('demVaiTro() hỏi một dòng và đọc totalCount, tắt toast mặc định', () => {
    let tong: number | undefined;
    service.demVaiTro().subscribe((n) => (tong = n));
    const req = httpMock.expectOne(
      (r) => r.url === '/core/roles' && r.params.get('pageSize') === '1',
    );
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: { items: [], page: 1, pageSize: 1, totalCount: 0 },
      error: null,
      traceId: 't',
    });
    expect(tong).toBe(0);
  });

  it('chiTiet() giữ nguyên chuỗi version (roles.md §5) và tắt toast', () => {
    let ketQua: { version: string } | undefined;
    service.chiTiet('r1').subscribe((d) => (ketQua = d));
    const req = httpMock.expectOne('/core/roles/r1');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: DTO, error: null, traceId: 't' });
    expect(ketQua?.version).toBe(DTO.version);
  });

  it('sua() gửi PUT { name, description, version } và trả vai trò đã đổi mang version MỚI (roles.md §3)', () => {
    let ketQua: unknown;
    service
      .sua('r1', { name: 'Tên mới', description: 'Mô tả mới', version: 'v-cu' })
      .subscribe((d) => (ketQua = d));
    const req = httpMock.expectOne('/core/roles/r1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual({
      name: 'Tên mới',
      description: 'Mô tả mới',
      version: 'v-cu',
    });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: {
        ...DTO,
        name: 'Tên mới',
        description: 'Mô tả mới',
        createdAt: null,
        version: 'v-moi',
      },
      error: null,
      traceId: 't',
    });
    expect(ketQua).toStrictEqual({
      id: 'r1',
      name: 'Tên mới',
      description: 'Mô tả mới',
      isSystem: true,
      userCount: 3,
      createdAt: null,
      version: 'v-moi',
    });
  });

  it('quyen() gọi GET /roles/{id}/permissions, giữ version và mọi ô, tắt toast mặc định (permissions.md §4)', () => {
    let ketQua:
      { version: string; screens: readonly { actions: readonly unknown[] }[] } | undefined;
    service.quyen('r1').subscribe((d) => (ketQua = d));
    const req = httpMock.expectOne('/core/roles/r1/permissions');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: {
        roleId: 'r1',
        version: 'v-1',
        screens: [
          {
            resourceKey: 'core.user',
            nameKey: 'resource.core.user',
            moduleKey: null,
            displayOrder: 10,
            actions: [
              {
                permissionId: 'p1',
                code: 'core.user.read',
                action: 'read',
                nameKey: 'permission.core.user.read',
                isStandard: true,
                granted: false,
              },
            ],
          },
        ],
      },
      error: null,
      traceId: 't',
    });
    expect(ketQua?.version).toBe('v-1');
    expect(ketQua?.screens[0].actions).toHaveLength(1);
  });

  it('luuQuyen() gửi PUT { version, entries } và trả version MỚI (permissions.md §6)', () => {
    let versionMoi: string | undefined;
    const payload = {
      version: 'v-1',
      entries: [
        { permissionId: 'p1', granted: true },
        { permissionId: 'p2', granted: false },
      ],
    };
    service.luuQuyen('r1', payload).subscribe((v) => (versionMoi = v));
    const req = httpMock.expectOne('/core/roles/r1/permissions');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toStrictEqual(payload);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: { version: 'v-2' }, error: null, traceId: 't' });
    expect(versionMoi).toBe('v-2');
  });

  it('xoa() gửi DELETE', () => {
    service.xoa('r1').subscribe();
    const req = httpMock.expectOne('/core/roles/r1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true, data: null, error: null, traceId: 't' });
  });
});
