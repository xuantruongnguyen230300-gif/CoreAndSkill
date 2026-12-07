import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { createDiseaseRegulationsScreen } from '../disease-regulations.screen';
import type { DiseaseRegulationDto } from '../models/disease-regulation.dto';
import { mapDiseaseRegulation } from './disease-regulations.mapper';
import { DiseaseRegulationsService } from './disease-regulations.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

const DTO: DiseaseRegulationDto = {
  id: 'r1',
  name: 'Xử lý sâu tơ trên tía tô',
  field: 'CROP',
  cropSpeciesId: 's1',
  cropSpeciesCode: '00221',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  diseaseId: null,
  diseaseCode: null,
  diseaseName: null,
  diseaseIsActive: null,
  standard: 'VIETGAP',
  description: 'Phun thuốc sinh học.',
  isActive: false,
  createdAt: null,
  createdBy: null,
  updatedAt: '2026-11-28T08:20:11+00:00',
  updatedBy: 'quantri',
  version: '51027',
};

describe('mapDiseaseRegulation — card disease-regulations.md §0', () => {
  it('ba trường khuôn danh mục không có thì điền trung tính; ngừng hoạt động thành status inactive', () => {
    expect(mapDiseaseRegulation(DTO)).toMatchObject({
      code: '',
      source: 'enterprise',
      libraryKey: null,
      status: 'inactive',
      field: 'crop',
      cropSpeciesName: 'Tía tô',
      diseaseName: null,
      standard: 'VIETGAP',
    });
  });
});

describe('DiseaseRegulationsService', () => {
  let service: DiseaseRegulationsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(DiseaseRegulationsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('get() đọc `nong-nghiep/disease-regulations/<id>` và map', () => {
    let name = '';
    service.get('r1').subscribe((r) => (name = r.name));
    httpMock.expectOne('/nong-nghiep/disease-regulations/r1').flush(ok(DTO));
    expect(name).toBe('Xử lý sâu tơ trên tía tô');
  });

  it('setActive() là lệnh riêng PUT …/status mang { isActive, version } (PUT sửa không nhận isActive)', () => {
    service.setActive('r1', false, '51027').subscribe();
    const req = httpMock.expectOne('/nong-nghiep/disease-regulations/r1/status');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ isActive: false, version: '51027' });
    req.flush(ok(null));
  });

  it('không Nhập tệp', () => {
    expect(service.importSource()).toBeNull();
  });
});

describe('createDiseaseRegulationsScreen — spec màn 54', () => {
  const keys = (canSetStatus: boolean): string[] =>
    createDiseaseRegulationsScreen(canSetStatus).sections[0].fields!.map((f) => f.key);

  it('ô Hoạt động chỉ ở hộp Thêm và chỉ khi có quyền Cập nhật trạng thái', () => {
    const withStatus = createDiseaseRegulationsScreen(true).sections[0].fields!;
    const active = withStatus.find((f) => f.key === 'isActive');
    expect(active?.mode).toBe('create');
    expect(keys(false)).not.toContain('isActive');
  });

  it('không mã, không nguồn dữ liệu, không Nhập/Xuất/thư viện; lệnh đổi trạng thái riêng', () => {
    const screen = createDiseaseRegulationsScreen(true);
    expect(screen.columns.map((c) => c.key)).toEqual([
      'name',
      'field',
      'disease',
      'cropSpecies',
      'standard',
      'updatedAt',
      'status',
    ]);
    expect(screen.hasSource).toBe(false);
    expect(screen.exportable).toBe(false);
    expect(screen.importFields).toBeUndefined();
    expect(screen.library).toBeUndefined();
    expect(screen.statusCommand?.permission).toBe('nong-nghiep.disease-regulations.update-status');
    expect(screen.defaultSort).toBe('name');
  });

  it('[Lưu và tạo mới] không giữ ô Dịch bệnh; bốn ô bắt buộc: tên, lĩnh vực, loài, mô tả', () => {
    const fields = createDiseaseRegulationsScreen(true).sections[0].fields!;
    expect(fields.find((f) => f.key === 'diseaseId')?.keepOnNew).toBe(false);
    expect(fields.filter((f) => f.required).map((f) => f.key)).toEqual([
      'name',
      'field',
      'cropSpeciesId',
      'description',
    ]);
  });
});
