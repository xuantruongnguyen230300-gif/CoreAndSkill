import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { ProductionGroupPayload } from '../models/production-group.dto';
import { ProductionGroupFormStore } from './production-group-form.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: unknown[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

describe('ProductionGroupFormStore — form Thêm nhóm sản xuất (spec màn 49, NSX-BR-01…12)', () => {
  let store: ProductionGroupFormStore;
  let http: HttpTestingController;

  /** Trả lời mọi lời gọi nạp danh mục đang chờ: tỉnh lỗi (ô vẫn dùng được), loài và sản phẩm theo bảng. */
  function settle(): void {
    for (const req of http.match(() => true)) {
      const url = req.request.url;
      if (url === '/nong-nghiep/crop-species') {
        req.flush(page([{ id: 's1', name: 'Tía tô', isActive: true }]));
      } else if (url === '/nong-nghiep/agri-products') {
        req.flush(page([{ id: 'p1', name: 'Tía tô tươi', isActive: true }]));
      } else if (req.request.method === 'POST') {
        req.flush(ok({ id: 'g-new' }));
      } else {
        req.flush(null, { status: 500, statusText: 'x' });
      }
    }
  }

  beforeEach(() => {
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductionGroupFormStore,
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ProductionGroupFormStore);
    http = TestBed.inject(HttpTestingController);
    store.init(null);
    settle();
  });

  it('mở trang Thêm: form trống, Lĩnh vực chọn sẵn Trồng trọt, hai ô Công khai, Hoạt động tick sẵn', () => {
    const v = store.form.getRawValue();
    expect(v.field).toBe('CROP');
    expect(v.isPublic).toBe(true);
    expect(v.isActive).toBe(true);
    expect(store.form.invalid).toBe(true);
    expect(store.isEdit()).toBe(false);
  });

  it('Sản phẩm chính khoá tới khi chọn loài; chọn loài thì mở ô và nạp sản phẩm của loài; đổi loài xoá sản phẩm (K7)', () => {
    const c = store.form.controls;
    expect(store.productsDisabled()).toBe(true);
    expect(c.mainProductId.disabled).toBe(true);

    c.cropSpeciesId.markAsDirty();
    c.cropSpeciesId.setValue('s1');
    settle();
    expect(store.productsDisabled()).toBe(false);
    expect(c.mainProductId.enabled).toBe(true);
    expect(store.productOptions().map((o) => o.key)).toEqual(['p1']);

    c.mainProductId.setValue('p1');
    c.cropSpeciesId.setValue('s2');
    settle();
    expect(c.mainProductId.value).toBeNull();
  });

  it('Kinh độ, Vĩ độ: số trong khoảng mới hợp lệ; chấp nhận dấu phẩy thập phân; ngoài khoảng là câu của màn', () => {
    const c = store.form.controls;
    c.longitude.setValue('200');
    c.latitude.setValue('abc');
    c.longitude.markAsTouched();
    c.latitude.markAsTouched();
    expect(store.errors().longitude).toBe('nongNghiep.productionGroups.validation.longitude');
    expect(store.errors().latitude).toBe('nongNghiep.productionGroups.validation.latitude');
    c.longitude.setValue('106,1');
    c.latitude.setValue('11.3');
    expect(c.longitude.valid).toBe(true);
    expect(c.latitude.valid).toBe(true);
  });

  it('địa chỉ chi tiết BẮT BUỘC ở nhóm (NSX-BR-11), khác nông hộ và vườn', () => {
    expect(store.form.controls.addressDetail.hasError('required')).toBe(true);
    store.form.controls.addressDetail.setValue('Ấp Trong');
    expect(store.form.controls.addressDetail.valid).toBe(true);
  });

  it('save() không hợp lệ: không gửi gì, tăng failedSubmits để trang đưa focus về ô sai', () => {
    const done = vi.fn();
    store.save(done);
    expect(store.failedSubmits()).toBe(1);
    expect(done).not.toHaveBeenCalled();
    expect(http.match(() => true)).toHaveLength(0);
  });

  it('save() hợp lệ: POST thân phẳng với địa chỉ chỉ mang mã, kinh vĩ độ là số; xong gọi done với id mới', () => {
    const c = store.form.controls;
    c.code.setValue('NSX-PL20');
    c.name.setValue('Nhóm SX Rau mầm');
    c.standard.setValue('VIETGAP');
    c.cropSpeciesId.markAsDirty();
    c.cropSpeciesId.setValue('s1');
    settle();
    c.mainProductId.setValue('p1');
    c.provinceCode.setValue('80');
    c.wardCode.enable();
    c.wardCode.setValue('28165');
    c.addressDetail.setValue('Ấp Trong');
    c.longitude.setValue('106,1');
    c.latitude.setValue('11.3');
    expect(store.form.valid).toBe(true);

    const done = vi.fn();
    store.save(done);
    const post = http.expectOne((r) => r.method === 'POST');
    const body = post.request.body as ProductionGroupPayload;
    expect(body).toMatchObject({
      code: 'NSX-PL20',
      field: 'CROP',
      standard: 'VIETGAP',
      cropSpeciesId: 's1',
      mainProductId: 'p1',
      isPublic: true,
      provinceCode: '80',
      wardCode: '28165',
      addressDetail: 'Ấp Trong',
      longitude: 106.1,
      latitude: 11.3,
    });
    post.flush(ok({ id: 'g-new' }));
    expect(done).toHaveBeenCalledWith({ id: 'g-new', created: true });
    settle();
  });
});
