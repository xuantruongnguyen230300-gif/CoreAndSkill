import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { TaskDto } from '../models/task.dto';
import { toProcessTaskDatesPayload, toTaskCreatePayload, mapTask } from './tasks.mapper';
import { TasksService } from './tasks.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: TaskDto = {
  id: 't1',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonStatus: 'IN_SEASON',
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Nguyễn Văn A',
  householdIsActive: true,
  plotId: 'p1',
  plotCode: 'V-1',
  plotName: 'Vườn 1',
  plotAreaHa: 0.5,
  source: 'PROCESS',
  reason: null,
  name: 'Bón lót',
  instruction: null,
  isRequired: true,
  needsTechnicalCheck: false,
  needsApproval: true,
  plannedStartDate: '2027-03-05',
  plannedEndDate: '2027-03-07',
  actualDate: null,
  status: 'NOT_STARTED',
  isOverdue: true,
  displayStatus: 'OVERDUE',
  reportNote: null,
  reportedBy: null,
  reportedAt: null,
  approvedBy: null,
  approvedAt: null,
  reworkReason: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
};

describe('tasks.mapper — nhãn Quá hạn tính, không đè Chờ duyệt (spec màn 57)', () => {
  it('Chưa thực hiện quá hạn → nhãn overdue, trạng thái lưu vẫn todo', () => {
    const t = mapTask(DTO);
    expect(t.status).toBe('todo');
    expect(t.displayStatus).toBe('overdue');
    expect(t.seasonRunning).toBe(true);
  });

  it('Chờ duyệt (đã báo) giữ nhãn pending dù máy chủ gửi cờ quá hạn; Chờ duyệt phát sinh giữ pendingExtra', () => {
    expect(mapTask({ ...DTO, status: 'PENDING_APPROVAL' }).displayStatus).toBe('pending');
    expect(mapTask({ ...DTO, status: 'PENDING_EXTRA' }).displayStatus).toBe('pendingExtra');
  });

  it('thiếu displayStatus thì đọc cờ isOverdue; lý do phát sinh đổi sang đoạn khoá dịch', () => {
    expect(mapTask({ ...DTO, displayStatus: null, isOverdue: false }).displayStatus).toBe('todo');
    expect(mapTask({ ...DTO, source: 'EXTRA', reason: 'DISEASE_PEST' }).reason).toBe('diseasePest');
  });

  it('thân Thêm có seasonId, plotIds; thân sửa ngày của việc theo quy trình giữ nguyên các ô khác và mang version', () => {
    const create = toTaskCreatePayload({
      seasonId: 's1',
      reason: 'OTHER',
      name: ' Phun thuốc ',
      instruction: '',
      isRequired: false,
      needsTechnicalCheck: false,
      plannedStartDate: '2027-04-10',
      plannedEndDate: '2027-04-12',
      laborCostType: '',
      laborNorm: null,
      materials: [{ group: 'PESTICIDE', id: 'm1', norm: 1.5 }],
      plotIds: ['p1', 'p2'],
    });
    expect(create).toMatchObject({
      seasonId: 's1',
      name: 'Phun thuốc',
      instruction: null,
      laborCostType: null,
      plotIds: ['p1', 'p2'],
      materials: [{ materialGroup: 'PESTICIDE', materialId: 'm1', norm: 1.5 }],
    });
    const dates = toProcessTaskDatesPayload(mapTask(DTO), {
      start: '2027-03-06',
      end: '2027-03-09',
    });
    expect(dates).toMatchObject({
      name: 'Bón lót',
      plannedStartDate: '2027-03-06',
      plannedEndDate: '2027-03-09',
      version: 'v1',
    });
    expect(dates.reason).not.toBe('OTHER');
  });
});

describe('TasksService — card tasks.md', () => {
  let http: HttpTestingController;
  let service: TasksService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TasksService);
  });
  afterEach(() => http.verify());

  it('danh sách: status gửi tham số lặp, mặc định sắp theo plannedEndDate tăng dần', () => {
    service
      .list({
        page: 1,
        pageSize: 20,
        searchText: 'bón',
        filters: { source: 'EXTRA', status: 'PENDING,REWORK', plannedFrom: '2027-03-01' },
      })
      .subscribe();
    const req = http.expectOne((r) => r.url === '/nong-nghiep/tasks');
    expect(req.request.params.getAll('status')).toEqual(['PENDING', 'REWORK']);
    expect(req.request.params.get('source')).toBe('EXTRA');
    expect(req.request.params.get('plannedFrom')).toBe('2027-03-01');
    expect(req.request.params.get('sortBy')).toBe('plannedEndDate');
    expect(req.request.params.has('sortDescending')).toBe(false);
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));
  });

  it('số đếm: GET …/summary không phân trang; done lấy từ completed', () => {
    let got: unknown;
    service
      .summary({ page: 1, pageSize: 1, filters: { source: 'PROCESS' } })
      .subscribe((s) => (got = s));
    const req = http.expectOne((r) => r.url === '/nong-nghiep/tasks/summary');
    expect(req.request.params.has('page')).toBe(false);
    req.flush(ok({ all: 5, notStarted: 1, pending: 2, rework: 1, overdue: 1, completed: 3 }));
    expect(got).toEqual({ all: 5, pending: 2, rework: 1, overdue: 1, done: 3 });
  });

  it('ba lệnh: report, approve, rework gửi version; rework mang lý do', () => {
    service.report('t1', { doneDate: '2027-03-06', note: null, version: 'v1' }).subscribe();
    const report = http.expectOne('/nong-nghiep/tasks/t1/report');
    expect(report.request.body).toEqual({ doneDate: '2027-03-06', note: null, version: 'v1' });
    report.flush(ok(null));
    service.approve('t1', 'v2').subscribe();
    const approve = http.expectOne('/nong-nghiep/tasks/t1/approve');
    expect(approve.request.body).toEqual({ version: 'v2' });
    approve.flush(ok(null));
    service.rework('t1', 'Chưa đạt', 'v3').subscribe();
    const rework = http.expectOne('/nong-nghiep/tasks/t1/rework');
    expect(rework.request.body).toEqual({ reason: 'Chưa đạt', version: 'v3' });
    rework.flush(ok(null));
  });
});
