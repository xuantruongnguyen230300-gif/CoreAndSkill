import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { ToastService } from '../../../../core/toast/toast.service';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { YieldForecastsService } from '../../yield-forecasts/services/yield-forecasts.service';
import type { ProcurementPlan } from '../models/procurement-plan.model';
import { ProcurementPlansService } from '../services/procurement-plans.service';
import { ProcurementPlanFormStore } from './procurement-plan-form.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const PLAN: ProcurementPlan = {
  id: 'k1',
  name: 'Tía tô vụ xuân – KHTM 01/04/2027 – 30/06/2027',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  forecastPeriodId: null,
  forecastPeriodName: 'Kỳ 1',
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: 3,
  note: null,
  status: 'created',
  confirmedAt: null,
  completedAt: null,
  periodCount: 1,
  missingPriceCount: 1,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  periods: [
    {
      id: 'd1',
      name: 'Đợt 1',
      startDate: '2027-04-01',
      endDate: '2027-04-30',
      forecastQuantity: 1000,
      plannedQuantity: null,
      unitPrice: null,
      responsibleUserId: 'u1',
      responsibleName: 'an — Nguyễn An',
    },
  ],
};

/** Form kế hoạch thu mua dựng bằng store thật; chỉ các service gọi máy chủ là giả. */
describe('ProcurementPlanFormStore — spec màn 66, mục Trang form', () => {
  let service: {
    get: Mock;
    create: Mock;
    update: Mock;
    updateNote: Mock;
    confirm: Mock;
    users: Mock;
  };
  let store: ProcurementPlanFormStore;

  function dung(): void {
    service = {
      get: vi.fn().mockReturnValue(of(PLAN)),
      create: vi.fn().mockReturnValue(of({ id: 'k1' })),
      update: vi.fn().mockReturnValue(of(undefined)),
      updateNote: vi.fn().mockReturnValue(of(undefined)),
      confirm: vi.fn().mockReturnValue(of(undefined)),
      users: vi.fn().mockReturnValue(of([])),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ProcurementPlanFormStore,
        { provide: ProcurementPlansService, useValue: service },
        { provide: SeasonsService, useValue: { get: vi.fn().mockReturnValue(of(null)) } },
        {
          provide: YieldForecastsService,
          useValue: { list: vi.fn().mockReturnValue(of({ items: [] })) },
        },
        { provide: LookupOptionsService, useValue: { items: vi.fn().mockReturnValue(of([])) } },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(ProcurementPlanFormStore);
  }

  beforeEach(dung);

  it('ngày kết thúc trước ngày bắt đầu: lỗi dưới ô Ngày kết thúc (KHTM-TB-01)', () => {
    store.init(null);
    const c = store.form.controls;
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-03-01');
    c.endDate.markAsTouched();
    expect(store.errors().endDate).toBe('nongNghiep.procurementPlans.validation.endBeforeStart');
  });

  it('đợt ngoài khoảng kế hoạch: lỗi nêu khoảng; đổi ngày kế hoạch làm đợt ra ngoài thì ô hiện lỗi, không tự xoá giá trị (KHTM-AC-01.5)', () => {
    store.init(null);
    const c = store.form.controls;
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    const row = store.addPeriod();
    row.controls.startDate.setValue('2027-04-10');
    row.controls.endDate.setValue('2027-04-20');
    expect(row.controls.startDate.valid).toBe(true);
    c.endDate.setValue('2027-04-15');
    row.controls.endDate.markAsTouched();
    expect(store.periodError(row, 'endDate')).toBe(
      'nongNghiep.procurementPlans.validation.batchOutOfRange',
    );
    expect(row.controls.endDate.value).toBe('2027-04-20');
  });

  it('đợt được chồng nhau; đơn giá trống vẫn lưu được và được đếm là thiếu giá (KHTM-AC-01.12)', () => {
    store.init(null);
    const a = store.addPeriod();
    const b = store.addPeriod();
    a.controls.unitPrice.setValue('9000');
    expect(store.missingPriceCount()).toBe(1);
    b.controls.unitPrice.setValue('8500.5');
    expect(b.controls.unitPrice.invalid).toBe(true);
    expect(store.hasPeriods).toBe(true);
  });

  it('đơn giá 0 tính là chưa có giá; điền giá > 0 cho mọi đợt thì hết đợt thiếu giá, nút Chốt mở lại (KHTM-BR-07, chốt 2026-12-04)', () => {
    store.init(null);
    const a = store.addPeriod();
    const b = store.addPeriod();
    b.controls.unitPrice.setValue('0');
    expect(store.missingPriceCount()).toBe(2);
    a.controls.unitPrice.setValue('9000');
    expect(store.missingPriceCount()).toBe(1);
    b.controls.unitPrice.setValue('8000');
    expect(store.missingPriceCount()).toBe(0);
  });

  it('Sửa kế hoạch Khởi tạo: nhóm, mùa vụ khoá; lưu gọi PUT với toàn bộ đợt (đợt cũ giữ id)', () => {
    store.init('k1');
    expect(store.form.controls.seasonId.disabled).toBe(true);
    expect(store.locked()).toBe(false);
    store.form.controls.note.setValue('ghi chú mới');
    store.form.controls.note.markAsDirty();
    store.form.markAsDirty();
    const done = vi.fn();
    store.save(done);
    expect(service.update).toHaveBeenCalledTimes(1);
    const [id, payload] = service.update.mock.calls[0] as [string, { periods: { id?: string }[] }];
    expect(id).toBe('k1');
    expect(payload.periods[0]?.id).toBe('d1');
    expect(service.updateNote).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalled();
  });

  it('Sửa kế hoạch Đang tiến hành: chỉ Ghi chú sửa được, lưu qua PUT {id}/note (KHTM-AC-02.1)', () => {
    service.get.mockReturnValue(of({ ...PLAN, status: 'inProgress' }));
    store.init('k1');
    expect(store.locked()).toBe(true);
    expect(store.form.controls.startDate.disabled).toBe(true);
    expect(store.form.controls.periods.disabled).toBe(true);
    expect(store.form.controls.note.enabled).toBe(true);
    store.form.controls.note.setValue('chỉ ghi chú');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(service.updateNote).toHaveBeenCalledWith('k1', 'chỉ ghi chú', 'v1');
    expect(service.update).not.toHaveBeenCalled();
  });

  it('kế hoạch Hoàn thành: store báo closed để trang chuyển về trang xem', () => {
    service.get.mockReturnValue(of({ ...PLAN, status: 'completed' }));
    store.init('k1');
    expect(store.closed()).toBe(true);
  });

  it('Chốt từ form: lưu (nếu cần) rồi đọc lại version và POST confirm — một lượt', () => {
    service.get.mockReturnValue(of({ ...PLAN, version: 'v9' }));
    store.init(null);
    const c = store.form.controls;
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    let result = '';
    store.saveAndConfirm().subscribe((id) => (result = id));
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(service.confirm).toHaveBeenCalledWith('k1', 'v9');
    expect(result).toBe('k1');
  });

  it('Thêm rồi Chốt bị từ chối: báo id vừa tạo cho nơi dùng (để rời tuyến new) trước khi lỗi chốt trào ra', () => {
    service.get.mockReturnValue(of({ ...PLAN, version: 'v9' }));
    service.confirm.mockReturnValue(throwError(() => new Error('PERIOD_PRICE_MISSING')));
    store.init(null);
    const c = store.form.controls;
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    const onSaved = vi.fn();
    let failed = false;
    store.saveAndConfirm(onSaved).subscribe({ error: () => (failed = true) });
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledWith('k1');
    expect(failed).toBe(true);
  });

  it('người dùng của ô Người phụ trách: nạp lúc mở, nhớ nhãn người đã có ở đợt', () => {
    service.users.mockReturnValue(of([{ id: 'u2', userName: 'binh', fullName: 'Lê Bình' }]));
    store.init('k1');
    const labels = store.userOptions().map((o) => o.label);
    expect(labels).toContain('an — Nguyễn An');
    expect(labels).toContain('binh — Lê Bình');
  });

  // ---- Đơn giá đợt: trống / 0 / sai dạng (KHTM-BR-07, KHTM-AC-01.8, 01.12; người dùng chốt 2026-12-04) ----

  // Mỗi dòng: chữ gõ vào ô → ô có được đếm vào "đợt chưa có đơn giá" không → ô có hợp lệ không. Chữ sai dạng không đếm (lỗi của nó đã hiện dưới ô).
  // Dòng `9.000` / `9,000` là bẫy dấu phân cách hàng nghìn kiểu Việt: phải bị từ chối, không được lặng lẽ thành 9 (đồng) hay 9000.
  it.each([
    ['', true, true],
    ['   ', true, true],
    ['0', true, true],
    ['00', true, true],
    [' 0 ', true, true],
    ['-0', true, true],
    ['1', false, true],
    ['9000', false, true],
    ['0,5', false, false],
    ['0.5', false, false],
    ['9.000', false, false],
    ['9,000', false, false],
    ['-1', false, false],
    ['abc', false, false],
    ['1e3', false, false],
    // Trần: số nguyên lớn nhất gửi đi còn nguyên vẹn (`Number.MAX_SAFE_INTEGER`); máy chủ chặn ở 9.999.999.999.999.999 nhưng số đó
    // gửi bằng `number` của JS thành 10.000.000.000.000.000 và bị từ chối.
    ['9007199254740991', false, true],
    ['9007199254740992', false, false],
    ['9999999999999999', false, false],
    ['10000000000000000', false, false],
    ['1' + '0'.repeat(400), false, false],
  ])(
    'ô đơn giá "%s": tính là thiếu giá = %s, ô hợp lệ = %s',
    (raw: string, counted: boolean, valid: boolean) => {
      store.init(null);
      const row = store.addPeriod();
      row.controls.unitPrice.setValue(raw);
      expect(store.missingPriceCount()).toBe(counted ? 1 : 0);
      expect(row.controls.unitPrice.valid).toBe(valid);
    },
  );

  it('đếm thiếu giá theo các đợt đang có: thêm đợt trống +1, gỡ nó -1, không đợt nào thì 0', () => {
    store.init(null);
    expect(store.missingPriceCount()).toBe(0);
    const a = store.addPeriod();
    store.addPeriod();
    a.controls.unitPrice.setValue('9000');
    expect(store.missingPriceCount()).toBe(1);
    store.removePeriod(1);
    expect(store.missingPriceCount()).toBe(0);
    store.removePeriod(0);
    expect(store.periods.length).toBe(0);
    expect(store.missingPriceCount()).toBe(0);
  });

  it('mở kế hoạch có đợt giá 0 đã lưu: ô hiện "0" (không hoá ô trống) và vẫn tính là thiếu giá', () => {
    const first = PLAN.periods[0];
    if (first === undefined) throw new Error('PLAN phải có đợt');
    service.get.mockReturnValue(
      of({
        ...PLAN,
        periods: [
          { ...first, id: 'd1', unitPrice: 0 },
          { ...first, id: 'd2', unitPrice: 9000 },
          { ...first, id: 'd3', unitPrice: null },
        ],
      }),
    );
    store.init('k1');
    expect(store.periods.at(0).controls.unitPrice.value).toBe('0');
    expect(store.periods.at(1).controls.unitPrice.value).toBe('9000');
    expect(store.periods.at(2).controls.unitPrice.value).toBe('');
    expect(store.missingPriceCount()).toBe(2);
  });

  it('lưu: ô đơn giá trống gửi null, ô "0" gửi số 0, ô "9000" gửi 9000 — không gộp 0 với trống', () => {
    store.init(null);
    const c = store.form.controls;
    c.productionGroupId.setValue('g1');
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    for (const raw of ['', '0', '9000']) {
      store.addPeriod().patchValue({
        name: `Đợt giá "${raw}"`,
        startDate: '2027-04-10',
        endDate: '2027-04-20',
        responsibleUserId: 'u1',
        unitPrice: raw,
      });
    }
    store.save(vi.fn());
    expect(service.create).toHaveBeenCalledTimes(1);
    const payload = service.create.mock.calls[0]?.[0] as {
      periods: { unitPrice: number | null }[];
    };
    expect(payload.periods.map((p) => p.unitPrice)).toEqual([null, 0, 9000]);
  });

  // Ô đơn giá có trần ở phía FE: chuỗi quá dài (đọc thành `Infinity`, `JSON.stringify` ra `null`) không được lặng lẽ hoá "chưa có giá" — ô báo lỗi, không gọi máy chủ.
  it('ô đơn giá toàn chữ số quá dài (đọc thành Infinity): ô báo lỗi, Lưu không gọi máy chủ — không lặng lẽ thành null', () => {
    store.init(null);
    const c = store.form.controls;
    c.productionGroupId.setValue('g1');
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    const row = store.addPeriod();
    row.patchValue({
      name: 'Đợt 1',
      startDate: '2027-04-10',
      endDate: '2027-04-20',
      responsibleUserId: 'u1',
      unitPrice: '1' + '0'.repeat(400),
    });
    store.save(vi.fn());
    expect(service.create).not.toHaveBeenCalled();
    expect(row.controls.unitPrice.invalid).toBe(true);
    expect(store.errors().periods).toBe(true);
  });

  // ---- Sửa: PUT xong rồi Chốt bị từ chối, bấm Chốt lại (không gửi PUT với version cũ → 409) ----

  describe('saveAndConfirm khi Sửa — PUT thành công rồi bước chốt bị từ chối', () => {
    function suaRoiChotLoi(): void {
      service.get.mockReturnValue(of({ ...PLAN, version: 'v1' }));
      store.init('k1');
      store.form.controls.note.setValue('ghi chú mới');
      store.form.controls.note.markAsDirty();
      service.get.mockReturnValue(of({ ...PLAN, note: 'ghi chú mới', version: 'v2' }));
      service.confirm.mockReturnValueOnce(throwError(() => new Error('mất mạng')));
      let failed = false;
      store.saveAndConfirm().subscribe({ error: () => (failed = true) });
      expect(failed).toBe(true);
    }

    it('PUT mang version cũ đúng một lần; sau đó bản ghi đang sửa mang version mới và form về pristine', () => {
      suaRoiChotLoi();
      expect(service.update).toHaveBeenCalledTimes(1);
      expect(service.update.mock.calls[0]?.[1]).toMatchObject({ version: 'v1' });
      expect(store.editing()?.version).toBe('v2');
      expect(store.form.pristine).toBe(true);
      expect(store.hasUnsavedChanges()).toBe(false);
    });

    it('bấm Chốt lần nữa (không đổi gì): chỉ chạy lại bước chốt với version mới, KHÔNG PUT lại', () => {
      suaRoiChotLoi();
      let id = '';
      store.saveAndConfirm().subscribe((v) => (id = v));
      expect(service.update).toHaveBeenCalledTimes(1);
      expect(service.confirm).toHaveBeenLastCalledWith('k1', 'v2');
      expect(id).toBe('k1');
    });

    it('đổi ô rồi bấm Chốt lần nữa: PUT lần hai mang version MỚI (v2), không phải v1', () => {
      suaRoiChotLoi();
      store.form.controls.note.setValue('ghi chú lần hai');
      store.form.controls.note.markAsDirty();
      service.get.mockReturnValue(of({ ...PLAN, note: 'ghi chú lần hai', version: 'v3' }));
      store.saveAndConfirm().subscribe();
      expect(service.update).toHaveBeenCalledTimes(2);
      expect(service.update.mock.calls[1]?.[1]).toMatchObject({ version: 'v2' });
      expect(service.confirm).toHaveBeenLastCalledWith('k1', 'v3');
    });

    it('form không đổi gì: không PUT, vẫn đọc lại version rồi chốt (như cũ)', () => {
      service.get.mockReturnValue(of({ ...PLAN, version: 'v1' }));
      store.init('k1');
      store.saveAndConfirm().subscribe();
      expect(service.update).not.toHaveBeenCalled();
      expect(service.confirm).toHaveBeenCalledWith('k1', 'v1');
    });
  });

  it('ô đơn giá sai dạng chặn Lưu: không gọi máy chủ, ô báo lỗi', () => {
    store.init(null);
    const c = store.form.controls;
    c.productionGroupId.setValue('g1');
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    store.addPeriod().patchValue({
      name: 'Đợt 1',
      startDate: '2027-04-10',
      endDate: '2027-04-20',
      responsibleUserId: 'u1',
      unitPrice: '9.000',
    });
    store.save(vi.fn());
    expect(service.create).not.toHaveBeenCalled();
    expect(store.errors().periods).toBe(true);
  });
});
