import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { SUBJECT_ERROR, type Subject } from '../models/subject.model';
import { SubjectsService } from '../services/subjects.service';
import { SubjectFormHooks, SubjectFormStore } from './subject-form.store';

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

const SUBJECT: Subject = {
  id: 'm1',
  name: 'Toán',
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

describe('SubjectFormStore — chế độ xem chi tiết (K9, CH-US-02, MH-US-03)', () => {
  let service: Mocked<Pick<SubjectsService, 'create' | 'update'>>;
  let store: SubjectFormStore;
  let hooks: {
    created: ReturnType<typeof vi.fn>;
    updated: ReturnType<typeof vi.fn>;
    stale: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    service = {
      create: vi.fn<SubjectsService['create']>(),
      update: vi.fn<SubjectsService['update']>(),
    };
    hooks = { created: vi.fn(), updated: vi.fn(), stale: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        SubjectFormStore,
        { provide: SubjectsService, useValue: service },
        {
          provide: TranslateService,
          useValue: { instant: (key: string) => `[${key}]` } as unknown as TranslateService,
        },
      ],
    });
    store = TestBed.inject(SubjectFormStore);
  });

  const h = (): SubjectFormHooks => hooks as SubjectFormHooks;

  it('openView(): hộp mở ở chế độ xem với đúng bản ghi, tiêu đề của chi tiết', () => {
    store.openView(SUBJECT, h());
    expect(store.open()).toBe(true);
    expect(store.viewing()).toBe(true);
    expect(store.editing()).toBe(SUBJECT);
    expect(store.titleKey()).toBe('trungTam.subjects.detail.title');
  });

  it('startEdit(): cùng hộp đổi sang form Sửa, ô Tên điền từ bản ghi đang xem, chưa dirty', () => {
    store.openView(SUBJECT, h());
    store.startEdit();

    expect(store.viewing()).toBe(false);
    expect(store.open()).toBe(true);
    expect(store.editing()).toBe(SUBJECT);
    expect(store.titleKey()).toBe('trungTam.subjects.form.titleEdit');
    expect(store.form.controls.name.value).toBe('Toán');
    expect(store.form.dirty).toBe(false);
  });

  it('startEdit() khi chưa mở gì hoặc đang ở Thêm: không làm gì, không mất chữ đang gõ', () => {
    store.startEdit();
    expect(store.open()).toBe(false);
    store.openCreate(h());
    store.form.controls.name.setValue('Đang gõ');
    store.startEdit();
    expect(store.editing()).toBeNull();
    expect(store.form.controls.name.value).toBe('Đang gõ');
  });

  it('openView(): xoá câu lỗi còn sót từ phiên Sửa trước', () => {
    service.update.mockReturnValue(throwError(() => new Error('mạng')));
    store.openEdit(SUBJECT, h());
    store.form.controls.name.setValue('Toán nâng cao');
    store.form.markAsDirty();
    store.save();
    expect(store.error()).not.toBeNull();

    store.openView(SUBJECT, h());

    expect(store.error()).toBeNull();
    expect(store.stale()).toBe(false);
    expect(store.confirmDiscard()).toBe(false);
  });

  it('cancel() và Esc ở chế độ xem: đóng ngay, không hỏi "rời khỏi", không gọi hook', () => {
    store.openView(SUBJECT, h());
    store.cancel();
    expect(store.open()).toBe(false);
    expect(store.confirmDiscard()).toBe(false);

    store.openView(SUBJECT, h());
    store.onDismissAttempted();
    expect(store.open()).toBe(false);
    expect(hooks.stale).not.toHaveBeenCalled();
    expect(hooks.updated).not.toHaveBeenCalled();
  });

  it('chế độ xem mở sau phiên Sửa còn dirty: cancel() vẫn đóng ngay (viewing thắng form.dirty)', () => {
    store.openEdit(SUBJECT, h());
    store.form.controls.name.setValue('Đổi dở');
    store.form.markAsDirty();
    store.close();

    store.openView(SUBJECT, h());
    store.cancel();

    expect(store.open()).toBe(false);
    expect(store.confirmDiscard()).toBe(false);
  });

  it('Xem → Sửa → [Huỷ] chưa đổi: đóng HẲN, không quay lại chế độ xem', () => {
    store.openView(SUBJECT, h());
    store.startEdit();
    store.cancel();
    expect(store.open()).toBe(false);
    expect(store.viewing()).toBe(false);
  });

  it('Xem → Sửa → đổi tên → [Huỷ]: hỏi; Ở lại giữ form Sửa, Rời khỏi đóng hẳn, không gọi lệnh', () => {
    store.openView(SUBJECT, h());
    store.startEdit();
    store.form.controls.name.setValue('Toán nâng cao');
    store.form.markAsDirty();

    store.cancel();
    expect(store.confirmDiscard()).toBe(true);
    store.keepEditing();
    expect(store.viewing()).toBe(false);
    expect(store.open()).toBe(true);

    store.cancel();
    store.discard();
    expect(store.open()).toBe(false);
    expect(store.viewing()).toBe(false);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('Xem → Sửa → Lưu: PUT mang version của bản ghi đã đọc, gọi hook của lần openView', () => {
    service.update.mockReturnValue(of(undefined));
    store.openView({ ...SUBJECT, version: 'v-moi-doc' }, h());
    store.startEdit();
    store.form.controls.name.setValue('  Toán nâng cao ');
    store.form.markAsDirty();

    store.save();

    expect(service.update).toHaveBeenCalledWith('m1', {
      name: 'Toán nâng cao',
      version: 'v-moi-doc',
    });
    expect(hooks.updated).toHaveBeenCalledTimes(1);
  });

  it('Xem → Sửa → Lưu khi chưa đổi gì: đóng như Huỷ, không gọi lệnh', () => {
    store.openView(SUBJECT, h());
    store.startEdit();
    store.save();
    expect(service.update).not.toHaveBeenCalled();
    expect(store.open()).toBe(false);
  });

  it('Xem → Sửa → 404: bản ghi cũ; đóng hộp thì báo trang tải lại', () => {
    service.update.mockReturnValue(throwError(() => apiError(SUBJECT_ERROR.notFound, 404)));
    store.openView(SUBJECT, h());
    store.startEdit();
    store.form.controls.name.setValue('Toán nâng cao');
    store.form.markAsDirty();
    store.save();
    expect(store.stale()).toBe(true);

    store.cancel();

    expect(store.open()).toBe(false);
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });
});
