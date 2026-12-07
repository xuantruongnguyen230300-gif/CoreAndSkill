import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { ReceivableOptionsService, STUDENT_SEARCH_LIMIT } from './receivable-options.service';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('ReceivableOptionsService', () => {
  let service: ReceivableOptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ReceivableOptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('classes() đọc class-options (mảng trần), ánh xạ lớp, mang cờ tự hiện lỗi', () => {
    let list: unknown;
    service.classes().subscribe((l) => (list = l));
    const req = httpMock.expectOne('/trung-tam/receivables/class-options');
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(ok([{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán' }]));
    expect(list).toStrictEqual([{ id: 'c1', name: 'Toán 9A', subjectName: 'Toán' }]);
  });

  it('students() gửi chữ tìm và trần số mục tới student-options, mang cờ tự hiện lỗi', () => {
    let list: unknown;
    service.students('an').subscribe((l) => (list = l));
    const req = httpMock.expectOne((r) => r.url === '/trung-tam/receivables/student-options');
    expect(req.request.params.get('searchText')).toBe('an');
    expect(req.request.params.get('limit')).toBe(String(STUDENT_SEARCH_LIMIT));
    expect(req.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    req.flush(
      ok([{ id: 's1', fullName: 'Nguyễn Văn An', birthDate: '2012-05-01', schoolClass: '9A' }]),
    );
    expect(list).toStrictEqual([
      { id: 's1', fullName: 'Nguyễn Văn An', birthDate: '2012-05-01', schoolClass: '9A' },
    ]);
  });
});
