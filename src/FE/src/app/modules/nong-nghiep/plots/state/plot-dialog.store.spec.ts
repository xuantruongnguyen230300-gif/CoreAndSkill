import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { PlotDto, PlotPayload } from '../models/plot.dto';
import { PlotDialogStore } from './plot-dialog.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: unknown[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

const PLOT: PlotDto = {
  id: 'p1',
  code: 'NH-0001.001',
  householdId: 'h1',
  householdName: 'Trần Văn A',
  productionGroupId: 'g1',
  name: 'Vườn rau',
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: null,
    inCatalog: true,
  },
  areaHa: 1.9,
  productionAreaHa: null,
  productionCapacity: 15,
  landTenure: null,
  leaseExpiresOn: null,
  isActive: true,
  version: '3',
};

describe('PlotDialogStore — hộp Thêm / Sửa vườn (spec màn 50; VAC-BR-01…11)', () => {
  let store: PlotDialogStore;
  let http: HttpTestingController;
  const hooks = { saved: vi.fn() };

  function settle(): void {
    for (const req of http.match((r) => r.method === 'GET')) {
      if (req.request.url === '/nong-nghiep/households') {
        req.flush(page([{ id: 'h1', code: 'NH-0001', name: 'Trần Văn A', isActive: true }]));
      } else req.flush(null, { status: 500, statusText: 'x' });
    }
  }

  beforeEach(() => {
    hooks.saved.mockReset();
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        PlotDialogStore,
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(PlotDialogStore);
    http = TestBed.inject(HttpTestingController);
  });

  it('Thêm từ hồ sơ của tôi: nông hộ điền sẵn và chỉ đọc; hộp mở, hộp không có ô Mã vườn (mã do hệ thống cấp)', () => {
    store.openCreate({ householdId: 'h1', lockHousehold: true }, hooks);
    settle();
    expect(store.open()).toBe(true);
    expect(store.form.controls.householdId.value).toBe('h1');
    expect(store.householdReadonly()).toBe(true);
    expect('code' in store.form.controls).toBe(false);
  });

  it('Diện tích: số > 0, tối đa 4 chữ số thập phân; nhận dấu phẩy (VAC-BR-03, VAC-TB-01)', () => {
    store.openCreate({}, hooks);
    settle();
    const area = store.form.controls.areaHa;
    for (const bad of ['', '0', '-1', 'abc', '1,12345']) {
      area.setValue(bad);
      expect(area.valid, bad).toBe(false);
    }
    for (const good of ['1,9', '2', '0.0001']) {
      area.setValue(good);
      expect(area.valid, good).toBe(true);
    }
  });

  it('Năng lực sản xuất là tuỳ chọn, số không âm (VAC-BR-08); diện tích sản xuất không quá diện tích (VAC-BR-09)', () => {
    store.openCreate({}, hooks);
    settle();
    const c = store.form.controls;
    expect(c.productionCapacity.valid).toBe(true);
    c.productionCapacity.setValue('-5');
    expect(c.productionCapacity.valid).toBe(false);
    c.productionCapacity.setValue('15');
    expect(c.productionCapacity.valid).toBe(true);

    c.areaHa.setValue('2');
    c.productionAreaHa.setValue('3');
    expect(c.productionAreaHa.valid).toBe(false);
    c.areaHa.setValue('4'); // đổi diện tích thì kiểm lại ô diện tích sản xuất
    expect(c.productionAreaHa.valid).toBe(true);
  });

  it('Quyền sở hữu: ô hạn hợp đồng thuê chỉ hiện khi hình thức là thuê, và chỉ khi đó mới gửi lên (card gardens.md §0)', () => {
    store.openCreate({}, hooks);
    settle();
    const c = store.form.controls;
    expect(store.showLease()).toBe(false);
    c.landTenure.setValue('Thuê lại');
    expect(store.showLease()).toBe(true);
    c.landTenure.setValue('Đất của hộ');
    expect(store.showLease()).toBe(false);
  });

  it('Diện tích sản xuất phải > 0 và năng lực tối đa 2 chữ số thập phân (card gardens.md §3)', () => {
    store.openCreate({}, hooks);
    settle();
    const c = store.form.controls;
    c.areaHa.setValue('5');
    c.productionAreaHa.setValue('0');
    expect(c.productionAreaHa.valid).toBe(false);
    c.productionAreaHa.setValue('2,5');
    expect(c.productionAreaHa.valid).toBe(true);
    c.productionCapacity.setValue('15,123');
    expect(c.productionCapacity.valid).toBe(false);
    c.productionCapacity.setValue('15,12');
    expect(c.productionCapacity.valid).toBe(true);
  });

  it('Sửa: nông hộ chỉ đọc, không đổi chủ vườn; thân PUT mang version và id nông hộ cũ', () => {
    store.openEdit(
      {
        id: PLOT.id,
        code: PLOT.code,
        householdId: PLOT.householdId,
        householdName: PLOT.householdName,
        productionGroupId: PLOT.productionGroupId,
        productionGroupName: null,
        name: PLOT.name,
        address: PLOT.address,
        areaHa: PLOT.areaHa,
        productionAreaHa: null,
        productionCapacity: 15,
        landTenure: null,
        leaseExpiresOn: null,
        status: 'active',
        createdAt: null,
        createdBy: null,
        updatedAt: null,
        updatedBy: null,
        version: PLOT.version,
      },
      hooks,
    );
    settle();
    expect(store.householdReadonly()).toBe(true);
    expect(store.titleKey()).toBe('nongNghiep.plots.form.titleEdit');
    store.form.controls.name.setValue('Vườn rau sạch');
    store.form.controls.name.markAsDirty();
    store.submit();
    const put = http.expectOne((r) => r.method === 'PUT' && r.url === '/nong-nghiep/plots/p1');
    expect(put.request.body as PlotPayload).toMatchObject({
      householdId: 'h1',
      name: 'Vườn rau sạch',
      areaHa: 1.9,
      productionCapacity: 15,
      provinceCode: '80',
      wardCode: '28165',
      version: '3',
    });
    put.flush(ok(null));
    expect(hooks.saved).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
  });
});
