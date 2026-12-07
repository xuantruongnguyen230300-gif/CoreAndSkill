import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { CoreButton } from '../../button/public-api';
import { chieuRaLopNoi, goBanDangRa, themPhia } from '../../chuyen-dong-lop-noi';
import { CoreIcon } from '../../icon/public-api';
import { CoreTooltip } from '../../tooltip/public-api';
import { taoDichLoc } from './filter-dich';

let nextId = 0;

/** Những thứ nhận focus được trong thân panel (bỏ vô hiệu, ẩn, `tabindex="-1"`). */
const FIELD =
  'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Nút lọc (icon phễu, số điều kiện nổi ở góc, không đổi màu) cùng bảng điều kiện lọc — popover nổi ngay dưới nút
 * (Design/Components/Filter.md). Bảng là hộp thoại KHÔNG modal: không lớp nền, không bẫy focus toàn trang; focus vào
 * trường đầu khi mở; `Esc`, "Huỷ", "Áp dụng", bấm ra ngoài đều đóng và trả focus về nút lọc; Tab ra khỏi mép bảng
 * thì bảng đóng và focus đi tiếp từ nút lọc. Các trường là nội dung chiếu.
 */
@Component({
  selector: 'core-filter',
  imports: [CoreButton, CoreIcon, CoreTooltip],
  template: `
    <button
      #trigger
      coreIconButton
      type="button"
      class="core-filter__trigger"
      aria-haspopup="dialog"
      [size]="size()"
      [attr.data-active]="activeCount() > 0 || null"
      [attr.aria-label]="nhanNut()"
      [coreTooltip]="nhanNut()"
      [attr.aria-expanded]="isOpen()"
      [attr.aria-controls]="isOpen() ? resolvedPanelId() : null"
      (click)="isOpen() ? close() : open()"
    >
      <core-icon name="filter" />
      @if (activeCount() > 0) {
        <span class="core-filter__count" aria-hidden="true">{{ activeCount() }}</span>
      }
    </button>
    <ng-template #panel>
      <div
        class="core-filter__surface"
        data-core-fade
        role="dialog"
        tabindex="-1"
        (animate.leave)="chieuRa($event)"
        [id]="resolvedPanelId()"
        [attr.aria-labelledby]="titleId"
        (keydown)="khiPhim($event)"
      >
        <form class="core-filter__panel" novalidate role="search" (submit)="apply($event)">
          <h2 class="core-filter__title" [id]="titleId">{{ tieuDe() }}</h2>
          <div class="core-filter__body"><ng-content /></div>
          <div class="core-filter__footer">
            <button coreButton variant="ghost" size="sm" type="button" (click)="resetDraft()">
              {{ dich('chung.loc.xoaHet') }}
            </button>
            <span class="core-filter__spacer"></span>
            <button coreButton size="sm" type="button" (click)="close()">
              {{ dich('chung.huy') }}
            </button>
            <button coreButton variant="primary" size="sm" type="submit">
              {{ dich('chung.loc.apDung') }}
            </button>
          </div>
        </form>
      </div>
    </ng-template>
  `,
  styleUrl: './filter.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // Input `title` không được để lại thuộc tính `title` native (chú giải của trình duyệt đè lên nút).
  host: { class: 'core-filter', '[attr.title]': 'null' },
})
export class CoreFilter {
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  protected readonly dich = taoDichLoc();
  /** Chiều ra: bảng đóng bằng `detach()` nên `animate.leave` giữ nó tới hết hoạt cảnh (ADR-0173 qđ 4.1). */
  protected readonly chieuRa = chieuRaLopNoi;

  /** Tiêu đề và tên truy cập của bảng: nên truyền chữ nói lọc cái gì ("Lọc người dùng"). `null` dùng `chung.loc.tieuDe`. */
  readonly title = input<string | null>(null);
  /** `id` của bảng — đích `aria-controls`, chỉ đặt khi bảng mở; `null` thì tự sinh, duy nhất mỗi thể hiện. */
  readonly panelId = input<string | null>(null);
  /** Số điều kiện người dùng đặt đang áp, hiện nổi ở góc nút. */
  readonly activeCount = input(0, { transform: numberAttribute });
  /** Cỡ nút, khớp ô tìm đứng cạnh. */
  readonly size = input<'sm' | 'md'>('md');
  /** Bảng vừa mở — nơi dùng chép điều kiện đang áp sang bản nháp. */
  readonly opened = output<void>();
  /** "Áp dụng" hoặc Enter trong bảng; phát một lần rồi đóng. */
  readonly applied = output<void>();
  /** "Xoá hết": nơi dùng đưa bản nháp về trống; bảng giữ mở, focus về trường đầu. */
  readonly reset = output<void>(); // eslint-disable-line @angular-eslint/no-output-native -- tên `reset` thuộc API công khai

  private readonly uid = nextId++;
  protected readonly titleId = `core-filter-${this.uid}-title`;
  protected readonly resolvedPanelId = computed(
    () => this.panelId() ?? `core-filter-${this.uid}-panel`,
  );
  protected readonly tieuDe = computed(() => this.title() ?? this.dich('chung.loc.tieuDe'));
  protected readonly nhanNut = computed(() =>
    this.activeCount() > 0
      ? this.dich('chung.loc.nutLocCoDieuKien', { soLuong: this.activeCount() })
      : this.dich('chung.loc.nutLoc'),
  );
  protected readonly isOpen = signal(false);
  private readonly trigger = viewChild.required('trigger', { read: ElementRef });
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  /** Lớp nổi đang mở; `null` khi đóng. */
  private ref: OverlayRef | null = null;
  /** `OverlayRef` giữ tới khi chủ bị huỷ (như menu CDK): `detach()` để pane sống tới khi bảng đang ra rời DOM. */
  private refGiu: OverlayRef | null = null;
  private dangNghe = new Subscription();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      // Chủ bị huỷ: gỡ ngay, không chiều ra.
      this.dangNghe.unsubscribe();
      this.refGiu?.dispose();
    });
  }

  open(): void {
    if (this.ref) return;
    this.opened.emit();
    const ref =
      this.refGiu ??
      this.overlay.create({
        panelClass: 'core-filter-pane',
        positionStrategy: this.overlay
          .position()
          .flexibleConnectedTo(this.trigger())
          .withPush(true)
          .withPositions(
            themPhia([
              { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
              { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
              { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
              { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom' },
            ]),
          )
          // Gốc phóng theo phía neo, kể cả khi lật (DESIGN.md §7).
          .withTransformOriginOn('.core-filter__surface'),
        scrollStrategy: this.overlay.scrollStrategies.reposition(),
      });
    this.refGiu = ref;
    this.ref = ref;
    // Mở lại lúc bản cũ còn đang ra: gỡ bản cũ ngay — một lớp nổi neo một lúc.
    goBanDangRa(ref.overlayElement);
    ref.attach(new TemplatePortal(this.panel(), this.vcr));
    this.isOpen.set(true);
    // Bấm ra ngoài bảng (kể cả nút lọc: chính nó đảo qua `(click)`) thì đóng; bảng gợi ý của combobox trong bảng là
    // lớp nổi khác nằm trên nên không được tính là "ngoài".
    this.dangNghe = new Subscription();
    this.dangNghe.add(
      ref.outsidePointerEvents().subscribe((e) => {
        if (!this.trigger().nativeElement.contains(e.target as Node)) this.close();
      }),
    );
    this.dangNghe.add(
      ref.keydownEvents().subscribe((e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.preventDefault();
        this.close();
      }),
    );
    afterNextRender(() => this.focusVaoBang(), { injector: this.injector });
  }

  close(): void {
    const ref = this.ref;
    if (!ref) return;
    this.ref = null;
    this.dangNghe.unsubscribe();
    ref.detach();
    this.isOpen.set(false);
    this.focus();
  }

  focus(): void {
    (this.trigger().nativeElement as HTMLElement).focus();
  }

  /** Mở bảng: focus vào trường đầu có thể focus, không có thì chính bảng (`tabindex="-1"`). */
  private focusVaoBang(): void {
    const mat = this.ref?.overlayElement;
    const dau = mat ? this.truongTrongBang(mat)[0] : undefined;
    (dau ?? mat?.querySelector<HTMLElement>('.core-filter__surface'))?.focus();
  }

  private truongTrongBang(goc: HTMLElement, chiThan = false): HTMLElement[] {
    const pham = chiThan ? goc.querySelector('.core-filter__body') : goc;
    const ds = pham ? Array.from(pham.querySelectorAll<HTMLElement>(FIELD)) : [];
    return ds.filter((el) => !el.closest('[hidden], [inert]') && (el.checkVisibility?.() ?? true));
  }

  /**
   * Không bẫy focus: Tab qua trường cuối thì đóng bảng và để focus đi tiếp từ nút lọc; Shift+Tab ở trường đầu thì
   * đóng và dừng ở nút lọc.
   */
  protected khiPhim(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.ref) return;
    const ds = this.truongTrongBang(this.ref.overlayElement);
    const dangDung = document.activeElement;
    if (!event.shiftKey && dangDung === ds[ds.length - 1]) {
      this.close();
    } else if (event.shiftKey && (dangDung === ds[0] || dangDung === event.currentTarget)) {
      event.preventDefault();
      this.close();
    }
  }

  /** "Xoá hết": nơi dùng đưa bản nháp về trống; bảng giữ mở, focus về trường tương tác đầu của thân. */
  protected resetDraft(): void {
    this.reset.emit();
    const mat = this.ref?.overlayElement;
    if (mat) this.truongTrongBang(mat, true)[0]?.focus();
  }

  protected apply(event: Event): void {
    event.preventDefault();
    this.applied.emit();
    this.close();
  }
}
