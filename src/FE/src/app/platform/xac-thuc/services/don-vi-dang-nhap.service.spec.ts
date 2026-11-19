import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ApiFailureError, MAN_TU_HIEN_LOI } from '../../../core/http/api-result.model';
import { DonViDangNhapService } from './don-vi-dang-nhap.service';

describe('DonViDangNhapService', () => {
  let service: DonViDangNhapService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(DonViDangNhapService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('danhSach(): GET /core/auth/tenants không tham số, mang MAN_TU_HIEN_LOI, bóc envelope, giữ thứ tự máy chủ', () => {
    let ketQua: unknown;
    service.danhSach().subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne('/core/auth/tenants');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({
      success: true,
      data: [
        { code: 'SO-GD', name: 'Sở Giáo dục và Đào tạo', isSystem: false },
        { code: 'HE-THONG', name: 'Quản trị hệ thống', isSystem: true },
      ],
      error: null,
      traceId: 't',
    });

    expect(ketQua).toStrictEqual([
      { code: 'SO-GD', name: 'Sở Giáo dục và Đào tạo', isSystem: false },
      { code: 'HE-THONG', name: 'Quản trị hệ thống', isSystem: true },
    ]);
  });

  it('danhSach(): danh sách rỗng là danh sách rỗng, không phải lỗi', () => {
    let ketQua: unknown;
    service.danhSach().subscribe((d) => (ketQua = d));
    httpMock
      .expectOne('/core/auth/tenants')
      .flush({ success: true, data: [], error: null, traceId: 't' });
    expect(ketQua).toStrictEqual([]);
  });

  it('danhSach(): envelope báo thất bại thì ném ApiFailureError', () => {
    let loi: unknown;
    service.danhSach().subscribe({ error: (e: unknown) => (loi = e) });
    httpMock.expectOne('/core/auth/tenants').flush({
      success: false,
      data: null,
      error: {
        code: 'CORE.SYSTEM.UNEXPECTED',
        type: 'Unexpected',
        message: 'm',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    });
    expect(loi).toBeInstanceOf(ApiFailureError);
  });
});
