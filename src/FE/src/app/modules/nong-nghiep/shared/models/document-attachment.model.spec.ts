import { NONG_NGHIEP_RESOURCES } from './nong-nghiep-resources';
import { ATTACHMENT_MAX_COUNT, attachmentAccept } from './file-attachment.model';
import {
  DOCUMENT_ATTACHMENT_FORMATS,
  DOCUMENT_ATTACHMENT_RULES,
  attachmentRuleOf,
} from './document-attachment.model';

/** Bảng §1 của thẻ `document-attachments.md`: mười một tài nguyên có tệp, một bộ kiểu chung, tối đa 10 tệp. */
describe('DOCUMENT_ATTACHMENT_RULES — giới hạn tệp theo loại chứng từ (thẻ document-attachments.md §1)', () => {
  it('đúng mười một tài nguyên có tệp, mỗi tài nguyên một purpose khác nhau dạng nong-nghiep-<tên>', () => {
    const keys = Object.keys(DOCUMENT_ATTACHMENT_RULES);
    expect(keys).toHaveLength(11);
    for (const key of keys) {
      expect((NONG_NGHIEP_RESOURCES as readonly string[]).includes(key)).toBe(true);
    }
    const purposes = Object.values(DOCUMENT_ATTACHMENT_RULES).map((r) => r?.purpose);
    expect(new Set(purposes).size).toBe(11);
    for (const p of purposes) expect(p).toMatch(/^nong-nghiep-[a-z-]+$/);
  });

  it('mọi loại cùng một bộ kiểu (gồm xlsx, csv) và tối đa 10 tệp — §1, §6', () => {
    expect(ATTACHMENT_MAX_COUNT).toBe(10);
    expect(DOCUMENT_ATTACHMENT_FORMATS).toStrictEqual([
      'pdf',
      'docx',
      'xlsx',
      'csv',
      'png',
      'jpeg',
    ]);
    expect(attachmentAccept(DOCUMENT_ATTACHMENT_FORMATS)).toBe(
      '.pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg',
    );
    for (const rule of Object.values(DOCUMENT_ATTACHMENT_RULES)) {
      expect(rule?.formats).toBe(DOCUMENT_ATTACHMENT_FORMATS);
      expect(rule?.maxFiles).toBe(10);
    }
  });

  it('danh mục, yêu cầu cấp phát, yêu cầu bán, thu hoạch không có tệp', () => {
    expect(attachmentRuleOf('crop-groups')).toBeNull();
    expect(attachmentRuleOf('material-requisitions')).toBeNull();
    expect(attachmentRuleOf('sale-requests')).toBeNull();
    expect(attachmentRuleOf('harvests')).toBeNull();
  });

  it.each([
    ['material-receipts', 'nong-nghiep-material-receipt'],
    ['material-issues', 'nong-nghiep-material-issue'],
    ['material-transfers', 'nong-nghiep-material-transfer'],
    ['material-stocktakes', 'nong-nghiep-material-stocktake'],
    ['material-opening-stocks', 'nong-nghiep-material-opening-stock'],
    ['produce-receipts', 'nong-nghiep-produce-receipt'],
    ['produce-issues', 'nong-nghiep-produce-issue'],
    ['produce-transfers', 'nong-nghiep-produce-transfer'],
    ['produce-stocktakes', 'nong-nghiep-produce-stocktake'],
    ['produce-opening-stocks', 'nong-nghiep-produce-opening-stock'],
    ['purchase-orders', 'nong-nghiep-purchase-order'],
  ] as const)('%s: purpose %s', (resource, purpose) => {
    expect(attachmentRuleOf(resource)?.purpose).toBe(purpose);
  });
});
