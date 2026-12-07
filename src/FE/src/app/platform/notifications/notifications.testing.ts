import { signal } from '@angular/core';
import type { Provider } from '@angular/core';

import { NotificationsStore } from './state/notifications.store';

/**
 * Cho spec của khung ứng dụng: chuông ở thanh đầu hỏi `GET /core/notifications/unread-count` lúc dựng, mà spec khung
 * không phải spec của chuông và còn `httpMock.verify()`. Provider này thay kho số chưa đọc bằng bản không làm gì, số `0`
 * (badge ẩn) — chuông tự có spec riêng ở `pages/notification-bell/`.
 */
export function provideBoQuaThongBao(): Provider {
  return {
    provide: NotificationsStore,
    useValue: {
      unread: signal<number | null>(0),
      arrivals: signal(0),
      start: (): void => undefined,
      stop: (): void => undefined,
      refresh: (): void => undefined,
      adjust: (): void => undefined,
      clear: (): void => undefined,
      restore: (): void => undefined,
    },
  };
}
