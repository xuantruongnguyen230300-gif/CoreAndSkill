import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { TEACHER_PERMISSION } from '../models/teacher-permissions';
import { TEACHER_ERROR, type Teacher, type TeacherSubject } from '../models/teacher.model';
import { TeacherSubjectOptionsService } from '../services/teacher-subject-options.service';
import { TeachersService } from '../services/teachers.service';
import { TeacherFormHooks, TeacherFormStore } from './teacher-form.store';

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

const TEACHER: Teacher = {
  id: 't1',
  fullName: 'Trần Văn Bình',
  phone: '0987654321',
  status: 'active',
  note: 'Dạy buổi tối',
  subjects: [
    { id: 's1', name: 'Toán' },
    { id: 's2', name: 'Lý' },
  ],
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

const CATALOG: readonly TeacherSubject[] = [
  { id: 's1', name: 'Toán' },
  { id: 's3', name: 'Hoá' },
];

describe('TeacherFormStore — chế độ xem chi tiết (K9, CH-US-02, GV-US-02)', () => {
  let service: Mocked<Pick<TeachersService, 'create' | 'update'>>;
  let lookup: Mocked<Pick<TeacherSubjectOptionsService, 'list'>>;
  let granted: string[];
  let store: TeacherFormStore;
  let hooks: {
    created: ReturnType<typeof vi.fn>;
    updated: ReturnType<typeof vi.fn>;
    stale: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    granted = [TEACHER_PERMISSION.subjectsRead];
    service = {
      create: vi.fn<TeachersService['create']>(),
      update: vi.fn<TeachersService['update']>(),
    };
    lookup = { list: vi.fn<TeacherSubjectOptionsService['list']>().mockReturnValue(of(CATALOG)) };
    hooks = { created: vi.fn(), updated: vi.fn(), stale: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        TeacherFormStore,
        { provide: TeachersService, useValue: service },
        { provide: TeacherSubjectOptionsService, useValue: lookup },
        { provide: AuthService, useValue: { coQuyen: (k: string) => granted.includes(k) } },
        {
          provide: TranslateService,
          useValue: { instant: (key: string) => `[${key}]` } as unknown as TranslateService,
        },
      ],
    });
    store = TestBed.inject(TeacherFormStore);
  });

  const h = (): TeacherFormHooks => hooks as TeacherFormHooks;

  it('openView(): hộp mở ở chế độ xem với đúng bản ghi, tiêu đề của chi tiết', () => {
    store.openView(TEACHER, h());
    expect(store.open()).toBe(true);
    expect(store.viewing()).toBe(true);
    expect(store.editing()).toBe(TEACHER);
    expect(store.titleKey()).toBe('trungTam.teachers.detail.title');
  });

  it('openView() KHÔNG nạp danh mục môn dù có quyền đọc môn học (GV-AC-02.4)', () => {
    store.openView(TEACHER, h());
    expect(lookup.list).not.toHaveBeenCalled();
    expect(store.optionsLoading()).toBe(false);
  });

  it('openView() không có quyền đọc môn học: cũng không nạp, và không lỗi', () => {
    granted = [];
    store.openView(TEACHER, h());
    expect(lookup.list).not.toHaveBeenCalled();
  });

  it('startEdit() có quyền đọc môn học: chuyển sang form Sửa của đúng bản ghi, nạp danh mục môn MỘT lần, môn của giáo viên nằm trong lựa chọn', () => {
    store.openView(TEACHER, h());
    store.startEdit();

    expect(store.viewing()).toBe(false);
    expect(store.editing()).toBe(TEACHER);
    expect(store.titleKey()).toBe('trungTam.teachers.form.titleEdit');
    expect(store.form.getRawValue().fullName).toBe('Trần Văn Bình');
    expect(store.form.getRawValue().subjectIds).toEqual(['s1', 's2']);
    expect(lookup.list).toHaveBeenCalledTimes(1);
    // Danh mục có Toán, Hoá; Lý chỉ có ở giáo viên → vẫn có trong lựa chọn để chữ không biến thành id.
    expect(store.subjectOptions().map((o) => o.key)).toEqual(['s1', 's3', 's2']);
  });

  it('startEdit() không có quyền đọc môn học: không nạp danh mục, lựa chọn chỉ còn môn của giáo viên', () => {
    granted = [];
    store.openView(TEACHER, h());
    store.startEdit();

    expect(lookup.list).not.toHaveBeenCalled();
    expect(store.subjectOptions().map((o) => o.label)).toEqual(['Toán', 'Lý']);
    expect(store.optionsLoading()).toBe(false);
  });

  it('startEdit() khi chưa mở gì hoặc đang ở Thêm: không làm gì', () => {
    store.startEdit();
    expect(store.open()).toBe(false);
    store.openCreate(h());
    store.form.controls.fullName.setValue('Đang gõ');
    store.startEdit();
    expect(store.editing()).toBeNull();
    expect(store.form.getRawValue().fullName).toBe('Đang gõ');
  });

  it('openView(): xoá câu lỗi còn sót từ phiên Sửa trước', () => {
    service.update.mockReturnValue(throwError(() => new Error('mạng')));
    store.openEdit(TEACHER, h());
    store.form.controls.fullName.setValue('Đổi');
    store.form.markAsDirty();
    store.save();
    expect(store.error()).not.toBeNull();

    store.openView(TEACHER, h());

    expect(store.error()).toBeNull();
    expect(store.confirmDiscard()).toBe(false);
  });

  it('cancel() và Esc ở chế độ xem: đóng ngay, không hỏi "rời khỏi", không gọi hook', () => {
    store.openView(TEACHER, h());
    store.cancel();
    expect(store.open()).toBe(false);
    expect(store.confirmDiscard()).toBe(false);

    store.openView(TEACHER, h());
    store.onDismissAttempted();
    expect(store.open()).toBe(false);
    expect(hooks.stale).not.toHaveBeenCalled();
    expect(hooks.updated).not.toHaveBeenCalled();
  });

  it('chế độ xem mở sau phiên Sửa còn dirty: cancel() vẫn đóng ngay', () => {
    store.openEdit(TEACHER, h());
    store.form.controls.fullName.setValue('Đổi dở');
    store.form.markAsDirty();
    store.close();

    store.openView(TEACHER, h());
    store.cancel();

    expect(store.open()).toBe(false);
    expect(store.confirmDiscard()).toBe(false);
  });

  it('Xem → Sửa → [Huỷ] chưa đổi: đóng HẲN, không quay lại chế độ xem', () => {
    store.openView(TEACHER, h());
    store.startEdit();
    store.cancel();
    expect(store.open()).toBe(false);
    expect(store.viewing()).toBe(false);
  });

  it('Xem → Sửa → đổi → [Huỷ]: hỏi; Rời khỏi đóng hẳn, không gọi lệnh', () => {
    store.openView(TEACHER, h());
    store.startEdit();
    store.form.controls.note.setValue('khác');
    store.form.markAsDirty();

    store.cancel();
    expect(store.confirmDiscard()).toBe(true);
    store.discard();

    expect(store.open()).toBe(false);
    expect(store.viewing()).toBe(false);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('Xem → Sửa → Lưu: PUT mang version của bản ghi đã đọc, gọi hook của lần openView', () => {
    service.update.mockReturnValue(of(undefined));
    store.openView({ ...TEACHER, version: 'v-moi-doc' }, h());
    store.startEdit();
    store.form.controls.note.setValue('khác');
    store.form.markAsDirty();

    store.save();

    expect(service.update).toHaveBeenCalledWith(
      't1',
      expect.objectContaining({ version: 'v-moi-doc', note: 'khác' }),
    );
    expect(hooks.updated).toHaveBeenCalledTimes(1);
  });

  it('Xem → Sửa → 404: bản ghi cũ; đóng hộp thì báo trang tải lại', () => {
    service.update.mockReturnValue(throwError(() => apiError(TEACHER_ERROR.notFound, 404)));
    store.openView(TEACHER, h());
    store.startEdit();
    store.form.controls.note.setValue('khác');
    store.form.markAsDirty();
    store.save();
    expect(store.stale()).toBe(true);

    store.cancel();

    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });

  it('danh mục môn đang nạp dở khi chuyển Xem → Sửa → đóng: không văng và nạp xong về sau không làm hỏng lần mở kế', () => {
    const treo = new Subject<readonly TeacherSubject[]>();
    lookup.list.mockReturnValue(treo);
    store.openView(TEACHER, h());
    store.startEdit();
    expect(store.optionsLoading()).toBe(true);
    store.cancel();

    treo.next(CATALOG);
    treo.complete();

    expect(store.optionsLoading()).toBe(false);
  });
});
