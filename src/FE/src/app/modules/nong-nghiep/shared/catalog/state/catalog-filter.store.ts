import { Injectable, computed, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import { type ChipLoc, chipGoDuoc } from '../../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../../shared/components/list-view/filter-state';
import { clearedFilters, filterFromUrl, filterToUrl } from '../../state/default-filters';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import {
  ACTIVE_LABEL,
  ACTIVE_VALUES,
  type CatalogFilters,
  SOURCE_LABEL,
  SOURCE_VALUES,
} from '../models/catalog-filters.model';
import type { CatalogFilterDef } from '../models/catalog-screen.model';
import { catalogKey } from './catalog-keys';
import { lookupOptions } from './catalog-lookup-options';
import { CatalogLookupStore } from './catalog-lookup.store';

/** Đọc một danh sách giá trị từ URL: một giá trị hợp lệ hay rỗng. Giá trị lạ bị bỏ (fe-architecture.md §2.8 luật 2). */
function readList(raw: string | undefined, allowed: readonly string[]): string[] {
  return raw !== undefined && allowed.includes(raw) ? [raw] : [];
}

/** Danh sách giá trị → tham số URL: đúng MỘT giá trị thì lọc, không chọn hay chọn cả hai thì không lọc. */
export function listToParam(values: readonly string[]): string {
  return values.length === 1 ? values[0] : '';
}

/**
 * Bộ lọc của danh sách danh mục (spec màn 44, K1): `FilterState` nối vào `ListStateStore` bằng `source`, `commit`
 * (fe-architecture.md §2.8 luật 12). Hai bộ lọc chung Nguồn dữ liệu, Trạng thái cộng các bộ lọc riêng của màn
 * (`CatalogScreenDef.filters`). Chip cho từ khoá và mỗi điều kiện đang áp. Cấp ở `providers` của trang, cùng `ListStateStore`.
 */
@Injectable()
export class CatalogFilterStore {
  private readonly screen = inject(CATALOG_SCREEN);
  private readonly list = inject<ListStateStore<unknown>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  private readonly lookups = inject(CatalogLookupStore);

  private readonly defaults: CatalogFilters = {
    source: [],
    isActive: [],
    ...Object.fromEntries(this.screen.filters.map((f) => [f.key, ''])),
  };

  readonly filters = new FilterState<CatalogFilters>(this.defaults, {
    source: () => {
      const q = this.list.query().filters;
      const d = this.screen.defaultFilters;
      const out: CatalogFilters = {
        source: readList(filterFromUrl(q['source'], d?.['source']), SOURCE_VALUES),
        isActive: readList(filterFromUrl(q['isActive'], d?.['isActive']), ACTIVE_VALUES),
      };
      for (const f of this.screen.filters) out[f.key] = filterFromUrl(q[f.key], d?.[f.key]);
      return out;
    },
    commit: (v) => {
      const d = this.screen.defaultFilters;
      const params: Record<string, string> = {
        source: filterToUrl(listToParam(v['source'] as readonly string[]), d?.['source']),
        isActive: filterToUrl(listToParam(v['isActive'] as readonly string[]), d?.['isActive']),
      };
      for (const f of this.screen.filters) {
        params[f.key] = filterToUrl(String(v[f.key] ?? ''), d?.[f.key]);
      }
      this.list.setFilters(params);
    },
  });

  /** Số điều kiện trên nút "Bộ lọc" — không đếm từ khoá ô tìm. */
  readonly activeCount = this.filters.activeCount;

  /** Chip của từ khoá và của từng điều kiện đang áp — mỗi giá trị một chip gỡ được. */
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const chips: ChipLoc[] = [];
    const searchText = this.list.query().searchText;
    if (searchText) {
      chips.push({
        key: 'searchText',
        label: t(catalogKey(this.screen, 'search.label')),
        value: searchText,
      });
    }
    const applied = this.filters.applied();
    for (const s of applied['source'] as readonly string[]) {
      chips.push({
        key: `source:${s}`,
        label: t('nongNghiep.chung.nguon.nhan'),
        value: t(SOURCE_LABEL[s]),
      });
    }
    for (const s of applied['isActive'] as readonly string[]) {
      chips.push({
        key: `isActive:${s}`,
        label: t('nongNghiep.chung.trangThai.nhan'),
        value: t(ACTIVE_LABEL[s]),
      });
    }
    for (const f of this.screen.filters) {
      const id = String(applied[f.key] ?? '');
      if (id === '') continue;
      const name = f.lookup
        ? (this.lookups.itemsOf(f.lookup).find((p) => p.id === id)?.name ?? id)
        : this.fixedLabel(f, id);
      chips.push({ key: f.key, label: t(f.labelKey), value: name });
    }
    return chips;
  });

  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  /** Danh sách thả xuống của một bộ lọc theo dữ liệu: cả bản ngừng hoạt động; ô con chỉ liệt kê bản của cha đang chọn. */
  optionsOf(def: CatalogFilterDef): CoreComboboxOption[] {
    const draft = this.filters.draft();
    if (!def.lookup) {
      const parent = def.parentKey ? String(draft[def.parentKey] ?? '') : undefined;
      const list = def.optionsByParent
        ? (def.optionsByParent[parent ?? ''] ?? [])
        : (def.options ?? []);
      return list.map((o) => ({
        key: o.value,
        label: this.translate.instant(o.labelKey) as string,
      }));
    }
    return lookupOptions({
      items: this.lookups.itemsOf(def.lookup),
      activeOnly: false,
      parentId: def.parentKey ? String(draft[def.parentKey] ?? '') : undefined,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  }

  /** Nhãn đã dịch của một giá trị của bộ lọc cố định; không có trong bảng thì chính mã. */
  private fixedLabel(def: CatalogFilterDef, code: string): string {
    const all = [...(def.options ?? []), ...Object.values(def.optionsByParent ?? {}).flat()];
    const hit = all.find((o) => o.value === code);
    return hit ? (this.translate.instant(hit.labelKey) as string) : code;
  }

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  open(): void {
    this.filters.edit();
  }

  /** Bật, tắt một giá trị của `source` hay `isActive` ở bản nháp (nhóm ô tick). */
  toggle(key: 'source' | 'isActive', value: string, on: boolean): void {
    this.filters.toggle(key, value, on);
  }

  /** Chọn một mục của bộ lọc theo dữ liệu; đổi ô cha thì xoá ô con (K7). */
  setLookup(key: string, value: string | null): void {
    this.filters.set(key, value ?? '');
    for (const child of this.screen.filters.filter((f) => f.parentKey === key)) {
      this.filters.set(child.key, '');
    }
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery`; điều kiện khác áp lại tập còn lại. */
  removeChip(key: string): void {
    if (key === 'searchText') {
      this.list.applyQuery({ searchText: '' });
      return;
    }
    const applied = this.filters.applied();
    const next: CatalogFilters = { ...applied };
    const [name, value] = key.split(':');
    if (name === 'source' || name === 'isActive') {
      next[name] = (applied[name] as readonly string[]).filter((v) => v !== value);
    } else {
      next[name] = '';
      for (const child of this.screen.filters.filter((f) => f.parentKey === name))
        next[child.key] = '';
    }
    this.filters.draft.set(next);
    this.filters.apply();
  }

  /**
   * "Xoá tìm kiếm và bộ lọc" (CH-TB-10): một lần ghi URL, một lần tải (§2.8 luật 11). Xoá luôn chip bật sẵn: khoá có mặc định
   * mang `all` (spec màn 74).
   */
  clearAll(): void {
    this.list.applyQuery({ searchText: '', filters: clearedFilters(this.screen.defaultFilters) });
  }
}
