import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { ToastService } from '../../../../core/toast/toast.service';
import type { Student } from '../models/student.model';
import { StudentsService } from '../services/students.service';
import { StudentActionsStore } from './student-actions.store';

const HS0001 = {
  id: 'st-0001',
  code: 'HS0001',
  name: 'Nguyễn Văn An',
  status: 'studying',
} as Student;

describe('StudentActionsStore — Xoá một dòng và hàng loạt (US-07, US-10)', () => {
  let store: StudentActionsStore;
  let service: Mocked<Pick<StudentsService, 'deleteMany'>>;
  let toast: { thanhCong: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = { deleteMany: vi.fn() };
    toast = { thanhCong: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        StudentActionsStore,
        { provide: StudentsService, useValue: service },
        { provide: ToastService, useValue: toast },
      ],
    });
    store = TestBed.inject(StudentActionsStore);
  });

  it('hộp một dòng: mở, huỷ không đổi gì (AC-07.2); đồng ý xoá rồi đóng hộp, báo TB-03, gọi lại `done` (AC-10.3)', () => {
    store.ask(HS0001);
    expect(store.pending()).toEqual({ student: HS0001 });
    store.cancel();
    expect(store.pending()).toBeNull();
    expect(service.deleteMany).not.toHaveBeenCalled();

    service.deleteMany.mockReturnValue(of(['st-0001']));
    const done = vi.fn();
    store.ask(HS0001);
    store.confirm(done);
    expect(service.deleteMany).toHaveBeenCalledWith(['st-0001']);
    expect(store.pending()).toBeNull();
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.delete.done');
    expect(done).toHaveBeenCalledWith({ student: HS0001 });
  });

  it('đang chạy: đồng ý lần hai và huỷ bị bỏ qua — chạy đúng một lần (AC-07.8)', () => {
    const pending = new Subject<readonly string[]>();
    service.deleteMany.mockReturnValue(pending);
    store.ask(HS0001);
    store.confirm(() => undefined);
    store.confirm(() => undefined);
    store.cancel();
    expect(service.deleteMany).toHaveBeenCalledTimes(1);
    expect(store.busy()).toBe(true);
    expect(store.pending()).not.toBeNull();
    pending.next(['st-0001']);
    pending.complete();
    expect(store.busy()).toBe(false);
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.delete.done');
  });

  it('hàng loạt: gọi deleteMany đúng các khoá, gọi lại `done`; không khoá nào thì không gọi', () => {
    service.deleteMany.mockReturnValue(of(['a', 'b']));
    const done = vi.fn();
    store.deleteMany([], done);
    expect(service.deleteMany).not.toHaveBeenCalled();
    store.deleteMany(['a', 'b'], done);
    expect(service.deleteMany).toHaveBeenCalledWith(['a', 'b']);
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.delete.done');
    expect(done).toHaveBeenCalledTimes(1);
  });
});
