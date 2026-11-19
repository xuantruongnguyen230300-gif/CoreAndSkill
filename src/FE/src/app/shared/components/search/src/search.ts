import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CoreIcon } from '../../icon/public-api';

/** Lowercase without Vietnamese diacritics: "Nguyễn Đức" → "nguyen duc". */
export function coreFold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Every word of `query` appears in at least one of `fields`, ignoring case and diacritics, in any order:
 * coreMatches('ke toan tong', 'KT-TH', 'Kế toán tổng hợp') → true. An empty query matches everything.
 */
export function coreMatches(
  query: string,
  ...fields: (string | number | null | undefined)[]
): boolean {
  const words = coreFold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = fields
    .filter((f) => f != null && f !== '')
    .map((f) => coreFold(String(f)))
    .join(' ');
  return words.every((w) => haystack.includes(w));
}

let nextId = 0;

/**
 * Ô tìm cho danh sách (Design/Components/Search.md): kính lúp trang trí đứng ĐẦU ô, nút xoá chỉ hiện khi có chữ, Enter
 * phát `submitted`, Escape xoá chữ (không lan lên khi ô có chữ). Nhãn bắt buộc, ẩn thị giác trừ khi `showLabel`.
 * Hai hàm thuần `coreFold`, `coreMatches` tìm không dấu.
 */
@Component({
  selector: 'core-search',
  imports: [CoreIcon],
  template: `
    <label class="core-search__label" [for]="inputId" [class.core-visually-hidden]="!showLabel()">{{
      label()
    }}</label>
    <div class="core-search__control">
      <core-icon class="core-search__icon" name="search" />
      <input
        #box
        class="core-search__input"
        type="search"
        autocomplete="off"
        spellcheck="false"
        [id]="inputId"
        [placeholder]="placeholder() ?? dich('chung.timKiem.goiY')"
        [attr.maxlength]="maxLength()"
        [value]="text()"
        (input)="onInput($event)"
        (keydown.escape)="onEscape($event)"
        (keydown.enter)="onEnter()"
      />
      @if (text()) {
        <!-- Ngoài thứ tự Tab: Escape làm cùng việc cho người dùng bàn phím, nên ô vẫn là một điểm dừng Tab. -->
        <button
          type="button"
          class="core-search__clear"
          tabindex="-1"
          [attr.aria-label]="dich('chung.timKiem.xoa')"
          (click)="clear()"
        >
          <core-icon name="decline" />
        </button>
      }
    </div>
  `,
  styleUrl: './search.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-search', '[attr.data-size]': 'size()' },
})
export class CoreSearch {
  /** Accessible name, e.g. "Tìm chức danh". */
  readonly label = input.required<string>();
  /** Nói tìm theo gì: "Mã hoặc tên chức danh". `null` dùng khoá `chung.timKiem.goiY`. */
  readonly placeholder = input<string | null>(null);
  /**
   * Most characters the user can type or paste (the box's `maxlength`): the `searchText` limit of the endpoint card —
   * 200 for the Core lists. `null` lifts it (local filtering only). A longer `value` set from outside (URL) is kept.
   */
  readonly maxLength = input<number | null>(200);
  /** Show the label above the box (forms, panels). */
  readonly showLabel = input(false, { transform: booleanAttribute });
  readonly size = input<'sm' | 'md'>('md');
  /** Delay before `value` updates, in ms: 0 for local data, about 250 when each change queries a server. */
  readonly debounce = input(0, { transform: numberAttribute });
  /** Search text (two-way), updated after `debounce`. */
  readonly value = model('');
  /** Enter pressed or the search button — for searches that only run on demand. */
  readonly submitted = output<string>();

  private readonly dichVu = inject(TranslateService, { optional: true });
  protected readonly inputId = `core-search-${nextId++}`;
  /** What the box shows right now; follows `value` when it is changed from outside (e.g. "Xoá bộ lọc"). */
  protected readonly text = linkedSignal(() => this.value());
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // `value` changed from outside (e.g. "Xoá tìm kiếm"): drop a pending debounce so old text cannot come back.
    effect(() => {
      this.value();
      untracked(() => clearTimeout(this.timer));
    });
  }

  focus() {
    this.box().nativeElement.focus();
  }

  clear() {
    this.text.set('');
    this.commit('', true);
    this.focus();
  }

  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.text.set(text);
    this.commit(text);
  }

  /** Escape clears the text; when already empty it is left alone so it can close the drawer or panel around. */
  protected onEscape(event: Event) {
    if (!this.text()) return;
    event.preventDefault();
    event.stopPropagation();
    this.clear();
  }

  protected onEnter() {
    this.commit(this.text(), true);
    this.submitted.emit(this.text());
  }

  /** Chuỗi theo khoá dịch; không có `TranslateService` thì hiện chính khoá. */
  protected dich(khoa: string): string {
    return this.dichVu ? String(this.dichVu.instant(khoa)) : khoa;
  }

  private commit(text: string, now = false) {
    clearTimeout(this.timer);
    if (now || !this.debounce()) this.value.set(text);
    else this.timer = setTimeout(() => this.value.set(text), this.debounce());
  }
}
