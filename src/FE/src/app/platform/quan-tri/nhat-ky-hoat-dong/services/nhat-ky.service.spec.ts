import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import type { ChiTietNhatKyDto, NhatKyHoatDongDto } from '../models/nhat-ky.dto';
import { NhatKyService } from './nhat-ky.service';

const DTO: NhatKyHoatDongDto = {
  id: '0193a1b2-7c4d-7e8f-9a0b-1c2d3e4f5a6b',
  occurredAt: '2026-11-18T08:15:02+07:00',
  actorDisplay: 'an.nv',
  isCrossTenant: false,
  actionCode: 'core.user.lock',
  targetType: 'core.user',
  targetId: '0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234',
  targetDisplay: 'Trần Thị Bình',
};

describe('NhatKyService', () => {
  let service: NhatKyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(NhatKyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('danhSach() gửi from, to, actor, actionCode và tham số chung; bóc envelope, ngày thành Date; KHÔNG mang MAN_TU_HIEN_LOI', () => {
    let ketQua: unknown;
    service
      .danhSach({
        page: 2,
        pageSize: 50,
        sortBy: 'occurredAt',
        sortDescending: true,
        filters: {
          from: '2026-11-12T00:00:00+07:00',
          to: '2026-11-19T00:00:00+07:00',
          actor: 'an',
          actionCode: 'core.user.lock',
        },
      })
      .subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne((r) => r.url === '/core/audit-logs');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('from')).toBe('2026-11-12T00:00:00+07:00');
    expect(req.request.params.get('to')).toBe('2026-11-19T00:00:00+07:00');
    expect(req.request.params.get('actor')).toBe('an');
    expect(req.request.params.get('actionCode')).toBe('core.user.lock');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('50');
    expect(req.request.params.get('sortBy')).toBe('occurredAt');
    expect(req.request.params.get('sortDescending')).toBe('true');
    expect(req.request.params.has('searchText')).toBe(false);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(false);
    req.flush({
      success: true,
      data: { items: [DTO], page: 2, pageSize: 50, totalCount: 51 },
      error: null,
      traceId: 't',
    });

    expect(ketQua).toStrictEqual({
      items: [{ ...DTO, occurredAt: new Date('2026-11-18T08:15:02+07:00') }],
      page: 2,
      pageSize: 50,
      totalCount: 51,
    });
  });

  it('chiTiet() mang MAN_TU_HIEN_LOI, giữ nguyên beforeValue/afterValue (đối tượng JSON, không che)', () => {
    const dto: ChiTietNhatKyDto = {
      ...DTO,
      beforeValue: null,
      afterValue: { lockedByAdmin: true },
      ipAddress: '10.0.0.5',
      traceId: 'abc',
    };
    let ketQua: unknown;
    service.chiTiet(DTO.id).subscribe((d) => (ketQua = d));

    const req = httpMock.expectOne(`/core/audit-logs/${DTO.id}`);
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush({ success: true, data: dto, error: null, traceId: 't' });

    expect(ketQua).toStrictEqual({
      ...dto,
      occurredAt: new Date('2026-11-18T08:15:02+07:00'),
    });
  });

  it('chiTiet(): dây không mang beforeValue/afterValue thì model có null — không bịa giá trị', () => {
    let ketQua: { beforeValue: unknown; afterValue: unknown } | undefined;
    service.chiTiet(DTO.id).subscribe((d) => (ketQua = d));
    httpMock.expectOne(`/core/audit-logs/${DTO.id}`).flush({
      success: true,
      data: { ...DTO, ipAddress: null, traceId: null },
      error: null,
      traceId: 't',
    });
    expect(ketQua?.beforeValue).toBeNull();
    expect(ketQua?.afterValue).toBeNull();
  });
});
