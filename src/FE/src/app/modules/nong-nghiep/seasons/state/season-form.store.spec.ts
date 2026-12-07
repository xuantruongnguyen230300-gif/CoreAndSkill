import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { SeasonDto, SeasonPayload } from '../models/season.dto';
import { SeasonsService } from '../services/seasons.service';
import { SeasonFormStore } from './season-form.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const page = (items: unknown[]): object =>
  ok({ items, page: 1, pageSize: 200, totalCount: items.length });

const GROUP = {
  id: 'g1',
  code: 'NSX-01',
  name: 'Nhóm Rau tía tô',
  field: 'CROP',
  standard: 'VIETGAP',
  cropSpeciesId: 'c1',
  cropSpeciesName: 'Tía tô',
  mainProductId: 'pr1',
  mainProductName: 'Tía tô tươi',
  plantingAreaCode: null,
  isPublic: true,
  isActive: true,
  address: {
    provinceCode: '80',
    provinceName: 'Tây Ninh',
    wardCode: '1',
    wardName: 'X',
    detail: null,
    inCatalog: true,
  },
  longitude: 1,
  latitude: 1,
  householdCount: 0,
  totalAreaHa: 0,
  productionCapacity: null,
  version: '1',
};

const process = (id: string, extra: Record<string, unknown> = {}): object => ({
  id,
  name: `Quy trình ${id}`,
  field: 'CROP',
  status: 'ACTIVE',
  publishedVersionNo: 1,
  hasUnpublishedChanges: false,
  versionNo: null,
  cropSpeciesId: 'c1',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  cropVarietyId: null,
  cropVarietyName: null,
  cropVarietyIsActive: null,
  standard: 'GLOBALGAP',
  provinces: [],
  expectedYield: null,
  yieldUnit: null,
  baseUnit: 'ha',
  structureLevels: 3,
  totalDays: 10,
  requireTaskApproval: false,
  description: null,
  stageCount: 0,
  stepCount: 0,
  taskCount: 0,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '1',
  ...extra,
});

function seasonDto(status: string): SeasonDto {
  return {
    id: 's1',
    productionGroupId: 'g1',
    productionGroupCode: 'NSX-01',
    productionGroupName: 'Nhóm Rau tía tô',
    productionGroupIsActive: true,
    name: 'Tía tô vụ xuân',
    field: 'CROP',
    cropSpeciesId: 'c1',
    cropSpeciesCode: '1',
    cropSpeciesName: 'Tía tô',
    cropVarietyId: null,
    cropVarietyCode: null,
    cropVarietyName: null,
    cropVarietyIsActive: null,
    provinceCode: null,
    provinceName: null,
    seasonType: null,
    mainProductId: null,
    mainProductCode: null,
    mainProductName: null,
    mainProductIsActive: null,
    processId: 'p1',
    processName: 'Quy trình p1',
    processStatus: 'ACTIVE',
    processVersionNo: 1,
    standard: 'GLOBALGAP',
    diseaseRegulationId: null,
    diseaseRegulationName: null,
    diseaseRegulationIsActive: null,
    startDate: '2027-03-01',
    expectedEndDate: '2027-06-30',
    harvestFrom: '2027-05-15',
    harvestTo: '2027-06-20',
    lastLaunchDate: '2027-03-10',
    note: null,
    status,
    launchedAt: null,
    completedAt: null,
    cancelledAt: null,
    cancelReason: null,
    householdCount: 1,
    plotCount: 1,
    areaHa: 1,
    expectedYield: null,
    yieldUnit: null,
    createdAt: null,
    createdBy: null,
    updatedAt: null,
    updatedBy: null,
    version: '9',
    plots: [],
  };
}

describe('SeasonFormStore — form Thêm / Sửa mùa vụ (spec màn 55, MV-BR-01…11)', () => {
  let store: SeasonFormStore;
  let http: HttpTestingController;

  /** Trả lời mọi lời gọi nạp danh mục đang chờ; tỉnh lỗi (ô vẫn dùng được). */
  function settle(): void {
    for (const req of http.match((r) => r.method === 'GET')) {
      const url = req.request.url;
      if (url === '/nong-nghiep/production-groups') req.flush(page([GROUP]));
      else if (url === '/nong-nghiep/production-processes') {
        req.flush(page([process('p1'), process('p2', { cropVarietyId: 'v9' })]));
      } else if (url === '/nong-nghiep/crop-varieties') {
        req.flush(page([{ id: 'v1', name: 'Tía tô tím', isActive: true }]));
      } else if (url === '/nong-nghiep/agri-products') {
        req.flush(page([{ id: 'pr1', name: 'Tía tô tươi', isActive: true }]));
      } else if (url === '/nong-nghiep/disease-regulations') {
        req.flush(page([{ id: 'r1', name: 'Quy định A', isActive: true }]));
      } else req.flush(null, { status: 500, statusText: 'x' });
    }
  }

  beforeEach(() => {
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        SeasonFormStore,
        { provide: TranslateService, useValue: translate },
        { provide: AuthService, useValue: { coQuyen: () => true } },
      ],
    });
    store = TestBed.inject(SeasonFormStore);
    http = TestBed.inject(HttpTestingController);
    store.init(null);
    settle();
  });

  function fillValid(): void {
    const c = store.form.controls;
    c.productionGroupId.markAsDirty();
    c.productionGroupId.setValue('g1');
    settle();
    c.name.setValue('Tía tô vụ xuân');
    c.processId.setValue('p1');
    c.startDate.setValue('2027-03-01');
    c.expectedEndDate.setValue('2027-06-30');
    c.harvestFrom.setValue('2027-05-15');
    c.harvestTo.setValue('2027-06-20');
    c.lastLaunchDate.setValue('2027-03-10');
  }

  it('mở trang Thêm: form trống; giống, sản phẩm, quy trình, quy định khoá tới khi chọn nhóm (K7)', () => {
    const c = store.form.controls;
    expect(store.isEdit()).toBe(false);
    expect(store.form.invalid).toBe(true);
    expect(store.groupChosen()).toBe(false);
    for (const control of [c.cropVarietyId, c.mainProductId, c.processId, c.diseaseRegulationId]) {
      expect(control.disabled).toBe(true);
    }
  });

  it('chọn nhóm: mở các ô con, điền Loài (chỉ đọc) và Sản phẩm chính theo nhóm, nạp danh sách theo loài', () => {
    const c = store.form.controls;
    c.productionGroupId.markAsDirty();
    c.productionGroupId.setValue('g1');
    settle();
    expect(store.groupChosen()).toBe(true);
    expect(c.processId.enabled).toBe(true);
    expect(c.mainProductId.value).toBe('pr1');
    expect(store.speciesName()).toBe('Tía tô');
    expect(store.varietyOptions().map((o) => o.key)).toEqual(['v1']);
    expect(store.regulationOptions().map((o) => o.key)).toEqual(['r1']);
  });

  it('quy trình có giống khác giống của mùa vụ không có trong ô chọn (GĐ P2-Q08); tiêu chuẩn lấy từ quy trình đang chọn', () => {
    const c = store.form.controls;
    c.productionGroupId.markAsDirty();
    c.productionGroupId.setValue('g1');
    settle();
    expect(store.processOptions().map((o) => o.key)).toEqual(['p1']);
    c.processId.setValue('p1');
    expect(store.standard()).toBe('GLOBALGAP');
  });

  it('đổi nhóm xoá Giống, Quy trình, Quy định, Vườn và đọc lên các ô đã xoá (K7)', () => {
    const c = store.form.controls;
    c.productionGroupId.markAsDirty();
    c.productionGroupId.setValue('g1');
    settle();
    c.cropVarietyId.setValue('v1');
    c.processId.setValue('p1');
    c.productionGroupId.setValue(null);
    expect(c.cropVarietyId.value).toBeNull();
    expect(c.processId.value).toBeNull();
    expect(store.announcement()).toBe('nongNghiep.chung.chon.daXoaCon');
    expect(c.processId.disabled).toBe(true);
  });

  it('ngày kết thúc trước ngày bắt đầu là lỗi dưới ô; bằng ngày bắt đầu thì hợp lệ (MV-AC-01.8)', () => {
    const c = store.form.controls;
    c.startDate.setValue('2027-03-10');
    c.expectedEndDate.setValue('2027-03-01');
    c.expectedEndDate.markAsTouched();
    expect(store.errors().expectedEndDate).toBe('nongNghiep.seasons.validation.endBeforeStart');
    c.expectedEndDate.setValue('2027-03-10');
    expect(c.expectedEndDate.valid).toBe(true);
  });

  it('thu hoạch và hạn khởi chạy ngoài khoảng mùa vụ là lỗi; đổi ngày kết thúc thì ô phụ thuộc kiểm lại, không tự xoá giá trị', () => {
    const c = store.form.controls;
    c.startDate.setValue('2027-03-01');
    c.expectedEndDate.setValue('2027-06-30');
    c.harvestFrom.setValue('2027-05-15');
    c.harvestTo.setValue('2027-06-20');
    c.lastLaunchDate.setValue('2027-03-10');
    expect(c.harvestTo.valid).toBe(true);

    c.expectedEndDate.setValue('2027-06-10');
    for (const control of [c.harvestFrom, c.harvestTo, c.lastLaunchDate]) control.markAsTouched();
    expect(c.harvestTo.value).toBe('2027-06-20');
    expect(store.errors().harvest).toBe('nongNghiep.seasons.validation.harvestOutOfRange');
    c.lastLaunchDate.setValue('2027-07-01');
    expect(store.errors().lastLaunchDate).toBe('nongNghiep.seasons.validation.deadlineOutOfRange');
  });

  it('điều kiện khởi chạy kiểm được ở form: chưa có vườn, quá hạn khởi chạy (MV-AC-03.1, 03.3)', () => {
    fillValid();
    expect(store.launchBlockers('2027-03-05').map((b) => b.code)).toEqual(['noPlots']);
    expect(store.launchBlockers('2027-03-11').map((b) => b.code)).toEqual([
      'noPlots',
      'deadlinePassed',
    ]);
  });

  it('[Lưu] ở form Thêm: POST thân đủ, mang plotIds khi có quyền Gán vườn, không mang launch', () => {
    fillValid();
    const done = vi.fn();
    store.save(done);
    const post = http.expectOne((r) => r.method === 'POST');
    const body = post.request.body as SeasonPayload;
    expect(body).toMatchObject({
      productionGroupId: 'g1',
      name: 'Tía tô vụ xuân',
      processId: 'p1',
      startDate: '2027-03-01',
      harvestFrom: '2027-05-15',
      plotIds: [],
    });
    expect('launch' in body).toBe(false);
    post.flush(ok({ id: 's9' }));
    expect(done).toHaveBeenCalledWith({ id: 's9', created: true });
  });

  it('saveAndLaunch() ở form Thêm: MỘT lệnh POST với launch = true (một giao dịch, MV-AC-03.2)', () => {
    fillValid();
    let outcome: unknown;
    store.saveAndLaunch().subscribe((o) => (outcome = o));
    const post = http.expectOne((r) => r.method === 'POST');
    expect((post.request.body as SeasonPayload).launch).toBe(true);
    post.flush(ok({ id: 's9' }));
    expect(outcome).toMatchObject({ id: 's9', result: { plotCount: 0 } });
  });

  it('vườn đang bị mùa vụ khác giữ (PlotIds[0]) hiện MỘT chỗ dưới khối vườn, ngày đổi sang dd/MM/yyyy; không lên khu lỗi chung', () => {
    fillValid();
    // Lỗi đã qua interceptor thành `ApiFailureError` (ở bộ test không có interceptor).
    const failure = new ApiFailureError(
      {
        success: false,
        data: null,
        error: {
          code: 'CORE.VALIDATION.FAILED',
          type: 'Validation',
          message: 'x',
          messageParams: null,
          fieldErrors: {
            'PlotIds[0]': [
              {
                code: 'NONGNGHIEP.SEASON.PLOT_HELD',
                messageParams: { PlotName: 'A', SeasonName: 'B', EndDate: '2027-02-28' },
              },
            ],
          },
        },
        traceId: 't',
      },
      400,
    );
    vi.spyOn(TestBed.inject(SeasonsService), 'create').mockReturnValue(throwError(() => failure));
    store.save(vi.fn());
    expect(store.form.controls.plotIds.errors?.['server']).toHaveLength(1);
    expect(store.error()).toBeNull();
  });

  it('mùa vụ Trong mùa vụ: chỉ ba ô sửa được (kết thúc dự kiến, thu hoạch, ghi chú); khối vườn chỉ đọc; PUT không mang plotIds (MV-AC-05.2)', () => {
    store.init('s1');
    http.expectOne('/nong-nghiep/seasons/s1').flush(ok(seasonDto('IN_SEASON')));
    settle();
    const c = store.form.controls;
    expect(store.locked()).toBe(true);
    expect(c.name.disabled).toBe(true);
    expect(c.startDate.disabled).toBe(true);
    expect(c.processId.disabled).toBe(true);
    expect(c.expectedEndDate.enabled).toBe(true);
    expect(c.harvestFrom.enabled).toBe(true);
    expect(c.note.enabled).toBe(true);
    expect(store.canLaunch()).toBe(false);

    c.note.setValue('Dời thu hoạch');
    c.note.markAsDirty();
    store.save(vi.fn());
    const put = http.expectOne((r) => r.method === 'PUT');
    const body = put.request.body as SeasonPayload;
    expect(body).toMatchObject({ note: 'Dời thu hoạch', version: '9', name: 'Tía tô vụ xuân' });
    expect('plotIds' in body).toBe(false);
    put.flush(ok(null));
  });

  it('mùa vụ đã đóng (Hoàn thành, Đã huỷ): form báo `closed` để trang chuyển về chi tiết', () => {
    store.init('s1');
    http.expectOne('/nong-nghiep/seasons/s1').flush(ok(seasonDto('CANCELLED')));
    settle();
    expect(store.closed()).toBe(true);
    expect(store.canLaunch()).toBe(false);
  });
});
