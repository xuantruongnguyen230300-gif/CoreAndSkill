import { WritableSignal, computed, signal } from '@angular/core';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Element type of the array members of V (distributes over unions such as `string | string[]`). */
type ArrayItem<V> = V extends readonly (infer U)[] ? U : never;

/**
 * Applied + draft filter values for a list. The panel edits the draft; "Áp dụng" copies it to applied.
 * A criterion counts as active when it differs from its default ('' and [] mean "no filter").
 *
 *   readonly filters = new CoreFilterState({ status: 'all', groups: [] as string[] });
 */
export class CoreFilterState<T extends object> {
  readonly applied: WritableSignal<T>;
  readonly draft: WritableSignal<T>;
  readonly activeCount = computed(() => this.keys().filter((k) => this.isActive(k)).length);

  constructor(readonly defaults: T) {
    this.applied = signal(defaults);
    this.draft = signal(defaults);
  }

  isActive(key: keyof T): boolean {
    return !same(this.applied()[key], this.defaults[key]);
  }

  /** Panel opened: start the draft from what is applied. */
  edit() {
    this.draft.set(this.applied());
  }

  set<K extends keyof T>(key: K, value: T[K]) {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  /** Add or remove one value of an array criterion in the draft (checkbox groups). */
  toggle<K extends keyof T>(key: K, item: ArrayItem<T[K]>, on: boolean) {
    this.draft.update((d) => {
      const list = (d[key] as unknown[]).filter((x) => x !== item);
      return { ...d, [key]: on ? [...list, item] : list };
    });
  }

  apply() {
    this.applied.set(this.draft());
  }

  /** "Đặt lại" inside the panel: the draft goes back to defaults; nothing is applied until "Áp dụng". */
  resetDraft() {
    this.draft.set(this.defaults);
  }

  /** Remove one applied criterion (chip ×). */
  clear(key: keyof T) {
    this.applied.update((a) => ({ ...a, [key]: this.defaults[key] }));
  }

  clearAll() {
    this.applied.set(this.defaults);
  }

  private keys(): (keyof T)[] {
    return Object.keys(this.defaults) as (keyof T)[];
  }
}
