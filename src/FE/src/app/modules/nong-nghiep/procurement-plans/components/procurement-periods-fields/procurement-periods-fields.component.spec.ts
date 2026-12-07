import { provideZonelessChangeDetection } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import { SeasonsService } from '../../../seasons/services/seasons.service';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { YieldForecastsService } from '../../../yield-forecasts/services/yield-forecasts.service';
import type { ProcurementPlan } from '../../models/procurement-plan.model';
import { ProcurementPlansService } from '../../services/procurement-plans.service';
import { ProcurementPlanFormStore } from '../../state/procurement-plan-form.store';
import { ProcurementPeriodsFieldsComponent } from './procurement-periods-fields.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const period = (id: string, unitPrice: number | null): ProcurementPlan['periods'][number] => ({
  id,
  name: `Đợt ${id}`,
  startDate: '2027-04-01',
  endDate: '2027-04-30',
  forecastQuantity: 1000,
  plannedQuantity: null,
  unitPrice,
  responsibleUserId: 'u1',
  responsibleName: 'an — Nguyễn An',
});

const plan = (status: ProcurementPlan['status']): ProcurementPlan => ({
  id: 'k1',
  name: 'Kế hoạch',
  seasonId: 's1',
  seasonName: 'Mùa vụ',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  agriProductId: 'p1',
  agriProductName: 'Tía tô',
  unit: 'kg',
  forecastPeriodId: null,
  forecastPeriodName: null,
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: null,
  note: null,
  status,
  confirmedAt: null,
  completedAt: null,
  periodCount: 2,
  missingPriceCount: 2,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  // Một đợt chưa có giá, một đợt giá 0 — cả hai là "chưa có giá".
  periods: [period('1', null), period('2', 0)],
});

const MISSING_PRICE = 'nongNghiep.procurementPlans.form.batch.missingPrice';

/** Dải "n đợt chưa có đơn giá" của khối đợt (spec màn 66, mục *Trang form*): chỉ khi form còn sửa được đợt. */
describe('ProcurementPeriodsFieldsComponent — dải thiếu đơn giá', () => {
  let store: ProcurementPlanFormStore;

  function render(status: ProcurementPlan['status'] | null): ComponentFixture<unknown> {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ProcurementPlanFormStore,
        {
          provide: ProcurementPlansService,
          useValue: {
            get: vi.fn().mockReturnValue(of(status === null ? null : plan(status))),
            users: vi.fn().mockReturnValue(of([])),
          },
        },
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
    store.init(status === null ? null : 'k1');
    const fixture = TestBed.createComponent(ProcurementPeriodsFieldsComponent);
    fixture.componentRef.setInput('store', store);
    fixture.detectChanges();
    return fixture;
  }

  const bands = (fixture: ComponentFixture<unknown>): HTMLElement[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('core-alert'),
    ).filter((el) => el.textContent.includes(MISSING_PRICE));

  it('Khởi tạo, còn đợt chưa có giá (trống hay 0): có dải, nêu số đợt', () => {
    const fixture = render('created');
    expect(store.locked()).toBe(false);
    expect(store.missingPriceCount()).toBe(2);
    expect(bands(fixture)).toHaveLength(1);
  });

  it('Khởi tạo, mọi đợt đã có giá: không dải', () => {
    const fixture = render('created');
    for (const g of store.periods.controls) g.controls.unitPrice.setValue('9000');
    store.periods.controls[0].controls.unitPrice.markAsDirty();
    fixture.detectChanges();
    expect(store.missingPriceCount()).toBe(0);
    expect(bands(fixture)).toHaveLength(0);
  });

  it('Đang tiến hành (khối đợt khoá, chỉ sửa ghi chú): không dải dù còn đợt chưa có giá', () => {
    const fixture = render('inProgress');
    expect(store.locked()).toBe(true);
    expect(store.missingPriceCount()).toBe(2);
    expect(bands(fixture)).toHaveLength(0);
  });

  it('Hoàn thành: không dải', () => {
    const fixture = render('completed');
    expect(store.closed()).toBe(true);
    expect(bands(fixture)).toHaveLength(0);
  });
});
