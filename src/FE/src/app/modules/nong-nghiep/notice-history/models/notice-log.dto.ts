/**
 * Hình dạng trên dây của lịch sử thông báo — card `notice-history.md` §1, §2. Chỉ `services/` được import tệp này (luật F10).
 * Mỗi dòng là một lần gửi tới MỘT người nhận qua MỘT kênh.
 */
export interface NoticeLogDto {
  readonly id: string;
  /** `null` với thông báo nghiệp vụ. */
  readonly systemNoticeId: string | null;
  /** `SYSTEM` · `BUSINESS`. */
  readonly noticeType: string;
  /** Bản đầu chỉ `IN_APP`. */
  readonly channel: string;
  readonly recipientUserId: string;
  readonly recipientName: string;
  readonly title: string;
  /** `SUCCESS` · `FAILED`. */
  readonly status: string;
  readonly errorReason: string | null;
  readonly sentAt: string;
}

/** Ba thẻ — `GET …/summary`: `sent = success + failed`. */
export interface NoticeLogSummaryDto {
  readonly sent: number;
  readonly success: number;
  readonly failed: number;
}
