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
import { QUESTION_GROUPS_SCREEN } from '../../../question-groups/question-groups.screen';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogFilterStore } from './catalog-filter.store';
import { CatalogLookupStore } from './catalog-lookup.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Màn có chip *Hoạt động* bật sẵn (spec màn 74, `NCH-AC-01.1`): mặc định không lên URL, gỡ chip thì URL mang `all`. */
describe('CatalogFilterStore — bộ lọc bật sẵn (nhóm câu hỏi)', () => {
  let query: ReturnType<typeof signal<{ searchText?: string; filters: Record<string, string> }>>;
  let setFilters: Mock;
  let applyQuery: Mock;
  let store: CatalogFilterStore;

  beforeEach(() => {
    query = signal({ filters: {} } as { searchText?: string; filters: Record<string, string> });
    setFilters = vi.fn();
    applyQuery = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogFilterStore,
        { provide: CATALOG_SCREEN, useValue: QUESTION_GROUPS_SCREEN },
        { provide: ListStateStore, useValue: { query, setFilters, applyQuery } },
        { provide: CatalogLookupStore, useValue: { itemsOf: () => [] } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(CatalogFilterStore);
  });

  function url(f: Record<string, string>): void {
    query.set({ filters: f });
    TestBed.tick();
  }

  it('URL không mang bộ lọc thì chip Hoạt động hiện sẵn và được đếm vào nút Bộ lọc', () => {
    expect(store.filters.applied()['isActive']).toEqual(['true']);
    expect(store.activeCount()).toBe(1);
    expect(store.chips().map((c) => c.key)).toEqual(['isActive:true']);
  });

  it('URL mang `all` thì không chip; mang `false` thì lọc Ngừng hoạt động', () => {
    url({ isActive: 'all' });
    expect(store.filters.applied()['isActive']).toEqual([]);
    expect(store.activeCount()).toBe(0);
    url({ isActive: 'false' });
    expect(store.filters.applied()['isActive']).toEqual(['false']);
  });

  it('gỡ chip mặc định: URL mang `all`', () => {
    store.removeChip('isActive:true');
    expect(setFilters).toHaveBeenLastCalledWith({ isActive: 'all', source: '' });
  });

  it('Áp dụng đúng giá trị mặc định thì không lên URL; chọn cả hai trạng thái là không lọc (`all`)', () => {
    store.open();
    store.filters.apply();
    expect(setFilters).toHaveBeenLastCalledWith({ source: '', isActive: '' });
    store.toggle('isActive', 'false', true);
    store.filters.apply();
    expect(setFilters).toHaveBeenLastCalledWith({ source: '', isActive: 'all' });
  });

  it('Xoá hết ở panel và "Xoá tìm kiếm và bộ lọc" xoá luôn chip mặc định', () => {
    store.open();
    store.clearPanel();
    expect(setFilters).toHaveBeenLastCalledWith({ source: '', isActive: 'all' });
    store.clearAll();
    expect(applyQuery).toHaveBeenLastCalledWith({ searchText: '', filters: { isActive: 'all' } });
  });
});
