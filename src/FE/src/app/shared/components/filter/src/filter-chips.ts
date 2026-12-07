import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { goBanDangRa, themPhia } from '../../chuyen-dong-lop-noi';
import { CoreIcon } from '../../icon/public-api';
import { CoreFilterChipsConLai } from './filter-chips-con-lai';
import { taoDichLoc } from './filter-dich';

export interface CoreFilterChip {
  key: string;
  /** "Tên tiêu chí: giá trị", ví dụ "Nhóm: Quản lý, Hỗ trợ". */
  label: string;
}

/**
 * Điều kiện đang áp thành chip gỡ được (Design/Components/Filter.md), cộng "Xoá bộ lọc" từ hai chip. Hàng chip MỘT
 * dòng: chip tràn khỏi bề rộng gộp thành chip "+N"; bấm "+N" mở popover danh sách chip còn lại (có nút gỡ), nên không
 * điều kiện nào bị giấu mà hàng không xuống dòng. Nhãn chip dài cắt bằng dấu ba chấm ở phần giá trị, phần tên điều kiện giữ nguyên. Sau khi gỡ, focus sang
 * chip kế tiếp, hết chip thì về `returnFocusTo`.
 */
@Component({
  selector: 'core-filter-chips',
  imports: [CoreIcon],
  template: `
    @if (chips().length) {
      <div
        class="core-filter-chips"
        role="group"
        [attr.aria-label]="dich('chung.loc.nhomDangApDung')"
      >
        <ul class="core-filter-chips__list" role="list">
          @for (c of chips(); track c.key; let i = $index) {
            <li class="core-filter-chips__item">
              <button
                type="button"
                class="core-filter-chip"
                [title]="c.label"
                [attr.aria-label]="dich('chung.locChip.goKhongGiaTri', { nhan: c.label })"
                (click)="removeAt(i, c.key)"
              >
                <span class="core-filter-chip__ten">{{ phanTen(c.label) }}</span>
                <span class="core-filter-chip__gia-tri">{{ phanGiaTri(c.label) }}</span>
                <span class="core-filter-chip__go"><core-icon name="decline" /></span>
              </button>
            </li>
          }
        </ul>
        <button
          type="button"
          class="core-filter-chips__more"
          hidden
          aria-haspopup="dialog"
          [attr.aria-expanded]="dangMo()"
          [attr.aria-label]="dich('chung.loc.conLai', { soLuong: an() })"
          (click)="moDanhSach()"
        >
          +{{ an() }}
        </button>
        @if (chips().length >= 2) {
          <button type="button" class="core-filter-chips__clear" (click)="clear()">
            {{ dich('chung.xoaBoLoc') }}
          </button>
        }
      </div>
    }
  `,
  styleUrl: './filter-chips.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'core-filter-chips-host' },
})
export class CoreFilterChips {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly overlay = inject(Overlay);
  protected readonly dich = taoDichLoc();
  readonly chips = input<CoreFilterChip[]>([]);
  /** Nhận focus khi chip cuối bị gỡ hay khi bấm "Xoá bộ lọc" — thường là `core-filter`. */
  readonly returnFocusTo = input<{ focus(): void }>();
  readonly remove = output<string>();
  readonly clearAll = output<void>();

  /** Số chip hiện trong hàng; phần còn lại gộp vào chip "+N". */
  private readonly soHien = signal(Number.POSITIVE_INFINITY);
  /** Chip bị gộp vào "+N", theo thứ tự. */
  protected readonly conLai = computed(() => this.chips().slice(this.soHien()));
  protected readonly an = computed(() => this.conLai().length);
  protected readonly dangMo = signal(false);
  /** Popover "+N" đang mở; `null` khi đóng. */
  private pop: OverlayRef | null = null;
  /** `OverlayRef` giữ tới khi chủ bị huỷ (như menu CDK): `detach()` để pane sống tới khi danh sách đang ra rời DOM. */
  private popGiu: OverlayRef | null = null;
  private dangNghe = new Subscription();

  constructor() {
    this.destroyRef.onDestroy(() => {
      // Chủ bị huỷ: gỡ ngay, không chiều ra.
      this.dangNghe.unsubscribe();
      this.popGiu?.dispose();
    });
    // Chip đổi thì đo lại sau lần vẽ; bề rộng hàng đổi thì đo lại (cửa sổ, thanh công cụ co giãn).
    effect(() => {
      this.chips();
      afterNextRender(() => this.tinhLai(), { injector: this.injector });
    });
    afterNextRender(() => {
      if (typeof ResizeObserver !== 'function') return;
      const quanSat = new ResizeObserver(() => this.tinhLai());
      quanSat.observe(this.host);
      this.destroyRef.onDestroy(() => quanSat.disconnect());
    });
  }

  protected phanTen(label: string): string {
    const i = label.indexOf(': ');
    return i < 0 ? label : label.slice(0, i + 1);
  }

  protected phanGiaTri(label: string): string {
    const i = label.indexOf(': ');
    return i < 0 ? '' : label.slice(i + 2);
  }

  /** Hàng chip một dòng: hiện nhiều chip nhất còn đủ chỗ cùng chip "+N" và "Xoá bộ lọc"; phần còn lại gộp vào "+N". */
  private tinhLai(): void {
    const goc = this.host.querySelector<HTMLElement>('.core-filter-chips');
    if (!goc) return;
    const muc = Array.from(goc.querySelectorAll<HTMLElement>('.core-filter-chips__item'));
    const them = goc.querySelector<HTMLElement>('.core-filter-chips__more');
    const xoa = goc.querySelector<HTMLElement>('.core-filter-chips__clear');
    if (!them || !muc.length) return;
    muc.forEach((li) => (li.hidden = false));
    them.hidden = false;
    const khe = parseFloat(getComputedStyle(goc).columnGap) || 0;
    const choXoa = xoa ? xoa.offsetWidth + khe : 0;
    const choThem = them.offsetWidth + khe;
    const rong = goc.clientWidth;
    // Bề rộng TỰ NHIÊN của từng chip: bỏ trần `100%` trong lúc đo, kẻo chip bị bóp theo hàng hẹp rồi tưởng là vừa.
    goc.setAttribute('data-do', '');
    const be = muc.map((li) => li.offsetWidth);
    const san = this.sanChipCat(goc);
    goc.removeAttribute('data-do');
    const tongTatCa = be.reduce((a, w) => a + w + khe, -khe);
    let hien = muc.length;
    if (tongTatCa + choXoa > rong) {
      let tong = choThem + choXoa;
      hien = 0;
      for (const w of be) {
        if (tong + w + khe > rong) break;
        tong += w + khe;
        hien++;
      }
      // Không chip nào vừa trọn: chip đầu hiện cắt bằng "…" ở phần giá trị nếu còn ít nhất `san` chỗ cho nó (cùng "+N",
      // "Xoá bộ lọc"); không thì chỉ còn "+N" — không để một chip bị cắt còn một hai ký tự (Filter.md *Cần chốt* 14).
      if (hien === 0) {
        const choDau = rong - (muc.length > 1 ? choThem : 0) - choXoa;
        if (choDau >= san) hien = 1;
      }
    }
    muc.forEach((li, i) => (li.hidden = i >= hien));
    them.hidden = hien === muc.length;
    this.soHien.set(hien);
  }

  /** Bề rộng tối thiểu để một chip còn đáng hiện khi bị cắt: `--core-layout-item-min-sm`, đo bằng phần tử tạm. */
  private sanChipCat(goc: HTMLElement): number {
    const doEl = document.createElement('div');
    doEl.setAttribute('aria-hidden', 'true');
    doEl.style.cssText =
      'position:absolute;visibility:hidden;block-size:0;inline-size:var(--core-layout-item-min-sm)';
    goc.appendChild(doEl);
    const rong = doEl.offsetWidth;
    doEl.remove();
    return rong;
  }

  /** "+N": popover neo dưới chip, liệt kê chip còn lại; `Esc`, bấm ra ngoài đóng và trả focus về "+N". */
  protected moDanhSach(): void {
    if (this.pop) return this.dongDanhSach();
    const them = this.host.querySelector<HTMLElement>('.core-filter-chips__more');
    if (!them) return;
    const chienLuoc = this.overlay
      .position()
      .flexibleConnectedTo(them)
      .withPush(true)
      .withPositions(
        themPhia([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
        ]),
      )
      // Gốc phóng theo phía neo, kể cả khi lật (DESIGN.md §7).
      .withTransformOriginOn('.core-filter-chips__pane');
    const ref =
      this.popGiu ??
      this.overlay.create({
        panelClass: 'core-filter-chips-pane',
        positionStrategy: chienLuoc,
        scrollStrategy: this.overlay.scrollStrategies.reposition(),
      });
    // Chip "+N" đổi chỗ giữa hai lần mở: neo vào phần tử mới.
    if (this.popGiu) ref.updatePositionStrategy(chienLuoc);
    this.popGiu = ref;
    this.pop = ref;
    // Mở lại lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc.
    goBanDangRa(ref.overlayElement);
    const noiDung = ref.attach(new ComponentPortal(CoreFilterChipsConLai, null, this.injector));
    noiDung.setInput('chips', this.conLai());
    noiDung.instance.remove.subscribe((khoa) => this.goTrongDanhSach(khoa));
    noiDung.instance.dong.subscribe(() => this.dongDanhSach());
    this.dangNghe = new Subscription();
    this.dangNghe.add(
      ref.outsidePointerEvents().subscribe((e) => {
        if (!them.contains(e.target as Node)) this.dongDanhSach(false);
      }),
    );
    this.dangMo.set(true);
    // Chip đổi (gỡ, đo lại) thì danh sách đi theo; hết chip còn lại thì đóng.
    const theoDoi = effect(
      () => {
        const ds = this.conLai();
        if (!this.pop) return;
        if (!ds.length) this.dongDanhSach();
        else noiDung.setInput('chips', ds);
      },
      { injector: this.injector },
    );
    this.dangNghe.add(() => theoDoi.destroy());
  }

  private dongDanhSach(veFocus = true): void {
    const ref = this.pop;
    if (!ref) return;
    this.pop = null;
    this.dangNghe.unsubscribe();
    ref.detach();
    this.dangMo.set(false);
    if (!veFocus) return;
    const them = this.host.querySelector<HTMLElement>('.core-filter-chips__more');
    if (them && !them.hidden) them.focus();
    else this.returnFocusTo()?.focus();
  }

  private goTrongDanhSach(khoa: string): void {
    const conLaiSau = this.conLai().length - 1;
    this.remove.emit(khoa);
    // Gỡ chip cuối của danh sách: popover đóng (effect), focus về chip hiện cuối cùng hay nơi nhận focus.
    if (conLaiSau <= 0) {
      afterNextRender(
        () => {
          const hien = Array.from(
            this.host.querySelectorAll<HTMLElement>('.core-filter-chip'),
          ).filter((el) => !el.closest('[hidden]'));
          (hien[hien.length - 1] ?? this.returnFocusTo())?.focus();
        },
        { injector: this.injector },
      );
    }
  }

  protected removeAt(index: number, key: string): void {
    // Chip cuối: chuyển focus TRƯỚC — nơi dùng thường gỡ cả thành phần này bằng @if (chips().length).
    if (this.chips().length === 1) {
      this.returnFocusTo()?.focus();
      this.remove.emit(key);
      return;
    }
    this.remove.emit(key);
    afterNextRender(
      () => {
        const chips = Array.from(
          this.host.querySelectorAll<HTMLElement>('.core-filter-chip'),
        ).filter((el) => !el.closest('[hidden]'));
        const next = chips[Math.min(index, chips.length - 1)];
        if (next) next.focus();
        else this.returnFocusTo()?.focus();
      },
      { injector: this.injector },
    );
  }

  protected clear(): void {
    this.returnFocusTo()?.focus();
    this.clearAll.emit();
  }
}
