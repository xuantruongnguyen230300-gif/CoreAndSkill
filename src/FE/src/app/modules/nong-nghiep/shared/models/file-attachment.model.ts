/**
 * Khối tệp đính kèm (spec màn 44, K6). Chứng từ kho và phiếu thu mua tải tệp lên LÚC BẤM LƯU theo thẻ `document-attachments.md` §2
 * (xem `DocumentAttachmentsStore`); màn danh mục chưa có thẻ nên khối chỉ giữ tệp đã chọn ở phía trình duyệt cạnh tệp đã có ở máy chủ.
 */
export interface AttachedFile {
  /** Khoá ổn định trong danh sách: `id` của tệp đã có ở máy chủ, hay khoá tạm của tệp vừa chọn. */
  readonly key: string;
  readonly name: string;
  readonly size: number;
  /** Tệp vừa chọn; `null` là tệp đã lưu ở máy chủ (form Sửa), chỉ gỡ được, không có nội dung ở trình duyệt — `key` là `id` của nó. */
  readonly file: File | null;
}

/** Loại khối: ảnh (`jpg`, `jpeg`, `png`) hay tài liệu (`pdf`) — `GCT-BR-03`, `DBH-BR-04`. */
export type AttachmentKind = 'image' | 'pdf';

/**
 * Kiểu nhận theo nội dung của chứng từ (thẻ `document-attachments.md` §1). `jpeg` là `image/jpeg`: nhận cả đuôi `.jpg` lẫn
 * `.jpeg`. Word cũ `.doc` không có ở đây — Core không nhận diện được.
 */
export type AttachmentFormat = 'pdf' | 'docx' | 'xlsx' | 'png' | 'jpeg' | 'csv';

/** Cái khối nhận: một loại có sẵn (`image`, `pdf`) hay danh sách kiểu của một loại chứng từ. */
export type AttachmentSpec = AttachmentKind | readonly AttachmentFormat[];

/** Cỡ tối đa mỗi tệp: 50 MB. Máy chủ vẫn phán quyết cuối. */
export const ATTACHMENT_MAX_BYTES = 50 * 1024 * 1024;

/** Số tệp tối đa mỗi chứng từ (thẻ `document-attachments.md` §1; BE `AttachmentFiles.MaxFiles`). */
export const ATTACHMENT_MAX_COUNT = 10;

export const ATTACHMENT_EXTENSIONS: Readonly<Record<AttachmentKind, readonly string[]>> = {
  image: ['jpg', 'jpeg', 'png'],
  pdf: ['pdf'],
};

/** Đuôi tệp của từng kiểu. */
export const ATTACHMENT_FORMAT_EXTENSIONS: Readonly<Record<AttachmentFormat, readonly string[]>> = {
  pdf: ['pdf'],
  docx: ['docx'],
  xlsx: ['xlsx'],
  png: ['png'],
  jpeg: ['jpg', 'jpeg'],
  csv: ['csv'],
};

/** Tên kiểu hiện trong hướng dẫn của ô. */
export const ATTACHMENT_FORMAT_LABELS: Readonly<Record<AttachmentFormat, string>> = {
  pdf: 'PDF',
  docx: 'DOCX',
  xlsx: 'XLSX',
  png: 'PNG',
  jpeg: 'JPG, JPEG',
  csv: 'CSV',
};

/** Khoá dịch của hướng dẫn định dạng và cỡ tối đa ở `hint` của ô (K6, K15). */
export const ATTACHMENT_HINT_KEY: Readonly<Record<AttachmentKind, string>> = {
  image: 'nongNghiep.chung.tep.huongDanAnh',
  pdf: 'nongNghiep.chung.tep.huongDanPdf',
};

export type AttachmentVerdict = 'ok' | 'format' | 'size';

/** Mọi đuôi (không dấu chấm) mà khối nhận. */
export function attachmentExtensions(spec: AttachmentSpec): readonly string[] {
  return typeof spec === 'string'
    ? ATTACHMENT_EXTENSIONS[spec]
    : spec.flatMap((f) => ATTACHMENT_FORMAT_EXTENSIONS[f]);
}

/** Thuộc tính `accept` của ô chọn tệp: `.jpg,.jpeg,.png`. */
export function attachmentAccept(spec: AttachmentSpec): string {
  return attachmentExtensions(spec)
    .map((e) => `.${e}`)
    .join(',');
}

/** Tên các kiểu nhận để đặt vào hướng dẫn: `PDF, DOCX, PNG, JPG, JPEG`. */
export function attachmentFormatsText(formats: readonly AttachmentFormat[]): string {
  return formats.map((f) => ATTACHMENT_FORMAT_LABELS[f]).join(', ');
}

/** Một tệp có được nhận không: sai đuôi (không phân biệt hoa thường) → `format`; quá cỡ → `size`. Đuôi xét trước. */
export function checkAttachment(
  file: Pick<File, 'name' | 'size'>,
  spec: AttachmentSpec,
): AttachmentVerdict {
  const dot = file.name.lastIndexOf('.');
  const ext = dot < 0 ? '' : file.name.slice(dot + 1).toLowerCase();
  if (!attachmentExtensions(spec).includes(ext)) return 'format';
  return file.size > ATTACHMENT_MAX_BYTES ? 'size' : 'ok';
}
