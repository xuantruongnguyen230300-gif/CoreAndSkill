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
import { PurchaseOrdersService } from '../services/purchase-orders.service';
import { PurchaseOrderDetailStore } from './purchase-order-detail.store';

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
        code: 'NONGNGHIEP.PURCHASE_ORDER.NOT_FOUND',
        type: 'NotFound',
        message: '',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    },
    404,
  );

describe('PurchaseOrderDetailStore — spec màn 68, mục Trang xem', () => {
  function dung(get: () => Observable<unknown>): PurchaseOrderDetailStore {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        PurchaseOrderDetailStore,
        { provide: PurchaseOrdersService, useValue: { get } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    return TestBed.inject(PurchaseOrderDetailStore);
  }

  it('đọc được: giữ bản ghi, không báo lỗi', () => {
    const store = dung(() => of({ id: 'o1' }));
    store.load('o1');
    expect(store.item()).toEqual({ id: 'o1' });
    expect(store.notFound()).toBe(false);
  });

  it('phiếu nháp hay của hộ khác với tài khoản liên kết, hay đã xoá: báo "không còn tồn tại", không báo lỗi tải (PTM-AC-04.4)', () => {
    const store = dung(() => throwError(() => notFound()));
    store.load('o1');
    expect(store.notFound()).toBe(true);
    expect(store.loadError()).toBeNull();
  });
});
