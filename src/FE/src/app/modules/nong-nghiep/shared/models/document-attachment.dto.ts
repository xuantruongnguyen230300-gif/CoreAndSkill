/** Hình dạng TRÊN DÂY của một tệp đính kèm — đúng bốn field của `docs/contracts/files.md` §1 (card `document-attachments.md` §4). */
export interface DocumentAttachmentDto {
  readonly id: string;
  readonly originalName: string;
  readonly contentType: string;
  readonly sizeBytes: number;
}
