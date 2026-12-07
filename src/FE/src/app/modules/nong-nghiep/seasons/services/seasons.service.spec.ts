import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type { SeasonDto } from '../models/season.dto';
import type { LaunchPreview, Season } from '../models/season.model';
import { mapLaunchPreview, mapSeason, toSeasonPayload } from './seasons.mapper';
import { SeasonsService } from './seasons.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const ADDRESS = {
  provinceCode: '80',
  provinceName: 'Tỉnh Tây Ninh',
  wardCode: '28165',
  wardName: 'Xã Phước Lý',
  detail: 'Ấp Trong',
  inCatalog: true,
};

const DTO: SeasonDto = {
  id: 's1',
  productionGroupId: 'g1',
  productionGroupCode: 'NSX-01',
  productionGroupName: 'Nhóm SX Rau tía tô',
  productionGroupIsActive: true,
  name: 'Tía tô vụ xuân',
  field: 'CROP',
  cropSpeciesId: 'c1',
  cropSpeciesCode: '00221',
  cropSpeciesName: 'Tía tô',
  cropVarietyId: null,
  cropVarietyCode: null,
  cropVarietyName: null,
  cropVarietyIsActive: null,
  provinceCode: '80',
  provinceName: 'Tỉnh Tây Ninh',
  seasonType: 'OFF_SEASON',
  mainProductId: null,
  mainProductCode: null,
  mainProductName: null,
  mainProductIsActive: null,
  processId: 'p1',
  processName: 'Quy trình tía tô',
  processStatus: 'INACTIVE',
  processVersionNo: 2,
  standard: 'VIETGAP',
  diseaseRegulationId: null,
  diseaseRegulationName: null,
  diseaseRegulationIsActive: null,
  startDate: '2027-03-01',
  expectedEndDate: '2027-06-30',
  harvestFrom: '2027-05-15',
  harvestTo: '2027-06-20',
  lastLaunchDate: '2027-03-10',
  note: null,
  status: 'IN_SEASON',
  launchedAt: '2027-03-02T01:10:00+00:00',
  completedAt: null,
  cancelledAt: null,
  cancelReason: null,
  householdCount: 2,
  plotCount: 3,
  areaHa: 2.5,
  expectedYield: 37.5,
  yieldUnit: 'tan',
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '51027',
  plots: [
    {
      plotId: 'pl1',
      plotCode: 'NH-0001.001',
      plotName: 'Vườn trước nhà',
      areaHa: 1,
      address: ADDRESS,
      householdId: 'h1',
      householdCode: 'NH-0001',
      householdName: 'Nguyễn Thị Xuân',
    },
  ],
  statusHistory: [
    { status: 'CREATED', at: '2027-02-20T08:20:11+00:00', reason: null },
    { status: 'IN_SEASON', at: '2027-03-02T01:10:00+00:00', reason: null },
  ],
  taskCount: 42,
  requiredTasksOpen: 40,
  productionPlanId: 'kh1',
  costPlanId: 'cp1',
};

describe('mapSeason — hình dạng theo card seasons.md §1', () => {
  it('trạng thái, loại thời vụ, trạng thái quy trình hiện hành đổi sang giá trị màn hình; lĩnh vực hạ chữ thường', () => {
    expect(mapSeason(DTO)).toMatchObject({
      status: 'running',
      seasonType: 'offSeason',
      processStatus: 'stopped',
      field: 'crop',
      requiredTasksOpen: 40,
      productionPlanId: 'kh1',
    });
  });

  it('vườn đọc từ plots[] và lịch sử trạng thái giữ thứ tự thời gian', () => {
    const s = mapSeason(DTO);
    expect(s.plots.map((p) => p.plotName)).toEqual(['Vườn trước nhà']);
    expect(s.plots[0].selectable).toBe(true);
    expect(s.history.map((h) => h.status)).toEqual(['created', 'running']);
  });

  it('danh sách không mang field chỉ-chi-tiết: mặc định rỗng và 0, kế hoạch null', () => {
    const {
      plots,
      statusHistory,
      taskCount,
      requiredTasksOpen,
      productionPlanId,
      costPlanId,
      ...list
    } = DTO;
    void [plots, statusHistory, taskCount, requiredTasksOpen, productionPlanId, costPlanId];
    expect(mapSeason(list)).toMatchObject({
      plots: [],
      history: [],
      taskCount: 0,
      requiredTasksOpen: 0,
      productionPlanId: null,
      costPlanId: null,
    });
  });
});

describe('toSeasonPayload', () => {
  const form = {
    productionGroupId: 'g1',
    name: ' Tía tô vụ xuân ',
    cropVarietyId: null,
    provinceCode: '80',
    seasonType: 'main' as const,
    mainProductId: null,
    processId: 'p1',
    regulationId: null,
    startDate: '2027-03-01',
    expectedEndDate: '2027-06-30',
    harvestFrom: '2027-05-15',
    harvestTo: '2027-06-20',
    lastLaunchDate: '2027-03-10',
    note: '  ',
  };

  it('tên cắt khoảng trắng, ghi chú trống thành null, loại thời vụ lên dây viết hoa', () => {
    expect(toSeasonPayload(form)).toMatchObject({
      name: 'Tía tô vụ xuân',
      note: null,
      seasonType: 'MAIN',
      diseaseRegulationId: null,
    });
  });

  it('plotIds vắng thì không có field (giữ nguyên vườn); có mặt thì gửi; version và launch chỉ khi truyền', () => {
    expect('plotIds' in toSeasonPayload(form)).toBe(false);
    expect('launch' in toSeasonPayload(form)).toBe(false);
    expect(toSeasonPayload({ ...form, plotIds: [] }, { launch: true, version: '7' })).toMatchObject(
      {
        plotIds: [],
        launch: true,
        version: '7',
      },
    );
  });
});

describe('mapLaunchPreview', () => {
  it('mã điều kiện lạ bị bỏ; mã quen đổi sang camelCase kèm tham số', () => {
    const preview: LaunchPreview = mapLaunchPreview({
      canLaunch: false,
      blockers: [
        { code: 'NO_PLOTS' },
        { code: 'LAUNCH_DEADLINE_PASSED', params: { Deadline: '2027-03-10' } },
        { code: 'UNKNOWN_FUTURE_CODE' },
      ],
    });
    expect(preview.blockers).toEqual([
      { code: 'noPlots', params: {} },
      { code: 'deadlinePassed', params: { Deadline: '2027-03-10' } },
    ]);
    expect(preview.taskCount).toBe(0);
  });
});

describe('SeasonsService', () => {
  let service: SeasonsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(SeasonsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list(): chưa chọn cột sắp xếp thì gửi startDate giảm dần; trạng thái nhiều giá trị thành tham số lặp; khoảng ngày là from, to', () => {
    let first: Season | undefined;
    service
      .list({
        page: 2,
        pageSize: 50,
        searchText: 'xuân',
        filters: {
          status: 'CREATED,IN_SEASON',
          from: '2027-06-01',
          to: '2027-08-31',
          productionGroupId: 'g1',
        },
      })
      .subscribe((p) => (first = p.items[0]));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/seasons');
    const p = req.request.params;
    expect(p.getAll('status')).toEqual(['CREATED', 'IN_SEASON']);
    expect(p.get('from')).toBe('2027-06-01');
    expect(p.get('to')).toBe('2027-08-31');
    expect(p.get('productionGroupId')).toBe('g1');
    expect(p.get('searchText')).toBe('xuân');
    expect(p.get('sortBy')).toBe('startDate');
    expect(p.get('sortDescending')).toBe('true');
    expect(p.get('page')).toBe('2');
    req.flush(ok({ items: [DTO], page: 2, pageSize: 50, totalCount: 1 }));
    expect(first?.name).toBe('Tía tô vụ xuân');
  });

  it('list(): đã chọn cột thì giữ nguyên chiều người dùng chọn (tăng dần không gửi sortDescending)', () => {
    service.list({ page: 1, pageSize: 20, sortBy: 'startDate' }).subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/seasons');
    expect(req.request.params.get('sortBy')).toBe('startDate');
    expect(req.request.params.has('sortDescending')).toBe(false);
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('summary(): cùng bộ lọc, KHÔNG phân trang và KHÔNG sắp xếp', () => {
    service
      .summary({ page: 1, pageSize: 1, searchText: 'x', filters: { status: 'CREATED' } })
      .subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/seasons/summary');
    expect(req.request.params.getAll('status')).toEqual(['CREATED']);
    expect(req.request.params.has('page')).toBe(false);
    expect(req.request.params.has('sortBy')).toBe(false);
    req.flush(
      ok({
        seasonCount: 0,
        householdCount: 0,
        areaHa: 0,
        expectedYield: null,
        yieldUnit: null,
        hasMultipleYieldUnits: false,
      }),
    );
  });

  it('create(): POST thân đủ; launch = true đi cùng một lệnh (một giao dịch)', () => {
    service
      .create(toSeasonPayload({ ...baseForm(), plotIds: ['pl1'] }, { launch: true }))
      .subscribe();
    const req = httpMock.expectOne('/nong-nghiep/seasons');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toMatchObject({ plotIds: ['pl1'], launch: true });
    req.flush(ok({ id: 's9' }));
  });

  it('assignPlots(): PUT …/plots thay toàn bộ tập vườn kèm version', () => {
    service.assignPlots('s1', ['pl1', 'pl2'], '51027').subscribe();
    const req = httpMock.expectOne('/nong-nghiep/seasons/s1/plots');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ plotIds: ['pl1', 'pl2'], version: '51027' });
    req.flush(ok(null));
  });

  it('plotOptions(): nhóm, mùa vụ đang sửa, khoảng ngày, selectable và cỡ trang kẹp 200; map ra vườn kèm lý do không chọn được', () => {
    let items: readonly { selectable: boolean; reason: string | null }[] = [];
    service
      .plotOptions(
        'g1',
        { seasonId: 's1', startDate: '2027-03-01', endDate: '2027-06-30' },
        { search: ' Trước ', selectable: false, page: 1, pageSize: 500 },
      )
      .subscribe((p) => (items = p.items));
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/seasons/plot-options');
    const p = req.request.params;
    expect(p.get('productionGroupId')).toBe('g1');
    expect(p.get('seasonId')).toBe('s1');
    expect(p.get('startDate')).toBe('2027-03-01');
    expect(p.get('endDate')).toBe('2027-06-30');
    expect(p.get('selectable')).toBe('false');
    expect(p.get('pageSize')).toBe('200');
    expect(p.get('searchText')).toBe('Trước');
    req.flush(
      ok({
        items: [
          {
            plotId: 'pl1',
            plotCode: 'NH-0001.001',
            plotName: 'Vườn A',
            areaHa: 1,
            address: ADDRESS,
            householdId: 'h1',
            householdCode: 'NH-0001',
            householdName: 'Hộ A',
            selectable: false,
            unselectableReason: 'PLOT_HELD',
            heldBySeasonId: 's2',
            heldBySeasonName: 'Tía tô vụ đông',
            heldByEndDate: '2027-02-28',
          },
        ],
        page: 1,
        pageSize: 200,
        totalCount: 1,
      }),
    );
    expect(items[0]).toMatchObject({ selectable: false, reason: 'plotHeld' });
  });

  it('plotOptions(): thiếu một đầu ngày thì không gửi khoảng ngày (không vườn nào bị coi là đang bị giữ)', () => {
    service
      .plotOptions(
        'g1',
        { seasonId: null, startDate: '2027-03-01', endDate: null },
        { search: '', selectable: true, page: 1, pageSize: 20 },
      )
      .subscribe();
    const req = httpMock.expectOne((r) => r.url === '/nong-nghiep/seasons/plot-options');
    expect(req.request.params.has('startDate')).toBe(false);
    expect(req.request.params.has('endDate')).toBe(false);
    expect(req.request.params.has('seasonId')).toBe(false);
    req.flush(ok({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('launchPreview(), launch(), complete(), cancel(): đúng đường dẫn và thân', () => {
    service.launchPreview('s1').subscribe();
    httpMock
      .expectOne('/nong-nghiep/seasons/s1/launch-preview')
      .flush(ok({ canLaunch: true, blockers: [], taskCount: 42, plotCount: 3, householdCount: 2 }));

    let plots = 0;
    service.launch('s1', '9').subscribe((r) => (plots = r.plotCount));
    const launch = httpMock.expectOne('/nong-nghiep/seasons/s1/launch');
    expect(launch.request.body).toEqual({ version: '9' });
    launch.flush(ok({ taskCount: 42, plotCount: 3, householdCount: 2, missingPriceItemCount: 0 }));
    expect(plots).toBe(3);

    service.complete('s1', '10').subscribe();
    const complete = httpMock.expectOne('/nong-nghiep/seasons/s1/complete');
    expect(complete.request.body).toEqual({ version: '10' });
    complete.flush(ok(null));

    service.cancel('s1', 'Mất mùa do úng', '11').subscribe();
    const cancel = httpMock.expectOne('/nong-nghiep/seasons/s1/cancel');
    expect(cancel.request.body).toEqual({ reason: 'Mất mùa do úng', version: '11' });
    cancel.flush(ok(null));
  });
});

function baseForm() {
  return {
    productionGroupId: 'g1',
    name: 'Tía tô vụ xuân',
    cropVarietyId: null,
    provinceCode: null,
    seasonType: null,
    mainProductId: null,
    processId: 'p1',
    regulationId: null,
    startDate: '2027-03-01',
    expectedEndDate: '2027-06-30',
    harvestFrom: '2027-05-15',
    harvestTo: '2027-06-20',
    lastLaunchDate: '2027-03-10',
    note: '',
  };
}
