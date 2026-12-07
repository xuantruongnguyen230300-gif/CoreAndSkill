import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  type TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { TranslateService } from '@ngx-translate/core';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { NguonNhapTep } from '../../../../core/nhap-tep/nhap-tep.model';
import type { SubjectDto } from '../models/subject.dto';
import { SubjectsService } from './subjects.service';

const DTO: SubjectDto = {
  id: 's1',
  name: 'Toán',
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('SubjectsService', () => {
  let service: SubjectsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(SubjectsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() gửi tên dây của truy vấn, bóc envelope, map DTO → model và không mang cờ tự hiện lỗi', () => {
    let ketQua: unknown;
    service
      .list({ page: 2, pageSize: 50, sortBy: 'name', sortDescending: true, searchText: 'toan' })
      .subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/subjects');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('sortBy')).toBe('name');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.get('searchText')).toBe('toan');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 2, pageSize: 50, totalCount: 51 }));

    expect(ketQua).toStrictEqual({
      items: [{ id: 's1', name: 'Toán', createdAt: '2026-11-21T03:12:44.000Z', version: 'v-1' }],
      page: 2,
      pageSize: 50,
      totalCount: 51,
    });
  });

  it('create() POST { name }, trả { id }, mang cờ tự hiện lỗi', () => {
    let id: string | undefined;
    service.create({ name: 'Toán' }).subscribe((d) => (id = d.id));

    const req = httpMock.expectOne('/trung-tam/subjects');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ name: 'Toán' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ id: 'new-1' }));
    expect(id).toBe('new-1');
  });

  it('update() PUT gửi cả version, nhận data null', () => {
    let xong = false;
    service.update('s1', { name: 'Toán nâng cao', version: 'v-1' }).subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/subjects/s1');
    expect(req.request.method).toBe('PUT');
    expect((req.request.body as { version: string }).version).toBe('v-1');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('delete() gọi DELETE theo id, mang cờ tự hiện lỗi', () => {
    let xong = false;
    service.delete('s1').subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/subjects/s1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('get() GET đúng /{id}, bóc envelope, map DTO → model (giữ createdAt) và KHÔNG mang cờ tự hiện lỗi (K7: lệnh đọc một bản ghi)', () => {
    let ketQua: unknown;
    service.get('s1').subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne('/trung-tam/subjects/s1');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok(DTO));

    expect(ketQua).toMatchObject({
      id: 's1',
      name: 'Toán',
      createdAt: '2026-11-21T03:12:44.000Z',
      version: 'v-1',
    });
  });

  it('get() giữ nguyên null của máy chủ: ô trống là null, không thành chuỗi rỗng hay "null"', () => {
    let ketQua: unknown;
    service.get('s1').subscribe((d) => (ketQua = d));
    httpMock.expectOne('/trung-tam/subjects/s1').flush(ok({ ...DTO, createdAt: null }));
    expect(ketQua).toMatchObject({ createdAt: null });
  });

  it('get() 404 thì lỗi đi tiếp tới nơi gọi (không nuốt), để trang tải lại danh sách', () => {
    let loi: unknown;
    service.get('s1').subscribe({ error: (e) => (loi = e) });
    httpMock
      .expectOne('/trung-tam/subjects/s1')
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(loi).toBeDefined();
  });

  describe('importSource() — nhập tệp môn học (K10)', () => {
    const translate = {
      instant: (khoa: string) =>
        (
          ({
            'trungTam.subjects.form.field.name': 'Tên môn',
            'chung.nhapTep.cotLoi': 'Lỗi',
          }) as Record<string, string>
        )[khoa] ?? khoa,
    } as unknown as TranslateService;

    interface Presentation {
      labels: Record<string, string>;
      dateFormat: string;
      errorColumn?: string;
    }
    const tep = (): File => new File(['x'], 'tep.csv', { type: 'text/csv' });
    const mau = (nguon: NguonNhapTep): TestRequest => {
      nguon.downloadTemplate().subscribe();
      return httpMock.expectOne('/trung-tam/subjects/import/template');
    };

    it('tệp mẫu: POST /trung-tam/subjects/import/template, body chỉ có { presentation }, nhận blob, mang cờ tự hiện lỗi', () => {
      const req = mau(service.importSource(translate));
      expect(req.request.method).toBe('POST');
      expect(req.request.responseType).toBe('blob');
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
      expect(Object.keys(req.request.body as object)).toEqual(['presentation']);
      req.flush(new Blob());
    });

    it('nhãn cột của tệp lấy từ nhãn ô form (form.field.*): đủ đúng các cột của danh mục, đúng thứ tự', () => {
      const req = mau(service.importSource(translate));
      const p = (req.request.body as { presentation: Presentation }).presentation;
      expect(p.labels).toStrictEqual({ name: 'Tên môn' });
      expect(Object.keys(p.labels)).toEqual(['name']);
      expect(p.errorColumn).toBe('Lỗi');
      req.flush(new Blob());
    });

    it('khuôn ngày gửi lên là dd/MM/yyyy', () => {
      const req = mau(service.importSource(translate));
      expect((req.request.body as { presentation: Presentation }).presentation.dateFormat).toBe(
        'dd/MM/yyyy',
      );
      req.flush(new Blob());
    });

    it('không có cột nào ngoài danh mục (color)', () => {
      const req = mau(service.importSource(translate));
      const labels = (req.request.body as { presentation: Presentation }).presentation.labels;
      for (const k of ['color']) expect(labels).not.toHaveProperty(k);
      req.flush(new Blob());
    });

    it('thiếu bản dịch của nhãn: cột đó vắng khỏi labels, KHÔNG gửi khoá thô làm tiêu đề', () => {
      const thieu = { instant: (khoa: string) => khoa } as unknown as TranslateService;
      const req = mau(service.importSource(thieu));
      expect(
        (req.request.body as { presentation: Presentation }).presentation.labels,
      ).toStrictEqual({});
      req.flush(new Blob());
    });

    it('nhập: POST /trung-tam/subjects/import multipart có phần file và phần presentation, mang cờ tự hiện lỗi', () => {
      service
        .importSource(translate)
        .execute(tep())
        .subscribe({ error: () => undefined });

      const req = httpMock.expectOne('/trung-tam/subjects/import');
      expect(req.request.method).toBe('POST');
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
      const body = req.request.body as FormData;
      expect((body.get('file') as File).name).toBe('tep.csv');
      const p = JSON.parse(body.get('presentation') as string) as Presentation;
      expect(Object.keys(p.labels)).toEqual(['name']);
      expect(p.dateFormat).toBe('dd/MM/yyyy');
      req.flush(null, { status: 400, statusText: 'Bad Request' });
    });

    it('phần trình bày dựng LÚC GỬI: đổi bản dịch giữa hai lần gọi thì lần sau mang nhãn mới', () => {
      let nhan = 'Nhãn cũ';
      const doi = {
        instant: (khoa: string) => (khoa === 'trungTam.subjects.form.field.name' ? nhan : khoa),
      } as unknown as TranslateService;
      const nguon = service.importSource(doi);
      const nhanCuaCot = (req: TestRequest): string | undefined =>
        (req.request.body as { presentation: Presentation }).presentation.labels['name'];

      const r1 = mau(nguon);
      expect(nhanCuaCot(r1)).toBe('Nhãn cũ');
      r1.flush(new Blob());

      nhan = 'Nhãn mới';
      const r2 = mau(nguon);
      expect(nhanCuaCot(r2)).toBe('Nhãn mới');
      r2.flush(new Blob());
    });
  });
});
