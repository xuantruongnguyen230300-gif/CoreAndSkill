import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { AGRI_PRODUCTS_SCREEN } from '../../../agri-products/agri-products.screen';
import type { CatalogParent } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogFilterStore, listToParam } from './catalog-filter.store';
import { CatalogLookupStore } from './catalog-lookup.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NHOM: CatalogParent[] = [
  { id: 'g1', code: 'G1', name: 'Cây rau', active: true, cropGroupId: null },
];
const LOAI: CatalogParent[] = [
  { id: 's1', code: 'S1', name: 'Tía tô', active: true, cropGroupId: 'g1' },
  { id: 's2', code: 'S2', name: 'Khoai', active: false, cropGroupId: 'g2' },
];

describe('listToParam — danh sách giá trị → tham số URL', () => {
  it('đúng một giá trị thì lọc; không chọn hay chọn cả hai thì không lọc (HOẶC của hai giá trị là toàn bộ)', () => {
    expect(listToParam(['ENTERPRISE'])).toBe('ENTERPRISE');
    expect(listToParam([])).toBe('');
    expect(listToParam(['ENTERPRISE', 'INHERITED'])).toBe('');
  });
});

describe('CatalogFilterStore — bộ lọc của danh sách danh mục (K1)', () => {
  let filters: ReturnType<typeof signal<Record<string, string>>>;
  let query: ReturnType<typeof signal<{ searchText?: string; filters: Record<string, string> }>>;
  let setFilters: Mock;
  let applyQuery: Mock;
  let store: CatalogFilterStore;

  beforeEach(() => {
    filters = signal<Record<string, string>>({});
    query = signal({ filters: filters() } as {
      searchText?: string;
      filters: Record<string, string>;
    });
    setFilters = vi.fn();
    applyQuery = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogFilterStore,
        { provide: CATALOG_SCREEN, useValue: AGRI_PRODUCTS_SCREEN },
        { provide: ListStateStore, useValue: { query, setFilters, applyQuery } },
        {
          provide: CatalogLookupStore,
          useValue: { itemsOf: (l: string) => (l === 'cropGroups' ? NHOM : LOAI) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(CatalogFilterStore);
  });

  function url(f: Record<string, string>, searchText?: string): void {
    query.set({ filters: f, searchText });
    TestBed.tick();
  }

  it('điều kiện đang áp đọc từ URL; giá trị lạ bị bỏ; không điều kiện thì activeCount là 0', () => {
    expect(store.activeCount()).toBe(0);
    url({ source: 'INHERITED', isActive: 'chữ-lạ', cropGroupId: 'g1' });
    expect(store.filters.applied()['source']).toEqual(['INHERITED']);
    expect(store.filters.applied()['isActive']).toEqual([]);
    expect(store.filters.applied()['cropGroupId']).toBe('g1');
    expect(store.activeCount()).toBe(2);
  });

  it('Áp dụng: mỗi bộ lọc là một tham số rời — một nguồn thì lọc, cả hai nguồn thì bỏ lọc', () => {
    store.open();
    store.toggle('source', 'ENTERPRISE', true);
    store.toggle('isActive', 'true', true);
    store.setLookup('cropGroupId', 'g1');
    store.filters.apply();
    expect(setFilters).toHaveBeenLastCalledWith({
      source: 'ENTERPRISE',
      isActive: 'true',
      cropGroupId: 'g1',
      cropSpeciesId: '',
    });

    store.toggle('source', 'INHERITED', true);
    store.filters.apply();
    expect(setFilters).toHaveBeenLastCalledWith(expect.objectContaining({ source: '' }));
  });

  it('đổi bộ lọc nhóm thì xoá bộ lọc loài (K7); ô loài chỉ liệt kê loài của nhóm đã chọn, kể cả loài ngừng hoạt động', () => {
    store.open();
    store.setLookup('cropGroupId', 'g1');
    store.setLookup('cropSpeciesId', 's1');
    store.setLookup('cropGroupId', 'g2');
    expect(store.filters.draft()['cropSpeciesId']).toBe('');

    const loaiDef = AGRI_PRODUCTS_SCREEN.filters[1];
    expect(store.optionsOf(loaiDef).map((o) => o.key)).toEqual(['s2']);
    store.setLookup('cropGroupId', null);
    expect(store.optionsOf(loaiDef)).toEqual([]);
  });

  it('chip: từ khoá, từng giá trị nguồn, trạng thái, tên nhóm; gỡ chip nhóm cũng xoá chip loài con', () => {
    url({ source: 'INHERITED', isActive: 'false', cropGroupId: 'g1', cropSpeciesId: 's1' }, 'rau');
    const nhan = store.chips().map((c) => c.value);
    expect(nhan).toContain('rau');
    expect(nhan).toContain('Cây rau');
    expect(nhan).toContain('Tía tô');
    expect(store.removableChips()).toHaveLength(5);

    store.removeChip('cropGroupId');
    expect(setFilters).toHaveBeenLastCalledWith({
      source: 'INHERITED',
      isActive: 'false',
      cropGroupId: '',
      cropSpeciesId: '',
    });
  });

  it('gỡ chip nguồn: áp lại tập còn lại; gỡ chip từ khoá đi qua applyQuery', () => {
    url({ source: 'ENTERPRISE' }, 'rau');
    store.removeChip('source:ENTERPRISE');
    expect(setFilters).toHaveBeenLastCalledWith(expect.objectContaining({ source: '' }));
    store.removeChip('searchText');
    expect(applyQuery).toHaveBeenCalledWith({ searchText: '' });
  });

  it('clearPanel(): bản nháp về trống và áp ngay; clearAll(): một lần ghi URL bỏ cả từ khoá và bộ lọc', () => {
    url({ source: 'ENTERPRISE' });
    store.open();
    store.clearPanel();
    expect(setFilters).toHaveBeenLastCalledWith(
      expect.objectContaining({ source: '', isActive: '' }),
    );
    store.clearAll();
    expect(applyQuery).toHaveBeenLastCalledWith({ searchText: '', filters: {} });
  });
});
