import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { STUDENT_ERROR, type OpenEnrollment, type Student } from '../models/student.model';
import { StudentsService } from '../services/students.service';
import { StudentFormHooks, StudentFormStore } from './student-form.store';

function apiError(code: string, status = 400): ApiFailureError {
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

const STUDENT: Student = {
  id: 'a1',
  fullName: 'Nguyễn Văn An',
  birthDate: '2015-03-12',
  schoolClass: '9A2',
  parentName: null,
  parentPhone: null,
  note: null,
  status: 'studying',
  createdAt: null,
  version: 'v-1',
};

const OPEN_ENROLLMENTS: readonly OpenEnrollment[] = [
  { id: 'e1', classId: 'c1', className: 'Toán 9A', startDate: '2026-09-15' },
  { id: 'e2', classId: 'c2', className: 'Văn 9A', startDate: '2026-10-01' },
];

describe('StudentFormStore', () => {
  let service: Mocked<Pick<StudentsService, 'create' | 'update' | 'openEnrollments'>>;
  let store: StudentFormStore;
  let hooks: {
    created: ReturnType<typeof vi.fn>;
    updated: ReturnType<typeof vi.fn>;
    stale: ReturnType<typeof vi.fn>;
  };
  let toast: ToastService;

  beforeEach(() => {
    service = {
      create: vi.fn<StudentsService['create']>(),
      update: vi.fn<StudentsService['update']>(),
      openEnrollments: vi.fn<StudentsService['openEnrollments']>().mockReturnValue(of([])),
    };
    hooks = { created: vi.fn(), updated: vi.fn(), stale: vi.fn() };
    const translate = {
      instant: (key: string) => `[${key}]`,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StudentFormStore,
        { provide: StudentsService, useValue: service },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(StudentFormStore);
    toast = TestBed.inject(ToastService);
  });

  const open = (student: Student | null = null): void =>
    student
      ? store.openEdit(student, hooks as StudentFormHooks)
      : store.openCreate(hooks as StudentFormHooks);

  it('openCreate(): hộp mở, form trống, trạng thái mặc định Đang học, không ở chế độ sửa', () => {
    open();
    expect(store.open()).toBe(true);
    expect(store.editing()).toBeNull();
    expect(store.form.getRawValue().fullName).toBe('');
    expect(store.form.getRawValue().status).toBe('studying');
    expect(store.titleKey()).toBe('trungTam.students.form.titleCreate');
  });

  it('save() với Họ tên trống: không gọi service, tăng failedSubmits, hiện câu nghiệp vụ', () => {
    open();
    store.save();
    expect(service.create).not.toHaveBeenCalled();
    expect(store.failedSubmits()).toBe(1);
    expect(store.errors().fullName).toBe('[trungTam.students.validation.required.fullName]');
  });

  it('save() Họ tên chỉ khoảng trắng vẫn coi là trống (HS-AC-01.2)', () => {
    open();
    store.form.controls.fullName.setValue('   ');
    store.save();
    expect(service.create).not.toHaveBeenCalled();
  });

  it('save() ngày sinh ở tương lai: không gửi, câu "không ở tương lai" ở ô ngày sinh (HS-AC-01.12)', () => {
    open();
    store.form.controls.fullName.setValue('Nguyễn Văn An');
    store.form.controls.birthDate.setValue('2999-01-01');
    store.save();
    expect(service.create).not.toHaveBeenCalled();
    expect(store.errors().birthDate).toBe('[trungTam.students.validation.birthDateFuture]');
  });

  it('save() thêm hợp lệ: gửi thân không có status và ô trống vắng, toast, đóng hộp, gọi created', () => {
    service.create.mockReturnValue(of({ id: 'new' }));
    open();
    store.form.controls.fullName.setValue('  Nguyễn Văn An ');
    store.form.controls.parentPhone.setValue('0912345678');
    const toastSpy = vi.spyOn(toast, 'thanhCong');

    store.save();

    expect(service.create).toHaveBeenCalledWith({
      fullName: 'Nguyễn Văn An',
      parentPhone: '0912345678',
    });
    expect(toastSpy).toHaveBeenCalledWith('[trungTam.students.toast.created]');
    expect(store.open()).toBe(false);
    expect(hooks.created).toHaveBeenCalledTimes(1);
  });

  it('save() sửa: PUT thay toàn bộ kèm version, ô xoá trống thành null, gọi updated', () => {
    service.update.mockReturnValue(of(undefined));
    open(STUDENT);
    store.form.controls.schoolClass.setValue('');
    store.form.controls.status.setValue('on_hold');
    store.form.markAsDirty();

    store.save();

    expect(service.update).toHaveBeenCalledWith('a1', {
      fullName: 'Nguyễn Văn An',
      birthDate: '2015-03-12',
      schoolClass: null,
      parentName: null,
      parentPhone: null,
      note: null,
      status: 'on_hold',
      version: 'v-1',
    });
    expect(hooks.updated).toHaveBeenCalledTimes(1);
  });

  it('save() sửa mà form chưa đổi: đóng hộp như Huỷ, không gọi lệnh', () => {
    open(STUDENT);
    store.save();
    expect(service.update).not.toHaveBeenCalled();
    expect(store.open()).toBe(false);
    expect(hooks.updated).not.toHaveBeenCalled();
  });

  it('cancel(): form chưa đổi thì đóng ngay; đã đổi thì hỏi, rồi Ở lại giữ hộp, Rời khỏi đóng', () => {
    open();
    store.cancel();
    expect(store.open()).toBe(false);

    open();
    store.form.controls.fullName.setValue('A');
    store.form.markAsDirty();
    store.cancel();
    expect(store.open()).toBe(true);
    expect(store.confirmDiscard()).toBe(true);

    store.keepEditing();
    expect(store.confirmDiscard()).toBe(false);
    expect(store.open()).toBe(true);

    store.cancel();
    store.discard();
    expect(store.open()).toBe(false);
  });

  it('409: hộp ở lại với câu của mã gốc, [Lưu] bị khoá (stale); đóng hộp thì báo trang tải lại', () => {
    service.update.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    open(STUDENT);
    store.form.controls.note.setValue('x');
    store.form.markAsDirty();

    store.save();

    expect(store.open()).toBe(true);
    expect(store.stale()).toBe(true);
    expect(store.error()).not.toBeNull();
    expect(hooks.updated).not.toHaveBeenCalled();

    store.save();
    expect(service.update).toHaveBeenCalledTimes(1);

    store.cancel();
    expect(store.open()).toBe(false);
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });

  it('404 khi sửa: cũng là bản ghi cũ', () => {
    service.update.mockReturnValue(throwError(() => apiError(STUDENT_ERROR.notFound, 404)));
    open(STUDENT);
    store.form.markAsDirty();
    store.save();
    expect(store.stale()).toBe(true);
  });

  it('lỗi theo ô của máy chủ (ngày sinh tương lai) gắn vào đúng ô, hộp ở lại, không stale', () => {
    const body: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.VALIDATION.FAILED',
        type: 'Validation',
        message: 'm',
        messageParams: null,
        fieldErrors: { BirthDate: [{ code: STUDENT_ERROR.birthDateFuture, messageParams: null }] },
      },
      traceId: 't',
    };
    service.create.mockReturnValue(throwError(() => new ApiFailureError(body, 400)));
    open();
    store.form.controls.fullName.setValue('An');

    store.save();

    expect(store.open()).toBe(true);
    expect(store.stale()).toBe(false);
    expect(store.form.controls.birthDate.errors?.['server']).toBeDefined();
  });

  describe('khối "ghi danh đang mở" (HS-BR-04)', () => {
    /** Mở Sửa một học sinh còn ghi danh mở rồi đổi trạng thái. */
    function editWith(
      status: Student['status'],
      list: readonly OpenEnrollment[] = OPEN_ENROLLMENTS,
    ) {
      service.openEnrollments.mockReturnValue(of(list));
      open(STUDENT);
      store.form.controls.status.setValue(status);
    }

    it('mở Sửa đọc ghi danh mở của đúng học sinh; tên lớp nối dấu phẩy, ngày vào muộn nhất là min của ô Ngày ra', () => {
      service.openEnrollments.mockReturnValue(of(OPEN_ENROLLMENTS));
      open(STUDENT);
      expect(service.openEnrollments).toHaveBeenCalledWith('a1');
      expect(store.classNames()).toBe('Toán 9A, Văn 9A');
      expect(store.exitMin()).toBe('2026-10-01');
    });

    it('Thêm mới không đọc ghi danh mở', () => {
      open();
      expect(service.openEnrollments).not.toHaveBeenCalled();
    });

    it('Bảo lưu hay Nghỉ mà còn ghi danh mở: khối hiện, câu trả lời bật; Đang học thì ẩn và câu đã chọn bị bỏ', () => {
      editWith('on_hold');
      expect(store.closeBlock().show).toBe(true);
      expect(store.form.controls.closeChoice.enabled).toBe(true);
      store.form.controls.closeChoice.setValue('keep');

      store.form.controls.status.setValue('studying');
      expect(store.closeBlock().show).toBe(false);
      expect(store.form.controls.closeChoice.disabled).toBe(true);
      expect(store.form.controls.closeChoice.value).toBeNull();
    });

    it('không còn ghi danh mở thì Bảo lưu lưu thẳng, không có khối', () => {
      editWith('left', []);
      expect(store.closeBlock().show).toBe(false);
      service.update.mockReturnValue(of(undefined));
      store.form.markAsDirty();
      store.save();
      expect(service.update).toHaveBeenCalledTimes(1);
    });

    it('khối hiện mà chưa trả lời: không gửi, câu bắt buộc ở ô câu trả lời', () => {
      editWith('on_hold');
      store.save();
      expect(service.update).not.toHaveBeenCalled();
      expect(store.errors().closeChoice).toBe(
        '[trungTam.students.validation.required.closeEnrollment]',
      );
    });

    it('chọn "Đóng": ô Ngày ra bật, mặc định không trước ngày vào muộn nhất; PUT mang closeEnrollments và enrollmentEndDate', () => {
      editWith('left');
      service.update.mockReturnValue(of(undefined));
      store.form.controls.closeChoice.setValue('close');
      store.form.markAsDirty(); // `setValue` bằng mã không đánh dấu dirty; người dùng chọn qua ô thì có
      expect(store.closeBlock().closing).toBe(true);
      expect(store.form.controls.exitDate.enabled).toBe(true);
      expect(store.form.controls.exitDate.value! >= '2026-10-01').toBe(true);
      store.form.controls.exitDate.setValue('2026-12-31');

      store.save();

      expect(service.update).toHaveBeenCalledWith(
        'a1',
        expect.objectContaining({
          status: 'left',
          closeEnrollments: true,
          enrollmentEndDate: '2026-12-31',
        }),
      );
    });

    it('chọn "Giữ nguyên": PUT không mang hai trường đóng ghi danh', () => {
      editWith('on_hold');
      service.update.mockReturnValue(of(undefined));
      store.form.controls.closeChoice.setValue('keep');
      store.form.markAsDirty();
      store.save();
      const body = service.update.mock.calls[0][1];
      expect(body).not.toHaveProperty('closeEnrollments');
      expect(body).not.toHaveProperty('enrollmentEndDate');
    });

    it('ngày ra trước ngày vào muộn nhất: máy chủ trả mã gốc, câu hiện ở ô Ngày ra, hộp ở lại', () => {
      editWith('left');
      service.update.mockReturnValue(
        throwError(() => apiError(STUDENT_ERROR.enrollmentEndBeforeStart, 422)),
      );
      store.form.controls.closeChoice.setValue('close');
      store.form.controls.exitDate.setValue('2026-09-20');
      store.form.markAsDirty();

      store.save();

      expect(store.open()).toBe(true);
      expect(store.stale()).toBe(false);
      expect(store.form.controls.exitDate.errors?.['server']).toBeDefined();
      expect(store.error()).toBeNull();
    });
  });

  describe('chế độ xem chi tiết (K9, CH-AC-02.3 … CH-AC-02.10)', () => {
    const view = (student: Student = STUDENT): void =>
      store.openView(student, hooks as StudentFormHooks);

    it('openView(): hộp mở ở chế độ xem với đúng bản ghi, tiêu đề là của chi tiết, KHÔNG đọc ghi danh mở', () => {
      view();
      expect(store.open()).toBe(true);
      expect(store.viewing()).toBe(true);
      expect(store.editing()).toBe(STUDENT);
      expect(store.titleKey()).toBe('trungTam.students.detail.title');
      expect(service.openEnrollments).not.toHaveBeenCalled();
    });

    it('openView(): xoá câu lỗi, cờ cũ và câu hỏi "rời khỏi" còn sót từ lần mở trước', () => {
      service.update.mockReturnValue(throwError(() => new Error('mạng')));
      open(STUDENT);
      store.form.controls.fullName.setValue('Đổi');
      store.form.markAsDirty();
      store.save();
      expect(store.error()).not.toBeNull();
      store.cancel();
      expect(store.confirmDiscard()).toBe(true);

      view();

      expect(store.error()).toBeNull();
      expect(store.stale()).toBe(false);
      expect(store.confirmDiscard()).toBe(false);
    });

    it('startEdit(): cùng hộp đổi sang form Sửa của ĐÚNG bản ghi đang xem; các ô điền từ bản ghi; đọc ghi danh mở của nó', () => {
      view();
      store.startEdit();

      expect(store.open()).toBe(true);
      expect(store.viewing()).toBe(false);
      expect(store.editing()).toBe(STUDENT);
      expect(store.titleKey()).toBe('trungTam.students.form.titleEdit');
      expect(store.form.getRawValue().fullName).toBe('Nguyễn Văn An');
      expect(store.form.getRawValue().birthDate).toBe('2015-03-12');
      expect(store.form.dirty).toBe(false);
      expect(service.openEnrollments).toHaveBeenCalledExactlyOnceWith('a1');
    });

    it('startEdit() khi chưa mở gì: không làm gì cả (không mở hộp, không gọi service)', () => {
      store.startEdit();
      expect(store.open()).toBe(false);
      expect(store.editing()).toBeNull();
      expect(service.openEnrollments).not.toHaveBeenCalled();
    });

    it('startEdit() khi hộp đang ở Thêm (không phải chế độ xem): không đổi gì, form Thêm giữ nguyên', () => {
      open();
      store.form.controls.fullName.setValue('Đang gõ dở');
      store.startEdit();
      expect(store.editing()).toBeNull();
      expect(store.form.getRawValue().fullName).toBe('Đang gõ dở');
    });

    it('startEdit() lần hai khi đã ở form Sửa: không dựng lại form, không mất chữ đang gõ, không đọc lại ghi danh', () => {
      view();
      store.startEdit();
      store.form.controls.fullName.setValue('Đang gõ dở');
      service.openEnrollments.mockClear();

      store.startEdit();

      expect(store.form.getRawValue().fullName).toBe('Đang gõ dở');
      expect(service.openEnrollments).not.toHaveBeenCalled();
    });

    it('cancel() ở chế độ xem: đóng ngay, KHÔNG hỏi "rời khỏi", không gọi hook nào', () => {
      view();
      store.cancel();
      expect(store.open()).toBe(false);
      expect(store.confirmDiscard()).toBe(false);
      expect(hooks.created).not.toHaveBeenCalled();
      expect(hooks.updated).not.toHaveBeenCalled();
      expect(hooks.stale).not.toHaveBeenCalled();
    });

    it('Esc ở chế độ xem (onDismissAttempted): cũng đóng ngay, không hỏi', () => {
      view();
      store.onDismissAttempted();
      expect(store.open()).toBe(false);
      expect(store.confirmDiscard()).toBe(false);
    });

    it('chế độ xem mở sau một phiên Sửa còn dirty: cancel() vẫn đóng ngay (viewing thắng form.dirty)', () => {
      open(STUDENT);
      store.form.controls.fullName.setValue('Đổi dở');
      store.form.markAsDirty();
      store.close(); // đóng không qua discard: form vẫn dirty

      view();
      store.cancel();

      expect(store.open()).toBe(false);
      expect(store.confirmDiscard()).toBe(false);
    });

    it('Xem → Sửa → [Huỷ] khi chưa đổi: đóng HẲN (open=false, viewing=false), không quay lại chế độ xem', () => {
      view();
      store.startEdit();
      store.cancel();
      expect(store.open()).toBe(false);
      expect(store.viewing()).toBe(false);
      expect(hooks.stale).not.toHaveBeenCalled();
    });

    it('Xem → Sửa → đổi ô → [Huỷ]: hỏi; Ở lại giữ form Sửa, Rời khỏi đóng hẳn, không gọi lệnh', () => {
      view();
      store.startEdit();
      store.form.controls.fullName.setValue('Đổi');
      store.form.markAsDirty();

      store.cancel();
      expect(store.confirmDiscard()).toBe(true);
      store.keepEditing();
      expect(store.open()).toBe(true);
      expect(store.viewing()).toBe(false);

      store.cancel();
      store.discard();
      expect(store.open()).toBe(false);
      expect(store.viewing()).toBe(false);
      expect(service.update).not.toHaveBeenCalled();
    });

    it('Xem → Sửa → Lưu: PUT mang version CỦA BẢN GHI ĐÃ ĐỌC (chi tiết), và gọi hook của lần openView', () => {
      service.update.mockReturnValue(of(undefined));
      view({ ...STUDENT, version: 'v-moi-doc' });
      store.startEdit();
      store.form.controls.note.setValue('ghi chú mới');
      store.form.markAsDirty();

      store.save();

      expect(service.update).toHaveBeenCalledWith(
        'a1',
        expect.objectContaining({ version: 'v-moi-doc', note: 'ghi chú mới' }),
      );
      expect(hooks.updated).toHaveBeenCalledTimes(1);
    });

    it('Xem → Sửa → 409: bản ghi cũ; đóng hộp thì báo trang tải lại danh sách qua hook của openView', () => {
      service.update.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
      view();
      store.startEdit();
      store.form.controls.note.setValue('x');
      store.form.markAsDirty();
      store.save();
      expect(store.stale()).toBe(true);

      store.cancel();

      expect(store.open()).toBe(false);
      expect(hooks.stale).toHaveBeenCalledTimes(1);
    });

    it('Xem học sinh B sau khi Sửa học sinh A: [Sửa…] chỉ mang ghi danh mở của B, không lẫn của A', () => {
      service.openEnrollments.mockImplementation((id) =>
        of(
          id === 'a1'
            ? OPEN_ENROLLMENTS
            : [{ id: 'e9', classId: 'c9', className: 'Anh 6A', startDate: '2026-08-01' }],
        ),
      );
      open(STUDENT);
      expect(store.classNames()).toBe('Toán 9A, Văn 9A');
      store.close();

      view({ ...STUDENT, id: 'b2', fullName: 'Trần Thị Bình' });
      store.startEdit();

      expect(store.classNames()).toBe('Anh 6A');
      expect(store.exitMin()).toBe('2026-08-01');
    });

    it('openView() khi lần đọc ghi danh của lần Sửa trước còn treo: kết quả về muộn bị bỏ, không bật khối đóng ghi danh', () => {
      const treo = new Subject<readonly OpenEnrollment[]>();
      service.openEnrollments.mockReturnValue(treo);
      open({ ...STUDENT, status: 'left' });
      view({ ...STUDENT, id: 'b2', status: 'left' });

      treo.next(OPEN_ENROLLMENTS);

      expect(store.openEnrollments()).toEqual([]);
      expect(store.closeBlock().show).toBe(false);
    });
  });
});
