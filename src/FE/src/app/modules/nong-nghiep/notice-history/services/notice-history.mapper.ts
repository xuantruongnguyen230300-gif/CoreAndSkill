import type { NoticeLogDto, NoticeLogSummaryDto } from '../models/notice-log.dto';
import type { NoticeLog, NoticeLogSummary } from '../models/notice-log.model';

export function mapNoticeLog(dto: NoticeLogDto): NoticeLog {
  return {
    id: dto.id,
    noticeType: dto.noticeType === 'BUSINESS' ? 'business' : 'system',
    channel: dto.channel,
    recipientName: dto.recipientName,
    title: dto.title,
    status: dto.status === 'FAILED' ? 'failed' : 'success',
    errorReason: dto.errorReason,
    sentAt: dto.sentAt,
  };
}

export function mapNoticeLogSummary(dto: NoticeLogSummaryDto): NoticeLogSummary {
  return { sent: dto.sent, success: dto.success, failed: dto.failed };
}
