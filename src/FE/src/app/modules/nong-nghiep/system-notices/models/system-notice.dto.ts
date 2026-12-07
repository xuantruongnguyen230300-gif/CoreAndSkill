/**
 * Hình dạng trên dây của thông báo hệ thống — card `system-notices.md` §0–§7. Chỉ `services/` được import tệp này (luật F10).
 */
export interface SystemNoticeDto {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly content: string;
  /** `ALL` · `ROLE` · `USER`. */
  readonly recipientType: string;
  /** Số dòng vai trò/người dùng đã chọn; 0 với `ALL`. */
  readonly recipientCount: number;
  /** Rỗng ở danh sách; đủ ở chi tiết. */
  readonly recipients: readonly { readonly id: string; readonly name: string }[];
  /** `DRAFT` · `SENT`. */
  readonly status: string;
  readonly sentAt: string | null;
  readonly isActive: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Thân `POST` (lưu nháp) và `PUT` (thêm `version`). `recipientIds` rỗng với `ALL`. */
export interface SystemNoticePayload {
  readonly code: string;
  readonly title: string;
  readonly content: string;
  readonly recipientType: 'ALL' | 'ROLE' | 'USER';
  readonly recipientIds: readonly string[];
  readonly isActive: boolean;
  readonly version?: string;
}

/** `POST …/{id}/send` → `data`. */
export interface SendNoticeResultDto {
  readonly recipientCount: number;
  readonly sentAt: string;
}

/** `GET …/recipient-options/roles`. */
export interface RecipientRoleDto {
  readonly id: string;
  readonly name: string;
}

/** `GET …/recipient-options/users`. */
export interface RecipientUserDto {
  readonly id: string;
  readonly userName: string;
  readonly fullName: string;
}
