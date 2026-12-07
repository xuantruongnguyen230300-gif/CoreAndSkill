import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import { ReceivablesService } from '../services/receivables.service';
import { ReceivableDetailStore } from './receivable-detail.store';
import { RECEIVABLE, apiError } from './receivable.testing';
import type { Receivable } from '../models/receivable.model';

describe('ReceivableDetailStore', () => {
  let get: ReturnType<typeof vi.fn>;
  let store: ReceivableDetailStore;

  beforeEach(() => {
    get = vi.fn().mockReturnValue(of(RECEIVABLE));
    const translate = { instant: (key: string) => `[${key}]` } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ReceivableDetailStore,
        { provide: ReceivablesService, useValue: { get } },
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(ReceivableDetailStore);
  });

  it('load(): đọc khoản theo id; không lỗi, không "không tìm thấy"', () => {
    store.load('r1');
    expect(get).toHaveBeenCalledWith('r1');
    expect(store.item()).toBe(RECEIVABLE);
    expect(store.notFound()).toBe(false);
    expect(store.loadError()).toBeNull();
    expect(store.firstLoad()).toBe(false);
  });

  it('lần tải đầu: firstLoad bật tới khi về; tải lại sau đó GIỮ nội dung cũ, firstLoad không bật lại', () => {
    const pending = new Subject<Receivable>();
    get.mockReturnValueOnce(pending);
    store.load('r1');
    expect(store.firstLoad()).toBe(true);
    pending.next(RECEIVABLE);
    pending.complete();
    expect(store.firstLoad()).toBe(false);

    const again = new Subject<Receivable>();
    get.mockReturnValueOnce(again);
    store.reload();
    expect(store.loading()).toBe(true);
    expect(store.item()).toBe(RECEIVABLE);
    expect(store.firstLoad()).toBe(false);
    again.next({ ...RECEIVABLE, remaining: 0, status: 'paid' });
    again.complete();
    expect(store.item()?.status).toBe('paid');
  });

  it('404 NOT_FOUND: khoản về null và notFound bật — thân trang là record-not-found, không phải khối lỗi', () => {
    get.mockReturnValueOnce(throwError(() => apiError('TRUNGTAM.RECEIVABLE.NOT_FOUND', 404)));
    store.load('r1');
    expect(store.notFound()).toBe(true);
    expect(store.item()).toBeNull();
    expect(store.loadError()).toBeNull();
  });

  it('lỗi khác: khối lỗi kèm câu; Thử lại (reload) thành công thì hết lỗi', () => {
    get.mockReturnValueOnce(throwError(() => new Error('mạng')));
    store.load('r1');
    expect(store.loadError()?.message).toBe('[loi.CORE.CLIENT.NO_CONNECTION]');
    expect(store.notFound()).toBe(false);
    store.reload();
    expect(store.loadError()).toBeNull();
    expect(store.item()).toBe(RECEIVABLE);
  });

  it('lượt tải mới HUỶ lượt cũ: bản cũ về muộn không ghi đè bản mới', () => {
    const slow = new Subject<Receivable>();
    get.mockReturnValueOnce(slow).mockReturnValueOnce(of({ ...RECEIVABLE, id: 'moi' }));
    store.load('r1');
    store.reload();
    slow.next(RECEIVABLE);
    expect(store.item()?.id).toBe('moi');
  });
});
