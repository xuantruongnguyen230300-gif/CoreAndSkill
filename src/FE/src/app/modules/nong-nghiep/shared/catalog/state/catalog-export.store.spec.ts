import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, TimeoutError, of, throwError } from 'rxjs';

import { BEN_HIEN_LOI } from '../../../../../core/hien-loi/ben-hien-loi';
import { ToastService } from '../../../../../core/toast/toast.service';
import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import { CropGroupsService } from '../../../crop-groups/services/crop-groups.service';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogExportStore } from './catalog-export.store';

const KET_QUA = new HttpResponse<Blob>({
  body: new Blob(['x']),
  headers: new HttpHeaders({
    'Content-Disposition': 'attachment; filename="nhom-nuoi-trong.xlsx"',
  }),
});

describe('CatalogExportStore — Xuất theo đúng cái đang xem (K11)', () => {
  let exportFn: ReturnType<typeof vi.fn>;
  let thanhCong: ReturnType<typeof vi.fn>;
  let hien: ReturnType<typeof vi.fn>;
  let tenTepDaTai: string[];
  let store: CatalogExportStore;

  beforeEach(() => {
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
        CatalogExportStore,
        { provide: CATALOG_SCREEN, useValue: CROP_GROUPS_SCREEN },
        { provide: CropGroupsService, useValue: { export: exportFn } },
        { provide: ToastService, useValue: { thanhCong } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
        { provide: BEN_HIEN_LOI, useValue: { hien } },
      ],
    });
    store = TestBed.inject(CatalogExportStore);
  });

  it('run(): gọi endpoint với truy vấn đang xem, lưu tệp rồi báo thành công; hết bận', () => {
    store.run({ searchText: 'rau' }, 3);
    expect(exportFn).toHaveBeenCalledWith({ searchText: 'rau' });
    expect(tenTepDaTai).toStrictEqual(['nhom-nuoi-trong.xlsx']);
    expect(thanhCong).toHaveBeenCalledWith('nongNghiep.cropGroups.export.success');
    expect(store.busy()).toBe(false);
  });

  it('không có dòng nào thì không gọi (nút Xuất vô hiệu khi 0 dòng)', () => {
    store.run({}, 0);
    expect(exportFn).not.toHaveBeenCalled();
  });

  it('đang bận thì bấm lặp chỉ gửi một lần', () => {
    exportFn.mockReturnValue(new Subject<HttpResponse<Blob>>());
    store.run({}, 1);
    store.run({}, 1);
    expect(exportFn).toHaveBeenCalledTimes(1);
    expect(store.busy()).toBe(true);
  });

  it('hết hạn chờ: hộp thông báo lỗi, không toast thành công, hết bận', () => {
    exportFn.mockReturnValue(throwError(() => new TimeoutError()));
    store.run({}, 1);
    expect(hien).toHaveBeenCalledTimes(1);
    expect(thanhCong).not.toHaveBeenCalled();
    expect(store.busy()).toBe(false);
  });
});
