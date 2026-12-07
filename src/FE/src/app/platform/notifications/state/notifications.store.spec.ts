import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';

import { NotificationsService } from '../services/notifications.service';
import { NotificationsStore } from './notifications.store';

describe('NotificationsStore', () => {
  let counts: Observable<number>[];
  let asked: number;
  let store: NotificationsStore;
  let visible: boolean;
  const isVisible = (): boolean => visible;

  const next = (obs: Observable<number>): void => {
    counts.push(obs);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    counts = [];
    asked = 0;
    visible = true;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: NotificationsService,
          useValue: {
            unreadCount: () => {
              asked++;
              return counts.shift() ?? of(0);
            },
          },
        },
      ],
    });
    store = TestBed.inject(NotificationsStore);
  });

  afterEach(() => {
    store.stop();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('start() hỏi ngay một lần, rồi mỗi 60 giây khi tab hiện', () => {
    next(of(3));
    store.start(isVisible);
    expect(asked).toBe(1);
    expect(store.unread()).toBe(3);

    vi.advanceTimersByTime(60_000);
    expect(asked).toBe(2);
    vi.advanceTimersByTime(60_000);
    expect(asked).toBe(3);
  });

  it('start() gọi lại khi đang chạy thì không hỏi thêm, không dựng thêm đồng hồ', () => {
    store.start(isVisible);
    store.start(isVisible);
    expect(asked).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect(asked).toBe(2);
  });

  it('tab ẩn (cờ người gọi truyền vào) thì bỏ lượt hỏi định kỳ; hiện lại thì hỏi tiếp theo nhịp', () => {
    store.start(isVisible);
    visible = false;
    vi.advanceTimersByTime(180_000);
    expect(asked).toBe(1);

    visible = true;
    vi.advanceTimersByTime(60_000);
    expect(asked).toBe(2);
  });

  it('stop() dừng hỏi và xoá số', () => {
    next(of(5));
    store.start(isVisible);
    store.stop();
    expect(store.unread()).toBeNull();
    vi.advanceTimersByTime(120_000);
    expect(asked).toBe(1);
  });

  it('lỗi hỏi: lặng lẽ giữ số cũ; lần đầu lỗi thì số vẫn là null (badge không vẽ)', () => {
    next(throwError(() => new Error('mạng')));
    store.start(isVisible);
    expect(store.unread()).toBeNull();

    next(of(2));
    vi.advanceTimersByTime(60_000);
    expect(store.unread()).toBe(2);

    next(throwError(() => new Error('5xx')));
    vi.advanceTimersByTime(60_000);
    expect(store.unread()).toBe(2);
  });

  it('arrivals() đếm số lần có thông báo đến: cùng điều kiện với câu đọc lên', () => {
    next(of(4));
    store.start(isVisible);
    expect(store.arrivals()).toBe(0); // lượt đầu không tính

    next(of(6));
    vi.advanceTimersByTime(60_000);
    expect(store.arrivals()).toBe(1);

    next(of(6));
    vi.advanceTimersByTime(60_000);
    next(of(2));
    vi.advanceTimersByTime(60_000);
    expect(store.arrivals()).toBe(1); // không đổi hay giảm thì không tính

    store.adjust(-1);
    next(of(2));
    store.refresh(); // đánh dấu đọc rồi số tăng lại bằng số cũ: vẫn là thông báo đến
    expect(store.arrivals()).toBe(2);
  });

  it('số giảm hay không đổi thì không tính là thông báo đến', () => {
    next(of(4));
    store.start(isVisible);
    next(of(6));
    vi.advanceTimersByTime(60_000);
    expect(store.arrivals()).toBe(1);

    next(of(6));
    vi.advanceTimersByTime(60_000);
    next(of(1));
    vi.advanceTimersByTime(60_000);
    expect(store.arrivals()).toBe(1);
    expect(store.unread()).toBe(1);
  });

  it('adjust() giảm không dưới 0 và giữ null khi chưa biết số; clear(), restore() khôi phục', () => {
    store.adjust(-1);
    expect(store.unread()).toBeNull();

    next(of(1));
    store.start(isVisible);
    store.adjust(-1);
    store.adjust(-1);
    expect(store.unread()).toBe(0);
    store.restore(7);
    expect(store.unread()).toBe(7);
    store.clear();
    expect(store.unread()).toBe(0);
  });

  it('lượt hỏi mới thay lượt đang bay: kết quả cũ không ghi đè kết quả mới', () => {
    let tra: (n: number) => void = () => undefined;
    next(
      new Observable<number>((o) => {
        tra = (n) => o.next(n);
      }),
    );
    store.start(isVisible);
    next(of(9));
    store.refresh();
    tra(1);
    expect(store.unread()).toBe(9);
  });

  it('adjust() huỷ lượt hỏi đang bay: kết quả cũ về sau không thành "thông báo mới" giả', () => {
    next(of(5));
    store.start(isVisible);
    let tra: (n: number) => void = () => undefined;
    next(
      new Observable<number>((o) => {
        tra = (n) => o.next(n);
      }),
    );
    vi.advanceTimersByTime(60_000); // lượt hỏi định kỳ treo
    store.adjust(-1); // mở một dòng chưa đọc
    tra(5); // máy chủ trả số trước khi đánh dấu
    expect(store.arrivals()).toBe(0);
    expect(store.unread()).toBe(4);
  });

  it('còn lệnh ghi đang bay thì refresh() và nhịp định kỳ bị bỏ qua; lệnh ghi cuối xong mới hỏi lại', () => {
    next(of(5));
    store.start(isVisible);
    expect(asked).toBe(1);

    store.beginWrite();
    store.beginWrite(); // hai lệnh chồng nhau
    store.adjust(-1);
    store.adjust(-1);
    store.endWrite(); // lệnh đầu xong: lệnh thứ hai còn bay, máy chủ chưa commit nên không được hỏi
    store.refresh();
    vi.advanceTimersByTime(60_000);
    expect(asked).toBe(1);
    expect(store.unread()).toBe(3);
    expect(store.arrivals()).toBe(0);

    store.endWrite();
    next(of(3));
    store.refresh();
    expect(asked).toBe(2);
    expect(store.unread()).toBe(3);
    expect(store.arrivals()).toBe(0);
  });

  it('kho đã stop() thì refresh() không hỏi: lệnh ghi trả về muộn không đánh thức kho, lần start() sau không có "thông báo mới" giả', () => {
    next(of(5));
    store.start(isVisible);
    store.stop();
    store.refresh();
    expect(asked).toBe(1);
    expect(store.unread()).toBeNull();

    next(of(2));
    store.start(isVisible);
    expect(store.unread()).toBe(2);
    expect(store.arrivals()).toBe(0);
  });

  it('beginWrite() huỷ lượt hỏi đang bay; endWrite() thừa không làm bộ đếm âm', () => {
    next(of(5));
    store.start(isVisible);
    let tra: (n: number) => void = () => undefined;
    next(
      new Observable<number>((o) => {
        tra = (n) => o.next(n);
      }),
    );
    vi.advanceTimersByTime(60_000);
    store.beginWrite();
    tra(9);
    expect(store.unread()).toBe(5);
    expect(store.arrivals()).toBe(0);

    store.endWrite();
    store.endWrite(); // thừa
    store.beginWrite();
    next(of(1));
    store.refresh(); // bộ đếm = 1, không phải 0
    expect(asked).toBe(2);
  });

  it('clear() huỷ lượt hỏi đang bay: kết quả cũ về sau không thành "thông báo mới" giả', () => {
    next(of(5));
    store.start(isVisible);
    let tra: (n: number) => void = () => undefined;
    next(
      new Observable<number>((o) => {
        tra = (n) => o.next(n);
      }),
    );
    vi.advanceTimersByTime(60_000);
    store.clear();
    tra(5);
    expect(store.arrivals()).toBe(0);
    expect(store.unread()).toBe(0);
  });
});
