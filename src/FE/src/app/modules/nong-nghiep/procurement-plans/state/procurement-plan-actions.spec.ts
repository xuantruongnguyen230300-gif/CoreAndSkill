import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { type ProcurementPeriod, periodsWithoutPrice } from '../models/procurement-plan.model';
import { ProcurementPlansService } from '../services/procurement-plans.service';
import { ProcurementPlanActions } from './procurement-plan-actions';

const period = (unitPrice: number | null): ProcurementPeriod => ({
  id: 'p',
  name: 'Đợt',
  startDate: '2027-01-01',
  endDate: '2027-01-10',
  forecastQuantity: null,
  plannedQuantity: null,
  unitPrice,
  responsibleUserId: 'u1',
  responsibleName: 'A',
});

const failure = (code: string, messageParams: Record<string, string> | null): ApiFailureError => {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'B', message: 'x', messageParams, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
};

describe('periodsWithoutPrice — đợt chưa có đơn giá (card procurement-plans.md §7)', () => {
  it('đợt unitPrice = null hay 0 là thiếu giá (người dùng chốt 2026-12-04)', () => {
    expect(periodsWithoutPrice([period(null), period(0), period(9000), period(null)])).toBe(3);
    expect(periodsWithoutPrice([period(1), period(9000)])).toBe(0);
    expect(periodsWithoutPrice([])).toBe(0);
  });

  it('biên: một đợt duy nhất; giá nhỏ nhất (1) và giá rất lớn (số nguyên an toàn lớn nhất của JS) đều là đã có giá; chỉ đợt 0/null đứng cuối vẫn được đếm', () => {
    expect(periodsWithoutPrice([period(0)])).toBe(1);
    expect(periodsWithoutPrice([period(null)])).toBe(1);
    expect(periodsWithoutPrice([period(1)])).toBe(0);
    expect(periodsWithoutPrice([period(Number.MAX_SAFE_INTEGER)])).toBe(0);
    expect(periodsWithoutPrice([period(9000), period(9000), period(9000), period(0)])).toBe(1);
  });
});

describe('ProcurementPlanActions.confirm — Chốt khi còn đợt chưa có đơn giá (spec màn 66, Mã lỗi → chỗ hiện)', () => {
  it('422 PERIOD_PRICE_MISSING: hộp thông báo warning nêu số đợt và tên đợt; trang giữ nguyên (không tải lại)', () => {
    const notify = vi.fn().mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: ProcurementPlansService, useValue: {} },
        { provide: ToastService, useValue: { canhBao: vi.fn() } },
        { provide: DialogService, useValue: { notify } },
        {
          provide: TranslateService,
          useValue: {
            instant: (k: string, p?: Record<string, string>) =>
              p && Object.keys(p).length > 0 ? `${k} ${JSON.stringify(p)}` : k,
          },
        },
      ],
    });
    const done = vi.fn();
    const request = TestBed.inject(ProcurementPlanActions).confirm({ id: 'k1', name: 'KH' }, done);
    const handled = request.handleFailure?.(
      failure('NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING', {
        Count: '2',
        Periods: 'Đợt 1, Đợt 2',
      }),
    );
    expect(handled).toBe(true);
    expect(done).not.toHaveBeenCalled();
    const arg = notify.mock.calls[0][0] as { message: string; tone: string };
    expect(arg.tone).toBe('warning');
    expect(arg.message).toContain('loi.NONGNGHIEP.PROCUREMENT_PLAN.PERIOD_PRICE_MISSING');
    expect(arg.message).toContain('Đợt 1, Đợt 2');
  });
});
