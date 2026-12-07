import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { DocumentFilesService } from './document-files.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('DocumentFilesService — tải lên và tải về qua /core/files (card document-attachments.md §2, §4)', () => {
  let service: DocumentFilesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(DocumentFilesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('upload: POST multipart có file và purpose, mang cờ tự hiện lỗi, map bốn field về mô tả tệp', () => {
    const tep = new File(['abc'], 'bien-ban.pdf', { type: 'application/pdf' });
    let kq: unknown;
    service.upload(tep, 'nong-nghiep-material-issue').subscribe((d) => (kq = d));

    const req = httpMock.expectOne('/core/files');
    expect(req.request.method).toBe('POST');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    const form = req.request.body as FormData;
    expect(form.get('purpose')).toBe('nong-nghiep-material-issue');
    expect((form.get('file') as File).name).toBe('bien-ban.pdf');
    req.flush(
      ok({ id: 'f1', originalName: 'bien-ban.pdf', contentType: 'application/pdf', sizeBytes: 3 }),
    );

    expect(kq).toStrictEqual({
      id: 'f1',
      name: 'bien-ban.pdf',
      contentType: 'application/pdf',
      size: 3,
    });
  });

  it('fetch: GET /core/files/{id} lấy Blob và giữ cả phản hồi để đọc tên tệp', () => {
    let tenHeader: string | null = null;
    service.fetch('f1').subscribe((res) => (tenHeader = res.headers.get('Content-Disposition')));

    const req = httpMock.expectOne('/core/files/f1');
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(new Blob(['x']), {
      headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="a.pdf"' }),
    });
    expect(tenHeader).toBe('attachment; filename="a.pdf"');
  });

  it('download: tải blob rồi kích hoạt lưu tệp theo tên trong Content-Disposition', () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const tao = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    const thu = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    try {
      service.download('f1');
      httpMock.expectOne('/core/files/f1').flush(new Blob(['x']), {
        headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="a.pdf"' }),
      });
      expect(tao).toHaveBeenCalledTimes(1);
      expect(click).toHaveBeenCalledTimes(1);
      expect(thu).toHaveBeenCalledWith('blob:x');
    } finally {
      click.mockRestore();
      tao.mockRestore();
      thu.mockRestore();
    }
  });
});
