import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { NoticeLogDto } from '../models/notice-log.dto';
import { mapNoticeLog } from './notice-history.mapper';
import { NoticeHistoryService } from './notice-history.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: NoticeLogDto = {
  id: 'l1',
  systemNoticeId: 'n1',
  noticeType: 'SYSTEM',
  channel: 'IN_APP',
  recipientUserId: 'u1',
  recipientName: 'Nguyễn Văn An',
  title: 'Họp tổng kết',
  status: 'SUCCESS',
  errorReason: null,
  sentAt: '2026-11-28T03:00:00+00:00',
};

describe('mapNoticeLog', () => {
  it('đổi loại và trạng thái sang giá trị chữ thường của model', () => {
    expect(mapNoticeLog(DTO)).toMatchObject({ noticeType: 'system', status: 'success' });
    expect(mapNoticeLog({ ...DTO, noticeType: 'BUSINESS', status: 'FAILED' })).toMatchObject({
      noticeType: 'business',
      status: 'failed',
    });
  });
});

describe('NoticeHistoryService', () => {
  let service: NoticeHistoryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(NoticeHistoryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() mặc định sắp thời gian gửi giảm dần; truyền tìm và lọc', () => {
    let kq: unknown;
    service
      .list({
        page: 1,
        pageSize: 20,
        searchText: 'họp',
        filters: { status: 'SUCCESS', from: '2026-11-01' },
      })
      .subscribe((r) => (kq = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/notice-history');
    expect(req.request.params.get('sortBy')).toBe('sentAt');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.get('searchText')).toBe('họp');
    expect(req.request.params.get('status')).toBe('SUCCESS');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect((kq as { items: { recipientName: string }[] }).items[0].recipientName).toBe(
      'Nguyễn Văn An',
    );
  });

  it('summary() chỉ gửi from, to, channel, noticeType; bỏ status và searchText', () => {
    let kq: unknown;
    service
      .summary({
        page: 1,
        pageSize: 1,
        searchText: 'x',
        filters: { from: '2026-11-01', to: '2026-11-30', status: 'FAILED', noticeType: 'SYSTEM' },
      })
      .subscribe((r) => (kq = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/notice-history/summary');
    expect(req.request.params.keys().sort()).toEqual(['from', 'noticeType', 'to']);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ sent: 10, success: 9, failed: 1 }));
    expect(kq).toStrictEqual({ sent: 10, success: 9, failed: 1 });
  });
});
