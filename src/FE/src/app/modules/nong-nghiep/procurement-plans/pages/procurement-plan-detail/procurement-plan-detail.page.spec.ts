import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../../core/toast/toast.service';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { traLoiYeuCauConTreo } from '../../../shared/testing/tra-loi-yeu-cau-treo.testing';
import type {
  ProcurementPeriod,
  ProcurementPlan,
  ProcurementPlanStatus,
} from '../../models/procurement-plan.model';
import { ProcurementPlansService } from '../../services/procurement-plans.service';
import { ProcurementPlanDetailStore } from '../../state/procurement-plan-detail.store';
import { ProcurementPlanDetailPage } from './procurement-plan-detail.page';

// Hai câu có tham số {{count}} được dịch thật để kiểm số đợt thiếu giá mà trang truyền vào; mọi khoá khác trả về chính khoá.
class LoaderCoMotSoKhoa extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      nongNghiep: {
        procurementPlans: {
          form: { batch: { missingPrice: 'Còn {{count}} đợt chưa có đơn giá' } },
          confirm: { blockedPriceMissing: 'Chưa chốt được: {{count}} đợt chưa có đơn giá' },
        },
      },
    });
  }
}

const period = (n: number, unitPrice: number | null): ProcurementPeriod => ({
  id: `d${n}`,
  name: `Đợt ${n}`,
  startDate: '2027-04-10',
  endDate: '2027-04-20',
  forecastQuantity: null,
  plannedQuantity: null,
  unitPrice,
  responsibleUserId: 'u1',
  responsibleName: 'an — Nguyễn An',
});

const plan = (
  status: ProcurementPlanStatus,
  prices: readonly (number | null)[],
): ProcurementPlan => ({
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
  forecastPeriodName: null,
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: null,
  note: null,
  status,
  confirmedAt: null,
  completedAt: null,
  periodCount: prices.length,
  missingPriceCount: 0,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  periods: prices.map((price, i) => period(i + 1, price)),
});

/**
 * Trang xem kế hoạch thu mua dựng bằng DOM thật với store thật; chỉ service gọi máy chủ là giả. Phạm vi: nút [Chốt kế hoạch…] và dải nhắc "N đợt chưa có đơn giá" theo trạng thái
 * kế hoạch (KHTM-BR-07, KHTM-AC-01.12, 02.8–02.10, P4-Q21; card procurement-plans.md §7; spec màn 66, mục Trang xem).
 */
describe('ProcurementPlanDetailPage — đợt chưa có đơn giá (spec màn 66, mục Trang xem)', () => {
  let fixture: ComponentFixture<ProcurementPlanDetailPage>;
  let notify: Mock;
  const get: Mock = vi.fn();
  const scoped = signal(false);

  afterEach(() => traLoiYeuCauConTreo(TestBed.inject(HttpTestingController)));

  async function dung(
    p: ProcurementPlan,
    actions: readonly ('read' | 'update' | 'delete' | 'confirm')[] = [
      'read',
      'update',
      'delete',
      'confirm',
    ],
  ): Promise<void> {
    get.mockReturnValue(of(p));
    const quyen = actions.map((a) => nongNghiepPermission('procurement-plans', a));
    await TestBed.configureTestingModule({
      imports: [ProcurementPlanDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'k1' }),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        { provide: ProcurementPlansService, useValue: { get } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scoped, scope: signal(null) } },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderCoMotSoKhoa),
        }),
      ],
    }).compileComponents();
    notify = vi
      .spyOn(TestBed.inject(DialogService), 'notify')
      .mockReturnValue(of('')) as unknown as Mock;
    fixture = TestBed.createComponent(ProcurementPlanDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text()).toContain(p.name);
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const footerButtons = (): HTMLElement[] =>
    Array.from(root().querySelectorAll<HTMLElement>('core-action-bar button, core-action-bar a'));
  const find = (key: string): HTMLElement | null =>
    footerButtons().find((b) => (b.textContent ?? '').includes(key)) ?? null;
  const confirmButton = (): HTMLElement | null =>
    find('nongNghiep.procurementPlans.form.action.confirm');
  const completeButton = (): HTMLElement | null =>
    find('nongNghiep.procurementPlans.detail.action.complete');
  const locked = (b: HTMLElement | null): boolean | null =>
    b === null ? null : b.getAttribute('aria-disabled') === 'true';
  const confirmStore = (): ConfirmActionStore =>
    fixture.debugElement.injector.get(ConfirmActionStore);
  const startConfirm = (): void => {
    const item = fixture.debugElement.injector.get(ProcurementPlanDetailStore).item();
    if (item === null) throw new Error('chưa có bản ghi');
    (
      fixture.componentInstance as unknown as { startConfirm: (p: ProcurementPlan) => void }
    ).startConfirm(item);
  };

  beforeEach(() => scoped.set(false));

  it('Khởi tạo, đợt trống + đợt 0 + đợt có giá: nút [Chốt kế hoạch…] khoá, dải nhắc nêu ĐÚNG số đợt thiếu giá (2), bấm hàm chốt không mở hộp', async () => {
    await dung(plan('created', [null, 0, 9000]));

    expect(locked(confirmButton())).toBe(true);
    expect(text()).toContain('Còn 2 đợt chưa có đơn giá');
    startConfirm();
    expect(confirmStore().request()).toBeNull();
  });

  it('Khởi tạo, đúng MỘT đợt giá 0: khoá và nhắc 1 đợt (biên dưới của số đếm)', async () => {
    await dung(plan('created', [9000, 0]));

    expect(locked(confirmButton())).toBe(true);
    expect(text()).toContain('Còn 1 đợt chưa có đơn giá');
  });

  it('Khởi tạo, mọi đợt có giá > 0 (kể cả 1 đồng): nút mở, không dải nhắc, bấm mở hộp xác nhận', async () => {
    await dung(plan('created', [1, 9000]));

    expect(locked(confirmButton())).toBe(false);
    expect(text()).not.toContain('chưa có đơn giá');
    startConfirm();
    expect(confirmStore().request()).not.toBeNull();
  });

  // Chưa có đợt nào thì số đợt thiếu giá là 0: nút không khoá vì giá, để người dùng nhận đúng lý do KHTM-TB-03 (cần ít nhất một đợt), không phải lý do về giá.
  it('Khởi tạo, chưa có đợt nào: nút KHÔNG khoá vì giá; bấm hiện hộp "chưa có đợt" chứ không mở hộp xác nhận', async () => {
    await dung(plan('created', []));

    expect(locked(confirmButton())).toBe(false);
    startConfirm();
    expect(confirmStore().request()).toBeNull();
    expect(notify).toHaveBeenCalledTimes(1);
    expect((notify.mock.calls[0]?.[0] as { tone: string }).tone).toBe('warning');
  });

  // P4-Q21 (giả định chọn — người dùng chưa nêu): kế hoạch chốt từ luật cũ mà còn đợt giá 0/trống giữ nguyên trạng thái, không đường sửa giá. Trang xem không được hối người dùng điền giá
  // không sửa được, và không có nút Chốt; chỉ còn Hoàn thành.
  it('Đang tiến hành mà còn đợt giá 0 (chốt từ luật cũ): không dải nhắc thiếu giá, không nút Chốt, còn nút Hoàn thành (P4-Q21)', async () => {
    await dung(plan('inProgress', [null, 0, 9000]));

    expect(text()).not.toContain('chưa có đơn giá');
    expect(confirmButton()).toBeNull();
    expect(locked(completeButton())).toBe(false);
  });

  it('Hoàn thành mà còn đợt giá 0: không dải nhắc, không thanh chân nào', async () => {
    await dung(plan('completed', [0]));

    expect(text()).not.toContain('chưa có đơn giá');
    expect(root().querySelector('core-action-bar')).toBeNull();
  });

  it('thiếu quyền Chốt: không nút Chốt dù còn đợt thiếu giá, và không dải nhắc (không có việc để làm)', async () => {
    await dung(plan('created', [0]), ['read', 'update']);

    expect(confirmButton()).toBeNull();
    expect(text()).not.toContain('chưa có đơn giá');
  });
});
