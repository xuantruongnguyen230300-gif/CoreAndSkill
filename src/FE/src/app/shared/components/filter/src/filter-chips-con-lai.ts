import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  inject,
  input,
  output,
} from '@angular/core';
import { CoreIcon } from '../../icon/public-api';
import { taoDichLoc } from './filter-dich';
import type { CoreFilterChip } from './filter-chips';

/**
 * Danh sách chip còn lại của chip "+N" (Design/Components/Filter.md, Cần chốt 11): popover nổi neo dưới "+N", mỗi chip
 * một nút gỡ như chip trong hàng. Do `core-filter-chips` mở bằng CDK Overlay; `Esc` phát `dong`.
 */
@Component({
  selector: 'core-filter-chips-con-lai',
  imports: [CoreIcon],
  template: `
    <div
      class="core-filter-chips__pane"
      role="dialog"
      tabindex="-1"
      [attr.aria-label]="dich('chung.loc.nhomDangApDung')"
      (keydown.escape)="dong.emit()"
    >
      <ul class="core-filter-chips__pane-list" role="list">
        @for (c of chips(); track c.key) {
          <li>
            <button
              type="button"
              class="core-filter-chip"
              [title]="c.label"
              [attr.aria-label]="dich('chung.locChip.goKhongGiaTri', { nhan: c.label })"
              (click)="remove.emit(c.key)"
            >
              <span class="core-filter-chip__ten">{{ phanTen(c.label) }}</span>
              <span class="core-filter-chip__gia-tri">{{ phanGiaTri(c.label) }}</span>
              <span class="core-filter-chip__go"><core-icon name="decline" /></span>
            </button>
          </li>
        }
      </ul>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CoreFilterChipsConLai {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly dich = taoDichLoc();
  readonly chips = input<CoreFilterChip[]>([]);
  /** Khoá chip vừa gỡ. */
  readonly remove = output<string>();
  /** `Esc`. */
  readonly dong = output<void>();

  constructor() {
    // Mở ra: focus vào chip đầu (không thì chính hộp).
    afterNextRender(
      () =>
        (
          this.host.querySelector<HTMLElement>('.core-filter-chip') ??
          this.host.querySelector<HTMLElement>('.core-filter-chips__pane')
        )?.focus(),
      { injector: inject(Injector) },
    );
  }

  protected phanTen(label: string): string {
    const i = label.indexOf(': ');
    return i < 0 ? label : label.slice(0, i + 1);
  }

  protected phanGiaTri(label: string): string {
    const i = label.indexOf(': ');
    return i < 0 ? '' : label.slice(i + 2);
  }
}
