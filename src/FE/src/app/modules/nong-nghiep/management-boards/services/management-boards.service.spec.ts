import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { BoardMemberDto } from '../models/management-board.dto';
import { mapBoardMember, toBoardPayload, toBoardUpdatePayload } from './management-boards.mapper';
import { ManagementBoardsService } from './management-boards.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: BoardMemberDto = {
  id: 'b1',
  productionGroupId: 'g1',
  householdId: 'h1',
  householdName: 'Nguyễn Thị Xuân',
  roleType: 'Trưởng ban',
  roleName: 'Nhóm trưởng',
  version: '2',
};

describe('ban quản lý — mapper và thân ghi (card management-boards.md §5, §6)', () => {
  it('map các field của dòng thành viên', () => {
    expect(mapBoardMember(DTO)).toEqual({ ...DTO });
  });

  it('POST mang đủ bốn field, chữ vai trò cắt khoảng trắng hai đầu, không version', () => {
    const body = toBoardPayload({
      productionGroupId: 'g1',
      householdId: 'h1',
      roleType: ' Ban ',
      roleName: ' Phó ',
    });
    expect(body).toEqual({
      productionGroupId: 'g1',
      householdId: 'h1',
      roleType: 'Ban',
      roleName: 'Phó',
    });
  });

  it('PUT CHỈ đổi vai trò: hai ô chữ và version, không mang id nông hộ hay nhóm', () => {
    expect(toBoardUpdatePayload({ roleType: ' Ban ', roleName: ' Phó ' }, '5')).toEqual({
      roleType: 'Ban',
      roleName: 'Phó',
      version: '5',
    });
  });
});

describe('ManagementBoardsService', () => {
  let service: ManagementBoardsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ManagementBoardsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() lọc theo nhóm; ghi và gỡ đi cùng đường dẫn `management-boards`', () => {
    service.list({ page: 1, pageSize: 20, filters: { productionGroupId: 'g1' } }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/management-boards');
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));

    service
      .create(
        toBoardPayload({
          productionGroupId: 'g1',
          householdId: 'h1',
          roleType: 'A',
          roleName: 'B',
        }),
      )
      .subscribe();
    const post = httpMock.expectOne('/nong-nghiep/management-boards');
    expect(post.request.method).toBe('POST');
    post.flush(ok({ id: 'b2' }));
    service.update('b1', toBoardUpdatePayload({ roleType: 'A', roleName: 'B' }, '2')).subscribe();
    const put = httpMock.expectOne('/nong-nghiep/management-boards/b1');
    expect(put.request.method).toBe('PUT');
    put.flush(ok(null));
    service.delete('b1').subscribe();
    const del = httpMock.expectOne('/nong-nghiep/management-boards/b1');
    expect(del.request.method).toBe('DELETE');
    del.flush(ok(null));
  });

  it('roleNames(): GET role-names của nhóm — nạp ô lọc Vai trò', () => {
    let names: unknown;
    service.roleNames('g1').subscribe((n) => (names = n));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/management-boards/role-names');
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    req.flush(ok(['Nhóm trưởng', 'Phó nhóm']));
    expect(names).toEqual(['Nhóm trưởng', 'Phó nhóm']);
  });

  it('householdCandidates(): GET household-candidates của nhóm kèm ô tìm, map ra id, mã, tên', () => {
    let items: unknown;
    service.householdCandidates('g1', 'xuân').subscribe((i) => (items = i));
    const req = httpMock.expectOne(
      (r) => r.url === '/nong-nghiep/management-boards/household-candidates',
    );
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    expect(req.request.params.get('searchText')).toBe('xuân');
    req.flush(ok([{ householdId: 'h1', householdCode: 'NH-1', householdName: 'Nguyễn Thị Xuân' }]));
    expect(items).toEqual([{ id: 'h1', code: 'NH-1', name: 'Nguyễn Thị Xuân' }]);
  });
});
