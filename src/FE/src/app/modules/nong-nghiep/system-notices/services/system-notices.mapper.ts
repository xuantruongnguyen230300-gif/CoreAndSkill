import type {
  RecipientRoleDto,
  RecipientUserDto,
  SendNoticeResultDto,
  SystemNoticeDto,
  SystemNoticePayload,
} from '../models/system-notice.dto';
import type {
  NoticeRecipientType,
  RecipientOption,
  SendNoticeResult,
  SystemNotice,
} from '../models/system-notice.model';

const TYPE_FROM_WIRE: Readonly<Record<string, NoticeRecipientType>> = {
  ALL: 'all',
  ROLE: 'role',
  USER: 'user',
};

const TYPE_TO_WIRE: Readonly<Record<NoticeRecipientType, SystemNoticePayload['recipientType']>> = {
  all: 'ALL',
  role: 'ROLE',
  user: 'USER',
};

export function mapSystemNotice(dto: SystemNoticeDto): SystemNotice {
  return {
    id: dto.id,
    code: dto.code,
    title: dto.title,
    content: dto.content,
    recipientType: TYPE_FROM_WIRE[dto.recipientType] ?? 'all',
    recipientCount: dto.recipientCount,
    recipients: dto.recipients,
    status: dto.status === 'SENT' ? 'sent' : 'draft',
    sentAt: dto.sentAt,
    active: dto.isActive,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
  };
}

/** Dạng người nhận → thân gửi đi: `ALL` bỏ qua danh sách (rỗng); `ROLE`, `USER` gửi các id đã chọn. */
export function toNoticePayload(input: {
  readonly code: string;
  readonly title: string;
  readonly content: string;
  readonly recipientType: NoticeRecipientType;
  readonly roleIds: readonly string[];
  readonly userIds: readonly string[];
  readonly isActive: boolean;
  readonly version?: string;
}): SystemNoticePayload {
  const ids =
    input.recipientType === 'role'
      ? input.roleIds
      : input.recipientType === 'user'
        ? input.userIds
        : [];
  return {
    code: input.code.trim(),
    title: input.title.trim(),
    content: input.content,
    recipientType: TYPE_TO_WIRE[input.recipientType],
    recipientIds: ids,
    isActive: input.isActive,
    ...(input.version === undefined ? {} : { version: input.version }),
  };
}

export function mapSendResult(dto: SendNoticeResultDto): SendNoticeResult {
  return { recipientCount: dto.recipientCount, sentAt: dto.sentAt };
}

export const mapRoleOption = (dto: RecipientRoleDto): RecipientOption => ({
  id: dto.id,
  label: dto.name,
});

export const mapUserOption = (dto: RecipientUserDto): RecipientOption => ({
  id: dto.id,
  label: dto.fullName ? `${dto.fullName} (${dto.userName})` : dto.userName,
});
