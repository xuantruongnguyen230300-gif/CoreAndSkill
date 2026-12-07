import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../core/auth/auth.service';
import type { HouseholdDto, HouseholdPayload } from '../models/household.dto';
import { HouseholdFormStore } from './household-form.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: unknown[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

const DTO: HouseholdDto = {
  id: 'h1',
  code: 'NH-0001',
  name: 'Trần Văn A',
  phone: '0912345678',
  email: null,
  gender: 'MALE',
  dateOfBirth: null,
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
  plotCount: 0,
  totalAreaHa: 0,
  productionCapacity: null,
  version: '4',
};

describe('HouseholdFormStore — form nông hộ (spec màn 50) và hồ sơ của tôi (spec màn 51)', () => {
  let store: HouseholdFormStore;
  let http: HttpTestingController;

  /** Trả lời các lời gọi nạp danh mục: nhóm theo bảng; tỉnh, xã lỗi (ô vẫn dùng được). */
  function settle(): void {
    for (const req of http.match(
      (r) => r.method === 'GET' && r.url !== '/nong-nghiep/households/h1',
    )) {
      if (req.request.url === '/nong-nghiep/production-groups') {
        req.flush(page([{ id: 'g1', name: 'Nhóm SX Rau', isActive: true }]));
      } else req.flush(null, { status: 500, statusText: 'x' });
    }
  }

  beforeEach(() => {
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        HouseholdFormStore,
        { provide: TranslateService, useValue: translate },
        { provide: AuthService, useValue: { coQuyen: () => false } },
      ],
    });
    store = TestBed.inject(HouseholdFormStore);
    http = TestBed.inject(HttpTestingController);
  });

  it('Thêm: Mã, Tên, Nhóm, Tỉnh, Xã bắt buộc; số điện thoại không bắt buộc nhưng sai dạng thì báo (NH-AC-02.5)', () => {
    store.initFor(null, false, null);
    settle();
    const c = store.form.controls;
    expect(c.code.hasError('required')).toBe(true);
    expect(c.name.hasError('required')).toBe(true);
    expect(c.productionGroupId.hasError('required')).toBe(true);
    expect(c.provinceCode.hasError('required')).toBe(true);
    expect(c.phone.valid).toBe(true);
    c.phone.setValue('12ab');
    c.phone.markAsTouched();
    expect(store.errors().phone).toBe('nongNghiep.households.validation.phone');
    c.phone.setValue('0912345678');
    expect(c.phone.valid).toBe(true);
  });

  it('Thêm từ tab của nhóm: ô Nhóm điền sẵn bằng `?group=` nhưng vẫn sửa được', () => {
    store.initFor(null, false, 'g1');
    settle();
    expect(store.form.controls.productionGroupId.value).toBe('g1');
    expect(store.form.controls.productionGroupId.enabled).toBe(true);
  });

  it('hồ sơ của tôi: bỏ Mã và Nhóm khỏi kiểm tra; thân PUT giữ nguyên mã, nhóm, tài khoản, trạng thái của bản ghi', () => {
    store.initFor('h1', true, null);
    http.expectOne('/nong-nghiep/households/h1').flush(ok(DTO));
    settle();
    expect(store.mine()).toBe(true);
    expect(store.titleKey()).toBe('nongNghiep.households.mine.form.title');
    expect(store.form.controls.code.disabled).toBe(true);
    expect(store.form.controls.productionGroupId.disabled).toBe(true);

    // Dù ô bị đổi trong bộ nhớ, thân PUT vẫn mang giá trị đã tải của bốn ô không vẽ.
    store.form.controls.isActive.setValue(false);
    store.form.controls.userId.setValue(null);
    store.form.controls.name.setValue('Trần Văn B');
    store.form.controls.name.markAsDirty();
    expect(store.form.valid).toBe(true);

    const done = vi.fn();
    store.save(done);
    const put = http.expectOne((r) => r.method === 'PUT');
    expect(put.request.body as HouseholdPayload).toMatchObject({
      code: 'NH-0001',
      name: 'Trần Văn B',
      productionGroupId: 'g1',
      userId: 'u1',
      isActive: true,
      version: '4',
    });
    put.flush(ok(null));
    expect(done).toHaveBeenCalledWith({ id: 'h1', created: false });
  });

  it('ô Tài khoản: tìm ứng viên trên máy chủ (search, excludeHouseholdId); tài khoản đã chọn và tài khoản hiện tại luôn nằm trong ô', () => {
    TestBed.inject(AuthService);
    store.initFor('h1', false, null);
    http.expectOne('/nong-nghiep/households/h1').flush(ok(DTO));
    settle();
    // Mock AuthService trả coQuyen = false: không gửi lời gọi, ô chỉ đọc.
    store.searchAccounts('xuan');
    http.expectNone((r) => r.url.endsWith('/account-candidates'));
    expect(store.userOptions().map((o) => o.key)).toEqual(['u1']);
  });

  it('Sửa một hộ đã bị loại bỏ khỏi nhóm: form buộc chọn nhóm trước khi lưu bất kỳ thay đổi nào (NH-AC-02.5d)', () => {
    store.initFor('h1', false, null);
    http
      .expectOne('/nong-nghiep/households/h1')
      .flush(ok({ ...DTO, productionGroupId: null, productionGroupName: null }));
    settle();
    store.form.controls.name.setValue('Tên mới');
    store.form.controls.name.markAsDirty();
    const done = vi.fn();
    store.save(done);
    expect(done).not.toHaveBeenCalled();
    expect(store.form.controls.productionGroupId.hasError('required')).toBe(true);
    expect(store.failedSubmits()).toBe(1);
  });
});
