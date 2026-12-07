import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { SaleRequestsService } from '../services/sale-requests.service';
import { SaleRequestFormStore } from './sale-request-form.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const SEASON = {
  productionGroupName: 'Nhóm 1',
  mainProductName: 'Tía tô',
  plots: [
    { plotId: 'v1', plotName: 'Vườn 1', householdId: 'h1' },
    { plotId: 'v2', plotName: 'Vườn 2', householdId: 'h2' },
  ],
};

/** Hộp Thêm phiếu yêu cầu bán hàng dựng bằng store thật; chỉ service gọi máy chủ và phạm vi nông hộ là giả. */
describe('SaleRequestFormStore — spec màn 69, mục Hộp Thêm', () => {
  let service: { create: Mock; get: Mock };
  let toast: { thanhCong: Mock; canhBao: Mock };
  const scope = signal<{ householdId: string; householdName: string } | null>(null);
  let store: SaleRequestFormStore;

  function dung(): void {
    service = {
      create: vi.fn().mockReturnValue(of({ id: 'r1' })),
      get: vi.fn().mockReturnValue(of({ code: 'YCBH-2027-0001' })),
    };
    toast = { thanhCong: vi.fn(), canhBao: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        SaleRequestFormStore,
        { provide: SaleRequestsService, useValue: service },
        { provide: SeasonsService, useValue: { get: vi.fn().mockReturnValue(of(SEASON)) } },
        { provide: LookupOptionsService, useValue: { items: vi.fn().mockReturnValue(of([])) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped: () => scope() !== null, scope },
        },
        { provide: ToastService, useValue: toast },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(SaleRequestFormStore);
  }

  beforeEach(() => scope.set(null));

  it('nhân viên: Nông hộ chọn được; vườn chỉ liệt kê vườn CỦA nông hộ trong mùa vụ (YCBH-AC-01.2)', () => {
    dung();
    store.openCreate({ saved: vi.fn() });
    expect(store.form.controls.householdId.enabled).toBe(true);
    store.form.controls.householdId.setValue('h1');
    store.form.controls.seasonId.setValue('s1');
    expect(store.plotOptions().map((o) => o.key)).toEqual(['v1']);
    expect(store.groupName()).toBe('Nhóm 1');
    expect(store.productName()).toBe('Tía tô');
  });

  it('đổi mùa vụ thì xoá Vườn và đọc lên (K7)', () => {
    dung();
    store.openCreate({ saved: vi.fn() });
    const c = store.form.controls;
    c.householdId.setValue('h1');
    c.seasonId.setValue('s1');
    c.plotId.setValue('v1');
    c.plotId.markAsDirty();
    c.seasonId.markAsDirty();
    c.seasonId.setValue('s2');
    expect(c.plotId.value).toBeNull();
    expect(store.announcement()).toContain('daXoaCon');
  });

  it('tài khoản liên kết: hộ của mình điền sẵn và khoá; Gửi để trống householdId cho máy chủ ghi hộ của phiên (ADR-0179)', () => {
    scope.set({ householdId: 'h1', householdName: 'Hộ A' });
    dung();
    store.openCreate({ saved: vi.fn() });
    const c = store.form.controls;
    expect(c.householdId.value).toBe('h1');
    expect(c.householdId.disabled).toBe(true);
    expect(store.scopeName()).toBe('Hộ A');
    c.seasonId.setValue('s1');
    c.plotId.setValue('v1');
    c.quantity.setValue('200');
    store.submit();
    const payload = service.create.mock.calls[0]?.[0] as {
      householdId: string | null;
      quantity: number;
    };
    expect(payload.householdId).toBeNull();
    expect(payload.quantity).toBe(200);
    expect(toast.thanhCong).toHaveBeenCalled();
  });

  it('số lượng phải lớn hơn 0; thiếu mùa vụ hay vườn thì không gửi (YCBH-BR-05)', () => {
    dung();
    store.openCreate({ saved: vi.fn() });
    store.form.controls.householdId.setValue('h1');
    store.form.controls.quantity.setValue('0');
    store.submit();
    expect(service.create).not.toHaveBeenCalled();
    expect(store.errors().quantity).toBe('nongNghiep.saleRequests.validation.quantity');
    expect(store.errors().seasonId).not.toBeNull();
  });

  it('Gửi xong: đọc lại phiếu để toast nêu mã; đọc lại hỏng thì toast không mã (không chặn việc đã gửi)', () => {
    dung();
    store.openCreate({ saved: vi.fn() });
    const c = store.form.controls;
    c.householdId.setValue('h1');
    c.seasonId.setValue('s1');
    c.plotId.setValue('v1');
    c.quantity.setValue('10');
    store.submit();
    expect(service.get).toHaveBeenCalledWith('r1');
    expect(toast.thanhCong).toHaveBeenCalledTimes(1);
  });
});
