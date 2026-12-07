import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { HouseholdDto, HouseholdPayload } from '../models/household.dto';
import { mapHousehold, toHouseholdPayload } from './households.mapper';
import { HouseholdsService } from './households.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: HouseholdDto = {
  id: 'h1',
  code: 'NH-0001',
  name: 'Trần Văn A',
  phone: '0912345678',
  email: null,
  gender: 'MALE',
  dateOfBirth: '1980-05-01',
  idNumber: null,
  idIssuePlace: null,
  idIssueDate: null,
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau',
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: null,
    inCatalog: true,
  },
  userId: 'u1',
  userName: 'tva',
  userFullName: 'Trần Văn A',
  isActive: true,
  plotCount: 2,
  totalAreaHa: 3.5,
  productionCapacity: null,
  version: '4',
};

describe('mapHousehold — hình dạng theo spec nghiệp vụ nong-ho', () => {
  it('giới tính hạ chữ thường; tài khoản gộp từ ba field phẳng; hộ không nhóm giữ null', () => {
    expect(mapHousehold(DTO)).toMatchObject({
      gender: 'male',
      account: { userId: 'u1', userName: 'tva', fullName: 'Trần Văn A' },
      status: 'active',
      plotCount: 2,
    });
    expect(
      mapHousehold({ ...DTO, gender: null, userId: null, productionGroupId: null }),
    ).toMatchObject({
      gender: null,
      account: null,
      productionGroupId: null,
    });
  });
});

describe('toHouseholdPayload', () => {
  const form = {
    code: ' NH-0002 ',
    name: ' Lê Văn Lý ',
    phone: '',
    email: '  ',
    gender: 'female',
    dateOfBirth: '',
    idNumber: ' 0123 ',
    idIssuePlace: '',
    idIssueDate: null,
    productionGroupId: 'g1',
    address: { provinceCode: '80', wardCode: '28165', addressDetail: '' },
    userId: null,
    isActive: true,
  };

  it('chữ trống thành null, giới tính đi lên dây viết hoa, địa chỉ chỉ mang mã', () => {
    expect(toHouseholdPayload(form)).toMatchObject({
      code: 'NH-0002',
      name: 'Lê Văn Lý',
      phone: null,
      email: null,
      gender: 'FEMALE',
      dateOfBirth: null,
      idNumber: '0123',
      idIssuePlace: null,
      productionGroupId: 'g1',
      provinceCode: '80',
      wardCode: '28165',
      addressDetail: null,
      userId: null,
    });
  });
});

describe('HouseholdsService', () => {
  let service: HouseholdsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(HouseholdsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() gửi bộ lọc productionGroupId của tab nhóm như tham số rời', () => {
    service.list({ page: 1, pageSize: 20, filters: { productionGroupId: 'g1' } }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/households');
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('setActive(): đọc bản mới nhất rồi PUT đủ thân với isActive đổi', () => {
    service.setActive('h1', false).subscribe();
    httpMock.expectOne('/nong-nghiep/households/h1').flush(ok(DTO));
    const put = httpMock.expectOne((r) => r.method === 'PUT');
    const body = put.request.body as HouseholdPayload;
    expect(body).toMatchObject({ isActive: false, version: '4', code: 'NH-0001', userId: 'u1' });
    put.flush(ok(null));
  });

  it('removeFromGroup(): POST …/h1/remove-from-group ngay, không thân (card §6)', () => {
    service.removeFromGroup('h1').subscribe();
    const post = httpMock.expectOne('/nong-nghiep/households/h1/remove-from-group');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toBeNull();
    post.flush(ok(null));
  });

  it('accountCandidates(): GET account-candidates với search và excludeHouseholdId, map ra ứng viên', () => {
    let items: unknown;
    service.accountCandidates('xuan', 'h1').subscribe((i) => (items = i));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/households/account-candidates');
    expect(req.request.params.get('search')).toBe('xuan');
    expect(req.request.params.get('excludeHouseholdId')).toBe('h1');
    req.flush(ok([{ userId: 'u1', userName: 'xuan.nt', fullName: null }]));
    expect(items).toEqual([{ userId: 'u1', userName: 'xuan.nt', fullName: '' }]);
  });

  it('xuất đọc `…/households/export` với format=xlsx và bộ lọc đang xem', () => {
    service.export({ searchText: 'xuân', filters: { productionGroupId: 'g1' } }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/households/export');
    expect(req.request.params.get('format')).toBe('xlsx');
    expect(req.request.params.get('productionGroupId')).toBe('g1');
    expect(req.request.params.get('searchText')).toBe('xuân');
    req.flush(new Blob());
  });
});
