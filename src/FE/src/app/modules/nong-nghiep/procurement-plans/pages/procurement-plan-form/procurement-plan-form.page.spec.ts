import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { type ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { ToastService } from '../../../../../core/toast/toast.service';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { SeasonsService } from '../../../seasons/services/seasons.service';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { LookupOptionsService } from '../../../shared/services/lookup-options.service';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { traLoiYeuCauConTreo } from '../../../shared/testing/tra-loi-yeu-cau-treo.testing';
import { YieldForecastsService } from '../../../yield-forecasts/services/yield-forecasts.service';
import type { ProcurementPlan } from '../../models/procurement-plan.model';
import { ProcurementPlansService } from '../../services/procurement-plans.service';
import { ProcurementPlanFormStore } from '../../state/procurement-plan-form.store';
import { ProcurementPlanFormPage } from './procurement-plan-form.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const ROUTE = nongNghiepRoute('procurement-plans');
const PRICE_MISSING = 'NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING';

const failure = (code: string, status: number): ApiFailureError => {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'B',
      message: 'x',
      messageParams: { Count: '1', Periods: 'Đợt 1' },
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
};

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
  forecastPeriodName: null,
  startDate: '2027-04-01',
  endDate: '2027-06-30',
  delayDays: null,
  note: null,
  status: 'created',
  confirmedAt: null,
  completedAt: null,
  periodCount: 1,
  missingPriceCount: 0,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  periods: [
    {
      id: 'd1',
      name: 'Đợt 1',
      startDate: '2027-04-10',
      endDate: '2027-04-20',
      forecastQuantity: null,
      plannedQuantity: null,
      unitPrice: 9000,
      responsibleUserId: 'u1',
      responsibleName: 'an — Nguyễn An',
    },
  ],
};

/**
 * Trang Thêm / Sửa kế hoạch thu mua dựng bằng DOM thật với store thật; chỉ các service gọi máy chủ và hộp thông báo là giả. Phạm vi: đường [Chốt kế hoạch…] khi còn đợt chưa có
 * đơn giá (KHTM-BR-07, KHTM-AC-01.12, 02.8–02.10; card procurement-plans.md §7): nút khoá, và trang Thêm gặp 422 PERIOD_PRICE_MISSING thì chuyển sang tuyến sửa.
 */
describe('ProcurementPlanFormPage — [Chốt kế hoạch…] và đơn giá đợt (spec màn 66, mục Trang form)', () => {
  let fixture: ComponentFixture<ProcurementPlanFormPage>;
  let service: {
    get: Mock;
    create: Mock;
    update: Mock;
    updateNote: Mock;
    confirm: Mock;
    users: Mock;
  };
  let notify: Mock;
  let navigate: Mock;

  afterEach(() => traLoiYeuCauConTreo(TestBed.inject(HttpTestingController)));

  async function dung(id: string | null, plan: ProcurementPlan = PLAN): Promise<void> {
    service = {
      get: vi.fn().mockReturnValue(of({ ...plan, id: 'k9' })),
      create: vi.fn().mockReturnValue(of({ id: 'k9' })),
      update: vi.fn().mockReturnValue(of(undefined)),
      updateNote: vi.fn().mockReturnValue(of(undefined)),
      confirm: vi.fn().mockReturnValue(throwError(() => failure(PRICE_MISSING, 422))),
      users: vi.fn().mockReturnValue(of([])),
    };
    if (id !== null) service.get.mockReturnValue(of(plan));
    const quyen = ['read', 'create', 'update', 'confirm'].map((a) =>
      nongNghiepPermission('procurement-plans', a as 'read'),
    );
    await TestBed.configureTestingModule({
      imports: [ProcurementPlanFormPage],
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
              paramMap: convertToParamMap(id === null ? {} : { id }),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        { provide: ProcurementPlansService, useValue: service },
        { provide: SeasonsService, useValue: { get: vi.fn().mockReturnValue(of(null)) } },
        {
          provide: YieldForecastsService,
          useValue: { list: vi.fn().mockReturnValue(of({ items: [] })) },
        },
        { provide: LookupOptionsService, useValue: { items: vi.fn().mockReturnValue(of([])) } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        {
          provide: UnsavedChangesService,
          useValue: { dangKy: () => undefined, huyDangKy: () => undefined },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    notify = vi
      .spyOn(TestBed.inject(DialogService), 'notify')
      .mockReturnValue(of('')) as unknown as Mock;
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true) as Mock;
    fixture = TestBed.createComponent(ProcurementPlanFormPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(root().querySelector('form#plan-form')).not.toBeNull();
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const store = (): ProcurementPlanFormStore =>
    fixture.debugElement.injector.get(ProcurementPlanFormStore);
  const confirmStore = (): ConfirmActionStore =>
    fixture.debugElement.injector.get(ConfirmActionStore);
  const openConfirm = (): void =>
    (fixture.componentInstance as unknown as { openConfirm: () => void }).openConfirm();
  const confirmButton = (): HTMLButtonElement | null =>
    Array.from(root().querySelectorAll<HTMLButtonElement>('core-action-bar button')).find((b) =>
      (b.textContent ?? '').includes('nongNghiep.procurementPlans.form.action.confirm'),
    ) ?? null;
  /** `coreButton` không dùng `disabled` native: khoá là `aria-disabled="true"` (button.harness.ts). */
  const locked = (b: HTMLButtonElement | null): boolean | null =>
    b === null ? null : b.getAttribute('aria-disabled') === 'true';
  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Form Thêm hợp lệ với MỘT đợt mang đơn giá `price` (chữ gõ vào ô). */
  async function fillNewForm(price: string): Promise<void> {
    const s = store();
    const c = s.form.controls;
    c.productionGroupId.setValue('g1');
    c.seasonId.setValue('s1');
    c.startDate.setValue('2027-04-01');
    c.endDate.setValue('2027-06-30');
    s.addPeriod().patchValue({
      name: 'Đợt 1',
      startDate: '2027-04-10',
      endDate: '2027-04-20',
      responsibleUserId: 'u1',
      unitPrice: price,
    });
    await settle();
  }

  it('Thêm, còn đợt chưa có đơn giá (ô trống hay 0): nút [Chốt kế hoạch…] khoá, bấm hàm mở hộp không làm gì, không lưu gì', async () => {
    for (const price of ['', '0']) {
      TestBed.resetTestingModule();
      await dung(null);
      await fillNewForm(price);

      expect(locked(confirmButton()), `giá "${price}"`).toBe(true);
      openConfirm();
      expect(confirmStore().request(), `giá "${price}"`).toBeNull();
      expect(service.create).not.toHaveBeenCalled();
    }
  });

  it('Thêm, mọi đợt đã có đơn giá > 0: nút mở, bấm mở hộp xác nhận mà CHƯA lưu gì', async () => {
    await dung(null);
    await fillNewForm('9000');

    expect(locked(confirmButton())).toBe(false);
    openConfirm();

    expect(confirmStore().request()).not.toBeNull();
    expect(service.create).not.toHaveBeenCalled();
  });

  it('Thêm, máy chủ vẫn từ chối vì thiếu đơn giá (422 PERIOD_PRICE_MISSING) sau khi đã lưu: sang tuyến sửa của bản vừa tạo (thay mục lịch sử), hiện hộp cảnh báo, không tạo bản thứ hai', async () => {
    await dung(null);
    await fillNewForm('9000');

    openConfirm();
    confirmStore().confirm();

    await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(1));
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith([ROUTE, 'k9', 'edit'], {
      replaceUrl: true,
      queryParamsHandling: 'preserve',
    });
    expect((notify.mock.calls[0]?.[0] as { tone: string }).tone).toBe('warning');
    expect(store().form.pristine, 'form về pristine để unsavedChangesGuard không hỏi lại').toBe(
      true,
    );
  });

  it('Sửa, máy chủ từ chối vì thiếu đơn giá (người khác xoá giá giữa chừng): hộp cảnh báo, ở nguyên trang, không điều hướng', async () => {
    await dung('k1');

    openConfirm();
    confirmStore().confirm();

    await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(1));
    expect(navigate).not.toHaveBeenCalled();
    expect(service.create).not.toHaveBeenCalled();
  });

  it('Sửa kế hoạch có một đợt giá 0 đã lưu: nút [Chốt kế hoạch…] khoá; sửa ô về 8500 thì mở', async () => {
    const first = PLAN.periods[0];
    if (first === undefined) throw new Error('PLAN phải có đợt');
    await dung('k1', { ...PLAN, periods: [{ ...first, unitPrice: 0 }] });
    expect(locked(confirmButton())).toBe(true);

    store().periods.at(0).controls.unitPrice.setValue('8500');
    await settle();

    expect(locked(confirmButton())).toBe(false);
  });

  // Chốt bị từ chối vì lý do KHÁC thiếu đơn giá sau khi bước lưu đã tạo kế hoạch (máy chủ 500, mất mạng khi đọc lại version): trang vẫn phải rời `new` — hộp xác nhận mở lại sẽ chạy `create` lần hai và sinh kế hoạch
  // thứ hai cùng tên (KHTM-AC-01.10 cho phép nhiều kế hoạch một mùa vụ nên máy chủ không chặn).
  it('Thêm, Chốt bị từ chối vì lỗi KHÁC (500) sau khi đã lưu: sang tuyến sửa của bản vừa tạo; bấm xác nhận lần nữa không tạo kế hoạch thứ hai', async () => {
    await dung(null);
    service.confirm.mockReturnValue(throwError(() => failure('CORE.INTERNAL.UNEXPECTED', 500)));
    await fillNewForm('9000');

    openConfirm();
    confirmStore().confirm();
    confirmStore().confirm();

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith([ROUTE, 'k9', 'edit'], {
      replaceUrl: true,
      queryParamsHandling: 'preserve',
    });
    expect(confirmStore().request(), 'hộp xác nhận đóng').toBeNull();
    expect(store().form.pristine, 'form về pristine để unsavedChangesGuard không hỏi lại').toBe(
      true,
    );
    // Lỗi 5xx đã có hộp của errorInterceptor: màn không mở hộp thứ hai.
    expect(notify).not.toHaveBeenCalled();
  });

  it('Thêm, đọc lại version thất bại sau khi đã tạo (mất mạng, không có phản hồi): sang tuyến sửa rồi hiện hộp thông báo lỗi; không tạo bản thứ hai', async () => {
    await dung(null);
    service.get.mockReturnValue(throwError(() => new Error('mất mạng')));
    await fillNewForm('9000');

    openConfirm();
    confirmStore().confirm();
    confirmStore().confirm();

    await vi.waitFor(() => expect(notify).toHaveBeenCalledTimes(1));
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith([ROUTE, 'k9', 'edit'], {
      replaceUrl: true,
      queryParamsHandling: 'preserve',
    });
    expect((notify.mock.calls[0]?.[0] as { tone: string }).tone).toBe('warning');
  });

  it('Thêm, bước LƯU chính nó thất bại (chưa có bản ghi): ở lại `new`, không điều hướng, hộp xác nhận giữ lỗi để thử lại', async () => {
    await dung(null);
    service.create.mockReturnValue(throwError(() => failure('CORE.INTERNAL.UNEXPECTED', 500)));
    await fillNewForm('9000');

    openConfirm();
    confirmStore().confirm();

    expect(navigate).not.toHaveBeenCalled();
    expect(confirmStore().request()).not.toBeNull();
  });
});
