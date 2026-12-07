import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { QuestionGroupDto } from '../models/question-group.dto';
import { mapQuestionGroup } from './question-groups.mapper';
import { QuestionGroupsService } from './question-groups.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: QuestionGroupDto = {
  id: 'g1',
  code: 'NCH-01',
  name: 'Vệ sinh vườn',
  description: null,
  isActive: true,
  source: 'ENTERPRISE',
  libraryKey: null,
  createdAt: '2026-11-28T08:20:11+00:00',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: '51027',
};

describe('mapQuestionGroup — card question-groups.md §0', () => {
  it('phần chung và mô tả; trạng thái theo isActive', () => {
    expect(mapQuestionGroup(DTO)).toMatchObject({
      id: 'g1',
      code: 'NCH-01',
      name: 'Vệ sinh vườn',
      description: null,
      status: 'active',
      source: 'enterprise',
      version: '51027',
    });
    expect(mapQuestionGroup({ ...DTO, isActive: false, description: 'x' })).toMatchObject({
      status: 'inactive',
      description: 'x',
    });
  });
});

describe('QuestionGroupsService', () => {
  let service: QuestionGroupsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(QuestionGroupsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() gọi /nong-nghiep/question-groups kèm tìm, lọc, sắp xếp và map bản ghi', () => {
    let kq: unknown;
    service
      .list({
        page: 1,
        pageSize: 20,
        sortBy: 'code',
        searchText: 'vệ',
        filters: { isActive: 'true' },
      })
      .subscribe((r) => (kq = r));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/question-groups');
    expect(req.request.params.get('searchText')).toBe('vệ');
    expect(req.request.params.get('isActive')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect((kq as { items: { code: string }[] }).items[0].code).toBe('NCH-01');
  });

  it('create, update, delete đi đúng phương thức và đường dẫn; không có xuất, không nhập tệp', () => {
    service.create({ code: 'a' }).subscribe();
    httpMock
      .expectOne({ method: 'POST', url: '/nong-nghiep/question-groups' })
      .flush(ok({ id: 'x' }));
    service.update('g1', { version: '1' }).subscribe();
    httpMock.expectOne({ method: 'PUT', url: '/nong-nghiep/question-groups/g1' }).flush(ok(null));
    service.delete('g1').subscribe();
    httpMock
      .expectOne({ method: 'DELETE', url: '/nong-nghiep/question-groups/g1' })
      .flush(ok(null));
    expect(service.importSource()).toBeNull();
    expect((service as { export?: unknown }).export).toBeUndefined();
  });
});
