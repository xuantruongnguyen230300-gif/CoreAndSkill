import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { ToastService } from '../../../../core/toast/toast.service';
import { todayIso } from '../../shared/models/date-text';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import type { Task } from '../models/task.model';
import { TasksService } from '../services/tasks.service';
import { TaskReportStore } from './task-report.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const TASK = { id: 't1', name: 'Bón lót', householdName: 'Hộ A', version: 'v1' } as Task;

describe('TaskReportStore — hộp Báo hoàn thành (spec màn 57)', () => {
  const api = { get: vi.fn(), report: vi.fn() };
  const scoped = signal(false);
  const toast = { thanhCong: vi.fn(), canhBao: vi.fn() };
  let store: TaskReportStore;

  beforeEach(() => {
    api.get.mockReset();
    api.report.mockReset().mockReturnValue(of(undefined));
    toast.thanhCong.mockReset();
    scoped.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        TaskReportStore,
        { provide: TasksService, useValue: api },
        { provide: ToastService, useValue: toast },
        { provide: HouseholdScopeStore, useValue: { scoped } },
      ],
    });
    store = TestBed.inject(TaskReportStore);
  });

  it('mặc định ngày thực hiện là hôm nay; người của nhóm có dòng "Báo thay nông hộ", hộ liên kết thì không', () => {
    store.openFor(TASK, { saved: vi.fn() });
    expect(store.form.controls.doneDate.value).toBe(todayIso());
    expect(store.onBehalf()).toBe('Hộ A');
    scoped.set(true);
    expect(store.onBehalf()).toBeNull();
  });

  it('ngày thực hiện ở tương lai: không gửi, lỗi dưới ô', () => {
    store.openFor(TASK, { saved: vi.fn() });
    store.form.controls.doneDate.setValue('2999-01-01');
    store.submit();
    expect(api.report).not.toHaveBeenCalled();
    expect(store.errors().doneDate).not.toBeNull();
  });

  it('đọc lại version mới nhất rồi báo; câu toast chọn theo TRẠNG THÁI máy chủ trả (Chờ duyệt vs Hoàn thành)', () => {
    api.get
      .mockReturnValueOnce(of({ ...TASK, version: 'v7' }))
      .mockReturnValueOnce(of({ ...TASK, status: 'pending' }));
    const saved = vi.fn();
    store.openFor(TASK, { saved });
    store.form.controls.note.setValue('  Đã bón đủ ');
    store.submit();
    expect(api.report).toHaveBeenCalledWith('t1', {
      doneDate: todayIso(),
      note: 'Đã bón đủ',
      version: 'v7',
    });
    expect(toast.thanhCong).toHaveBeenCalledWith('nongNghiep.tasks.toast.reportedPending');
    expect(saved).toHaveBeenCalled();
    expect(store.open()).toBe(false);

    api.get.mockReturnValueOnce(of(TASK)).mockReturnValueOnce(of({ ...TASK, status: 'done' }));
    store.openFor(TASK, { saved });
    store.submit();
    expect(toast.thanhCong).toHaveBeenLastCalledWith('nongNghiep.tasks.toast.reportedDone');
  });
});
