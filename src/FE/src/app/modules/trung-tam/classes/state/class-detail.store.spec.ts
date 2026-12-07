import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { CLASS_ERROR, type StudyClass } from '../models/class.model';
import { ClassesService } from '../services/classes.service';
import { ClassDetailStore } from './class-detail.store';

const CLASS: StudyClass = {
  id: 'c1',
  name: 'Toán 9A',
  subjectId: 's1',
  subjectName: 'Toán',
  teacherId: null,
  teacherName: null,
  teacherInactive: false,
  startDate: '2026-09-01',
  endDate: null,
  note: null,
  schedules: [],
  version: 'v-1',
};

function apiError(code: string, status: number): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: code, messageParams: null, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

describe('ClassDetailStore', () => {
  let service: Mocked<Pick<ClassesService, 'get'>>;
  let store: ClassDetailStore;

  beforeEach(() => {
    service = { get: vi.fn<ClassesService['get']>() };
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassDetailStore,
        { provide: ClassesService, useValue: service },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ClassDetailStore);
  });

  it('load(): có bản ghi, không đang tải, không lỗi', () => {
    service.get.mockReturnValue(of(CLASS));
    store.load('c1');
    expect(store.item()).toEqual(CLASS);
    expect(store.loading()).toBe(false);
    expect(store.notFound()).toBe(false);
    expect(store.loadError()).toBeNull();
  });

  it('404: "không tìm thấy", khác với tải hỏng', () => {
    service.get.mockReturnValue(throwError(() => apiError(CLASS_ERROR.notFound, 404)));
    store.load('c1');
    expect(store.notFound()).toBe(true);
    expect(store.loadError()).toBeNull();
  });

  it('lỗi khác: khối lỗi kèm câu; retry() tải lại cùng id', () => {
    service.get.mockReturnValueOnce(
      throwError(() => apiError('CORE.CLIENT.SERVER_UNAVAILABLE', 503)),
    );
    store.load('c1');
    expect(store.notFound()).toBe(false);
    expect(store.loadError()).not.toBeNull();
    service.get.mockReturnValue(of(CLASS));
    store.retry();
    expect(service.get).toHaveBeenLastCalledWith('c1');
    expect(store.loadError()).toBeNull();
    expect(store.item()).toEqual(CLASS);
  });
});
