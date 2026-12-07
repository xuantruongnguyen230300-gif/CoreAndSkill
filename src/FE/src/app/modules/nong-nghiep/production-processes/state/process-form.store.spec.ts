import { type HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { catchError, throwError } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';

import { ToastService } from '../../../../core/toast/toast.service';
import { traLoiYeuCauConTreo } from '../../shared/testing/tra-loi-yeu-cau-treo.testing';
import { type ProcessFormStore as Store, ProcessFormStore } from './process-form.store';
import { getNode } from './process-tree';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });
const fail = (code: string, fieldErrors: object | null = null): object => ({
  success: false,
  data: null,
  error: { code, type: 'Validation', message: code, messageParams: null, fieldErrors },
  traceId: 't',
});

const dto = (over: object = {}): object => ({
  id: 'p1',
  name: 'Quy trình A',
  field: 'CROP',
  status: 'DRAFT',
  publishedVersionNo: 0,
  hasUnpublishedChanges: false,
  versionNo: null,
  cropSpeciesId: 's1',
  cropSpeciesCode: '1',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  cropVarietyId: null,
  cropVarietyCode: null,
  cropVarietyName: null,
  cropVarietyIsActive: null,
  standard: 'VIETGAP',
  provinces: [{ code: '80', name: 'Tây Ninh' }],
  expectedYield: null,
  yieldUnit: null,
  baseUnit: 'ha',
  structureLevels: 3,
  totalDays: 0,
  requireTaskApproval: false,
  description: null,
  stageCount: 0,
  stepCount: 0,
  taskCount: 0,
  stages: [],
  steps: null,
  tasks: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  ...over,
});

describe('ProcessFormStore — form quy trình và trình dựng cấu trúc (spec màn 53)', () => {
  let store: Store;
  let http: HttpTestingController;
  let thanhCong: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    thanhCong = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        // Thay `errorInterceptor` của ứng dụng: phản hồi lỗi có envelope thành `ApiFailureError` như ở bản chạy thật.
        provideHttpClient(
          withInterceptors([
            (req, next) =>
              next(req).pipe(
                catchError((e: HttpErrorResponse) =>
                  throwError(() => new ApiFailureError(e.error, e.status)),
                ),
              ),
          ]),
        ),
        provideHttpClientTesting(),
        ProcessFormStore,
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
        { provide: ToastService, useValue: { thanhCong } },
      ],
    });
    store = TestBed.inject(ProcessFormStore);
    http = TestBed.inject(HttpTestingController);
    store.init(null);
  });

  afterEach(() => traLoiYeuCauConTreo(http));

  it('Thêm mới: ba cấp, cây trống, chưa thay đổi gì thì không cảnh báo rời trang', () => {
    expect(store.tree().levels).toBe(3);
    expect(store.tree().roots).toEqual([]);
    expect(store.hasUnsavedChanges()).toBe(false);
  });

  it('thêm giai đoạn, công đoạn: nút mới mở sẵn, focus ô tên, đọc lên, cây đổi nên có thay đổi chưa lưu', () => {
    store.addContainer([]);
    store.addContainer([0]);
    const stage = store.tree().roots[0];
    expect(stage.kind).toBe('stage');
    expect(stage.children[0].kind).toBe('phase');
    expect(store.collapsed().has(stage.key)).toBe(false);
    expect(store.focus()).toEqual({ key: stage.children[0].key, action: 'primary' });
    expect(store.announcement()).toContain('announceAdded');
    expect(store.hasUnsavedChanges()).toBe(true);
  });

  it('đổi cấp: cây trống đổi ngay; cây có nội dung thì chưa đổi (nơi dùng hỏi), applyLevels dựng lại trống', () => {
    expect(store.requestLevels(2)).toBe(true);
    expect(store.tree().levels).toBe(2);

    store.addContainer([]);
    expect(store.tree().roots[0].kind).toBe('phase');
    expect(store.requestLevels(1)).toBe(false);
    expect(store.tree().levels).toBe(2);
    expect(store.tree().roots).toHaveLength(1);

    store.applyLevels(1);
    expect(store.tree().levels).toBe(1);
    expect(store.tree().roots).toEqual([]);
    expect(store.requestLevels(1)).toBe(true);
  });

  it('công việc đi qua hộp công việc mẫu: thêm dưới công đoạn, rồi Sửa đúng nút đó', () => {
    store.addContainer([]);
    store.addContainer([0]);
    const task = {
      instruction: '',
      isRequired: true,
      needsTechnicalCheck: false,
      needsApproval: false,
      isRecurring: false,
      startDay: 1,
      endDay: 3,
      laborCostType: '',
      laborNorm: null,
      materials: [],
    };
    store.applyTask({ parentPath: [0, 0] }, { name: 'Cày', task });
    expect(getNode(store.tree(), [0, 0, 0])?.name).toBe('Cày');
    const key = getNode(store.tree(), [0, 0, 0])!.key;

    store.applyTask({ path: [0, 0, 0] }, { name: 'Cày sâu', task: { ...task, endDay: 5 } });
    const edited = getNode(store.tree(), [0, 0, 0])!;
    expect(edited.key).toBe(key);
    expect(edited.name).toBe('Cày sâu');
    expect(edited.task?.endDay).toBe(5);
  });

  it('đổi chỗ giữ focus ở nút vừa bấm và đọc lên vị trí mới; ở biên thì không làm gì', () => {
    store.addContainer([]);
    store.addContainer([]);
    const [a, b] = store.tree().roots;
    store.move([1], -1);
    expect(store.tree().roots.map((n) => n.key)).toEqual([b.key, a.key]);
    expect(store.focus()).toEqual({ key: b.key, action: 'up' });
    expect(store.announcement()).toContain('announceMovedUp');
    store.clearFocus();
    store.move([0], -1);
    expect(store.focus()).toBeNull();
  });

  it('xoá: nút kế nhận focus; hết nút thì focus về nút Thêm', () => {
    store.addContainer([]);
    store.addContainer([]);
    const [a, b] = store.tree().roots;
    store.remove([0]);
    expect(store.tree().roots.map((n) => n.key)).toEqual([b.key]);
    expect(store.focus()).toEqual({ key: b.key, action: 'primary' });
    store.remove([0]);
    expect(store.focus()).toEqual({ key: 'root', action: 'add' });
    expect(a.key).not.toBe(b.key);
  });

  it('Lưu nháp: năm ô * trống thì không gửi và báo trang đưa focus về ô sai', () => {
    store.saveDraft(() => undefined);
    expect(store.failedSubmits()).toBe(1);
    expect(store.errors().name).not.toBeNull();
    http.expectNone('/nong-nghiep/production-processes');
  });

  it('Lưu nháp lần đầu: POST rồi đọc lại bản đang soạn, ở lại trang, toast, hết thay đổi chưa lưu', () => {
    store.form.patchValue({
      name: 'Quy trình A',
      cropSpeciesId: 's1',
      standard: 'VIETGAP',
      provinceCodes: ['80'],
    });
    store.addContainer([]);
    let saved: { id: string; created: boolean } | null = null;
    store.saveDraft((s) => (saved = s));

    const post = http.expectOne(
      (r) => r.method === 'POST' && r.url === '/nong-nghiep/production-processes',
    );
    expect(post.request.body.structureLevels).toBe(3);
    expect(post.request.body.stages).toHaveLength(1);
    expect(post.request.body.steps).toBeNull();
    post.flush(ok({ id: 'p1' }));
    http.expectOne('/nong-nghiep/production-processes/p1').flush(ok(dto()));

    expect(saved).toEqual({ id: 'p1', created: true });
    expect(thanhCong).toHaveBeenCalledTimes(1);
    expect(store.editing()?.id).toBe('p1');
    expect(store.isEdit()).toBe(true);
    expect(store.hasUnsavedChanges()).toBe(false);
  });

  it('Xuất bản thiếu nội dung: máy chủ trả mọi chỗ thiếu một lượt, hộp xác nhận đóng, chỗ thiếu lên cây và nhánh chứa lỗi tự mở', () => {
    store.init('p1');
    http.expectOne('/nong-nghiep/production-processes/p1').flush(
      ok(
        dto({
          stages: [
            { id: 'g1', number: '1', name: 'A', days: 0, steps: [] },
            { id: 'g2', number: '2', name: 'B', days: 0, steps: [] },
          ],
        }),
      ),
    );
    // mở trang sửa: chỉ giai đoạn đầu mở
    const second = store.tree().roots[1];
    expect(store.collapsed().has(second.key)).toBe(true);

    store.startPublish();
    http.expectOne((r) => r.method === 'PUT').flush(ok(null));
    http
      .expectOne((r) => r.method === 'GET' && r.url === '/nong-nghiep/production-processes/p1')
      .flush(
        ok(
          dto({
            stages: [
              { id: 'g1', number: '1', name: 'A', days: 0, steps: [] },
              { id: 'g2', number: '2', name: 'B', days: 0, steps: [] },
            ],
          }),
        ),
      );
    expect(store.confirmPublish()).toBe(true);

    store.publish(() => undefined);
    http.expectOne('/nong-nghiep/production-processes/p1/publish').flush(
      fail('CORE.VALIDATION.FAILED', {
        'Stages[1].Steps': [
          { code: 'NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH', messageParams: null },
        ],
        'Stages[0].Steps': [
          { code: 'NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH', messageParams: null },
        ],
      }),
      { status: 400, statusText: 'Bad Request' },
    );
    expect(store.confirmPublish()).toBe(false);
    expect(store.issues().map((i) => i.path.join('.'))).toEqual(['1', '0']);
    const reopened = store.tree().roots[1];
    expect(store.collapsed().has(reopened.key)).toBe(false);
  });

  it('Xuất bản xong: toast, về chi tiết bằng done(id), hết thay đổi chưa lưu', () => {
    store.init('p1');
    http.expectOne('/nong-nghiep/production-processes/p1').flush(ok(dto()));
    store.startPublish();
    http.expectOne((r) => r.method === 'PUT').flush(ok(null));
    http
      .expectOne((r) => r.method === 'GET' && r.url === '/nong-nghiep/production-processes/p1')
      .flush(ok(dto({ version: 'v2' })));
    let doneId = '';
    store.publish((id) => (doneId = id));
    const req = http.expectOne('/nong-nghiep/production-processes/p1/publish');
    expect(req.request.body).toEqual({ version: 'v2' });
    req.flush(ok({ versionNo: 1 }));
    expect(doneId).toBe('p1');
    expect(thanhCong).toHaveBeenCalled();
    expect(store.hasUnsavedChanges()).toBe(false);
  });

  it('409 khi lưu: bản đang soạn thành cũ (nút ghi vô hiệu), không ghi đè nội dung người dùng đã nhập', () => {
    store.init('p1');
    http.expectOne('/nong-nghiep/production-processes/p1').flush(ok(dto()));
    store.form.controls.name.setValue('Tên mới');
    store.saveDraft(() => undefined);
    http
      .expectOne((r) => r.method === 'PUT')
      .flush(fail('CORE.CONCURRENCY.CONFLICT'), { status: 409, statusText: 'Conflict' });
    expect(store.stale()).toBe(true);
    expect(store.form.controls.name.value).toBe('Tên mới');
    expect(store.error()).not.toBeNull();
  });

  it('quy trình không còn: notFound, không phải lỗi tải', () => {
    store.init('p9');
    http
      .expectOne('/nong-nghiep/production-processes/p9')
      .flush(fail('NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND'), {
        status: 404,
        statusText: 'Not Found',
      });
    expect(store.notFound()).toBe(true);
    expect(store.loadError()).toBeNull();
  });

  it('khu vực "Chọn tất cả": gửi mọi mã tỉnh của danh mục; chọn một phần thì tick hỗn hợp', () => {
    http.expectOne('/nong-nghiep/administrative-units/provinces').flush(
      ok([
        { code: '01', name: 'Hà Nội' },
        { code: '80', name: 'Tây Ninh' },
      ]),
    );
    expect(store.allProvincesChecked()).toBe(false);
    store.setAllProvinces(true);
    expect(store.form.controls.provinceCodes.value).toEqual(['01', '80']);
    expect(store.allProvincesChecked()).toBe(true);
    store.form.controls.provinceCodes.setValue(['01']);
    expect(store.someProvincesChecked()).toBe(true);
    store.setAllProvinces(false);
    expect(store.form.controls.provinceCodes.value).toEqual([]);
  });

  it('đơn vị tính bắt buộc khi có sản lượng dự kiến', () => {
    store.form.controls.expectedYield.setValue('15');
    expect(store.form.controls.yieldUnit.errors).not.toBeNull();
    store.form.controls.yieldUnit.setValue('tan');
    expect(store.form.controls.yieldUnit.errors).toBeNull();
    store.form.controls.expectedYield.setValue('abc');
    expect(store.form.controls.expectedYield.errors).not.toBeNull();
  });
});
