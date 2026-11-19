import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  type TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  model,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../button/public-api';
import { DialogService } from '../dialog-host/dialog.service';
import { displayNumber } from '../../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../pipes/format/format-pipes';
import { CoreIcon } from '../icon/public-api';
import { CoreMenu, CoreMenuItem, CoreMenuSeparator, CoreMenuTrigger } from '../menu/public-api';
import { CoreSearch } from '../search/public-api';
import { CoreTooltip } from '../tooltip/public-api';
import {
  type ToolbarActionView,
  type ToolbarContext,
  type ToolbarMenuMuc,
  hanhDongChinh,
  hanhDongKhiChon,
  hanhDongPhu,
  laCheDoChon,
} from './toolbar-actions';
import { CoreToolbarColumns } from './toolbar-columns.component';
import {
  TOOLBAR_NO_SELECTION,
  type ToolbarActionEvent,
  type ToolbarColumn,
  type ToolbarColumnState,
  type ToolbarConfig,
  type ToolbarSelection,
} from './toolbar.types';

/** Ngưỡng gộp Nhập, Xuất, hàng loạt vào menu `…` — cùng hằng với `@container (max-width: 980px)` ở `.scss` (DESIGN.md §6.3). */
const NGUONG_GOP_PX = 980;

/** Một mục của nhóm gộp trong menu `…`: hành động và — chỉ ở Xuất nhiều định dạng — định dạng của mục. */
interface MucGop {
  readonly a: ToolbarActionView;
  readonly m: ToolbarMenuMuc | null;
}

/**
 * Design/Components/Toolbar.md — thanh công cụ cao cố định của một danh sách, cấu hình khai báo trung tính nghiệp
 * vụ (ADR-0145 quyết định 10, 15). Hai chế độ trong CÙNG một khung: chế độ chọn chỉ đổi nội dung bên trong. Không
 * `role="toolbar"` (không điều hướng phím mũi tên), không `aria-live` (vùng đọc to là của `DataGrid`). Component
 * **dumb**: không gọi API, không biết quyền, không chờ ngừng gõ.
 */
@Component({
  selector: 'core-toolbar',
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    CoreButton,
    CoreIcon,
    CoreMenu,
    CoreMenuItem,
    CoreMenuSeparator,
    CoreMenuTrigger,
    CoreSearch,
    RouterLink,
    CoreTooltip,
    CoreToolbarColumns,
  ],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-placement]': 'placement()',
    '[attr.data-mode]': 'cheDoChon() ? "selection" : "normal"',
  },
})
export class CoreToolbar {
  private readonly i18n = inject(TranslateService);
  private readonly hopThoai = inject(DialogService);
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly config = input.required<ToolbarConfig>();
  /** `DataGrid` truyền `attached`; mặc định tự vẽ bề mặt. */
  readonly placement = input<'standalone' | 'attached'>('standalone');
  /** Phát mỗi lần đổi — nhịp chờ, bỏ trùng, huỷ đáp cũ ở tầng trạng thái danh sách. */
  readonly searchText = model('');
  readonly selection = input<ToolbarSelection>(TOOLBAR_NO_SELECTION);
  readonly totalCount = input(0);
  readonly bulkLimit = input<number | null>(null);
  readonly busy = input<Readonly<Record<string, boolean>>>({});
  readonly columns = input<readonly ToolbarColumn[]>([]);
  readonly columnLayout = model<readonly ToolbarColumnState[]>([]);
  readonly filterTemplate = input<TemplateRef<void> | null>(null);
  readonly chipsTemplate = input<TemplateRef<void> | null>(null);
  readonly viewsTemplate = input<TemplateRef<void> | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly actionTriggered = output<ToolbarActionEvent>();
  readonly clearSelection = output<void>();
  readonly allResultsToggled = output<boolean>();

  protected readonly so = (n: number): string => displayNumber(n, this.dinhDang);
  protected readonly cheDoChon = computed(() => laCheDoChon(this.selection()));
  private readonly ctx = computed<ToolbarContext>(() => ({
    selection: this.selection(),
    totalCount: this.totalCount(),
    bulkLimit: this.bulkLimit(),
    busy: this.busy(),
    disabled: this.disabled(),
    so: this.so,
  }));
  protected readonly chinh = computed(() => hanhDongChinh(this.config(), this.ctx()));
  protected readonly phu = computed(() => hanhDongPhu(this.config(), this.ctx()));
  protected readonly khiChon = computed(() => hanhDongKhiChon(this.config(), this.ctx()));
  /**
   * Mục của nhóm gộp trong menu `…`: mỗi hành động một mục, trừ Xuất khai từ hai định dạng — mỗi định dạng một mục (`f`),
   * liền nhau đúng chỗ của Xuất (Toolbar.md *Chọn định dạng Xuất*).
   */
  protected readonly mucGop = computed<readonly MucGop[]>(() =>
    this.phu().flatMap((a): MucGop[] =>
      a.menu.length ? a.menu.map((m) => ({ a, m })) : [{ a, m: null }],
    ),
  );
  protected readonly coCot = computed(() => !!this.config().columns && this.columns().length > 0);
  /** Liên kết phụ đang hiện (không `hidden`) — theo thứ tự mảng `links`. */
  protected readonly lienKet = computed(() => (this.config().links ?? []).filter((l) => !l.hidden));
  /**
   * Vùng chứa ≤ 980px: Nhập, Xuất, hàng loạt đã gộp. Phần *vẽ* của nhóm đó theo truy vấn vùng chứa ở `.scss`; cờ này chỉ
   * quyết định NỘI DUNG menu `…` (lớp nổi nằm ngoài vùng chứa nên truy vấn CSS không tới được).
   */
  protected readonly hep = signal(false);
  /** Có mục để vẽ nút `…`: liên kết hiện, hoặc mục gộp (nút chỉ hiện ≤ 980px khi không có liên kết). Không ở chế độ chọn. */
  protected readonly coNutTran = computed(
    () => !this.cheDoChon() && (this.lienKet().length > 0 || this.phu().length > 0),
  );
  protected readonly demChon = computed(() => {
    const s = this.selection();
    return s.allResults
      ? { key: 'chung.thanhCongCu.tatCa', n: this.so(this.totalCount()) }
      : { key: 'chung.thanhCongCu.daChon', n: this.so(s.count) };
  });

  constructor() {
    afterNextRender(() => {
      this.doRong();
      if (typeof ResizeObserver === 'undefined') return;
      const quanSat = new ResizeObserver(() => this.doRong());
      quanSat.observe(this.host);
      this.destroyRef.onDestroy(() => quanSat.disconnect());
    });
    // Rời chế độ chọn sau cú bấm *Bỏ chọn*: nút đó biến mất — focus sang ô tìm (hay nút đầu) thay vì rơi về <body>.
    afterRenderEffect(() => {
      if (this.cheDoChon() || !this.choFocus) return;
      this.choFocus = false;
      const dangCo = this.doc.activeElement;
      if (dangCo && dangCo !== this.doc.body) return;
      this.host.querySelector<HTMLElement>('input, button:not([aria-disabled="true"])')?.focus();
    });
  }

  /**
   * Đo lại bề rộng vùng chứa. Gọi khi quan sát đổi cỡ, và ngay trước khi nút `…` mở menu (bấm, hay phím mũi tên) để
   * nội dung menu luôn theo bề rộng lúc mở — không đợi nhịp quan sát kế.
   */
  protected doRong(): void {
    this.hep.set(this.host.clientWidth <= NGUONG_GOP_PX);
  }

  /** Vừa bấm *Bỏ chọn* — chờ chế độ chọn đóng để đặt lại focus. */
  private choFocus = false;

  /** Chú giải của nút: lý do vô hiệu trước, rồi gợi ý. */
  protected chuGiai(a: ToolbarActionView): { key: string; params?: object } | null {
    return a.reason ?? a.hint;
  }

  /**
   * Chạy một hành động. `format` do mục của menu định dạng truyền; nút phát ngay của Xuất một định dạng mang `a.format`.
   * Nút mở menu (từ hai định dạng) không gọi hàm này — chỉ mục của menu mới gọi, kèm `format`.
   */
  protected run(a: ToolbarActionView, muc?: ToolbarMenuMuc): void {
    if (a.disabled || a.busy) return;
    const dinhDang = muc?.id ?? a.format ?? undefined;
    const phat = (): void =>
      this.actionTriggered.emit({
        id: a.id,
        scope: a.scope,
        ...(dinhDang === undefined ? {} : { format: dinhDang }),
      });
    if (a.variant === 'danger' && !a.confirmKey) {
      throw new Error(
        `Toolbar: hành động danger "${a.id}" thiếu confirmKey (Toolbar.md, ToolbarBulkAction).`,
      );
    }
    if (!a.confirmKey) {
      phat();
      return;
    }
    const n = this.so(this.selection().count);
    // Hộp xác nhận DÙNG CHUNG: mức suy từ `variant` (`danger` → `danger`, `neutral` có `confirmKey` → `warning`).
    this.hopThoai
      .confirm({
        title: this.i18n.instant(a.confirmKey, { n }),
        message: a.confirmMessageKey ? this.i18n.instant(a.confirmMessageKey, { n }) : '',
        confirmLabel: this.i18n.instant(a.label.key, a.label.params),
        cancelLabel: this.i18n.instant('chung.thanhCongCu.xacNhan.huy'),
        severity: a.confirmSeverity ?? 'warning',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((kq) => {
        if (kq === 'confirm') phat();
      });
  }

  /** *Bỏ chọn*: nút biến mất cùng chế độ chọn — focus sang ô tìm thay vì rơi về `<body>`. */
  protected boChon(): void {
    this.choFocus = true;
    this.clearSelection.emit();
  }

  protected chonTatCa(bat: boolean): void {
    if (!this.disabled()) this.allResultsToggled.emit(bat);
  }

  /** Kiểm cấu hình ở bản dev: `disabled` thiếu lý do là lỗi dùng (Toolbar.md, `ToolbarAction`). */
  protected readonly kiemCauHinh = effect(() => {
    if (!isDevMode()) return;
    const c = this.config();
    for (const a of [c.primary, c.import, c.export, ...(c.bulk ?? [])]) {
      if (a?.disabled && !a.disabledReasonKey) {
        console.warn(`[core-toolbar] "${a.id}" disabled mà thiếu disabledReasonKey.`);
      }
    }
  });
}
