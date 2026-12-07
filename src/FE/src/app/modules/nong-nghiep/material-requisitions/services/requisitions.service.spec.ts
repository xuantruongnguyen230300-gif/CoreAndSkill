import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { RequisitionsService } from './requisitions.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO = {
  id: 'r1',
  docNo: 'YCCP-20260001',
  householdId: 'h1',
  householdCode: 'NH1',
  householdName: 'Hộ Một',
  requestDate: '2026-11-28',
  status: 'PENDING',
  note: null,
  diseaseDiaryId: null,
  lineCount: 1,
  approvedBy: null,
  approvedAt: null,
  rejectReason: null,
  issueDocumentId: null,
  issueDocNo: null,
  createdAt: null,
  createdBy: null,
  lines: [{ id: 'l1', lineNo: 1, itemType: 'PESTICIDE', itemId: 'p1', itemCode: 'T1', itemName: 'Thuốc', unit: 'lit', quantity: 5 }],
};

describe('RequisitionsService — card material-requisitions.md', () => {
  let service: RequisitionsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), RequisitionsService],
    });
    service = TestBed.inject(RequisitionsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list: mặc định Ngày yêu cầu giảm dần; khoảng ngày và trạng thái lặp gửi đúng tên', () => {
    let status = '';
    service
      .list({ page: 1, pageSize: 20, filters: { requestDateFrom: '2026-11-01', status: 'PENDING,REJECTED' } })
      .subscribe((p) => (status = p.items[0].status));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/material-requisitions');
    expect(req.request.params.get('sortBy')).toBe('requestDate');
    expect(req.request.params.get('requestDateFrom')).toBe('2026-11-01');
    expect(req.request.params.getAll('status')).toEqual(['PENDING', 'REJECTED']);
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
    expect(status).toBe('pending');
  });

  it('create gửi dòng; approve trả số phiếu xuất sinh ra; reject gửi lý do', () => {
    service.create({ householdId: null, lines: [{ itemType: 'PESTICIDE', itemId: 'p1', quantity: 5 }] }).subscribe();
    const c = http.expectOne('/nong-nghiep/material-requisitions');
    expect(c.request.body.householdId).toBeNull();
    c.flush(ok({ id: 'r2', docNo: 'YCCP-2' }));

    let issueNo: string | null = null;
    service.approve('r2').subscribe((r) => (issueNo = r.issueDocNo));
    const a = http.expectOne('/nong-nghiep/material-requisitions/r2/approve');
    expect(a.request.body).toEqual({});
    a.flush(ok({ id: 'r2', status: 'APPROVED', issueDocumentId: 'd1', issueDocNo: 'PXK002' }));
    expect(issueNo).toBe('PXK002');

    service.reject('r3', 'Hết vật tư').subscribe();
    const r = http.expectOne('/nong-nghiep/material-requisitions/r3/reject');
    expect(r.request.body).toEqual({ reason: 'Hết vật tư' });
    r.flush(ok({ id: 'r3', status: 'REJECTED' }));
  });

  it('diary đọc nhật ký dịch bệnh của ?diary= để điền sẵn nông hộ', () => {
    let household = '';
    service.diary('d1').subscribe((d) => (household = d.householdId));
    http.expectOne('/nong-nghiep/disease-diaries/d1').flush(
      ok({ id: 'd1', householdId: 'h9', householdName: 'Hộ Chín', recordedDate: '2026-11-20', plotName: 'Vườn A', seasonName: 'Vụ xuân' }),
    );
    expect(household).toBe('h9');
  });
});
