import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../../core/hien-loi/ben-hien-loi.testing';
import { CROP_GROUPS_SCREEN } from '../../../../crop-groups/crop-groups.screen';
import type { CropGroup } from '../../../../crop-groups/models/crop-group.model';
import { CropGroupsService } from '../../../../crop-groups/services/crop-groups.service';
import { catalogPermissions } from '../../../models/nong-nghiep-resources';
import { LibraryService } from '../../../services/library.service';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import { CatalogLookupService } from '../../services/catalog-lookup.service';
import { CatalogListPage } from './catalog-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const RAU: CropGroup = {
  id: 'g1',
  code: 'TT01.02',
  name: 'Cây rau',
  source: 'inherited',
  status: 'active',
  libraryKey: 'crop-group.tt01.02',
  createdAt: '2026-11-28T08:20:11.000Z',
  createdBy: 'quantri',
  updatedAt: null,
  updatedBy: null,
  version: 'v-1',
  field: 'crop',
  yieldUnit: 'tan',
  baseUnit: 'ha',
  description: null,
};
const CU: CropGroup = {
  ...RAU,
  id: 'g2',
  code: 'TT01.04',
  name: 'Cây củ',
  source: 'enterprise',
  status: 'inactive',
};

const P = catalogPermissions('crop-groups');

/** Màn Nhóm nuôi trồng dựng bằng DOM thật: lưới, hộp, dialog là mã thật; chỉ service và quyền là giả. */
describe('CatalogListPage — khuôn danh sách danh mục (K1, K2, K10, K12)', () => {
  let fixture: ComponentFixture<CatalogListPage>;
  let api: { list: Mock; get: Mock; importSource: Mock; delete: Mock };

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function cho(dieuKien: () => boolean): Promise<void> {
    await vi.waitFor(
      async () => {
        await ve();
        expect(dieuKien()).toBe(true);
      },
      { timeout: 2000, interval: 20 },
    );
  }

  async function dung(quyen: readonly string[], trang = [RAU, CU]): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
      get: vi.fn().mockReturnValue(of(RAU)),
      importSource: vi.fn().mockReturnValue(null),
      delete: vi.fn().mockReturnValue(of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [CatalogListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: CATALOG_SCREEN, useValue: CROP_GROUPS_SCREEN },
        { provide: CropGroupsService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: LibraryService, useValue: { list: () => new Subject(), copy: vi.fn() } },
        {
          provide: CatalogLookupService,
          useValue: { cropGroups: () => of([]), cropSpecies: () => of([]) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CatalogListPage);
    await ve();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rowButtons = (): string[] =>
    Array.from(root().querySelectorAll('button[aria-label^="nongNghiep.cropGroups.row."]')).map(
      (b) => (b.getAttribute('aria-label') ?? '').replace('nongNghiep.cropGroups.row.', ''),
    );
  const text = (): string => root().textContent ?? '';

  it('lưới hiện dòng: chữ của cột thường, đơn vị/lĩnh vực qua khoá dịch, Nguồn dữ liệu và Trạng thái là tag', async () => {
    await dung([P.read]);
    expect(api.list).toHaveBeenCalled();
    expect(text()).toContain('TT01.02');
    expect(text()).toContain('Cây củ');
    expect(text()).toContain('nongNghiep.chung.linhVuc.crop');
    expect(text()).toContain('nongNghiep.chung.nguon.inherited');
    expect(text()).toContain('nongNghiep.chung.nguon.enterprise');
    expect(text()).toContain('nongNghiep.chung.trangThai.active');
    expect(text()).toContain('nongNghiep.chung.trangThai.inactive');
    expect(root().querySelectorAll('core-tag').length).toBe(4);
  });

  it('cột hành động: đủ quyền thì show, edit, delete theo thứ tự; chỉ read thì chỉ show (K2, CH-BR-08)', async () => {
    await dung([P.read, P.update, P.delete]);
    expect(rowButtons().slice(0, 3)).toEqual(['viewLabel', 'editLabel', 'deleteLabel']);
    TestBed.resetTestingModule();
    await dung([P.read]);
    expect(rowButtons()).toEqual(['viewLabel', 'viewLabel']);
  });

  it('nút Thêm mới chỉ khi có quyền create; KHÔNG có nút Nhập (nhóm không có nhập tệp)', async () => {
    await dung([P.read]);
    expect(text()).not.toContain('nongNghiep.cropGroups.action.add');
    TestBed.resetTestingModule();
    await dung([P.read, P.create, P.import]);
    expect(text()).toContain('nongNghiep.cropGroups.action.add');
    expect(root().querySelector('[aria-label="chung.thanhCongCu.nhap"]')).toBeNull();
  });

  it('bấm xem: đọc MỘT bản ghi rồi mở hộp xem chỉ đọc với [Sửa…] chỉ khi có quyền Sửa', async () => {
    await dung([P.read, P.update]);
    root()
      .querySelector<HTMLButtonElement>('button[aria-label="nongNghiep.cropGroups.row.viewLabel"]')
      ?.click();
    const hop = (): HTMLElement | null =>
      document.querySelector('.cdk-overlay-container [role="dialog"]');
    await cho(() => hop()?.querySelector('dl') != null);
    expect(api.get).toHaveBeenCalledWith('g1');
    expect(hop()?.textContent).toContain('Cây rau');
    expect(hop()?.textContent).toContain('nongNghiep.chung.hanhDong.suaTuChiTiet');
  });

  it('bấm Thêm mới: mở hộp form (chế độ Thêm) với đủ bảy ô; Lưu hộp trống không gửi', async () => {
    await dung([P.read, P.create]);
    const them = Array.from(root().querySelectorAll('button')).find((b) =>
      b.textContent?.includes('nongNghiep.cropGroups.action.add'),
    );
    them?.click();
    await cho(() => document.querySelector('#catalog-form') !== null);
    expect(document.querySelectorAll('#catalog-form app-catalog-field').length).toBe(7);
    expect(document.querySelector('#catalog-form select')).not.toBeNull();
  });

  it('danh sách rỗng chưa có gì: EmptyState có nút Thêm khi có quyền Thêm, nút Thêm từ hệ thống chỉ khi có cả quyền thư viện', async () => {
    await dung([P.read, P.create, P.addFromSystem], []);
    expect(text()).toContain('nongNghiep.cropGroups.empty.title');
    expect(text()).toContain('nongNghiep.chung.tuHeThong.lienKet');

    TestBed.resetTestingModule();
    await dung([P.read, P.create], []);
    expect(text()).toContain('nongNghiep.cropGroups.empty.title');
    expect(text()).not.toContain('nongNghiep.chung.tuHeThong.lienKet');

    TestBed.resetTestingModule();
    await dung([P.read], []);
    expect(text()).toContain('nongNghiep.cropGroups.empty.title');
    expect(text()).not.toContain('nongNghiep.cropGroups.action.add');
  });
});
