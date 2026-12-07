import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { SeasonsService } from '../../seasons/services/seasons.service';
import type { YieldEntry, YieldPeriod } from '../models/yield-forecast.model';
import { YieldForecastsService } from '../services/yield-forecasts.service';
import { YieldEntryStore } from './yield-entry.store';
import { YieldPeriodFormStore } from './yield-period-form.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const SEASON = {
  id: 's1',
  name: 'Tía tô vụ xuân',
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  cropSpeciesName: 'Tía tô',
  cropVarietyName: null,
  mainProductName: 'Lá tía tô',
  processName: 'Quy trình tía tô',
  standard: 'VIETGAP',
  expectedYield: 37.5,
  yieldUnit: 'tan',
};

const PERIOD: YieldPeriod = {
  id: 'f1',
  name: 'Kỳ 1',
  seasonId: 's1',
  seasonName: SEASON.name,
  seasonStatus: 'running',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  cycle: 'month',
  startDate: '2027-05-01',
  endDate: '2027-05-31',
  status: 'running',
  forecast: null,
  householdCount: 0,
  unit: 'kg',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  cropSpeciesName: null,
  cropVarietyName: null,
  mainProductName: null,
  processName: null,
  standard: null,
  expectedYield: null,
  expectedYieldUnit: null,
};

describe('YieldPeriodFormStore — hộp kỳ dự báo (spec màn 59)', () => {
  const api = { create: vi.fn(), update: vi.fn() };
  let store: YieldPeriodFormStore;

  beforeEach(() => {
    api.create.mockReset().mockReturnValue(of({ id: 'f2' }));
    api.update.mockReset().mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        YieldPeriodFormStore,
        { provide: YieldForecastsService, useValue: api },
        {
          provide: SeasonsService,
          useValue: {
            list: () => of({ items: [SEASON], page: 1, pageSize: 100, totalCount: 1 }),
            get: () => of(SEASON),
          },
        },
      ],
    });
    store = TestBed.inject(YieldPeriodFormStore);
  });

  it('chọn mùa vụ: sáu ô chỉ đọc điền theo mùa vụ, khoảng ngày hợp lệ chặn sẵn trên lịch', () => {
    store.openCreate({ saved: vi.fn() });
    expect(store.info().cropSpecies).toBe('—');
    store.form.controls.seasonId.setValue('s1');
    expect(store.info().cropSpecies).toBe('Tía tô');
    expect(store.info().mainProduct).toBe('Lá tía tô');
    expect(store.limits()).toEqual({ start: '2027-03-01', end: '2027-06-30' });
  });

  it('kỳ vượt khoảng mùa vụ: lỗi dưới ô ngày; ngày kết thúc trước ngày bắt đầu: lỗi ở ô kết thúc', () => {
    store.openCreate({ saved: vi.fn() });
    store.form.controls.seasonId.setValue('s1');
    store.form.patchValue({ cycle: 'month', startDate: '2027-02-01', endDate: '2027-05-01' });
    expect(store.form.controls.startDate.errors?.['nnRule']).toBeDefined();
    store.form.patchValue({ startDate: '2027-05-10', endDate: '2027-05-01' });
    expect(store.form.controls.endDate.errors?.['nnRule']).toBeDefined();
    store.form.patchValue({ endDate: '2027-07-30' });
    expect(store.form.controls.endDate.errors?.['nnRule']).toBeDefined();
  });

  it('Lưu hợp lệ gửi bốn field; [Lưu và thêm mới] giữ Mùa vụ, làm trắng ba ô còn lại và focus ô Loại kỳ', () => {
    store.openCreate({ saved: vi.fn() });
    store.form.controls.seasonId.setValue('s1');
    store.form.patchValue({ cycle: 'week', startDate: '2027-05-01', endDate: '2027-05-07' });
    store.submitAndNew();
    expect(api.create).toHaveBeenCalledWith({
      seasonId: 's1',
      periodType: 'WEEK',
      startDate: '2027-05-01',
      endDate: '2027-05-07',
    });
    expect(store.form.controls.seasonId.value).toBe('s1');
    expect(store.form.controls.startDate.value).toBeNull();
    expect(store.focusCycleTick()).toBe(1);
  });

  it('sửa kỳ Đang diễn ra: chỉ Ngày kết thúc đổi được (các ô còn lại chỉ đọc); Sửa gửi version, không gửi seasonId', () => {
    store.openEdit(PERIOD, { saved: vi.fn() });
    expect(store.onlyEndEditable()).toBe(true);
    expect(store.isEdit()).toBe(true);
    store.form.controls.endDate.setValue('2027-06-15');
    store.form.markAsDirty();
    store.submit();
    expect(api.update).toHaveBeenCalledWith('f1', {
      periodType: 'MONTH',
      startDate: '2027-05-01',
      endDate: '2027-06-15',
      version: 'v1',
    });
  });

  it('sửa kỳ Chưa diễn ra: không khoá ô nào', () => {
    store.openEdit({ ...PERIOD, status: 'upcoming' }, { saved: vi.fn() });
    expect(store.onlyEndEditable()).toBe(false);
  });
});

describe('YieldEntryStore — hộp nhập dự báo của một nông hộ (spec màn 59)', () => {
  const api = { saveEntry: vi.fn() };
  const entry: YieldEntry = {
    householdId: 'h1',
    householdName: 'Nguyễn Văn A',
    householdActive: true,
    quantity: 2500,
    unit: 'kg',
    updatedAt: null,
    updatedBy: null,
  };
  let store: YieldEntryStore;

  beforeEach(() => {
    api.saveEntry.mockReset().mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        YieldEntryStore,
        { provide: YieldForecastsService, useValue: api },
      ],
    });
    store = TestBed.inject(YieldEntryStore);
  });

  it('đã có số: ô điền sẵn số hiện tại; Lưu ghi đè bằng số mới', () => {
    store.openFor(PERIOD, entry, { saved: vi.fn() });
    expect(store.form.controls.quantity.value).toBe('2500');
    store.form.controls.quantity.setValue('3000,5');
    store.submit();
    expect(api.saveEntry).toHaveBeenCalledWith('f1', 'h1', 3000.5);
  });

  it('nhập 0 hợp lệ; số âm, chữ, trống thì không gửi và lỗi dưới ô', () => {
    store.openFor(PERIOD, { ...entry, quantity: null }, { saved: vi.fn() });
    expect(store.form.controls.quantity.value).toBe('');
    store.submit();
    expect(api.saveEntry).not.toHaveBeenCalled();
    expect(store.errorText()).not.toBeNull();
    for (const bad of ['-1', 'abc', '1,23456']) {
      store.form.controls.quantity.setValue(bad);
      store.submit();
      expect(api.saveEntry).not.toHaveBeenCalled();
    }
    store.form.controls.quantity.setValue('0');
    store.submit();
    expect(api.saveEntry).toHaveBeenCalledWith('f1', 'h1', 0);
  });
});
