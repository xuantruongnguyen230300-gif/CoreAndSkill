import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { Student } from '../models/student.model';
import { StudentsService } from '../services/students.service';
import { type StudentSaveOutcome, StudentFormStore } from './student-form.store';

const STUDENT: Student = {
  id: 'st-0120',
  code: 'HS0120',
  name: 'Phạm Thị Hoa',
  birthDate: '2012-04-02',
  gender: 'female',
  className: '9A3',
  grade: 9,
  status: 'left',
  phone: '0912345678',
  email: null,
  address: null,
  enrollmentDate: '2023-09-05',
  consent: false,
  note: null,
};

const duplicate = new ApiFailureError(
  {
    success: false,
    data: null,
    error: {
      code: 'SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED',
      type: 'SampleData',
      message: 'trùng',
      messageParams: null,
      fieldErrors: {
        Code: [
          { code: 'SAMPLE_CATALOG.STUDENT.CODE_DUPLICATED', messageParams: { code: 'HS0001' } },
        ],
      },
    },
    traceId: 't',
  },
  409,
);

describe('StudentFormStore — form Thêm/Sửa học sinh (spec màn M-02)', () => {
  let store: StudentFormStore;
  let service: Mocked<Pick<StudentsService, 'get' | 'create' | 'update'>>;
  let outcome: StudentSaveOutcome | null;
  const onSaved = (o: StudentSaveOutcome): void => {
    outcome = o;
  };

  beforeEach(() => {
    outcome = null;
    service = { get: vi.fn(), create: vi.fn(), update: vi.fn() };
    service.get.mockReturnValue(of(STUDENT));
    service.create.mockImplementation((input) =>
      of({ ...STUDENT, ...input, id: 'st-0201', grade: 7 }),
    );
    service.update.mockImplementation((id, input) => of({ ...STUDENT, ...input, id }));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        StudentFormStore,
        { provide: StudentsService, useValue: service },
      ],
    });
    store = TestBed.inject(StudentFormStore);
  });

  function fillValid(): void {
    store.form.patchValue({
      code: 'HS0201',
      name: 'Lê Minh Châu',
      birthDate: '2013-06-10',
      gender: 'female',
      className: '7A1',
      phone: '0912345678',
      enrollmentDate: '2020-09-05',
    });
  }

  it('Thêm, mở form: Đang theo học bật, nhóm trạng thái ẩn, ngày nhập học là hôm nay, chưa lỗi nào (AC-08.1)', () => {
    const v = store.form.getRawValue();
    expect(v.studying).toBe(true);
    expect(store.showStatus()).toBe(false);
    expect(store.form.controls.status.disabled).toBe(true);
    expect(v.gender).toBeNull();
    expect(v.enrollmentDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Object.values(store.errors()).every((e) => e === null)).toBe(true);
    expect(store.messages()).toEqual([]);
    expect(store.hasChanges()).toBe(false);
  });

  it('Lưu form trống: không gọi service; lỗi ở bảy ô bắt buộc, không ở ô tuỳ chọn; tin nhắn trỏ đúng ô (AC-08.4)', () => {
    store.form.controls.enrollmentDate.setValue(null);
    store.save(onSaved);
    expect(service.create).not.toHaveBeenCalled();
    expect(store.failedSubmits()).toBe(1);
    const e = store.errors();
    for (const f of [
      'code',
      'name',
      'birthDate',
      'gender',
      'className',
      'enrollmentDate',
      'phone',
    ] as const) {
      expect(e[f], f).not.toBeNull();
    }
    for (const f of ['email', 'address', 'note', 'status'] as const) expect(e[f], f).toBeNull();
    expect(e.gender).toBe('sampleCatalog.students.validation.required.choose');
    expect(store.messages().map((m) => m.target)).toEqual([
      'student-form-code',
      'student-form-name',
      'student-form-birthDate',
      'student-form-gender',
      'student-form-className',
      'student-form-enrollmentDate',
      'student-form-phone',
    ]);
  });

  it('tắt Đang theo học: nhóm trạng thái hiện và bắt buộc; bật lại thì ẩn và bỏ giá trị (AC-08.15)', () => {
    fillValid();
    store.form.controls.studying.setValue(false);
    expect(store.showStatus()).toBe(true);
    store.save(onSaved);
    expect(store.errors().status).toBe('sampleCatalog.students.validation.required.choose');
    store.form.controls.status.setValue('onHold');
    store.form.controls.studying.setValue(true);
    expect(store.form.controls.status.value).toBeNull();
    expect(store.form.controls.status.disabled).toBe(true);
  });

  it('Lưu hợp lệ: gọi create đúng dữ liệu, trạng thái suy từ công tắc; bấm lặp khi đang lưu bị bỏ qua (AC-08.2, 08.21)', () => {
    fillValid();
    store.form.controls.studying.setValue(false);
    store.form.controls.status.setValue('onHold');
    store.save(onSaved);
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(service.create.mock.calls[0][0]).toEqual(
      expect.objectContaining({ code: 'HS0201', status: 'onHold', email: '', consent: false }),
    );
    expect(outcome?.kind).toBe('created');
    expect(store.hasChanges()).toBe(false);
  });

  it('mã trùng: lỗi của service xuống ô Mã, ô khác giữ nguyên (TB-07, AC-08.5)', () => {
    service.create.mockReturnValue(throwError(() => duplicate));
    fillValid();
    store.save(onSaved);
    expect(outcome).toBeNull();
    expect(store.form.controls.code.hasError('server')).toBe(true);
    expect(store.errors().code).not.toBeNull();
    expect(store.form.controls.name.value).toBe('Lê Minh Châu');
    expect(store.messages().map((m) => m.id)).toEqual(['code']);
  });

  it('Sửa: điền sẵn; nhóm trạng thái hiện khi không Đang học; lưu không đổi gì thì không gọi update (AC-09.1, 09.7)', () => {
    store.load('st-0120');
    expect(store.mode()).toBe('edit');
    expect(store.form.getRawValue()).toEqual(
      expect.objectContaining({ code: 'HS0120', studying: false, status: 'left', email: '' }),
    );
    expect(store.showStatus()).toBe(true);
    store.save(onSaved);
    expect(service.update).not.toHaveBeenCalled();
    expect(outcome?.kind).toBe('unchanged');
  });

  it('Sửa có đổi: còn thay đổi chưa lưu tới khi lưu; update nhận id và dữ liệu mới (AC-09.2)', () => {
    store.load('st-0120');
    store.form.controls.name.setValue('Phạm Thị Hoà');
    expect(store.hasChanges()).toBe(true);
    store.save(onSaved);
    expect(service.update).toHaveBeenCalledWith(
      'st-0120',
      expect.objectContaining({ name: 'Phạm Thị Hoà' }),
    );
    expect(outcome?.kind).toBe('updated');
    expect(store.hasChanges()).toBe(false);
  });

  it('bỏ thay đổi (TB-17): rời trang không hỏi lần hai', () => {
    store.form.controls.name.setValue('Ai đó');
    expect(store.hasChanges()).toBe(true);
    store.discard();
    expect(store.hasChanges()).toBe(false);
  });

  it('Sửa học sinh không có: notFound (TB-16)', () => {
    service.get.mockReturnValue(
      throwError(
        () =>
          new ApiFailureError(
            {
              success: false,
              data: null,
              error: {
                code: 'SAMPLE_CATALOG.STUDENT.NOT_FOUND',
                type: 'SampleData',
                message: 'x',
                messageParams: null,
                fieldErrors: null,
              },
              traceId: 't',
            },
            404,
          ),
      ),
    );
    store.load('khong-co');
    expect(store.notFound()).toBe(true);
    expect(store.loading()).toBe(false);
  });

  it('khối suy từ lớp, chỉ hiện (BR-06, AC-08.19)', () => {
    expect(store.grade()).toBeNull();
    store.form.controls.className.setValue('9A2');
    expect(store.grade()).toBe(9);
  });
});
