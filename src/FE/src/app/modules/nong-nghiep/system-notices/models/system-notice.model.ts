export type NoticeRecipientType = 'all' | 'role' | 'user';
export type SystemNoticeStatus = 'draft' | 'sent';

export interface NoticeRecipient {
  readonly id: string;
  readonly name: string;
}

/** Thông báo hệ thống — spec màn 77, mục *Danh sách thông báo hệ thống*. */
export interface SystemNotice {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly content: string;
  readonly recipientType: NoticeRecipientType;
  readonly recipientCount: number;
  readonly recipients: readonly NoticeRecipient[];
  readonly status: SystemNoticeStatus;
  readonly sentAt: string | null;
  readonly active: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn ở `PUT`. */
  readonly version: string;
}

export interface SendNoticeResult {
  readonly recipientCount: number;
  readonly sentAt: string;
}

/** Một mục của ô chọn người nhận: khoá và nhãn (họ tên kèm tên đăng nhập với người dùng). */
export interface RecipientOption {
  readonly id: string;
  readonly label: string;
}

/** Trần độ dài theo card (`system-notices.md` §0): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const SYSTEM_NOTICE_MAX = { code: 50, title: 200, content: 1000 } as const;

/** Mã lỗi riêng (card §3–§6, ADR-0181 quyết định 2); `CODE_TAKEN` là mã chung của khuôn danh mục. */
export const SYSTEM_NOTICE_ERROR = {
  notFound: 'NONGNGHIEP.SYSTEM_NOTICE.NOT_FOUND',
  alreadySent: 'NONGNGHIEP.SYSTEM_NOTICE.ALREADY_SENT',
  noRecipient: 'NONGNGHIEP.SYSTEM_NOTICE.NO_RECIPIENT',
  recipientNotFound: 'NONGNGHIEP.SYSTEM_NOTICE.RECIPIENT_NOT_FOUND',
  codeTaken: 'NONGNGHIEP.CATALOG.CODE_TAKEN',
} as const;
