import type { DocumentAttachmentDto } from '../models/document-attachment.dto';
import type { DocumentAttachment } from '../models/document-attachment.model';

export function mapDocumentAttachment(dto: DocumentAttachmentDto): DocumentAttachment {
  return {
    id: dto.id,
    name: dto.originalName,
    contentType: dto.contentType,
    size: dto.sizeBytes,
  };
}

/** `attachments` của chi tiết chứng từ; máy chủ chưa gửi field (hay `null`) thì danh sách rỗng. */
export function mapDocumentAttachments(
  dtos: readonly DocumentAttachmentDto[] | null | undefined,
): readonly DocumentAttachment[] {
  return (dtos ?? []).map(mapDocumentAttachment);
}
