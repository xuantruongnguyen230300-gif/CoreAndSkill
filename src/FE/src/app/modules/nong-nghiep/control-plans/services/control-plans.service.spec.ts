import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { ControlPlanDto } from '../models/control-plan.dto';
import { mapControlPlan, toControlPlanPayload } from './control-plans.mapper';
import { ControlPlansService } from './control-plans.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: ControlPlanDto = {
  id: 'p1',
  code: 'KS-0001',
  name: 'Kiểm tra quý 4',
  questionSetId: 's1',
  questionSetCode: 'BCH-01',
  questionSetName: 'Bộ vườn rau',
  frequency: 'AD_HOC',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  status: 'IN_PROGRESS',
  note: null,
  householdCount: 2,
  completedCount: 1,
  assessors: [{ userId: 'u1', userName: 'an.nv', fullName: 'Nguyễn Văn An' }],
  lockedAt: null,
  completedAt: null,
  cancelledAt: null,
  households: [
    {
      householdId: 'h1',
      householdCode: 'NH-1',
      householdName: 'Hộ A',
      householdIsActive: true,
      productionGroupId: 'g1',
      productionGroupName: 'Nhóm 1',
      phone: '0912345678',
      provinceName: 'Tỉnh X',
      wardName: 'Xã Y',
      addressDetail: 'Ấp 1',
      plannedDate: '2026-12-15',
      assessmentId: 'a1',
      assessmentStatus: 'NOT_STARTED',
      scorePercent: null,
      passed: null,
    },
  ],
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '77',
};

describe('control-plans mapper — card control-plans.md §0, §1', () => {
  it('map tần suất, trạng thái, phiếu của từng nông hộ và địa chỉ ghép sẵn', () => {
    const plan = mapControlPlan(DTO);
    expect(plan).toMatchObject({
      frequency: 'adHoc',
      status: 'inProgress',
      householdCount: 2,
      version: '77',
    });
    expect(plan.households[0]).toMatchObject({
      code: 'NH-1',
      groupName: 'Nhóm 1',
      address: 'Ấp 1, Xã Y, Tỉnh X',
      assessmentStatus: 'notStarted',
      plannedDate: '2026-12-15',
    });
    expect(mapControlPlan({ ...DTO, households: null }).households).toEqual([]);
  });

  it('payload: ghi chú trống thành null, ngày dự kiến trống thành null, tần suất mã hoá', () => {
    expect(
      toControlPlanPayload({
        name: ' Kế hoạch ',
        questionSetId: 's1',
        frequency: 'reAssessment',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        note: '  ',
        assessorUserIds: ['u1'],
        households: [{ householdId: 'h1', plannedDate: null }],
        version: '5',
      }),
    ).toStrictEqual({
      name: 'Kế hoạch',
      questionSetId: 's1',
      frequency: 'RE_ASSESSMENT',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      note: null,
      assessorUserIds: ['u1'],
      households: [{ householdId: 'h1', plannedDate: null }],
      version: '5',
    });
  });
});

describe('ControlPlansService', () => {
  let service: ControlPlansService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ControlPlansService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() mặc định sắp thời gian bắt đầu giảm dần; trạng thái nhiều giá trị là tham số lặp; lọc khoảng ngày', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        filters: {
          status: 'NEW,PENDING',
          from: '2026-12-01',
          to: '2026-12-31',
          assessorUserId: 'u1',
        },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/control-plans');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.getAll('status')).toEqual(['NEW', 'PENDING']);
    expect(req.request.params.get('from')).toBe('2026-12-01');
    expect(req.request.params.get('assessorUserId')).toBe('u1');
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('create/update/delete mang cờ MAN_TU_HIEN_LOI; lock và cancel là POST thân { version }', () => {
    const payload = toControlPlanPayload({
      name: 'a',
      questionSetId: 's',
      frequency: 'periodic',
      startDate: '2026-12-01',
      endDate: '2026-12-02',
      note: '',
      assessorUserIds: ['u'],
      households: [],
    });
    service.create(payload).subscribe();
    const post = http.expectOne({ method: 'POST', url: '/nong-nghiep/control-plans' });
    expect(post.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    post.flush(ok({ id: 'x' }));
    service.update('p1', { ...payload, version: '1' }).subscribe();
    http.expectOne({ method: 'PUT', url: '/nong-nghiep/control-plans/p1' }).flush(ok(null));
    service.delete('p1').subscribe();
    http.expectOne({ method: 'DELETE', url: '/nong-nghiep/control-plans/p1' }).flush(ok(null));

    service.lock('p1', '9').subscribe();
    const lock = http.expectOne({ method: 'POST', url: '/nong-nghiep/control-plans/p1/lock' });
    expect(lock.request.body).toStrictEqual({ version: '9' });
    lock.flush(ok(null));
    service.cancel('p1', '10').subscribe();
    const cancel = http.expectOne({ method: 'POST', url: '/nong-nghiep/control-plans/p1/cancel' });
    expect(cancel.request.body).toStrictEqual({ version: '10' });
    cancel.flush(ok(null));
  });

  it('staffOptions() gọi staff-options với `search` (không searchText, không /core/users) và đọc mảng trần', () => {
    let rows: unknown;
    service.staffOptions('  an ').subscribe((r) => (rows = r));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/staff-options');
    expect(req.request.params.get('search')).toBe('an');
    expect(req.request.params.has('searchText')).toBe(false);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok([{ userId: 'u1', userName: 'an.nv', fullName: 'Nguyễn Văn An' }]));
    expect(rows).toStrictEqual([{ userId: 'u1', userName: 'an.nv', fullName: 'Nguyễn Văn An' }]);

    service.staffOptions('').subscribe();
    const trong = http.expectOne((r) => r.url === '/nong-nghiep/staff-options');
    expect(trong.request.params.has('search')).toBe(false);
    trong.flush(ok([]));
  });

  it('staffOptions() cắt chữ tìm ở 100 ký tự', () => {
    service.staffOptions('x'.repeat(150)).subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/staff-options');
    expect(req.request.params.get('search')).toHaveLength(100);
    req.flush(ok([]));
  });
});
