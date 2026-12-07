import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { SystemNoticeDto } from '../models/system-notice.dto';
import { mapSystemNotice, toNoticePayload } from './system-notices.mapper';
import { SystemNoticesService } from './system-notices.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: SystemNoticeDto = {
  id: 'n1',
  code: 'TB-001',
  title: 'Họp tổng kết',
  content: 'Họp lúc 8h sáng mai.',
  recipientType: 'ROLE',
  recipientCount: 2,
  recipients: [],
  status: 'DRAFT',
  sentAt: null,
  isActive: true,
  createdAt: '2026-11-28T03:00:00+00:00',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: '51027',
};

describe('system-notices mapper', () => {
  it('đổi kiểu người nhận và trạng thái sang giá trị chữ thường; isActive thành active', () => {
    expect(mapSystemNotice(DTO)).toMatchObject({
      recipientType: 'role',
      status: 'draft',
      active: true,
      sentAt: null,
    });
    expect(mapSystemNotice({ ...DTO, recipientType: 'USER', status: 'SENT' })).toMatchObject({
      recipientType: 'user',
      status: 'sent',
    });
  });

  it('toNoticePayload: ALL bỏ danh sách; ROLE lấy vai trò; USER lấy người dùng; nội dung giữ nguyên chuỗi', () => {
    const base = {
      code: ' TB-1 ',
      title: ' Tiêu đề ',
      content: '<b>x</b>\ndòng hai',
      roleIds: ['r1'],
      userIds: ['u1', 'u2'],
      isActive: true,
    };
    expect(toNoticePayload({ ...base, recipientType: 'all' })).toStrictEqual({
      code: 'TB-1',
      title: 'Tiêu đề',
      content: '<b>x</b>\ndòng hai',
      recipientType: 'ALL',
      recipientIds: [],
      isActive: true,
    });
    expect(toNoticePayload({ ...base, recipientType: 'role' }).recipientIds).toEqual(['r1']);
    expect(toNoticePayload({ ...base, recipientType: 'user', version: '9' })).toMatchObject({
      recipientType: 'USER',
      recipientIds: ['u1', 'u2'],
      version: '9',
    });
  });
});

describe('SystemNoticesService', () => {
  let service: SystemNoticesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(SystemNoticesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() và get() map bản ghi; get() lấy người nhận đủ', () => {
    let page: unknown;
    service
      .list({ page: 1, pageSize: 20, filters: { status: 'DRAFT' } })
      .subscribe((r) => (page = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/system-notices');
    expect(req.request.params.get('status')).toBe('DRAFT');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect((page as { items: { status: string }[] }).items[0].status).toBe('draft');

    let one: unknown;
    service.get('n1').subscribe((r) => (one = r));
    http
      .expectOne('/nong-nghiep/system-notices/n1')
      .flush(ok({ ...DTO, recipients: [{ id: 'r1', name: 'Cán bộ' }] }));
    expect((one as { recipients: unknown[] }).recipients).toHaveLength(1);
  });

  it('create, update, delete mang cờ MAN_TU_HIEN_LOI và đúng phương thức', () => {
    const payload = toNoticePayload({
      code: 'a',
      title: 'b',
      content: 'c',
      recipientType: 'all',
      roleIds: [],
      userIds: [],
      isActive: true,
    });
    service.create(payload).subscribe();
    const post = http.expectOne({ method: 'POST', url: '/nong-nghiep/system-notices' });
    expect(post.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    post.flush(ok({ id: 'x' }));

    service.update('n1', { ...payload, version: '1' }).subscribe();
    http.expectOne({ method: 'PUT', url: '/nong-nghiep/system-notices/n1' }).flush(ok(null));
    service.delete('n1').subscribe();
    http.expectOne({ method: 'DELETE', url: '/nong-nghiep/system-notices/n1' }).flush(ok(null));
  });

  it('send() là POST không thân tới /send và trả số người nhận, lúc gửi', () => {
    let kq: unknown;
    service.send('n1').subscribe((r) => (kq = r));
    const req = http.expectOne({ method: 'POST', url: '/nong-nghiep/system-notices/n1/send' });
    expect(req.request.body).toBeNull();
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ recipientCount: 10, sentAt: '2026-11-28T03:00:00+00:00' }));
    expect(kq).toStrictEqual({ recipientCount: 10, sentAt: '2026-11-28T03:00:00+00:00' });
  });

  it('roleOptions() và userOptions() đọc hai endpoint ô chọn, chịu cả dạng trang lẫn mảng', () => {
    let roles: unknown;
    service.roleOptions().subscribe((r) => (roles = r));
    http
      .expectOne((r) => r.url === '/nong-nghiep/system-notices/recipient-options/roles')
      .flush(ok([{ id: 'r1', name: 'Cán bộ kỹ thuật' }]));
    expect(roles).toStrictEqual([{ id: 'r1', label: 'Cán bộ kỹ thuật' }]);

    let users: unknown;
    service.userOptions().subscribe((r) => (users = r));
    http
      .expectOne((r) => r.url === '/nong-nghiep/system-notices/recipient-options/users')
      .flush(
        ok({
          items: [{ id: 'u1', userName: 'an.nv', fullName: 'Nguyễn Văn An' }],
          page: 1,
          pageSize: 100,
          totalCount: 1,
        }),
      );
    expect(users).toStrictEqual([{ id: 'u1', label: 'Nguyễn Văn An (an.nv)' }]);
  });
});
