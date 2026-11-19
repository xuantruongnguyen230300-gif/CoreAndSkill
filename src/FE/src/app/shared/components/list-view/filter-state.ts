import { WritableSignal, computed, linkedSignal, signal } from '@angular/core';

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Kiểu phần tử của các thành viên mảng của V (phân phối qua hợp như `string | string[]`). */
type ArrayItem<V> = V extends readonly (infer U)[] ? U : never;

export interface FilterStateOptions<T extends object> {
  /**
   * Nguồn của điều kiện ĐANG ÁP — ở màn danh sách là `query().filters` của `ListStateStore`. Có nó thì
   * `applied` luôn bằng `defaults` gộp với các khoá của `defaults` mà `source()` mang; khoá ngoài
   * `defaults` bị bỏ. Mỗi khi giá trị đó đổi — so theo giá trị, không theo tham chiếu — `draft` về theo
   * `applied` và phần đang sửa bị bỏ.
   */
  readonly source?: () => Partial<T>;
  /**
   * Có nó thì `apply()`, `clear(key)`, `clearAll()` KHÔNG ghi `applied`: chúng tính giá trị mới rồi gọi
   * `commit` đúng một lần, và `applied` đổi khi `source` đổi. Ở màn danh sách, `commit` gọi `setFilters`.
   */
  readonly commit?: (value: T) => void;
}

/**
 * Design/Components/Filter.md, mục `FilterState`. Lớp signal, không phụ thuộc DOM, không import `core/`:
 * cầu nối tới `ListStateStore` là hai hàm `source`, `commit` do màn truyền (fe-architecture.md §2.8
 * luật 12). Không `effect()` ghi signal (K15): `applied` và `draft` phái sinh bằng `linkedSignal`.
 *
 * Một tiêu chí "đang áp" khi khác giá trị mặc định của nó, nên `''` và `[]` đều là "không lọc".
 * Khoá của `T` là tên TRÊN DÂY (luật 2 của §2.8).
 *
 *   readonly filters = new FilterState({ status: '', roleId: '' }, { source, commit });
 */
export class FilterState<T extends object> {
  /** Điều kiện đang áp. Có `source` thì phái sinh từ nó — không ai gọi `applied.set(...)`. */
  readonly applied: WritableSignal<T>;
  /** Bản nháp panel đang sửa. */
  readonly draft: WritableSignal<T>;
  /** Số khoá khác mặc định ở `applied`. */
  readonly activeCount = computed(() => this.keys().filter((k) => this.isActive(k)).length);
  /** `draft` khác `applied` — nuôi `applyDisabled`. */
  readonly dirty = computed(() => !same(this.draft(), this.applied()));
  /** `draft` khác `defaults` — nuôi `clearDisabled`. */
  readonly draftActive = computed(() => !same(this.draft(), this.defaults));

  private readonly commitFn: ((value: T) => void) | undefined;

  constructor(
    readonly defaults: T,
    options: FilterStateOptions<T> = {},
  ) {
    this.commitFn = options.commit;
    const source = options.source;
    if (source) {
      // So theo GIÁ TRỊ: URL đổi mà điều kiện của panel không đổi thì không bỏ phần đang sửa.
      const nguon = computed(() => this.gop(source()), { equal: same });
      this.applied = linkedSignal(() => nguon());
      this.draft = linkedSignal(() => this.applied());
    } else {
      this.applied = signal(defaults);
      this.draft = signal(defaults);
    }
  }

  isActive(key: keyof T): boolean {
    return !same(this.applied()[key], this.defaults[key]);
  }

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  edit(): void {
    this.draft.set(this.applied());
  }

  set<K extends keyof T>(key: K, value: T[K]): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  /** Thêm hay bỏ một phần tử của tiêu chí kiểu mảng ở bản nháp (nhóm checkbox). */
  toggle<K extends keyof T>(key: K, item: ArrayItem<T[K]>, on: boolean): void {
    this.draft.update((d) => {
      const list = (d[key] as unknown[]).filter((x) => x !== item);
      return { ...d, [key]: on ? [...list, item] : list };
    });
  }

  /** `applied` ← `draft`; có `commit` thì gọi nó đúng một lần thay vì ghi. */
  apply(): void {
    this.ghi(this.draft());
  }

  /** `draft` ← mặc định. Không áp. */
  resetDraft(): void {
    this.draft.set(this.defaults);
  }

  /** Gỡ một điều kiện ĐANG ÁP (chip ×). */
  clear(key: keyof T): void {
    this.ghi({ ...this.applied(), [key]: this.defaults[key] });
  }

  /** Gỡ mọi điều kiện đang áp. */
  clearAll(): void {
    this.ghi(this.defaults);
  }

  private ghi(value: T): void {
    if (this.commitFn) {
      this.commitFn(value);
    } else {
      this.applied.set(value);
    }
  }

  /** `defaults` gộp với các khoá của `defaults` mà nguồn mang; khoá ngoài `defaults` bị bỏ. */
  private gop(raw: Partial<T>): T {
    const ra = { ...this.defaults };
    for (const k of this.keys()) {
      const v = raw[k];
      if (v !== undefined) {
        ra[k] = v as T[keyof T];
      }
    }
    return ra;
  }

  private keys(): (keyof T)[] {
    return Object.keys(this.defaults) as (keyof T)[];
  }
}
