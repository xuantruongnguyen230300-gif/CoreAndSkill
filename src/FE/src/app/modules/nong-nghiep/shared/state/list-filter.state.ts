import { computed } from '@angular/core';
import type { TranslateService } from '@ngx-translate/core';

import type { ListStateStore } from '../../../../core/list/list-state.store';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { type ChipLoc, chipGoDuoc } from '../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import { dateText } from '../models/date-text';
import { type DefaultFilters, clearedFilters, filterFromUrl, filterToUrl } from './default-filters';

/**
 * Loại ô của panel lọc: `select` (mặc định) — một ô chọn một giá trị; `multi` — nhóm ô đánh dấu, các giá trị nối bằng dấu phẩy
 * trên URL (màn tách ra tham số lặp khi gọi máy chủ); `dateRange` — MỘT ô khoảng ngày (spec màn 52, C4), hai tham số `from`, `to`
 * trên dây, `key` của def chỉ là tên chip.
 */
export type ListFilterKind = 'select' | 'multi' | 'dateRange';

/** Một bộ lọc của màn danh sách. `key` là tên trên URL và trên dây (trừ `dateRange`: dây là `from`, `to`). */
export interface ListFilterDef {
  readonly key: string;
  readonly labelKey: string;
  readonly kind?: ListFilterKind;
  /** Chỉ cho `dateRange`: tên hai tham số dây của ô này (mặc định `from`, `to`); màn có hai ô khoảng ngày khai riêng cho từng ô. */
  readonly rangeKeys?: readonly [string, string];
}

/** Hai tham số dây của một ô khoảng ngày (card: `from`, `to`). */
export const RANGE_KEYS = ['from', 'to'] as const;

const rangeKeysOf = (def: ListFilterDef): readonly [string, string] => def.rangeKeys ?? RANGE_KEYS;

const wireKeys = (def: ListFilterDef): readonly string[] =>
  def.kind === 'dateRange' ? rangeKeysOf(def) : [def.key];

/** Nguồn lựa chọn của một bộ lọc: các mục đã dịch, đọc lúc cần (danh mục có thể đến sau). */
export type ListFilterOptions = (key: string) => readonly CoreComboboxOption[];

/**
 * Bộ lọc của danh sách Tổ chức sản xuất: mỗi tiêu chí là MỘT ô chọn (một giá trị hay trống). `FilterState` nối vào
 * `ListStateStore` bằng `source`, `commit` (fe-architecture.md §2.8 luật 12). Lớp thường, không DI: component danh sách
 * tự `new` trong trường khởi tạo. Chip của từ khoá và của từng tiêu chí đang áp — mỗi giá trị một chip gỡ được.
 */
export class ListFilterState {
  readonly filters: FilterState<Record<string, string>>;
  /** Số tiêu chí đang áp trên nút Bộ lọc: một ô khoảng ngày tính MỘT dù mang hai tham số. */
  readonly activeCount = computed(() => {
    const applied = this.filters.applied();
    return this.defs.filter((d) => wireKeys(d).some((k) => (applied[k] ?? '') !== '')).length;
  });
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const chips: ChipLoc[] = [];
    const searchText = this.list.query().searchText;
    if (searchText) {
      chips.push({ key: 'searchText', label: t(this.searchLabelKey), value: searchText });
    }
    const applied = this.filters.applied();
    for (const def of this.defs) {
      if (def.kind === 'dateRange') {
        const [fromKey, toKey] = rangeKeysOf(def);
        const text = this.rangeText(applied[fromKey] ?? '', applied[toKey] ?? '');
        if (text !== '') chips.push({ key: def.key, label: t(def.labelKey), value: text });
        continue;
      }
      const value = applied[def.key] ?? '';
      if (value === '') continue;
      const labelOf = (v: string): string =>
        this.optionsOf(def.key).find((o) => o.key === v)?.label ?? v;
      const label =
        def.kind === 'multi' ? value.split(',').map(labelOf).join(', ') : labelOf(value);
      chips.push({ key: def.key, label: t(def.labelKey), value: label });
    }
    return chips;
  });
  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  constructor(
    private readonly list: ListStateStore<unknown>,
    readonly defs: readonly ListFilterDef[],
    private readonly translate: TranslateService,
    private readonly searchLabelKey: string,
    private readonly optionsOf: ListFilterOptions,
    /**
     * Bộ lọc BẬT SẴN (spec màn 74, 77): tên tham số dây → giá trị. Mặc định không lên URL, gỡ chip thì URL mang `all`
     * (`default-filters.ts`); màn gửi máy chủ truy vấn qua `withDefaultFilters`.
     */
    private readonly defaults?: DefaultFilters,
  ) {
    const keys = defs.flatMap((d) => wireKeys(d));
    const empty = Object.fromEntries(keys.map((k) => [k, '']));
    this.filters = new FilterState<Record<string, string>>(empty, {
      source: () => {
        const q = this.list.query().filters;
        return Object.fromEntries(keys.map((k) => [k, filterFromUrl(q[k], this.defaults?.[k])]));
      },
      commit: (v) => this.list.setFilters(this.toUrl(v)),
    });
  }

  /** Điều kiện đang áp → tham số URL: khoá có mặc định bằng mặc định thì gỡ, không lọc thì `all`. */
  private toUrl(values: Readonly<Record<string, string>>): Record<string, string> {
    return Object.fromEntries(
      Object.entries(values).map(([k, v]) => [k, filterToUrl(v, this.defaults?.[k])]),
    );
  }

  /** Chữ của khoảng ngày: "Từ 01/06/2027 đến 31/08/2027", "Từ …", "Đến …"; rỗng khi không đầu nào. */
  private rangeText(from: string, to: string): string {
    const t = (key: string, params: object): string =>
      this.translate.instant(key, params) as string;
    if (from !== '' && to !== '') {
      return t('nongNghiep.chung.khoangNgay.tuDen', { from: dateText(from), to: dateText(to) });
    }
    if (from !== '') return t('nongNghiep.chung.khoangNgay.tu', { from: dateText(from) });
    if (to !== '') return t('nongNghiep.chung.khoangNgay.den', { to: dateText(to) });
    return '';
  }

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  open(): void {
    this.filters.edit();
  }

  /** Chọn (hay xoá, `null`) một tiêu chí ở bản nháp. */
  set(key: string, value: string | null): void {
    this.filters.set(key, value ?? '');
  }

  /**
   * Đặt cả khoảng ngày ở bản nháp (một ô, hai tham số); `null` ở một đầu là bỏ đầu đó. `key` là ô khoảng ngày nào (mặc định ô
   * khoảng ngày đầu tiên của màn).
   */
  setRange(from: string | null, to: string | null, key?: string): void {
    const def = this.defs.find(
      (d) => d.kind === 'dateRange' && (key === undefined || d.key === key),
    );
    const [fromKey, toKey] = def ? rangeKeysOf(def) : RANGE_KEYS;
    this.filters.set(fromKey, from ?? '');
    this.filters.set(toKey, to ?? '');
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery`; tiêu chí khác gỡ qua `FilterState`. */
  removeChip(key: string): void {
    if (key === 'searchText') this.list.applyQuery({ searchText: '' });
    else {
      const def = this.defs.find((d) => d.key === key);
      if (def?.kind === 'dateRange') {
        const [fromKey, toKey] = rangeKeysOf(def);
        this.list.setFilters(this.toUrl({ ...this.filters.applied(), [fromKey]: '', [toKey]: '' }));
      } else this.filters.clear(key);
    }
  }

  /** "Xoá tìm kiếm và bộ lọc" (CH-TB-10): một lần ghi URL, một lần tải; xoá luôn chip bật sẵn (khoá mặc định mang `all`). */
  clearAll(): void {
    this.list.applyQuery({ searchText: '', filters: clearedFilters(this.defaults) });
  }
}
