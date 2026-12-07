import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { type LaunchOutcome, type LaunchRequest, SeasonLaunchStore } from './season-launch.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

function apiError(
  code: string,
  messageParams: Record<string, string> | null = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: code, messageParams, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

const OUTCOME: LaunchOutcome = {
  id: 's1',
  result: { taskCount: 42, plotCount: 3, householdCount: 2, missingPriceItemCount: 0 },
};

describe('SeasonLaunchStore — hộp Khởi chạy mùa vụ (spec màn 55)', () => {
  let store: SeasonLaunchStore;
  let http: HttpTestingController;
  let toast: ToastService;
  const done = vi.fn();

  const request = (
    run: () => Observable<LaunchOutcome>,
    extra: Partial<LaunchRequest> = {},
  ): LaunchRequest => ({ name: 'Tía tô vụ xuân', previewId: 's1', run, done, ...extra });

  beforeEach(() => {
    done.mockReset();
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        SeasonLaunchStore,
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(SeasonLaunchStore);
    http = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => http.verify());

  const previewResponse = {
    canLaunch: true,
    blockers: [],
    processName: 'Quy trình p1',
    processVersionNo: 2,
    taskCount: 42,
    plotCount: 3,
    householdCount: 2,
    missingPriceItemCount: 3,
  };

  it('mở hộp cho mùa vụ đã lưu: đọc xem trước (đang tải), về thì `ready` kèm số của máy chủ; [Khởi chạy] mở', () => {
    store.ask(request(() => of(OUTCOME)));
    expect(store.phase()).toBe('loading');
    expect(store.canConfirm()).toBe(false);
    http.expectOne('/nong-nghiep/seasons/s1/launch-preview').flush(ok(previewResponse));
    expect(store.phase()).toBe('ready');
    expect(store.preview()).toMatchObject({
      taskCount: 42,
      plotCount: 3,
      missingPriceItemCount: 3,
    });
    expect(store.canConfirm()).toBe(true);
  });

  it('xem trước báo thiếu điều kiện: hộp thành "Chưa thể khởi chạy" liệt kê từng điều, không cho khởi chạy', () => {
    store.ask(request(() => of(OUTCOME)));
    http
      .expectOne('/nong-nghiep/seasons/s1/launch-preview')
      .flush(ok({ canLaunch: false, blockers: [{ code: 'NO_PLOTS' }] }));
    expect(store.phase()).toBe('blocked');
    expect(store.blockers().map((b) => b.code)).toEqual(['noPlots']);
    expect(store.canConfirm()).toBe(false);
  });

  it('xem trước hỏng: `previewFailed`, [Khởi chạy] khoá; Thử lại đọc lại', () => {
    store.ask(request(() => of(OUTCOME)));
    http
      .expectOne('/nong-nghiep/seasons/s1/launch-preview')
      .flush(null, { status: 500, statusText: 'x' });
    expect(store.phase()).toBe('previewFailed');
    expect(store.canConfirm()).toBe(false);
    store.retryPreview();
    http.expectOne('/nong-nghiep/seasons/s1/launch-preview').flush(ok(previewResponse));
    expect(store.phase()).toBe('ready');
  });

  it('mùa vụ chưa lưu (form): hộp không số, không gọi máy chủ xem trước; điều kiện cục bộ thì "Chưa thể khởi chạy"', () => {
    store.ask(request(() => of(OUTCOME), { previewId: null }));
    expect(store.phase()).toBe('ready');
    expect(store.preview()).toBeNull();

    store.close();
    store.ask(
      request(() => of(OUTCOME), {
        previewId: null,
        localBlockers: [{ code: 'noPlots', params: {} }],
      }),
    );
    expect(store.phase()).toBe('blocked');
    expect(store.canConfirm()).toBe(false);
  });

  it('khởi chạy xong: đóng hộp, toast, gọi done kèm kết quả', () => {
    store.ask(request(() => of(OUTCOME), { previewId: null }));
    store.confirm();
    expect(store.open()).toBe(false);
    expect(done).toHaveBeenCalledWith(OUTCOME);
    toast.clear();
  });

  it('máy chủ báo thiếu điều kiện (LAUNCH_NOT_READY): hộp chuyển sang "Chưa thể khởi chạy" với các mã trong Reasons', () => {
    store.ask(
      request(
        () =>
          throwError(() =>
            apiError('NONGNGHIEP.SEASON.LAUNCH_NOT_READY', {
              Reasons: 'NO_PLOTS,LAUNCH_DEADLINE_PASSED,SOMETHING_NEW',
            }),
          ),
        { previewId: null },
      ),
    );
    store.confirm();
    expect(store.open()).toBe(true);
    expect(store.phase()).toBe('blocked');
    expect(store.blockers().map((b) => b.code)).toEqual(['noPlots', 'deadlinePassed']);
    expect(done).not.toHaveBeenCalled();
  });

  it('hai người cùng bấm (409) hay trạng thái đã đổi (422): hộp đóng, nơi dùng tải lại, không sinh việc hai lần', () => {
    for (const code of ['CORE.CONCURRENCY.CONFLICT', 'NONGNGHIEP.SEASON.INVALID_STATUS']) {
      done.mockReset();
      store.ask(request(() => throwError(() => apiError(code)), { previewId: null }));
      store.confirm();
      expect(store.open()).toBe(false);
      expect(done).toHaveBeenCalledWith(undefined);
    }
    toast.clear();
  });

  it('lỗi khác: hộp ở lại với câu lỗi, [Khởi chạy] dùng lại được', () => {
    store.ask(request(() => throwError(() => new Error('mất mạng')), { previewId: null }));
    store.confirm();
    expect(store.open()).toBe(true);
    expect(store.error()).not.toBeNull();
    expect(store.canConfirm()).toBe(true);
  });

  it('đang gửi thì không đóng được hộp', () => {
    store.ask(request(() => new Observable<LaunchOutcome>(), { previewId: null }));
    store.confirm();
    expect(store.busy()).toBe(true);
    store.close();
    expect(store.open()).toBe(true);
  });
});
