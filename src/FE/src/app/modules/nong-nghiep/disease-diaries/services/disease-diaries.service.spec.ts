import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { DiseaseDiaryDto } from '../models/disease-diary.dto';
import { mapDiseaseDiary, toDiaryPayload } from './disease-diaries.mapper';
import { DiseaseDiariesService } from './disease-diaries.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: DiseaseDiaryDto = {
  id: 'd1',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Nguyễn Văn A',
  plotId: 'p1',
  plotCode: 'V-1',
  plotName: 'Vườn 1',
  diseaseId: 'x1',
  diseaseCode: 'B1',
  diseaseName: 'Sâu cuốn lá',
  recordedDate: '2027-04-08',
  description: 'Lá có đốm nâu',
  requisitionStatus: 'REJECTED',
  requisitionRequestedBy: null,
  requisitionRequestedAt: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  regulation: { id: 'r1', name: 'Quy định A', description: 'Phun thuốc', isActive: true },
};

describe('disease-diaries.mapper', () => {
  it('trạng thái yêu cầu cấp phát đổi sang giá trị model; quy định chỉ ở chi tiết', () => {
    const d = mapDiseaseDiary(DTO);
    expect(d.requisitionStatus).toBe('rejected');
    expect(d.regulation).toEqual({ id: 'r1', name: 'Quy định A', description: 'Phun thuốc' });
    expect(mapDiseaseDiary({ ...DTO, regulation: undefined }).regulation).toBeNull();
  });

  it('thân Ghi nhật ký: mô tả trống là null', () => {
    const p = toDiaryPayload({
      seasonId: 's1',
      householdId: 'h1',
      plotId: 'p1',
      diseaseId: 'x1',
      recordedDate: '2027-04-08',
      description: '  ',
    });
    expect(p.description).toBeNull();
  });
});

describe('DiseaseDiariesService — card disease-diaries.md', () => {
  let http: HttpTestingController;
  let service: DiseaseDiariesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DiseaseDiariesService);
  });
  afterEach(() => http.verify());

  it('danh sách: trạng thái yêu cầu là tham số lặp, mặc định ngày ghi nhận giảm dần', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: { requisitionStatus: 'NONE,REJECTED', recordedFrom: '2027-04-01' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/disease-diaries');
    expect(req.request.params.getAll('requisitionStatus')).toEqual(['NONE', 'REJECTED']);
    expect(req.request.params.get('sortBy')).toBe('recordedDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('Yêu cầu cấp phát: POST thân rỗng tới request-requisition', () => {
    service.requestRequisition('d1').subscribe();
    const req = http.expectOne('/nong-nghiep/disease-diaries/d1/request-requisition');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(ok(null));
  });
});
