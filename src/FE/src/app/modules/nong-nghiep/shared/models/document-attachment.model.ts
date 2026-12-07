import type { AttachmentFormat } from './file-attachment.model';
import { ATTACHMENT_MAX_COUNT } from './file-attachment.model';
import type { NongNghiepResource } from './nong-nghiep-resources';

/** Một tệp đã ở máy chủ, gắn vào một chứng từ (`GET {id}` → `attachments`, card `document-attachments.md` §4). */
export interface DocumentAttachment {
  readonly id: string;
  readonly name: string;
  readonly contentType: string;
  readonly size: number;
}

/** Giới hạn tệp của một loại chứng từ: `purpose` khi tải lên, kiểu nhận, số tệp tối đa (card §1). */
export interface DocumentAttachmentRule {
  readonly purpose: string;
  readonly formats: readonly AttachmentFormat[];
  readonly maxFiles: number;
}

/**
 * Bộ kiểu CHUNG của mọi loại chứng từ (card `document-attachments.md` §1, §6; BE `NongNghiepFilePurposeSource.CommonContentTypes`):
 * nơi duy nhất khai kiểu tệp ở FE, thứ tự theo `accept` của §6 — `.pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg`.
 */
export const DOCUMENT_ATTACHMENT_FORMATS: readonly AttachmentFormat[] = [
  'pdf',
  'docx',
  'xlsx',
  'csv',
  'png',
  'jpeg',
];

const of = (purpose: string): DocumentAttachmentRule => ({
  purpose,
  formats: DOCUMENT_ATTACHMENT_FORMATS,
  maxFiles: ATTACHMENT_MAX_COUNT,
});

/**
 * Mười một tài nguyên có tệp, mỗi loại một `purpose`, cùng bộ kiểu và cùng trần số tệp (card `document-attachments.md` §1). Tệp tải
 * lên sai `purpose` bị máy chủ từ chối `NONGNGHIEP.ATTACHMENT.PURPOSE_MISMATCH`.
 */
export const DOCUMENT_ATTACHMENT_RULES: Partial<
  Record<NongNghiepResource, DocumentAttachmentRule>
> = {
  'material-receipts': of('nong-nghiep-material-receipt'),
  'material-issues': of('nong-nghiep-material-issue'),
  'material-transfers': of('nong-nghiep-material-transfer'),
  'material-stocktakes': of('nong-nghiep-material-stocktake'),
  'material-opening-stocks': of('nong-nghiep-material-opening-stock'),
  'produce-receipts': of('nong-nghiep-produce-receipt'),
  'produce-issues': of('nong-nghiep-produce-issue'),
  'produce-transfers': of('nong-nghiep-produce-transfer'),
  'produce-stocktakes': of('nong-nghiep-produce-stocktake'),
  'produce-opening-stocks': of('nong-nghiep-produce-opening-stock'),
  'purchase-orders': of('nong-nghiep-purchase-order'),
};

/** Giới hạn tệp của một tài nguyên; `null` khi tài nguyên không có tệp (mọi danh mục, yêu cầu cấp phát, yêu cầu bán, thu hoạch). */
export function attachmentRuleOf(resource: NongNghiepResource): DocumentAttachmentRule | null {
  return DOCUMENT_ATTACHMENT_RULES[resource] ?? null;
}
