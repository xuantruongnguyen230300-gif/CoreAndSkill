import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import type { HouseholdAssessment } from '../models/household-assessment.model';
import { HouseholdAssessmentsService } from './household-assessments.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('HouseholdAssessmentsService — card control-assessments.md §1 (các lần đánh giá của nông hộ)', () => {
  let service: HouseholdAssessmentsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(HouseholdAssessmentsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gọi danh sách phiếu theo hộ: chỉ phiếu COMPLETED, sắp completedAt giảm dần, mang cờ tự hiện lỗi', () => {
    let kq: PagedList<HouseholdAssessment> | undefined;
    service.list('h1', 2, 50).subscribe((r) => (kq = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/control-assessments');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('householdId')).toBe('h1');
    expect(req.request.params.get('status')).toBe('COMPLETED');
    expect(req.request.params.get('sortBy')).toBe('completedAt');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('50');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok({
        items: [
          {
            id: 'a1',
            controlPlanId: 'cp1',
            controlPlanCode: 'KH-1',
            controlPlanName: 'Kiểm tra vệ sinh vườn quý 4',
            householdId: 'h1',
            status: 'COMPLETED',
            completedAt: '2026-11-25T03:12:00+00:00',
            scorePercent: 82.5,
            passed: true,
          },
        ],
        page: 2,
        pageSize: 50,
        totalCount: 61,
      }),
    );
    expect(kq?.totalCount).toBe(61);
    // Chỉ mang đúng các trường section dùng — không rò trường thừa của card sang model.
    expect(kq?.items[0]).toStrictEqual({
      id: 'a1',
      controlPlanId: 'cp1',
      controlPlanName: 'Kiểm tra vệ sinh vườn quý 4',
      completedAt: '2026-11-25T03:12:00+00:00',
      scorePercent: 82.5,
      passed: true,
    });
  });
});
