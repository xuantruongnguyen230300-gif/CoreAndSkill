import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ProcurementPlansService } from '../services/procurement-plans.service';
import { ProcurementPlanDetailStore } from './procurement-plan-detail.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const notFound = (): ApiFailureError =>
  new ApiFailureError(
    {
      success: false,
      data: null,
      error: {
        code: 'NONGNGHIEP.PROCUREMENT_PLAN.NOT_FOUND',
        type: 'NotFound',
        message: '',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    },
    404,
  );

describe('ProcurementPlanDetailStore — spec màn 66, mục Trang xem', () => {
  function dung(get: () => Observable<unknown>): ProcurementPlanDetailStore {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ProcurementPlanDetailStore,
        { provide: ProcurementPlansService, useValue: { get } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    return TestBed.inject(ProcurementPlanDetailStore);
  }

  it('đọc được: giữ bản ghi, không báo lỗi', () => {
    const store = dung(() => of({ id: 'k1' }));
    store.load('k1');
    expect(store.item()).toEqual({ id: 'k1' });
    expect(store.notFound()).toBe(false);
  });

  it('kế hoạch của nhóm khác hay đã xoá: báo "không còn tồn tại", không báo lỗi tải (KHTM-AC-01.15)', () => {
    const store = dung(() => throwError(() => notFound()));
    store.load('k1');
    expect(store.notFound()).toBe(true);
    expect(store.loadError()).toBeNull();
  });
});
