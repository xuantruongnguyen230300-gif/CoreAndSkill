import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import type {
  ProcessStageDto,
  ProcessTaskDto,
  ProductionProcessDto,
} from '../models/production-process.dto';
import { emptyTree } from '../state/process-tree';
import { mapProductionProcess, toProcessPayload } from './production-processes.mapper';
import { ProductionProcessesService } from './production-processes.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const TASK: ProcessTaskDto = {
  id: 'task-1',
  number: '1.1.1',
  name: 'Cày xới đất',
  instruction: null,
  isRequired: true,
  needsTechnicalCheck: false,
  needsApproval: true,
  isRecurring: false,
  startDay: 1,
  endDay: 7,
  laborCostType: 'Công làm đất',
  laborNorm: 16,
  materials: [
    {
      materialGroup: 'FERTILIZER',
      materialId: 'pb-1',
      materialCode: 'PB-01',
      materialName: 'Phân hữu cơ',
      materialIsActive: true,
      unit: 'kg',
      norm: 2000,
    },
  ],
};

const STAGE: ProcessStageDto = {
  id: 'stage-1',
  number: '1',
  name: 'Chuẩn bị',
  days: 7,
  steps: [{ id: 'step-1', number: '1.1', name: 'Làm đất', tasks: [TASK] }],
};

const DTO: ProductionProcessDto = {
  id: 'p1',
  name: 'Quy trình tía tô VietGAP',
  field: 'CROP',
  status: 'INACTIVE',
  publishedVersionNo: 2,
  hasUnpublishedChanges: true,
  versionNo: null,
  cropSpeciesId: 's1',
  cropSpeciesCode: '00221',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  cropVarietyId: null,
  cropVarietyCode: null,
  cropVarietyName: null,
  cropVarietyIsActive: null,
  standard: 'VIETGAP',
  provinces: [{ code: '80', name: 'Tỉnh Tây Ninh' }],
  expectedYield: 15,
  yieldUnit: 'tan',
  baseUnit: 'ha',
  structureLevels: 3,
  totalDays: 70,
  requireTaskApproval: false,
  description: null,
  stageCount: 1,
  stepCount: 1,
  taskCount: 1,
  stages: [STAGE],
  steps: null,
  tasks: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '51027',
};

describe('mapProductionProcess — card production-processes.md §1', () => {
  it('trạng thái dây thành giá trị màn: INACTIVE là "stopped" (Dừng hoạt động)', () => {
    expect(mapProductionProcess(DTO)).toMatchObject({
      status: 'stopped',
      field: 'crop',
      publishedVersionNo: 2,
      hasUnpublishedChanges: true,
      baseUnit: 'ha',
      structureLevels: 3,
    });
    expect(mapProductionProcess({ ...DTO, status: 'DRAFT' }).status).toBe('draft');
    expect(mapProductionProcess({ ...DTO, status: 'ACTIVE' }).status).toBe('active');
  });

  it('đúng MỘT trong ba mảng của dây thành cây một dạng đồng nhất, id máy chủ được giữ', () => {
    const tree = mapProductionProcess(DTO).tree!;
    expect(tree.levels).toBe(3);
    const stage = tree.roots[0];
    expect(stage).toMatchObject({ kind: 'stage', id: 'stage-1', name: 'Chuẩn bị', days: 7 });
    expect(stage.children[0]).toMatchObject({ kind: 'phase', id: 'step-1' });
    const task = stage.children[0].children[0];
    expect(task).toMatchObject({ kind: 'task', id: 'task-1', name: 'Cày xới đất' });
    expect(task.task).toMatchObject({
      isRequired: true,
      needsApproval: true,
      startDay: 1,
      endDay: 7,
      laborCostType: 'Công làm đất',
      laborNorm: 16,
    });
    expect(task.task?.materials[0]).toMatchObject({
      materialGroup: 'FERTILIZER',
      materialId: 'pb-1',
      name: 'Phân hữu cơ',
      unit: 'kg',
      norm: 2000,
    });
  });

  it('danh sách (cả ba mảng null) không có cây; 1 cấp đọc từ tasks, 2 cấp đọc từ steps', () => {
    expect(mapProductionProcess({ ...DTO, stages: null }).tree).toBeNull();
    const two = mapProductionProcess({
      ...DTO,
      structureLevels: 2,
      stages: null,
      steps: STAGE.steps,
    }).tree!;
    expect(two.roots[0]).toMatchObject({ kind: 'phase', name: 'Làm đất' });
    const one = mapProductionProcess({
      ...DTO,
      structureLevels: 1,
      stages: null,
      tasks: [TASK],
    }).tree!;
    expect(one.roots[0]).toMatchObject({ kind: 'task' });
  });
});

describe('toProcessPayload — thân Lưu nháp (card §4, §5)', () => {
  const VALUE = {
    name: '  Quy trình A  ',
    field: 'CROP',
    cropSpeciesId: 's1',
    cropVarietyId: null,
    standard: 'VIETGAP',
    provinceCodes: ['80'],
    expectedYield: null,
    yieldUnit: 'tan',
    requireTaskApproval: false,
    description: '   ',
  };

  it('chỉ mảng ứng với số cấp khác null; nút đã có id gửi lại id, nút mới không có id', () => {
    const tree = mapProductionProcess(DTO).tree!;
    const payload = toProcessPayload(VALUE, tree, '51027');
    expect(payload.stages).not.toBeNull();
    expect(payload.steps).toBeNull();
    expect(payload.tasks).toBeNull();
    expect(payload.version).toBe('51027');
    expect(payload.stages?.[0].id).toBe('stage-1');
    expect(payload.stages?.[0].steps[0].tasks[0].id).toBe('task-1');
    expect(payload.stages?.[0].steps[0].tasks[0].materials).toEqual([
      { materialGroup: 'FERTILIZER', materialId: 'pb-1', norm: 2000 },
    ]);
  });

  it('chữ cắt khoảng trắng, mô tả toàn khoảng trắng thành null, đơn vị sản lượng bỏ khi không có sản lượng', () => {
    const payload = toProcessPayload(VALUE, emptyTree(1));
    expect(payload.name).toBe('Quy trình A');
    expect(payload.description).toBeNull();
    expect(payload.yieldUnit).toBeNull();
    expect(payload.tasks).toEqual([]);
    expect(payload).not.toHaveProperty('version');
  });
});

describe('ProductionProcessesService', () => {
  let service: ProductionProcessesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductionProcessesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/production-processes/<id>` và map kèm cây', () => {
    let got: { name: string; tree: unknown } | undefined;
    service.get('p1').subscribe((p) => (got = p));
    httpMock.expectOne('/nong-nghiep/production-processes/p1').flush(ok(DTO));
    expect(got?.name).toBe('Quy trình tía tô VietGAP');
    expect(got?.tree).not.toBeNull();
  });

  it('publish() gửi { version } tới …/publish và trả số phiên bản', () => {
    let versionNo = 0;
    service.publish('p1', '51027').subscribe((n) => (versionNo = n));
    const req = httpMock.expectOne('/nong-nghiep/production-processes/p1/publish');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ version: '51027' });
    req.flush(ok({ versionNo: 3 }));
    expect(versionNo).toBe(3);
  });

  it('deactivate() gửi { version } tới …/deactivate', () => {
    service.deactivate('p1', 'v9').subscribe();
    const req = httpMock.expectOne('/nong-nghiep/production-processes/p1/deactivate');
    expect(req.request.body).toEqual({ version: 'v9' });
    req.flush(ok(null));
  });

  it('duplicate() POST không thân và trả id bản nháp mới', () => {
    let id = '';
    service.duplicate('p1').subscribe((r) => (id = r.id));
    const req = httpMock.expectOne('/nong-nghiep/production-processes/p1/duplicate');
    expect(req.request.body).toBeNull();
    req.flush(ok({ id: 'p2' }));
    expect(id).toBe('p2');
  });

  it('versions() đọc lịch sử, versionOf() đọc bản chụp một phiên bản', () => {
    let count = 0;
    service.versions('p1').subscribe((l) => (count = l.length));
    httpMock.expectOne('/nong-nghiep/production-processes/p1/versions').flush(
      ok([
        {
          versionNo: 2,
          publishedAt: null,
          publishedBy: 'a',
          totalDays: 70,
          stageCount: 1,
          stepCount: 1,
          taskCount: 1,
        },
      ]),
    );
    expect(count).toBe(1);

    let versionNo: number | null = -1;
    service.versionOf('p1', 2).subscribe((p) => (versionNo = p.versionNo));
    httpMock
      .expectOne('/nong-nghiep/production-processes/p1/versions/2')
      .flush(ok({ ...DTO, versionNo: 2 }));
    expect(versionNo).toBe(2);
  });

  it('library() có tham số search khi gõ; copyFromLibrary() POST tới …/library/<key>/copy', () => {
    service.library('tía').subscribe();
    const list = httpMock.expectOne(
      (r) =>
        r.url === '/nong-nghiep/production-processes/library' && r.params.get('search') === 'tía',
    );
    list.flush(ok([]));

    service.copyFromLibrary('production-process.tia-to-vietgap').subscribe();
    const copy = httpMock.expectOne(
      '/nong-nghiep/production-processes/library/production-process.tia-to-vietgap/copy',
    );
    expect(copy.request.method).toBe('POST');
    copy.flush(ok({ id: 'p9' }));
  });
});
