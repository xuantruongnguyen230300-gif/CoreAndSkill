import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { CoreIcon } from '../../icon/public-api';

/**
 * Initials following Vietnamese naming: family name + given name.
 * "Nguyễn Thị Ngọc Diệp" → "ND", "Đặng Anh" → "ĐA", "Minh" → "M". No name: '' (the avatar shows the person placeholder).
 */
export function coreInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const first = words[0].charAt(0);
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
  return `${first}${last}`.toLocaleUpperCase('vi');
}

/**
 * Stable tone 1–6 from the name, so the same person keeps the same tone everywhere. Tone `n` is category colour `n`
 * (Avatar.md, ADR-0165); the tone only tells people apart, it carries no status. No name: 6.
 */
export function coreAvatarTone(name: string): number {
  if (!name.trim()) return 6;
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return (h % 6) + 1;
}

/**
 * Person avatar: photo, or initials on a tone derived from the name.
 * Decorative by default (the name is usually shown next to it); pass `label` when it stands alone.
 */
@Component({
  selector: 'core-avatar',
  imports: [CoreIcon],
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="label() ?? ''" (error)="failed.set(true)" />
    } @else {
      <span class="core-avatar__face">
        @if (initials()) {
          <span class="core-avatar__initials" aria-hidden="true">{{ initials() }}</span>
        } @else {
          <!-- No name: the person placeholder. -->
          <core-icon class="core-avatar__placeholder" name="person-placeholder" />
        }
      </span>
      @if (label()) {
        <span class="core-visually-hidden">{{ label() }}</span>
      }
    }
  `,
  styleUrl: './avatar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'core-avatar',
    '[attr.data-size]': 'size()',
    '[attr.data-tone]': 'tone()',
  },
})
export class CoreAvatar {
  /** Full name (drives initials and tone). Empty: the person placeholder on the default tone. */
  readonly name = input.required<string>();
  /** Photo URL; falls back to initials if it fails to load. */
  readonly src = input<string | null>(null);
  readonly size = input<'sm' | 'md' | 'lg'>('sm');
  /** Accessible name when the avatar is not accompanied by visible text. */
  readonly label = input<string | null>(null);
  /** Resets whenever `src` changes, so a later valid photo is shown after an earlier one failed. */
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
  protected readonly initials = computed(() => coreInitials(this.name()));
  protected readonly tone = computed(() => coreAvatarTone(this.name()));
}
