import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { CropGroupDto } from '../models/crop-group.dto';
import { mapCropGroup } from './crop-groups.mapper';
import { CropGroupsService } from './crop-groups.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: CropGroupDto = {
  id: 'g1',
  code: 'TT01.02',
  name: 'Cây rau',
  field: 'CROP',
  yieldUnit: 'tan',
  baseUnit: 'ha',
  description: null,
  isActive: true,
  source: 'INHERITED',
  libraryKey: 'crop-group.tt01.02',
  createdAt: '2026-11-28T08:20:11+00:00',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: '51027',
};

describe('mapCropGroup — tên trường theo card crop-groups.md §1', () => {
  it('phần chung (nguồn, trạng thái) và bốn field riêng; lĩnh vực hạ chữ thường để ghép khoá dịch', () => {
    expect(mapCropGroup(DTO)).toMatchObject({
      id: 'g1',
      code: 'TT01.02',
      name: 'Cây rau',
      source: 'inherited',
      status: 'active',
      libraryKey: 'crop-group.tt01.02',
      version: '51027',
      field: 'crop',
      yieldUnit: 'tan',
      baseUnit: 'ha',
      description: null,
    });
    expect(mapCropGroup({ ...DTO, isActive: false, source: 'ENTERPRISE' })).toMatchObject({
      status: 'inactive',
      source: 'enterprise',
    });
  });
});

describe('CropGroupsService', () => {
  let service: CropGroupsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CropGroupsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() và get() đọc `nong-nghiep/crop-groups` và map bản ghi', () => {
    let trang: unknown;
    let mot: unknown;
    service.list({ page: 1, pageSize: 20 }).subscribe((d) => (trang = d));
    httpMock
      .expectOne((r) => r.url === '/nong-nghiep/crop-groups')
      .flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    service.get('g1').subscribe((d) => (mot = d));
    httpMock.expectOne('/nong-nghiep/crop-groups/g1').flush(ok(DTO));

    expect((trang as { items: { field: string }[] }).items[0].field).toBe('crop');
    expect((mot as { id: string }).id).toBe('g1');
  });

  it('ghi, xoá, xuất đi cùng đường dẫn tài nguyên', () => {
    // Mỗi lời gọi được trả lời ngay: để treo thì `timeout(TIMEOUT_MAC_DINH)` còn chạy đồng hồ thật và nổ sau 30 s ở ca khác.
    service.create({ code: 'A' }).subscribe();
    const post = httpMock.expectOne('/nong-nghiep/crop-groups');
    expect(post.request.method).toBe('POST');
    post.flush(ok({ id: 'g2' }));
    service.update('g1', { code: 'A', version: 'v' }).subscribe();
    const put = httpMock.expectOne('/nong-nghiep/crop-groups/g1');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    service.delete('g1').subscribe();
    const del = httpMock.expectOne('/nong-nghiep/crop-groups/g1');
    expect(del.request.method).toBe('DELETE');
    del.flush(ok(null));
    service.export({}).subscribe();
    const xuat = httpMock.expectOne((r) => r.url === '/nong-nghiep/crop-groups/export');
    expect(xuat).toBeTruthy();
    xuat.flush(new Blob());
  });

  it('KHÔNG có nhập tệp: nguồn nhập là null (card không khai endpoint import)', () => {
    expect(service.importSource()).toBeNull();
  });
});
