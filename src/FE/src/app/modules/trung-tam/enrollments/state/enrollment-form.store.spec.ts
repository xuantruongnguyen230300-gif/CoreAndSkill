import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { EnrollmentOption } from '../models/enrollment-form.model';
import { ENROLLMENT_ERROR, type Enrollment } from '../models/enrollment.model';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';
import { EnrollmentsService } from '../services/enrollments.service';
import { EnrollmentClassOptionsStore } from './enrollment-class-options.store';
import { EnrollmentFormHooks, EnrollmentFormStore } from './enrollment-form.store';

function apiError(code: string, status = 422): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'BusinessRule',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const ENROLLMENT: Enrollment = {
  id: 'e1',
  studentId: 's1',
  studentName: 'Nguyễn Văn An',
  classId: 'c1',
  className: 'Toán 9A',
  startDate: '2026-09-15',
  endDate: null,
  note: null,
  status: 'open',
  version: 'v-1',
};

describe('EnrollmentFormStore', () => {
  let service: Mocked<Pick<EnrollmentsService, 'create' | 'update'>>;
  let options: Mocked<Pick<EnrollmentOptionsService, 'students'>>;
  let ensureLoaded: ReturnType<typeof vi.fn>;
  let store: EnrollmentFormStore;
  let hooks: {
    created: ReturnType<typeof vi.fn>;
    updated: ReturnType<typeof vi.fn>;
    stale: ReturnType<typeof vi.fn>;
  };
  let toast: ToastService;

  beforeEach(() => {
    service = {
      create: vi.fn<EnrollmentsService['create']>(),
      update: vi.fn<EnrollmentsService['update']>(),
    };
    options = {
      students: vi.fn<EnrollmentOptionsService['students']>().mockReturnValue(of([])),
    };
    ensureLoaded = vi.fn();
    hooks = { created: vi.fn(), updated: vi.fn(), stale: vi.fn() };
    const classOptions: EnrollmentOption[] = [
      { key: 'c1', label: 'Toán 9A', description: 'Toán' },
      { key: 'c2', label: 'Văn 9A', description: 'Văn' },
    ];
    const translate = {
      instant: (key: string) => `[${key}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        EnrollmentFormStore,
        { provide: EnrollmentsService, useValue: service },
        { provide: EnrollmentOptionsService, useValue: options },
        {
          provide: EnrollmentClassOptionsStore,
          useValue: { options: signal(classOptions), loading: signal(false), ensureLoaded },
        },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(EnrollmentFormStore);
    toast = TestBed.inject(ToastService);
  });

  const open = (enrollment: Enrollment | null = null): void =>
    enrollment
      ? store.openEdit(enrollment, hooks as EnrollmentFormHooks)
      : store.openCreate(hooks as EnrollmentFormHooks);

  /** Điền hai ô chọn như người dùng đã chọn từ danh sách. */
  const pick = (studentId: string | null, classId: string | null): void => {
    store.form.controls.studentId.setValue(studentId);
    store.form.controls.classId.setValue(classId);
  };

  it('openCreate(): hộp mở, hai ô chọn trống, Ngày vào là hôm nay, nạp danh mục lớp', () => {
    open();
    expect(store.open()).toBe(true);
    expect(store.editing()).toBeNull();
    const v = store.form.getRawValue();
    expect(v.studentId).toBeNull();
    expect(v.classId).toBeNull();
    expect(v.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(v.endDate).toBeNull();
    expect(store.titleKey()).toBe('trungTam.enrollments.form.titleCreate');
    expect(ensureLoaded).toHaveBeenCalled();
  });

  it('openEdit(): điền sẵn từ bản ghi, học sinh được đặt sẵn vào ô tìm, lớp luôn có trong lựa chọn', () => {
    open({ ...ENROLLMENT, classId: 'c9', className: 'Lý 9A' });
    expect(store.form.getRawValue().studentId).toBe('s1');
    expect(store.students.options()).toStrictEqual([{ key: 's1', label: 'Nguyễn Văn An' }]);
    expect(store.classOptions().some((o) => o.key === 'c9' && o.label === 'Lý 9A')).toBe(true);
    expect(store.titleKey()).toBe('trungTam.enrollments.form.titleEdit');
  });

  it('save() thiếu học sinh, lớp: không gọi service, tăng failedSubmits, câu bắt buộc (GD-BR-01)', () => {
    open();
    store.save();
    expect(service.create).not.toHaveBeenCalled();
    expect(store.failedSubmits()).toBe(1);
    expect(store.errors().studentId).toBe('[trungTam.enrollments.validation.required.student]');
    expect(store.errors().classId).toBe('[trungTam.enrollments.validation.required.class]');
  });

  it('Ngày ra trước Ngày vào: không gửi, câu GD-TB-02 ở ô Ngày ra', () => {
    open();
    pick('s1', 'c1');
    store.form.controls.startDate.setValue('2026-09-15');
    store.form.controls.endDate.setValue('2026-09-10');
    store.save();
    expect(service.create).not.toHaveBeenCalled();
    expect(store.errors().endDate).toBe('[trungTam.enrollments.validation.endBeforeStart]');
  });

  it('Ngày vào đổi sau khi đã nhập Ngày ra thì Ngày ra được kiểm lại', () => {
    open();
    store.form.controls.startDate.setValue('2026-09-15');
    store.form.controls.endDate.setValue('2026-09-20');
    expect(store.form.controls.endDate.valid).toBe(true);
    store.form.controls.startDate.setValue('2026-10-01');
    expect(store.form.controls.endDate.valid).toBe(false);
  });

  it('save() ghi danh hợp lệ: thân không có endDate, note khi trống, toast nêu học sinh và lớp, đóng hộp, gọi created', () => {
    service.create.mockReturnValue(of({ id: 'new' }));
    open();
    store.students.seed({ key: 's1', label: 'Nguyễn Văn An' });
    pick('s1', 'c1');
    store.form.controls.startDate.setValue('2026-09-15');
    const toastSpy = vi.spyOn(toast, 'thanhCong');

    store.save();

    expect(service.create).toHaveBeenCalledWith({
      studentId: 's1',
      classId: 'c1',
      startDate: '2026-09-15',
    });
    expect(toastSpy).toHaveBeenCalledWith('[trungTam.enrollments.toast.created]');
    expect(store.open()).toBe(false);
    expect(hooks.created).toHaveBeenCalledTimes(1);
  });

  it('save() ghi danh có ngày ra và ghi chú: thân mang cả hai, đã cắt khoảng trắng', () => {
    service.create.mockReturnValue(of({ id: 'new' }));
    open();
    pick('s1', 'c1');
    store.form.controls.startDate.setValue('2026-09-15');
    store.form.controls.endDate.setValue('2026-12-31');
    store.form.controls.note.setValue('  học thử ');

    store.save();

    expect(service.create).toHaveBeenCalledWith({
      studentId: 's1',
      classId: 'c1',
      startDate: '2026-09-15',
      endDate: '2026-12-31',
      note: 'học thử',
    });
  });

  it('save() sửa: PUT chỉ mang ngày vào, ngày ra, ghi chú, version — không học sinh, lớp (GD-BR-05)', () => {
    service.update.mockReturnValue(of(undefined));
    open(ENROLLMENT);
    store.form.controls.endDate.setValue('2026-12-31');
    store.form.markAsDirty();

    store.save();

    expect(service.update).toHaveBeenCalledWith('e1', {
      startDate: '2026-09-15',
      endDate: '2026-12-31',
      note: null,
      version: 'v-1',
    });
    expect(hooks.updated).toHaveBeenCalledTimes(1);
  });

  it('xoá Ngày ra khi sửa: PUT mang endDate null (mở lại ghi danh)', () => {
    service.update.mockReturnValue(of(undefined));
    open({ ...ENROLLMENT, endDate: '2026-12-31', status: 'closed' });
    store.form.controls.endDate.setValue(null);
    store.form.markAsDirty();
    store.save();
    expect(service.update).toHaveBeenCalledWith('e1', expect.objectContaining({ endDate: null }));
  });

  it('save() sửa mà form chưa đổi: đóng hộp như Huỷ, không gọi lệnh', () => {
    open(ENROLLMENT);
    store.save();
    expect(service.update).not.toHaveBeenCalled();
    expect(store.open()).toBe(false);
  });

  it('cancel(): form chưa đổi thì đóng ngay; đã đổi thì hỏi, rồi Ở lại giữ hộp, Rời khỏi đóng', () => {
    open();
    store.cancel();
    expect(store.open()).toBe(false);

    open();
    store.form.controls.note.setValue('x');
    store.form.markAsDirty();
    store.cancel();
    expect(store.open()).toBe(true);
    expect(store.confirmDiscard()).toBe(true);

    store.keepEditing();
    expect(store.confirmDiscard()).toBe(false);

    store.cancel();
    store.discard();
    expect(store.open()).toBe(false);
  });

  it.each([
    [ENROLLMENT_ERROR.duplicateOpen, 'classId'],
    [ENROLLMENT_ERROR.studentNotStudying, 'studentId'],
    [ENROLLMENT_ERROR.studentNotFound, 'studentId'],
    [ENROLLMENT_ERROR.classNotFound, 'classId'],
    [ENROLLMENT_ERROR.startDateOverlap, 'startDate'],
  ] as const)('mã gốc %s hiện dưới ô %s, hộp ở lại, không khu lỗi chung', (code, control) => {
    service.create.mockReturnValue(throwError(() => apiError(code, 409)));
    open();
    pick('s1', 'c1');

    store.save();

    expect(store.open()).toBe(true);
    expect(store.stale()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.form.controls[control].errors?.['server']).toBeDefined();
  });

  it('sửa: START_DATE_OVERLAP khi mở lại gắn vào ô Ngày ra, khi sửa Ngày vào gắn vào ô Ngày vào', () => {
    const closed: Enrollment = { ...ENROLLMENT, endDate: '2026-12-31', status: 'closed' };
    service.update.mockReturnValue(
      throwError(() => apiError(ENROLLMENT_ERROR.startDateOverlap, 422)),
    );
    open(closed);
    store.form.controls.endDate.setValue(null);
    store.form.markAsDirty();
    store.save();
    expect(store.form.controls.endDate.errors?.['server']).toBeDefined();
    expect(store.form.controls.startDate.errors?.['server']).toBeUndefined();

    open(closed);
    store.form.controls.startDate.setValue('2026-09-01');
    store.form.markAsDirty();
    store.save();
    expect(store.form.controls.startDate.errors?.['server']).toBeDefined();
    expect(store.form.controls.endDate.errors?.['server']).toBeUndefined();
  });

  it('sửa: PUT không trả DUPLICATE_OPEN — mã lạ đó không gắn vào ô Lớp, về khu lỗi chung', () => {
    service.update.mockReturnValue(throwError(() => apiError(ENROLLMENT_ERROR.duplicateOpen, 409)));
    open(ENROLLMENT);
    store.form.controls.note.setValue('x');
    store.form.markAsDirty();
    store.save();
    expect(store.form.controls.classId.errors?.['server']).toBeUndefined();
    expect(store.error()).not.toBeNull();
  });

  it('lỗi theo ô EndDate của máy chủ gắn vào ô Ngày ra', () => {
    const body: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.VALIDATION.FAILED',
        type: 'Validation',
        message: 'm',
        messageParams: null,
        fieldErrors: {
          EndDate: [{ code: ENROLLMENT_ERROR.endDateBeforeStart, messageParams: null }],
        },
      },
      traceId: 't',
    };
    service.create.mockReturnValue(throwError(() => new ApiFailureError(body, 400)));
    open();
    pick('s1', 'c1');

    store.save();

    expect(store.form.controls.endDate.errors?.['server']).toBeDefined();
  });

  it('409: hộp ở lại với câu của mã gốc, [Lưu] bị khoá (stale); đóng hộp thì báo trang tải lại', () => {
    service.update.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    open(ENROLLMENT);
    store.form.controls.note.setValue('x');
    store.form.markAsDirty();

    store.save();

    expect(store.stale()).toBe(true);
    expect(store.error()).not.toBeNull();
    store.save();
    expect(service.update).toHaveBeenCalledTimes(1);

    store.cancel();
    expect(store.open()).toBe(false);
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });

  it('404 khi sửa: cũng là bản ghi cũ', () => {
    service.update.mockReturnValue(throwError(() => apiError(ENROLLMENT_ERROR.notFound, 404)));
    open(ENROLLMENT);
    store.form.markAsDirty();
    store.save();
    expect(store.stale()).toBe(true);
  });
});
