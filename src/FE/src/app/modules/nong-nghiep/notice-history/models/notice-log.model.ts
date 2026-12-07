export type NoticeLogStatus = 'success' | 'failed';

/** Một dòng lịch sử thông báo — spec màn 77, mục *Lịch sử thông báo*. */
export interface NoticeLog {
  readonly id: string;
  readonly noticeType: 'system' | 'business';
  readonly channel: string;
  readonly recipientName: string;
  readonly title: string;
  readonly status: NoticeLogStatus;
  readonly errorReason: string | null;
  readonly sentAt: string;
}

/** Ba thẻ của dải tổng, số do máy chủ tính trên mọi dòng khớp bộ lọc thời gian. */
export interface NoticeLogSummary {
  readonly sent: number;
  readonly success: number;
  readonly failed: number;
}
