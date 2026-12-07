import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PendingTasks,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { injectCoreLocale } from '../../../../core/config/core-i18n';
import { CoreButton } from '../../button/public-api';
import { CoreDialog, CoreDialogLayout } from '../../dialog/public-api';
import { CoreIcon } from '../../icon/public-api';
import { coreDeferredLoading, CoreSkeleton } from '../../skeleton/public-api';
import { CoreTable, CoreTableScroll } from '../../table/public-api';
import {
  buildTable,
  defaultAxisFormat,
  defaultValueFormat,
  isEmptyData,
  toneOfPoint,
} from './chart-data';
import { loadChartEngine } from './chart-engine';
import { ChartRenderer } from './chart-render';
import type {
  ChartCategory,
  ChartLegendMode,
  ChartSeries,
  ChartState,
  ChartTone,
  ChartTooltipRow,
} from './chart.model';

let nextId = 0;

interface LegendItem {
  readonly id: string;
  readonly label: string;
  readonly tone: ChartTone;
  readonly value: string | null;
  readonly hidden: boolean;
}

/**
 * Biểu đồ cột, đường, vòng tròn vẽ trên canvas, bọc Apache ECharts sau API riêng của Core (ADR-0174). Khung
 * `role="figure"` mang tên (`label`) và câu kết luận (`summary`); canvas và chú thích nổi `aria-hidden`; chú giải, bảng
 * số (ẩn thị giác, và hộp thoại "Xem bảng số") là HTML của Core. Thư viện nạp bằng `import()` động sau lần vẽ đầu.
 * Dumb: không gọi API; nhận dữ liệu đã ánh xạ qua `input()`, cập nhật bằng đối tượng mới.
 */
@Component({
  selector: 'core-chart',
  imports: [
    NgTemplateOutlet,
    TranslatePipe,
    CoreButton,
    CoreDialogLayout,
    CoreIcon,
    CoreSkeleton,
    CoreTable,
    CoreTableScroll,
  ],
  templateUrl: './chart.html',
  styleUrls: ['./chart.scss', './chart.do-token.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'core-chart',
    role: 'figure',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.aria-describedby]': 'summary() === null ? null : summaryId',
    '[attr.aria-busy]': "state() === 'loading' || null",
    '[attr.data-state]': 'state()',
  },
})
export class CoreChart {
  private readonly locale = injectCoreLocale();
  private readonly doc = inject(DOCUMENT);
  private readonly dialog = inject(CoreDialog);
  private readonly translate = inject(TranslateService);
  private readonly pendingTasks = inject(PendingTasks);
  private readonly destroyRef = inject(DestroyRef);

  /** Tên biểu đồ: nhãn khung, `<caption>` bảng số, tiêu đề hộp thoại. */
  readonly label = input.required<string>();
  /** Câu kết luận tính từ chính dữ liệu đang vẽ. `null` chỉ cho biểu đồ trang trí. */
  readonly summary = input.required<string | null>();
  /** Trục phân loại theo thứ tự hiện; với `pie` mỗi mục là một phần. */
  readonly categories = input.required<readonly ChartCategory[]>();
  readonly series = input.required<readonly ChartSeries[]>();
  /** Cột chồng · tô vùng dưới đường · cột ngang. */
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly area = input(false, { transform: booleanAttribute });
  readonly horizontal = input(false, { transform: booleanAttribute });
  /** Số đầy đủ — chú thích nổi, bảng số. */
  readonly valueFormat = input<(value: number) => string>(defaultValueFormat(this.locale));
  /** Nhãn trục rút gọn; chú thích nổi không rút gọn. */
  readonly axisFormat = input<(value: number) => string>(defaultAxisFormat(this.locale));
  /** Hàng phụ của chú thích nổi — chỉ chữ, nơi dùng không bao giờ truyền HTML. */
  readonly tooltipRows = input<(categoryIndex: number) => readonly ChartTooltipRow[]>(() => []);
  /** Nhấn một vị trí trên trục phân loại (mốc đang chọn) bằng vùng tô nền. */
  readonly highlightIndex = input<number | null>(null);
  /** Chữ cho mốc được nhấn, đọc ở chú thích nổi và bảng số. */
  readonly highlightLabel = input<string | null>(null);
  readonly legend = input<ChartLegendMode>('list');
  /** Giá trị đi kèm mục chú giải của `pie` (số tiền, phần trăm đã định dạng). */
  readonly legendValues = input<((categoryIndex: number) => string | null) | null>(null);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyTemplate = input<TemplateRef<unknown> | null>(null);
  readonly errorTemplate = input<TemplateRef<unknown> | null>(null);
  /** Nút "Thử lại" của khối lỗi nạp thư viện. */
  readonly retry = output<void>();

  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');
  private readonly tableDialog = viewChild.required<TemplateRef<unknown>>('tableDialog');

  private readonly renderer = signal<ChartRenderer | null>(null);
  private readonly engine = signal<'pending' | 'ready' | 'error'>('pending');
  protected readonly drawn = signal(false);
  private readonly hidden = signal<ReadonlySet<string>>(new Set());
  private destroyed = false;

  private readonly nullText = toSignal(this.translate.stream('chung.chart.chuaCoDuLieu'), {
    initialValue: '',
  });
  private readonly empty = computed(() => isEmptyData(this.series()));

  protected readonly id = nextId++;
  protected readonly labelId = `core-chart-${this.id}-label`;
  protected readonly summaryId = `core-chart-${this.id}-summary`;

  protected readonly state = computed<ChartState>(() => {
    if (this.engine() === 'error') return 'error';
    if (this.loading()) return 'loading';
    if (this.empty()) return 'empty';
    return this.engine() === 'ready' && this.drawn() ? 'ready' : 'loading';
  });
  /** Khung giữ chỗ chỉ hiện khi chờ quá `delay` (Skeleton.md, *Thời gian*). */
  protected readonly showSkeleton = coreDeferredLoading(computed(() => this.state() === 'loading'));

  /** Dữ liệu đang hiện: bỏ chuỗi (với `pie`: phần) đã ẩn ở chú giải. */
  private readonly view = computed(() => {
    const hidden = this.hidden();
    const series = this.series();
    const categories = this.categories();
    if (!series.some((s) => s.kind === 'pie')) {
      return {
        categories,
        series: series.filter((s) => !hidden.has(s.id)),
        sourceIndex: undefined,
      };
    }
    const keep = categories.map((c) => !hidden.has(c.id));
    const pick = <T>(list: readonly T[]) => list.filter((_, i) => keep[i]);
    // Tông tính theo chỉ số GỐC trước khi lọc (khớp chú giải); `sourceIndex` đổi chỉ số đã lọc về chỉ số gốc cho `tooltipRows`.
    return {
      categories: pick(categories),
      series: series.map((s) => ({
        ...s,
        values: pick(s.values),
        pointTones: pick(s.pointTones ?? categories.map((_, i) => toneOfPoint(s, i))),
      })),
      sourceIndex: pick(categories.map((_, i) => i)),
    };
  });

  protected readonly table = computed(() =>
    buildTable({
      ...this.view(),
      valueFormat: this.valueFormat(),
      nullText: this.nullText(),
      highlightIndex: this.highlightIndex(),
      highlightLabel: this.highlightLabel(),
    }),
  );

  protected readonly legendItems = computed<readonly LegendItem[]>(() => {
    const hidden = this.hidden();
    const series = this.series();
    const pie = series.find((s) => s.kind === 'pie');
    if (pie) {
      const values = this.legendValues();
      return this.categories().map((c, i) => ({
        id: c.id,
        label: c.label,
        tone: toneOfPoint(pie, i),
        value: values?.(i) ?? null,
        hidden: hidden.has(c.id),
      }));
    }
    return series.map((s) => ({
      id: s.id,
      label: s.label,
      tone: s.tone,
      value: null,
      hidden: hidden.has(s.id),
    }));
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.renderer()?.dispose();
    });

    afterNextRender(() => {
      this.renderer.set(
        new ChartRenderer(this.canvas().nativeElement, this.probe().nativeElement, this.doc, () =>
          this.drawn.set(true),
        ),
      );
      void this.load();
    });

    // Đẩy dữ liệu mới xuống bộ vẽ; không vẽ khi không có gì để vẽ.
    effect(() => {
      const renderer = this.renderer();
      const view = this.view();
      const input = {
        ...view,
        stacked: this.stacked(),
        area: this.area(),
        horizontal: this.horizontal(),
        valueFormat: this.valueFormat(),
        axisFormat: this.axisFormat(),
        tooltipRows: this.tooltipRows(),
        highlightIndex: this.highlightIndex(),
        highlightLabel: this.highlightLabel(),
        nullText: this.nullText(),
      };
      if (!renderer || this.empty()) return;
      untracked(() => renderer.setInput(input));
    });

    if (isDevMode()) {
      afterNextRender(() => {
        if (this.summary() === null && !this.empty()) {
          console.warn('[core-chart] `summary` là null nhưng biểu đồ có dữ liệu (WCAG 1.1.1).');
        }
        if (this.highlightIndex() !== null && !this.highlightLabel()) {
          console.warn('[core-chart] có `highlightIndex` mà thiếu `highlightLabel` (SC 1.4.1).');
        }
      });
    }
  }

  /** Nạp thư viện và phông, rồi trao cho bộ vẽ. Mang một việc chờ của `PendingTasks` (ADR-0174 quyết định 4). */
  private async load(): Promise<void> {
    this.engine.set('pending');
    const done = this.pendingTasks.add();
    try {
      const [engine] = await Promise.all([loadChartEngine(), this.doc.fonts?.ready]);
      if (this.destroyed) return;
      this.engine.set('ready');
      this.renderer()?.attach(engine);
    } catch {
      if (!this.destroyed) this.engine.set('error');
    } finally {
      done();
    }
  }

  protected retryLoad(): void {
    this.retry.emit();
    void this.load();
  }

  protected toggle(id: string): void {
    this.hidden.update((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected openTable(): void {
    this.dialog.open(this.tableDialog(), { size: 'lg' });
  }
}
