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
import type { TeacherDto } from '../models/teacher.dto';
import { TeachersService } from './teachers.service';

const DTO: TeacherDto = {
  id: 't1',
  fullName: 'Trần Thị Hoa',
  phone: '0912345678',
  status: 'active',
  note: null,
  subjects: [
    { id: 's1', name: 'Toán' },
    { id: 's2', name: 'Lý' },
  ],
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('TeachersService', () => {
  let service: TeachersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(TeachersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list() gửi tên dây của truy vấn, bóc envelope, map DTO → model (kèm môn dạy) và không mang cờ tự hiện lỗi', () => {
    let ketQua: unknown;
    service
      .list({ page: 1, pageSize: 20, sortBy: 'fullName', sortDescending: false, searchText: 'hoa' })
      .subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/trung-tam/teachers');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('sortBy')).toBe('fullName');
    expect(req.request.params.get('searchText')).toBe('hoa');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok({ items: [DTO], page: 1, pageSize: 20, totalCount: 1 }));

    expect(ketQua).toStrictEqual({
      items: [
        {
          id: 't1',
          fullName: 'Trần Thị Hoa',
          phone: '0912345678',
          status: 'active',
          note: null,
          subjects: [
            { id: 's1', name: 'Toán' },
            { id: 's2', name: 'Lý' },
          ],
          createdAt: '2026-11-21T03:12:44.000Z',
          version: 'v-1',
        },
      ],
      page: 1,
      pageSize: 20,
      totalCount: 1,
    });
  });

  it('create() POST thân không có status, trả { id }, mang cờ tự hiện lỗi', () => {
    let id: string | undefined;
    service.create({ fullName: 'Trần Thị Hoa', subjectIds: ['s1'] }).subscribe((d) => (id = d.id));

    const req = httpMock.expectOne('/trung-tam/teachers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toStrictEqual({ fullName: 'Trần Thị Hoa', subjectIds: ['s1'] });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok({ id: 'new-1' }));
    expect(id).toBe('new-1');
  });

  it('update() PUT gửi cả status, subjectIds và version, nhận data null', () => {
    let xong = false;
    service
      .update('t1', {
        fullName: 'Trần Thị Hoa',
        phone: null,
        status: 'inactive',
        note: null,
        subjectIds: [],
        version: 'v-1',
      })
      .subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/teachers/t1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toMatchObject({ status: 'inactive', subjectIds: [], version: 'v-1' });
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('delete() gọi DELETE theo id, mang cờ tự hiện lỗi', () => {
    let xong = false;
    service.delete('t1').subscribe(() => (xong = true));

    const req = httpMock.expectOne('/trung-tam/teachers/t1');
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok(null));
    expect(xong).toBe(true);
  });

  it('get() GET đúng /{id}, bóc envelope, map DTO → model (giữ createdAt) và KHÔNG mang cờ tự hiện lỗi (K7: lệnh đọc một bản ghi)', () => {
    let ketQua: unknown;
    service.get('t1').subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne('/trung-tam/teachers/t1');
    expect(req.request.method).toBe('GET');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush(ok(DTO));

    expect(ketQua).toMatchObject({
      id: 't1',
      fullName: 'Trần Thị Hoa',
      status: 'active',
      createdAt: '2026-11-21T03:12:44.000Z',
      version: 'v-1',
    });
    expect((ketQua as { subjects: { name: string }[] }).subjects.map((s) => s.name)).toEqual([
      'Toán',
      'Lý',
    ]);
  });

  it('get() giữ nguyên null của máy chủ: ô trống là null, không thành chuỗi rỗng hay "null"', () => {
    let ketQua: unknown;
    service.get('t1').subscribe((d) => (ketQua = d));
    httpMock
      .expectOne('/trung-tam/teachers/t1')
      .flush(ok({ ...DTO, phone: null, note: null, subjects: [], createdAt: null }));
    expect(ketQua).toMatchObject({ phone: null, note: null, subjects: [], createdAt: null });
  });

  it('get() 404 thì lỗi đi tiếp tới nơi gọi (không nuốt), để trang tải lại danh sách', () => {
    let loi: unknown;
    service.get('t1').subscribe({ error: (e) => (loi = e) });
    httpMock
      .expectOne('/trung-tam/teachers/t1')
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(loi).toBeDefined();
  });

  describe('importSource() — nhập tệp giáo viên (K10)', () => {
    const translate = {
      instant: (khoa: string) =>
        (
          ({
            'trungTam.teachers.form.field.fullName': 'Họ tên',
            'trungTam.teachers.form.field.phone': 'SĐT',
            'trungTam.teachers.form.field.subjects': 'Môn dạy',
            'trungTam.teachers.form.field.note': 'Ghi chú',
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
      return httpMock.expectOne('/trung-tam/teachers/import/template');
    };

    it('tệp mẫu: POST /trung-tam/teachers/import/template, body chỉ có { presentation }, nhận blob, mang cờ tự hiện lỗi', () => {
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
      expect(p.labels).toStrictEqual({
        fullName: 'Họ tên',
        phone: 'SĐT',
        subjectNames: 'Môn dạy',
        note: 'Ghi chú',
      });
      expect(Object.keys(p.labels)).toEqual(['fullName', 'phone', 'subjectNames', 'note']);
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

    it('không có cột nào ngoài danh mục (status, subjectIds)', () => {
      const req = mau(service.importSource(translate));
      const labels = (req.request.body as { presentation: Presentation }).presentation.labels;
      for (const k of ['status', 'subjectIds']) expect(labels).not.toHaveProperty(k);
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

    it('nhập: POST /trung-tam/teachers/import multipart có phần file và phần presentation, mang cờ tự hiện lỗi', () => {
      service
        .importSource(translate)
        .execute(tep())
        .subscribe({ error: () => undefined });

      const req = httpMock.expectOne('/trung-tam/teachers/import');
      expect(req.request.method).toBe('POST');
      expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
      const body = req.request.body as FormData;
      expect((body.get('file') as File).name).toBe('tep.csv');
      const p = JSON.parse(body.get('presentation') as string) as Presentation;
      expect(Object.keys(p.labels)).toEqual(['fullName', 'phone', 'subjectNames', 'note']);
      expect(p.dateFormat).toBe('dd/MM/yyyy');
      req.flush(null, { status: 400, statusText: 'Bad Request' });
    });

    it('phần trình bày dựng LÚC GỬI: đổi bản dịch giữa hai lần gọi thì lần sau mang nhãn mới', () => {
      let nhan = 'Nhãn cũ';
      const doi = {
        instant: (khoa: string) => (khoa === 'trungTam.teachers.form.field.fullName' ? nhan : khoa),
      } as unknown as TranslateService;
      const nguon = service.importSource(doi);
      const nhanCuaCot = (req: TestRequest): string | undefined =>
        (req.request.body as { presentation: Presentation }).presentation.labels['fullName'];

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
