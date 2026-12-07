import {
  ATTACHMENT_MAX_BYTES,
  attachmentAccept,
  attachmentExtensions,
  attachmentFormatsText,
  checkAttachment,
} from './file-attachment.model';

describe('file-attachment.model — định dạng và cỡ tệp đính kèm (K6; GCT-BR-03, DBH-BR-04)', () => {
  it('ảnh nhận jpg, jpeg, png không phân biệt hoa thường; pdf nhận pdf', () => {
    expect(checkAttachment({ name: 'a.JPG', size: 1 }, 'image')).toBe('ok');
    expect(checkAttachment({ name: 'a.jpeg', size: 1 }, 'image')).toBe('ok');
    expect(checkAttachment({ name: 'a.png', size: 1 }, 'image')).toBe('ok');
    expect(checkAttachment({ name: 'a.PDF', size: 1 }, 'pdf')).toBe('ok');
  });

  it('sai đuôi hay không có đuôi → format; ảnh không nhận pdf và ngược lại', () => {
    expect(checkAttachment({ name: 'a.gif', size: 1 }, 'image')).toBe('format');
    expect(checkAttachment({ name: 'anh', size: 1 }, 'image')).toBe('format');
    expect(checkAttachment({ name: 'a.pdf', size: 1 }, 'image')).toBe('format');
    expect(checkAttachment({ name: 'a.png', size: 1 }, 'pdf')).toBe('format');
  });

  it('đúng 50 MB nhận, quá 1 byte thì size; sai đuôi được xét trước cỡ', () => {
    expect(checkAttachment({ name: 'a.png', size: ATTACHMENT_MAX_BYTES }, 'image')).toBe('ok');
    expect(checkAttachment({ name: 'a.png', size: ATTACHMENT_MAX_BYTES + 1 }, 'image')).toBe(
      'size',
    );
    expect(checkAttachment({ name: 'a.gif', size: ATTACHMENT_MAX_BYTES + 1 }, 'image')).toBe(
      'format',
    );
  });

  it('thuộc tính accept liệt kê đuôi có dấu chấm', () => {
    expect(attachmentAccept('image')).toBe('.jpg,.jpeg,.png');
    expect(attachmentAccept('pdf')).toBe('.pdf');
  });

  describe('danh sách kiểu của một loại chứng từ (thẻ document-attachments.md §1)', () => {
    it('jpeg nhận cả .jpg lẫn .jpeg; docx, xlsx, csv đúng đuôi; .doc không nhận', () => {
      const formats = ['pdf', 'docx', 'png', 'jpeg', 'csv'] as const;
      expect(attachmentExtensions(formats)).toStrictEqual([
        'pdf',
        'docx',
        'png',
        'jpg',
        'jpeg',
        'csv',
      ]);
      expect(checkAttachment({ name: 'a.JPG', size: 1 }, formats)).toBe('ok');
      expect(checkAttachment({ name: 'a.jpeg', size: 1 }, formats)).toBe('ok');
      expect(checkAttachment({ name: 'a.docx', size: 1 }, formats)).toBe('ok');
      expect(checkAttachment({ name: 'a.csv', size: 1 }, formats)).toBe('ok');
      expect(checkAttachment({ name: 'a.doc', size: 1 }, formats)).toBe('format');
      expect(checkAttachment({ name: 'a.xlsx', size: 1 }, formats)).toBe('format');
    });

    it('loại chỉ pdf từ chối ảnh; quá cỡ vẫn là size', () => {
      expect(checkAttachment({ name: 'a.png', size: 1 }, ['pdf'])).toBe('format');
      expect(checkAttachment({ name: 'a.pdf', size: ATTACHMENT_MAX_BYTES + 1 }, ['pdf'])).toBe(
        'size',
      );
    });

    it('accept và chữ hướng dẫn theo danh sách kiểu', () => {
      expect(attachmentAccept(['pdf', 'xlsx', 'png', 'jpeg'])).toBe('.pdf,.xlsx,.png,.jpg,.jpeg');
      expect(attachmentFormatsText(['pdf', 'jpeg'])).toBe('PDF, JPG, JPEG');
    });
  });
});
