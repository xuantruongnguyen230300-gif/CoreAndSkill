import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import type { BookRow } from '../models/stocktake.model';
import { StocktakesService } from '../services/stocktakes.service';
import { StocktakeFormStore } from './stocktake-form.store';

const row = (itemType: BookRow['itemType'], itemId: string, name: string): BookRow => ({
  itemType,
  itemId,
  itemCode: itemId.toUpperCase(),
  itemName: name,
  baseUnit: 'KG',
  lotNo: 'L1',
  expiryDate: null,
  seasonId: null,
  gradeId: null,
  gradeName: null,
  gradeParentName: null,
  bookQuantity: 10,
});

const BOOK: readonly BookRow[] = [
  row('FERTILIZER', 'f1', 'Phân NPK'),
  row('PESTICIDE', 'p1', 'Thuốc A'),
  row('FERTILIZER', 'f2', 'Phân hữu cơ'),
  row('EQUIPMENT', 'e1', 'Bình xịt'),
];

/** Lọc Loại vật tư của bảng nhập (VTKK-AC-01.11, spec màn 64): lọc cục bộ trên dòng sổ đã lấy, không xoá số đã nhập. */
describe('StocktakeFormStore — lọc Loại vật tư', () => {
  let store: StocktakeFormStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        StocktakeFormStore,
        { provide: StocktakesService, useValue: { bookData: () => of(BOOK), get: () => of(null) } },
        { provide: DocumentFilesService, useValue: {} },
        {
          provide: StockLookupService,
          useValue: { warehouses: () => of([]), config: () => of({}) },
        },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        { provide: DialogService, useValue: {} },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(StocktakeFormStore);
    store.init(null);
    store.form.controls.warehouseId.setValue('w1');
    store.loadBook();
  });

  it('không chọn loại thì hiện mọi dòng; chọn một loại thì chỉ còn dòng của loại đó', () => {
    expect(store.visibleIndices()).toEqual([0, 1, 2, 3]);
    store.setItemType('FERTILIZER');
    expect(store.visibleIndices()).toEqual([0, 2]);
    store.setItemType(null);
    expect(store.visibleIndices()).toEqual([0, 1, 2, 3]);
  });

  it('lọc loại cộng với ô tìm; đổi lọc về trang đầu và KHÔNG xoá số tồn thực tế đã nhập', () => {
    store.setActual(1, '7');
    store.pageIndex.set(2);
    store.setItemType('FERTILIZER');
    expect(store.pageIndex()).toBe(0);
    store.setSearch('hữu cơ');
    expect(store.visibleIndices()).toEqual([2]);
    expect(store.rows()[1].actual).toBe('7');
    expect(store.rows()).toHaveLength(4);
  });
});
