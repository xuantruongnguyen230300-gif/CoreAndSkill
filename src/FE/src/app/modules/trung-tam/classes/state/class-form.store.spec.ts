import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { CLASS_ERROR, type StudyClass } from '../models/class.model';
import { ClassOptionsService } from '../services/class-options.service';
import { ClassesService } from '../services/classes.service';
import { ClassFormStore } from './class-form.store';

function apiError(
  code: string,
  status = 400,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const CLASS: StudyClass = {
  id: 'c1',
  name: 'Toán 9A',
  subjectId: 's1',
  subjectName: 'Toán',
  teacherId: 't9',
  teacherName: 'Lê Thị Cúc',
  teacherInactive: true,
  startDate: '2026-09-01',
  endDate: null,
  note: null,
  schedules: [{ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }],
  version: 'v-1',
};

describe('ClassFormStore', () => {
  let service: Mocked<Pick<ClassesService, 'get' | 'create' | 'update'>>;
  let lookup: Mocked<Pick<ClassOptionsService, 'subjects' | 'teachers'>>;
  let auth: { coQuyen: ReturnType<typeof vi.fn> };
  let store: ClassFormStore;
  let toast: ToastService;

  beforeEach(() => {
    service = {
      get: vi.fn<ClassesService['get']>(),
      create: vi.fn<ClassesService['create']>(),
      update: vi.fn<ClassesService['update']>(),
    };
    lookup = {
      subjects: vi.fn<ClassOptionsService['subjects']>(() => of([{ id: 's1', name: 'Toán' }])),
      teachers: vi.fn<ClassOptionsService['teachers']>(() => of([{ id: 't1', name: 'Bình' }])),
    };
    auth = { coQuyen: vi.fn(() => true) };
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassFormStore,
        { provide: ClassesService, useValue: service },
        { provide: ClassOptionsService, useValue: lookup },
        { provide: AuthService, useValue: auth },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ClassFormStore);
    toast = TestBed.inject(ToastService);
  });

  /** Điền đủ ô bắt buộc của form Thêm. */
  const fillCreate = (): void => {
    store.form.patchValue({
      name: '  Toán 9A ',
      subjectId: 's1',
      startDate: '2026-09-01',
      initialFee: '800000',
    });
  };

  it('init(null): form Thêm trống, không dòng lịch, ô học phí bật, ba ô chọn nạp từ hai danh mục', () => {
    store.init(null);
    expect(store.isEdit()).toBe(false);
    expect(store.titleKey()).toBe('trungTam.classes.form.titleCreate');
    expect(store.form.controls.schedules.length).toBe(0);
    expect(store.form.controls.initialFee.enabled).toBe(true);
    expect(store.subjectOptions()).toEqual([{ key: 's1', label: 'Toán' }]);
    expect(store.teacherOptions()).toEqual([{ key: 't1', label: 'Bình' }]);
  });

  it('thiếu khoá đọc danh mục thì không gửi lời gọi nạp ô chọn (tránh 403)', () => {
    auth.coQuyen.mockReturnValue(false);
    store.init(null);
    expect(lookup.subjects).not.toHaveBeenCalled();
    expect(lookup.teachers).not.toHaveBeenCalled();
    expect(store.subjectOptions()).toEqual([]);
  });

  it('save() trống: không gọi service, tăng failedSubmits, câu bắt buộc ở Tên, Môn, Ngày bắt đầu, Học phí (CH-TB-04)', () => {
    store.init(null);
    store.save(vi.fn());
    expect(service.create).not.toHaveBeenCalled();
    expect(store.failedSubmits()).toBe(1);
    const e = store.errors();
    expect(e.name).toBe('[trungTam.classes.validation.required.name]');
    expect(e.subjectId).toBe('[trungTam.classes.validation.required.subject]');
    expect(e.startDate).toBe('[trungTam.classes.validation.required.startDate]');
    expect(e.initialFee).toBe('[trungTam.classes.validation.required.initialFee]');
    expect(store.messages().map((m) => m.target)).toContain('class-form-name');
  });

  it('ngày kết thúc trước ngày bắt đầu: lỗi ở ô Ngày kết thúc; bằng nhau thì hợp lệ (LH-AC-01.3)', () => {
    store.init(null);
    fillCreate();
    store.form.controls.endDate.setValue('2026-08-31');
    store.save(vi.fn());
    expect(store.errors().endDate).toBe('[trungTam.classes.validation.endBeforeStart]');
    store.form.controls.endDate.setValue('2026-09-01');
    expect(store.form.controls.endDate.valid).toBe(true);
  });

  it('giờ kết thúc không sau giờ bắt đầu: lỗi chỉ ở đúng dòng lịch (LH-AC-01.4)', () => {
    store.init(null);
    fillCreate();
    store.addRow();
    store.addRow();
    const [r0, r1] = store.form.controls.schedules.controls;
    r0.setValue({ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' });
    r1.setValue({ dayOfWeek: 4, startTime: '18:00', endTime: '17:00' });
    store.save(vi.fn());
    const rows = store.errors().schedules;
    expect(rows[0].endTime).toBeNull();
    expect(rows[1].endTime).toBe('[trungTam.classes.validation.timeOrder]');
  });

  it('hai dòng cùng thứ và giờ bắt đầu: dòng đứng sau báo trùng; cùng thứ khác giờ thì lưu được (LH-AC-01.11)', () => {
    service.create.mockReturnValue(of({ id: 'new' }));
    store.init(null);
    fillCreate();
    store.addRow();
    store.addRow();
    const [r0, r1] = store.form.controls.schedules.controls;
    r0.setValue({ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' });
    r1.setValue({ dayOfWeek: 2, startTime: '18:00', endTime: '20:00' });
    store.save(vi.fn());
    expect(service.create).not.toHaveBeenCalled();
    expect(store.errors().schedules[0].startTime).toBeNull();
    expect(store.errors().schedules[1].startTime).toBe(
      '[trungTam.classes.validation.scheduleDuplicate]',
    );
    r1.controls.startTime.setValue('19:30');
    r1.controls.endTime.setValue('20:30');
    store.save(vi.fn());
    expect(service.create).toHaveBeenCalledTimes(1);
  });

  it('học phí: số 0 hợp lệ; âm, chữ, thập phân là câu CH-TB-07', () => {
    store.init(null);
    const fee = store.form.controls.initialFee;
    for (const bad of ['-1', 'abc', '1.5', '1,5']) {
      fee.setValue(bad);
      fee.markAsTouched();
      expect(store.errors().initialFee).toBe('[trungTam.classes.validation.fee.invalid]');
    }
    fee.setValue('0');
    expect(fee.valid).toBe(true);
  });

  it('save() thêm hợp lệ: thân có học phí là số và ô trống vắng, toast, form về pristine, gọi done với created', () => {
    service.create.mockReturnValue(of({ id: 'new' }));
    store.init(null);
    fillCreate();
    store.addRow();
    store.form.controls.schedules
      .at(0)
      .setValue({ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' });
    const toastSpy = vi.spyOn(toast, 'thanhCong');
    const done = vi.fn();

    store.save(done);

    expect(service.create).toHaveBeenCalledWith({
      name: 'Toán 9A',
      subjectId: 's1',
      startDate: '2026-09-01',
      schedules: [{ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }],
      initialFee: 800000,
    });
    expect(toastSpy).toHaveBeenCalledWith('[trungTam.classes.toast.created]');
    expect(store.hasUnsavedChanges()).toBe(false);
    expect(done).toHaveBeenCalledWith({ id: 'new', created: true });
  });

  it('init(id): điền form từ bản ghi, ô học phí bị vô hiệu, giáo viên đã nghỉ vẫn có trong ô chọn kèm chú thích', () => {
    service.get.mockReturnValue(of(CLASS));
    store.init('c1');
    expect(store.isEdit()).toBe(true);
    expect(store.form.controls.name.value).toBe('Toán 9A');
    expect(store.form.controls.schedules.length).toBe(1);
    expect(store.form.controls.initialFee.disabled).toBe(true);
    expect(store.teacherOptions()).toContainEqual({
      key: 't9',
      label: 'Lê Thị Cúc',
      description: '[trungTam.classes.form.teacherInactive]',
    });
    expect(store.hasUnsavedChanges()).toBe(false);
  });

  it('save() sửa: PUT thay toàn bộ kèm version và lịch, KHÔNG có học phí; ô trống thành null', () => {
    service.get.mockReturnValue(of(CLASS));
    service.update.mockReturnValue(of(undefined));
    store.init('c1');
    store.form.controls.teacherId.setValue(null);
    store.form.markAsDirty();
    const done = vi.fn();

    store.save(done);

    expect(service.update).toHaveBeenCalledWith('c1', {
      name: 'Toán 9A',
      subjectId: 's1',
      teacherId: null,
      startDate: '2026-09-01',
      endDate: null,
      note: null,
      schedules: [{ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' }],
      version: 'v-1',
    });
    expect(done).toHaveBeenCalledWith({ id: 'c1', created: false });
  });

  it('save() sửa mà không đổi gì: không gọi lệnh, coi như xong', () => {
    service.get.mockReturnValue(of(CLASS));
    store.init('c1');
    const done = vi.fn();
    store.save(done);
    expect(service.update).not.toHaveBeenCalled();
    expect(done).toHaveBeenCalledWith({ id: 'c1', created: false });
  });

  it('thêm, xoá dòng lịch đánh dấu form đã đổi (FormArray.push không tự đánh dấu)', () => {
    store.init(null);
    expect(store.hasUnsavedChanges()).toBe(false);
    const index = store.addRow();
    expect(index).toBe(0);
    expect(store.hasUnsavedChanges()).toBe(true);
  });

  it('409 khi sửa: bản ghi cũ, [Lưu] bị khoá, câu của mã gốc ở khu lỗi chung', () => {
    service.get.mockReturnValue(of(CLASS));
    service.update.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    store.init('c1');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(store.stale()).toBe(true);
    expect(store.error()).not.toBeNull();
    store.save(vi.fn());
    expect(service.update).toHaveBeenCalledTimes(1);
  });

  it('404 khi sửa: lớp đã xoá, thân trang thành "không tìm thấy"', () => {
    service.get.mockReturnValue(of(CLASS));
    service.update.mockReturnValue(throwError(() => apiError(CLASS_ERROR.notFound, 404)));
    store.init('c1');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(store.notFound()).toBe(true);
  });

  it('lỗi theo ô của dòng lịch (khoá Schedules[1].EndTime) xuống đúng ô của dòng đó', () => {
    service.create.mockReturnValue(
      throwError(() =>
        apiError('CORE.VALIDATION.FAILED', 400, {
          'Schedules[1].EndTime': [
            { code: 'TRUNGTAM.CLASS.SCHEDULE_TIME_ORDER', messageParams: null },
          ],
        }),
      ),
    );
    store.init(null);
    fillCreate();
    store.addRow();
    store.addRow();
    store.form.controls.schedules
      .at(0)
      .setValue({ dayOfWeek: 2, startTime: '18:00', endTime: '19:30' });
    store.form.controls.schedules
      .at(1)
      .setValue({ dayOfWeek: 3, startTime: '18:00', endTime: '19:30' });
    store.save(vi.fn());
    expect(store.form.controls.schedules.at(1).controls.endTime.errors?.['server']).toBeDefined();
    expect(store.error()).toBeNull();
  });
});
