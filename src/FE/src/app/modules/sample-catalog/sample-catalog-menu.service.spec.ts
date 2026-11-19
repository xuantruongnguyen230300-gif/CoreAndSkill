import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../../core/auth/auth.service';
import { MenuService } from '../../core/menu/menu.service';
import type { MenuNode } from '../../core/menu/menu.model';
import { SAMPLE_CATALOG_MENU, SampleCatalogMenuService } from './sample-catalog-menu.service';
import { STUDENT_PERMISSION } from './students/models/student-permissions';

const CAY_MAY_CHU = {
  success: true,
  data: [
    {
      id: 'a',
      code: 'trang-chu',
      labelKey: 'menu.trang-chu',
      icon: 'home',
      route: '/trang-chu',
      parentId: null,
      displayOrder: 1,
    },
  ],
  error: null,
  traceId: 't',
};

describe('SampleCatalogMenuService — menu bản dev thêm Danh mục › Học sinh theo quyền (ADR-0155 quyết định 9, ADR-0159 quyết định 7)', () => {
  let menu: MenuService;
  let http: HttpTestingController;
  let quyen: Set<string>;

  beforeEach(() => {
    quyen = new Set([STUDENT_PERMISSION.read]);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { coQuyen: (ma: string) => quyen.has(ma) } },
        { provide: MenuService, useClass: SampleCatalogMenuService },
      ],
    });
    menu = TestBed.inject(MenuService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function layCay(): readonly MenuNode[] {
    let tree: readonly MenuNode[] = [];
    menu.layMenu().subscribe((t) => (tree = t));
    http.expectOne('/core/meta/menu').flush(CAY_MAY_CHU);
    return tree;
  }

  it('thay MenuService bằng lớp con; có `read` thì cây máy chủ giữ nguyên thứ tự, nhóm Danh mục nối cuối', () => {
    const tree = layCay();
    expect(menu).toBeInstanceOf(SampleCatalogMenuService);
    expect(tree.map((n) => n.code)).toEqual(['trang-chu', 'sample-catalog']);
    expect(tree[1]).toBe(SAMPLE_CATALOG_MENU);
  });

  it('thiếu `read`: không nối mục Học sinh, và không nối cả nhóm Danh mục khi không còn mục con (AC-15.8)', () => {
    quyen = new Set([STUDENT_PERMISSION.create, STUDENT_PERMISSION.update]);
    const tree = layCay();
    expect(tree.map((n) => n.code)).toEqual(['trang-chu']);
  });

  it('mục Học sinh: mã, khoá nhãn, icon trong bảng Core, tuyến danh sách', () => {
    expect(SAMPLE_CATALOG_MENU).toEqual(
      expect.objectContaining({ labelKey: 'menu.sample-catalog', icon: 'folder', route: null }),
    );
    expect(SAMPLE_CATALOG_MENU.children).toEqual([
      expect.objectContaining({
        code: 'sample-catalog-students',
        labelKey: 'menu.sample-catalog-students',
        icon: 'education',
        route: '/sample-catalog/students',
      }),
    ]);
  });
});
