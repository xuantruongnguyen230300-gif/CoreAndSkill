import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { type ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { SystemNotice } from '../models/system-notice.model';
import { SystemNoticesService } from '../services/system-notices.service';
import { SystemNoticeFormStore } from './system-notice-form.store';

const notice = (over: Partial<SystemNotice> = {}): SystemNotice => ({
  id: 'n1',
  code: 'TB-1',
  title: 'Họp',
  content: 'Họp lúc 8h',
  recipientType: 'role',
  recipientCount: 1,
  recipients: [{ id: 'r1', name: 'Cán bộ' }],
  status: 'draft',
  sentAt: null,
  active: true,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '4',
  ...over,
});

function failure(code: string): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'Business', message: code, messageParams: null, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

describe('SystemNoticeFormStore — soạn, lưu nháp, gửi (spec màn 77, THT-*)', () => {
  let store: SystemNoticeFormStore;
  let service: {
    get: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    send: ReturnType<typeof vi.fn>;
    roleOptions: ReturnType<typeof vi.fn>;
    userOptions: ReturnType<typeof vi.fn>;
  };
  let dialogs: { notify: ReturnType<typeof vi.fn> };
  const saved = vi.fn();

  beforeEach(() => {
    saved.mockReset();
    service = {
      get: vi.fn(() => of(notice())),
      create: vi.fn(() => of({ id: 'n1' })),
      update: vi.fn(() => of(undefined)),
      send: vi.fn(() => of({ recipientCount: 3, sentAt: 't' })),
      roleOptions: vi.fn(() => of([{ id: 'r1', label: 'Cán bộ' }])),
      userOptions: vi.fn(() => of([{ id: 'u1', label: 'An (an)' }])),
    };
    dialogs = { notify: vi.fn(() => of('close')) };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        SystemNoticeFormStore,
        { provide: SystemNoticesService, useValue: service },
        { provide: DialogService, useValue: dialogs },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(SystemNoticeFormStore);
  });

  const fill = (): void => {
    store.form.patchValue({ code: 'TB-9', title: 'Tiêu đề', content: 'Nội dung <b>x</b>' });
  };

  it('Thêm: đối tượng nhận mặc định "tất cả", Hoạt động tick sẵn, không đòi người nhận', () => {
    store.openCreate({ saved });
    expect(store.open()).toBe(true);
    expect(store.recipientType()).toBe('all');
    expect(store.form.controls.isActive.value).toBe(true);
    fill();
    expect(store.validate()).toBe(true);
  });

  it('kiểu vai trò / người dùng đòi ít nhất một người; đổi đối tượng nhận xoá lựa chọn cũ và đọc lên', () => {
    store.openCreate({ saved });
    fill();
    store.form.controls.recipientType.setValue('role');
    expect(store.validate()).toBe(false);
    expect(store.errors().roleIds).not.toBeNull();
    store.form.controls.roleIds.setValue(['r1']);
    expect(store.validate()).toBe(true);

    store.form.controls.recipientType.setValue('user');
    expect(store.form.controls.roleIds.value).toEqual([]);
    expect(store.notice()).toBe('nongNghiep.systemNotices.form.recipientCleared');
    expect(store.validate()).toBe(false);
    expect(store.errors().userIds).not.toBeNull();
  });

  it('nội dung quá 1.000 ký tự bị chặn; chuỗi HTML gõ vào được lưu nguyên văn', () => {
    store.openCreate({ saved });
    fill();
    store.form.controls.content.setValue('x'.repeat(1001));
    expect(store.validate()).toBe(false);
    expect(store.errors().content).not.toBeNull();
    store.form.controls.content.setValue('<script>1</script>');
    expect(store.validate()).toBe(true);
    store.submit();
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({ content: '<script>1</script>' }),
    );
  });

  it('Lưu nháp: tạo, không gửi, đóng hộp và báo nơi dùng tải lại', () => {
    store.openCreate({ saved });
    fill();
    store.submit();
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'TB-9', recipientType: 'ALL', recipientIds: [] }),
    );
    expect(service.send).not.toHaveBeenCalled();
    expect(store.open()).toBe(false);
    expect(saved).toHaveBeenCalledOnce();
  });

  it('[Gửi…] kiểm đủ như Lưu nháp TRƯỚC khi mở hộp xác nhận; xác nhận thì lưu rồi gửi', () => {
    store.openCreate({ saved });
    store.askSend();
    expect(store.confirmSend()).toBe(false);

    fill();
    store.askSend();
    expect(store.confirmSend()).toBe(true);
    store.confirmSendNow();
    expect(service.create).toHaveBeenCalledOnce();
    expect(service.send).toHaveBeenCalledWith('n1');
    expect(store.open()).toBe(false);
    expect(saved).toHaveBeenCalledOnce();
  });

  it('gửi hỏng vì không người nhận: hộp thông báo, hộp soạn ở lại ở chế độ Sửa bản đã lưu, không tạo bản trùng', () => {
    service.send.mockReturnValueOnce(
      throwError(() => failure('NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT')),
    );
    store.openCreate({ saved });
    fill();
    store.askSend();
    store.confirmSendNow();
    expect(dialogs.notify).toHaveBeenCalledOnce();
    expect(store.open()).toBe(true);
    expect(store.isEdit()).toBe(true);
    expect(saved).not.toHaveBeenCalled();

    store.form.markAsDirty();
    store.submit();
    expect(service.update).toHaveBeenCalledWith('n1', expect.objectContaining({ version: '4' }));
    expect(service.create).toHaveBeenCalledTimes(1);
  });

  it('gửi hỏng vì đã gửi rồi (hai người cùng gửi): hộp thông báo rồi đóng và tải lại', () => {
    service.send.mockReturnValueOnce(
      throwError(() => failure('NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT')),
    );
    store.openCreate({ saved });
    fill();
    store.askSend();
    store.confirmSendNow();
    expect(dialogs.notify).toHaveBeenCalledOnce();
    expect(store.open()).toBe(false);
    expect(saved).toHaveBeenCalledOnce();
  });

  it('Sửa: đọc chi tiết trước (người nhận đủ) rồi mới mở hộp; bản ghi không còn thì không mở và tải lại', () => {
    store.openEdit(notice({ recipients: [] }), { saved });
    expect(service.get).toHaveBeenCalledWith('n1');
    expect(store.open()).toBe(true);
    expect(store.form.controls.roleIds.value).toEqual(['r1']);
    expect(store.opening()).toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        SystemNoticeFormStore,
        {
          provide: SystemNoticesService,
          useValue: {
            ...service,
            get: () => throwError(() => failure('NONGNGHIEP.SYSTEM_NOTICE.NOT_FOUND')),
          },
        },
        { provide: DialogService, useValue: dialogs },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    const other = TestBed.inject(SystemNoticeFormStore);
    other.openEdit(notice(), { saved });
    expect(other.open()).toBe(false);
    expect(saved).toHaveBeenCalledOnce();
  });

  it('thông báo đã gửi: chỉ Hoạt động đổi được (sentLocked), không gửi lại', () => {
    service.get.mockReturnValue(of(notice({ status: 'sent', sentAt: 't' })));
    store.openEdit(notice({ status: 'sent' }), { saved });
    expect(store.sentLocked()).toBe(true);
    store.form.controls.isActive.setValue(false);
    store.form.markAsDirty();
    store.submit();
    expect(service.update).toHaveBeenCalledWith(
      'n1',
      expect.objectContaining({ isActive: false, title: 'Họp', version: '4' }),
    );
    expect(service.send).not.toHaveBeenCalled();
  });
});
