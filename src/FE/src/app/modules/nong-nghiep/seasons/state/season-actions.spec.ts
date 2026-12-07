import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, of, throwError } from 'rxjs';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { SeasonsService } from '../services/seasons.service';
import { SeasonActions } from './season-actions';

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

describe('SeasonActions — Hoàn thành, Huỷ, gán vườn (spec màn 55)', () => {
  let actions: SeasonActions;
  let toast: ToastService;
  const service = {
    get: vi.fn(),
    complete: vi.fn(),
    cancel: vi.fn(),
    assignPlots: vi.fn(),
  };
  const dialogs = { notify: vi.fn((): Observable<string | undefined> => of(undefined)) };
  const target = { id: 's1', name: 'Tía tô vụ xuân' };
  const done = vi.fn();
  const router = { navigate: vi.fn() };

  beforeEach(() => {
    for (const fn of [done, dialogs.notify, ...Object.values(service)]) fn.mockReset();
    dialogs.notify.mockImplementation(() => of(undefined));
    service.get.mockReturnValue(of({ version: '7' }));
    service.complete.mockReturnValue(of(undefined));
    service.cancel.mockReturnValue(of(undefined));
    service.assignPlots.mockReturnValue(of(undefined));
    const translate = {
      instant: (key: string, p?: Record<string, unknown>) =>
        p ? `${key}|${Object.values(p).join('~')}` : key,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: SeasonsService, useValue: service },
        { provide: DialogService, useValue: dialogs },
        { provide: TranslateService, useValue: translate },
        { provide: Router, useValue: router },
      ],
    });
    actions = TestBed.inject(SeasonActions);
    toast = TestBed.inject(ToastService);
  });

  it('Hoàn thành: hộp `warning` nêu tên mùa vụ; đọc lại version mới nhất rồi mới gọi lệnh', () => {
    const req = actions.complete(target, done);
    expect(req.severity).toBe('warning');
    expect(req.title).toBe('nongNghiep.seasons.complete.confirmTitle|Tía tô vụ xuân');
    req.run().subscribe();
    expect(service.get).toHaveBeenCalledWith('s1');
    expect(service.complete).toHaveBeenCalledWith('s1', '7');
  });

  it('Hoàn thành khi máy chủ báo còn việc bắt buộc: hộp thông báo nêu số việc, hộp xác nhận đóng (không đóng mùa vụ)', () => {
    const req = actions.complete(target, done);
    const handled = req.handleFailure?.(
      apiError('NONGNGHIEP.SEASON.REQUIRED_TASKS_OPEN', { Count: '3' }),
    );
    expect(handled).toBe(true);
    expect(dialogs.notify).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'nongNghiep.seasons.complete.blockedTitle',
        message: 'nongNghiep.seasons.complete.blockedMessage|3',
        tone: 'warning',
      }),
    );
  });

  it('hộp chặn Hoàn thành có nút "Xem công việc": bấm thì tới danh sách công việc lọc theo mùa vụ này', () => {
    router.navigate.mockReset();
    dialogs.notify.mockImplementation(() => of('tasks'));
    actions.notifyRequiredOpen(3, 's1');
    expect(dialogs.notify).toHaveBeenCalledWith(
      expect.objectContaining({
        actions: [{ id: 'tasks', label: 'nongNghiep.seasons.complete.blockedLink' }],
      }),
    );
    expect(router.navigate).toHaveBeenCalledWith(['/nong-nghiep/tasks'], {
      queryParams: { season: 's1' },
    });
    // Đóng bằng "Đã hiểu" thì không điều hướng.
    router.navigate.mockReset();
    dialogs.notify.mockImplementation(() => of('close'));
    actions.notifyRequiredOpen(3, 's1');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('trạng thái đã đổi hay hai người cùng thao tác: toast cảnh báo và tải lại; lỗi khác để hộp tự hiện', () => {
    const req = actions.complete(target, done);
    for (const code of ['CORE.CONCURRENCY.CONFLICT', 'NONGNGHIEP.SEASON.INVALID_STATUS']) {
      done.mockReset();
      expect(req.handleFailure?.(apiError(code))).toBe(true);
      expect(done).toHaveBeenCalledTimes(1);
    }
    expect(req.handleFailure?.(apiError('NONGNGHIEP.SEASON.WHATEVER'))).toBe(false);
    expect(req.handleFailure?.(new Error('x'))).toBe(false);
    toast.clear();
  });

  it('Huỷ: hộp nhập lý do, nút đóng hộp là "Đóng"; lệnh nhận lý do và version mới nhất', () => {
    const req = actions.cancel(target, done);
    expect(req.confirmLabel).toBe('nongNghiep.seasons.cancel.confirmAction');
    expect(req.closeLabel).toBe('chung.dong');
    req.run('Mất mùa do úng').subscribe();
    expect(service.cancel).toHaveBeenCalledWith('s1', 'Mất mùa do úng', '7');
  });

  it('Huỷ: hộp nhập lý do tự gọi done, nên xử lý trạng thái đã đổi không gọi done lần nữa', () => {
    const req = actions.cancel(target, done);
    expect(req.handleFailure?.(apiError('NONGNGHIEP.SEASON.INVALID_STATUS'))).toBe(true);
    expect(done).not.toHaveBeenCalled();
    toast.clear();
  });

  it('gán vườn: thay toàn bộ tập vườn bằng version mới nhất, xong toast và tải lại', () => {
    actions.assignPlots(target, [{ plotId: 'pl1' }, { plotId: 'pl2' }] as never, done);
    expect(service.assignPlots).toHaveBeenCalledWith('s1', ['pl1', 'pl2'], '7');
    expect(done).toHaveBeenCalledTimes(1);
    toast.clear();
  });

  it('gán vườn bị chặn (vườn đang bị mùa vụ khác giữ): hộp thông báo `warning`, không tải lại', () => {
    service.assignPlots.mockReturnValue(throwError(() => apiError('NONGNGHIEP.SEASON.PLOT_HELD')));
    actions.assignPlots(target, [{ plotId: 'pl1' }] as never, done);
    expect(dialogs.notify).toHaveBeenCalledWith(expect.objectContaining({ tone: 'warning' }));
    expect(done).not.toHaveBeenCalled();
  });
});
