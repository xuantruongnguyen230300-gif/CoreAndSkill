/**
 * Hình dạng trên dây của một thông báo — card `contracts/notifications.md` §1. Chỉ `services/` được import tệp này (luật F10).
 * `params` giữ khoá PascalCase như BE lưu; không có câu ghép sẵn, không `severity`, không `linkRoute` ở v1.
 */
export interface NotificationDto {
  readonly id: string;
  readonly code: string;
  readonly params: Readonly<Record<string, string>> | null;
  readonly createdAt: string;
  readonly readAt: string | null;
}
