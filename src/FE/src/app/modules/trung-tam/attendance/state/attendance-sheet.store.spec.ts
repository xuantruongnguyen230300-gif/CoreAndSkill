import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import type { AttendanceRow, AttendanceSheet } from '../models/attendance.model';
import { AttendanceService } from '../services/attendance.service';
import { AttendanceClassOptionsStore } from './attendance-class-options.store';
import { AttendanceSheetStore } from './attendance-sheet.store';

function apiError(
  code: string,
  status: number,
  fieldErrors: ApiFailure['error']['fieldErrors'] = null,
) {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: `msg:${code}`, messageParams: null, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const row = (id: string, name: string, status: AttendanceRow['status'] = null): AttendanceRow => ({
  enrollmentId: id,
  studentId: `s-${id}`,
  studentName: name,
  birthDate: null,
  status,
  note: null,
});

const NEW_SHEET: AttendanceSheet = {
  classId: 'c1',
  className: 'Toán 9A',
  sessionDate: '2026-09-16',
  sessionId: null,
  version: null,
  note: null,
  rows: [row('e1', 'An'), row('e2', 'Bình')],
};

const SAVED_SHEET: AttendanceSheet = {
  ...NEW_SHEET,
  sessionId: 'ss1',
  version: '7',
  rows: [row('e1', 'An', 'present'), row('e2', 'Bình', 'present')],
};

describe('AttendanceSheetStore', () => {
  let service: Mocked<Pick<AttendanceService, 'sheet' | 'create' | 'update'>>;
  let perms: Record<string, boolean>;
  let store: AttendanceSheetStore;
  let toast: ToastService;

  beforeEach(() => {
    perms = { 'trung-tam.attendance.create': true, 'trung-tam.attendance.update': true };
    service = {
      sheet: vi.fn<AttendanceService['sheet']>().mockReturnValue(of(NEW_SHEET)),
      create: vi.fn<AttendanceService['create']>().mockReturnValue(of({ id: 'ss1' })),
      update: vi.fn<AttendanceService['update']>().mockReturnValue(of(undefined)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        AttendanceSheetStore,
        { provide: AttendanceService, useValue: service },
        {
          provide: AttendanceClassOptionsStore,
          useValue: { load: vi.fn(), find: () => null, options: signal([]) },
        },
        { provide: AuthService, useValue: { coQuyen: (k: string) => perms[k] ?? false } },
        {
          provide: TranslateService,
          useValue: {
            instant: (key: string) => `[${key}]`,
            stream: (key: string) => of(`[${key}]`),
          } as unknown as TranslateService,
        },
      ],
    });
    store = TestBed.inject(AttendanceSheetStore);
    toast = TestBed.inject(ToastService);
  });

  const open = (): void => store.init('c1', '2026-09-16');

  it('chưa chọn lớp: thân lưới là ca rỗng noClass, không gọi máy chủ', () => {
    store.init(null, null);
    expect(store.gridState()).toBe('empty');
    expect(store.emptyKind()).toBe('noClass');
    expect(service.sheet).not.toHaveBeenCalled();
  });

  it('mở bằng liên kết có lớp và ngày: tải bảng, buổi mới có quyền Thêm là chế độ create, chọn sẵn Có mặt', () => {
    open();
    expect(service.sheet).toHaveBeenCalledWith('c1', '2026-09-16');
    expect(store.view()).toBe('create');
    expect(store.editable()).toBe(true);
    expect(store.counts()).toStrictEqual({ present: 2, excused: 0, unexcused: 0 });
    expect(store.dirty()).toBe(false);
    expect(store.saveDisabledReason()).toBeNull();
  });

  it('ngày ở tương lai hay vắng trên liên kết: dùng hôm nay, không điểm danh ngày tương lai', () => {
    store.init('c1', '2999-01-01');
    expect(service.sheet).toHaveBeenLastCalledWith('c1', store.today);
    store.init('c1', null);
    expect(service.sheet).toHaveBeenLastCalledWith('c1', store.today);
  });

  it('buổi mới mà thiếu quyền Thêm: ca noSession, không dải tóm tắt, không sửa được', () => {
    perms['trung-tam.attendance.create'] = false;
    open();
    expect(store.view()).toBe('noSession');
    expect(store.emptyKind()).toBe('noSession');
    expect(store.showSummary()).toBe(false);
    store.setStatus('e1', 'excused');
    expect(store.dirty()).toBe(false);
  });

  it('buổi đã lưu: có quyền Sửa thì sửa được, nút Lưu khoá tới khi có thay đổi; thiếu quyền Sửa thì chỉ đọc', () => {
    service.sheet.mockReturnValue(of(SAVED_SHEET));
    open();
    expect(store.view()).toBe('edit');
    expect(store.saveDisabledReason()).toBe('trungTam.attendance.action.saveDisabled');
    store.setStatus('e1', 'excused');
    expect(store.dirty()).toBe(true);
    expect(store.saveDisabledReason()).toBeNull();
    store.setStatus('e1', 'present');
    expect(store.dirty()).toBe(false);
  });

  it('buổi đã lưu thiếu quyền Sửa: chế độ readonly, ô không sửa được', () => {
    perms['trung-tam.attendance.update'] = false;
    service.sheet.mockReturnValue(of(SAVED_SHEET));
    open();
    expect(store.view()).toBe('readonly');
    store.setStatus('e1', 'excused');
    expect(store.dirty()).toBe(false);
  });

  it('lớp chưa có học sinh: ca noEnrollment', () => {
    service.sheet.mockReturnValue(of({ ...NEW_SHEET, rows: [] }));
    open();
    expect(store.emptyKind()).toBe('noEnrollment');
    expect(store.gridState()).toBe('empty');
  });

  it('tìm không ra: ca noResults, lưới empty-filtered; lựa chọn giữ qua tìm và đổi trang', () => {
    open();
    store.setStatus('e1', 'unexcused');
    store.setSearch('zzz');
    expect(store.gridState()).toBe('empty-filtered');
    store.setSearch('');
    expect(store.counts().unexcused).toBe(1);
    expect(store.gridRows().map((r) => r.status)).toStrictEqual(['unexcused', 'present']);
  });

  it('tải hỏng: lưới error; reload() tải lại', () => {
    service.sheet.mockReturnValueOnce(throwError(() => new Error('mạng')));
    open();
    expect(store.gridState()).toBe('error');
    store.reload();
    expect(store.gridState()).toBe('ready');
  });

  it('lưu buổi mới: POST đủ mọi học sinh, toast, rồi tải lại để có sessionId', () => {
    open();
    service.sheet.mockReturnValue(of(SAVED_SHEET));
    const thanhCong = vi.spyOn(toast, 'thanhCong');
    store.setStatus('e2', 'excused');
    store.save();
    expect(service.create).toHaveBeenCalledWith({
      classId: 'c1',
      sessionDate: '2026-09-16',
      note: null,
      rows: [
        { enrollmentId: 'e1', status: 'present', note: null },
        { enrollmentId: 'e2', status: 'excused', note: null },
      ],
    });
    expect(thanhCong).toHaveBeenCalledTimes(1);
    expect(service.sheet).toHaveBeenCalledTimes(2);
    expect(store.view()).toBe('edit');
    expect(store.dirty()).toBe(false);
    expect(store.saving()).toBe(false);
  });

  it('lưu buổi đã có: PUT kèm version, không bao giờ POST', () => {
    service.sheet.mockReturnValue(of(SAVED_SHEET));
    open();
    store.setStatus('e1', 'unexcused');
    store.save();
    expect(service.create).not.toHaveBeenCalled();
    expect(service.update).toHaveBeenCalledWith('ss1', {
      note: null,
      rows: [
        { enrollmentId: 'e1', status: 'unexcused', note: null },
        { enrollmentId: 'e2', status: 'present', note: null },
      ],
      version: '7',
    });
  });

  it('đang lưu: bấm lặp chỉ gửi một lần', () => {
    open();
    const pending = new Subject<{ id: string }>();
    service.create.mockReturnValue(pending);
    store.save();
    store.save();
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(store.saving()).toBe(true);
    expect(store.classControl.disabled).toBe(true);
    pending.complete();
    expect(store.saving()).toBe(false);
    expect(store.classControl.enabled).toBe(true);
  });

  it('409: toast cảnh báo, tải lại buổi và bỏ thay đổi đang sửa', () => {
    open();
    const canhBao = vi.spyOn(toast, 'canhBao');
    service.create.mockReturnValue(throwError(() => apiError('CORE.CONCURRENCY.CONFLICT', 409)));
    service.sheet.mockReturnValue(of(SAVED_SHEET));
    store.setStatus('e1', 'excused');
    store.save();
    expect(canhBao).toHaveBeenCalledTimes(1);
    expect(service.sheet).toHaveBeenCalledTimes(2);
    expect(store.dirty()).toBe(false);
    expect(store.view()).toBe('edit');
  });

  it('ROSTER_CHANGED: Alert bật, thay đổi dở còn nguyên, nút Lưu khoá; reload() gỡ Alert', () => {
    open();
    service.create.mockReturnValue(
      throwError(() => apiError('TRUNGTAM.ATTENDANCE.ROSTER_CHANGED', 422)),
    );
    store.setStatus('e1', 'excused');
    store.save();
    expect(store.rosterChanged()).toBe(true);
    expect(store.dirty()).toBe(true);
    expect(store.saveDisabledReason()).toBe('trungTam.attendance.action.saveDisabledRoster');
    store.reload();
    expect(store.rosterChanged()).toBe(false);
    expect(store.dirty()).toBe(false);
  });

  it('lỗi SessionDate của máy chủ hiện dưới ô Ngày, không toast', () => {
    open();
    const loi = vi.spyOn(toast, 'loi');
    service.create.mockReturnValue(
      throwError(() =>
        apiError('CORE.VALIDATION.FAILED', 422, {
          SessionDate: [{ code: 'TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE', messageParams: null }],
        }),
      ),
    );
    store.save();
    expect(store.dateError()).toBe('[loi.TRUNGTAM.ATTENDANCE.SESSION_DATE_FUTURE]');
    expect(loi).not.toHaveBeenCalled();
  });

  it('đổi Lớp khi còn thay đổi chưa lưu: ô trả về giá trị cũ, hỏi; "Ở lại" giữ nguyên, "Rời khỏi" đổi sang lớp mới', () => {
    open();
    store.setStatus('e1', 'excused');
    store.classControl.setValue('c2');
    expect(store.confirmDiscard()).toBe(true);
    expect(store.classControl.value).toBe('c1');
    expect(store.dirty()).toBe(true);
    store.keepEditing();
    expect(store.confirmDiscard()).toBe(false);
    expect(service.sheet).toHaveBeenCalledTimes(1);

    store.classControl.setValue('c2');
    store.discardChanges();
    expect(store.classControl.value).toBe('c2');
    expect(store.dirty()).toBe(false);
    expect(service.sheet).toHaveBeenLastCalledWith('c2', '2026-09-16');
  });

  it('đổi Lớp khi chưa sửa gì: tải ngay, không hỏi', () => {
    open();
    store.classControl.setValue('c2');
    expect(store.confirmDiscard()).toBe(false);
    expect(service.sheet).toHaveBeenLastCalledWith('c2', '2026-09-16');
  });

  it('xoá ô Lớp: về ca noClass, không tải', () => {
    open();
    store.classControl.setValue(null);
    expect(store.emptyKind()).toBe('noClass');
    expect(store.applied()).toBeNull();
  });
});
