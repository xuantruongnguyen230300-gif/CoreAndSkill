import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, TimeoutError, of, throwError } from 'rxjs';

import { BEN_HIEN_LOI } from '../../../../core/hien-loi/ben-hien-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { TrungTamExportService } from '../services/trung-tam-export.service';
import { ListExportStore } from './list-export.store';

/** Phản hồi xuất giả lập: có `Content-Disposition` để `luuTepXuat` thật đọc được tên tệp. */
const KET_QUA = new HttpResponse<Blob>({
  body: new Blob(['x']),
  headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="hoc-sinh.xlsx"' }),
});

describe('ListExportStore', () => {
  let exportFn: ReturnType<typeof vi.fn>;
  let thanhCong: ReturnType<typeof vi.fn>;
  let hien: ReturnType<typeof vi.fn>;
  let tenTepDaTai: string[];
  let store: ListExportStore;

  beforeEach(() => {
    // `vi.mock` không dùng được với import tương đối của bộ chạy Angular: chạy `luuTepXuat` thật, bắt ở API trình duyệt.
    tenTepDaTai = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      tenTepDaTai.push(this.download);
    });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/x');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined as never);
    exportFn = vi.fn().mockReturnValue(of(KET_QUA));
    thanhCong = vi.fn();
    hien = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ListExportStore,
        { provide: TrungTamExportService, useValue: { export: exportFn } },
        { provide: ToastService, useValue: { thanhCong } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
        { provide: BEN_HIEN_LOI, useValue: { hien } },
      ],
    });
    store = TestBed.inject(ListExportStore);
  });

  it('run(): gọi endpoint với truy vấn đang xem, lưu tệp rồi báo thành công; hết bận', () => {
    store.run('/trung-tam/students', { searchText: 'an' }, 'k.thanhCong', 3);
    expect(exportFn).toHaveBeenCalledWith('/trung-tam/students', { searchText: 'an' });
    expect(tenTepDaTai).toStrictEqual(['hoc-sinh.xlsx']);
    expect(thanhCong).toHaveBeenCalledWith('k.thanhCong');
    expect(store.busy()).toBe(false);
  });

  it('không có dòng nào thì không gọi', () => {
    store.run('/trung-tam/students', {}, 'k', 0);
    expect(exportFn).not.toHaveBeenCalled();
  });

  it('đang bận thì bấm lặp chỉ gửi một lần', () => {
    exportFn.mockReturnValue(new Subject<HttpResponse<Blob>>());
    store.run('/trung-tam/students', {}, 'k', 1);
    store.run('/trung-tam/students', {}, 'k', 1);
    expect(exportFn).toHaveBeenCalledTimes(1);
    expect(store.busy()).toBe(true);
  });

  it('hết hạn chờ: hộp thông báo lỗi, không toast thành công, hết bận', () => {
    exportFn.mockReturnValue(throwError(() => new TimeoutError()));
    store.run('/trung-tam/students', {}, 'k', 1);
    expect(hien).toHaveBeenCalledTimes(1);
    expect(thanhCong).not.toHaveBeenCalled();
    expect(tenTepDaTai).toStrictEqual([]);
    expect(store.busy()).toBe(false);
  });
});
