import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { Observable, Subscription } from 'rxjs';

import type { CatalogParent } from '../../models/catalog.model';
import type { CatalogLookup } from '../models/catalog-screen.model';
import { CatalogLookupService } from '../services/catalog-lookup.service';

type Items = Readonly<Record<CatalogLookup, readonly CatalogParent[]>>;

const EMPTY: Items = {
  cropGroups: [],
  cropSpecies: [],
  activeIngredients: [],
  inputSuppliers: [],
  diseases: [],
  pathogens: [],
  diseaseLocations: [],
  materials: [],
};

/**
 * Danh mục làm nguồn cho ô chọn của form và bộ lọc của danh sách (K7) — nhóm, loài cây trồng; hoạt chất, doanh nghiệp vật
 * tư; dịch bệnh, tác nhân, vị trí gây bệnh; vật tư của ngân hàng giá: nạp một lần khi màn mở, giữ ở signal. Cấp ở `providers` của trang (ADR-0049) nên chết
 * cùng màn. Lỗi tải không mở hộp riêng (request mang cờ tự hiện lỗi): ô chọn chỉ trống và `failed` bật — nơi dùng tự quyết
 * có nhắc hay không.
 */
@Injectable()
export class CatalogLookupStore {
  private readonly service = inject(CatalogLookupService);
  private readonly subs: Subscription[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subs.forEach((s) => s.unsubscribe()));
  }

  private readonly _items = signal<Items>(EMPTY);
  readonly cropGroups = (): readonly CatalogParent[] => this._items().cropGroups;
  readonly cropSpecies = (): readonly CatalogParent[] => this._items().cropSpecies;
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _failed = signal(false);
  readonly failed = this._failed.asReadonly();

  private source(lookup: CatalogLookup): Observable<readonly CatalogParent[]> {
    switch (lookup) {
      case 'cropGroups':
        return this.service.cropGroups();
      case 'cropSpecies':
        return this.service.cropSpecies();
      case 'activeIngredients':
        return this.service.activeIngredients();
      case 'inputSuppliers':
        return this.service.inputSuppliers();
      case 'diseases':
        return this.service.diseases();
      case 'pathogens':
        return this.service.pathogens();
      case 'diseaseLocations':
        return this.service.diseaseLocations();
      case 'materials':
        return this.service.materials();
    }
  }

  /** Nạp các danh mục màn cần; gọi lại thì nạp lại. */
  load(lookups: readonly CatalogLookup[]): void {
    this.subs.splice(0).forEach((s) => s.unsubscribe());
    if (lookups.length === 0) return;
    this._loading.set(true);
    this._failed.set(false);
    let pending = lookups.length;
    const done = (): void => {
      pending -= 1;
      if (pending === 0) this._loading.set(false);
    };
    for (const lookup of lookups) {
      this.subs.push(
        this.source(lookup).subscribe({
          next: (items) => this._items.update((all) => ({ ...all, [lookup]: items })),
          error: () => {
            this._failed.set(true);
            done();
          },
          complete: done,
        }),
      );
    }
  }

  /** Nguồn theo loại. */
  itemsOf(lookup: CatalogLookup): readonly CatalogParent[] {
    return this._items()[lookup];
  }
}
