import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import type { CatalogParent } from '../../models/catalog.model';
import { CatalogLookupService } from '../services/catalog-lookup.service';
import { CatalogLookupStore } from './catalog-lookup.store';

const NHOM: CatalogParent[] = [
  { id: 'g1', code: 'G1', name: 'Cây rau', active: true, cropGroupId: null },
];
const LOAI: CatalogParent[] = [
  { id: 's1', code: 'S1', name: 'Tía tô', active: true, cropGroupId: 'g1' },
];

describe('CatalogLookupStore — nguồn ô chọn của một màn (K7)', () => {
  let service: { cropGroups: Mock; cropSpecies: Mock };
  let store: CatalogLookupStore;

  beforeEach(() => {
    service = {
      cropGroups: vi.fn().mockReturnValue(of(NHOM)),
      cropSpecies: vi.fn().mockReturnValue(of(LOAI)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogLookupStore,
        { provide: CatalogLookupService, useValue: service },
      ],
    });
    store = TestBed.inject(CatalogLookupStore);
  });

  it('chỉ nạp các danh mục màn cần; itemsOf trả đúng nguồn', () => {
    store.load(['cropGroups']);
    expect(service.cropGroups).toHaveBeenCalledTimes(1);
    expect(service.cropSpecies).not.toHaveBeenCalled();
    expect(store.itemsOf('cropGroups')).toEqual(NHOM);
    expect(store.itemsOf('cropSpecies')).toEqual([]);
    expect(store.loading()).toBe(false);
  });

  it('không cần danh mục nào thì không gọi gì', () => {
    store.load([]);
    expect(service.cropGroups).not.toHaveBeenCalled();
    expect(store.loading()).toBe(false);
  });

  it('nạp cả hai: loading tới khi xong cả hai', () => {
    const cho = new Subject<CatalogParent[]>();
    service.cropSpecies.mockReturnValue(cho);
    store.load(['cropGroups', 'cropSpecies']);
    expect(store.loading()).toBe(true);
    cho.next(LOAI);
    cho.complete();
    expect(store.loading()).toBe(false);
    expect(store.itemsOf('cropSpecies')).toEqual(LOAI);
  });

  it('lỗi tải: nguồn trống, failed bật, không treo loading', () => {
    service.cropGroups.mockReturnValue(throwError(() => new Error('403')));
    store.load(['cropGroups']);
    expect(store.failed()).toBe(true);
    expect(store.loading()).toBe(false);
    expect(store.itemsOf('cropGroups')).toEqual([]);
  });
});
