import { countPoints } from './chart-data';
import type { ChartEngine, ChartInstance } from './chart-engine';
import { resolveMotion } from './chart-motion';
import { type ChartOptionInput, buildOption, structureKey } from './chart-option';
import { type ChartTokens, readChartTokens, watchTokenSources } from './chart-tokens';

/** Phần của đầu vào cấu hình do component cấp; token và chuyển động do bộ vẽ tự đọc lúc chạy. */
export type ChartRenderInput = Omit<ChartOptionInput, 'tokens' | 'motion'>;

/**
 * Vòng đời của một thể hiện biểu đồ (ADR-0174 quyết định 6, 10): `init` khi thư viện đã về VÀ khung có bề rộng lớn hơn 0;
 * `ResizeObserver` trên khung gọi `resize()`; đổi giá trị thì gộp để có hoạt cảnh cập nhật, đổi cấu trúc thì thay toàn bộ;
 * đổi theme, `forced-colors` thì giải lại token rồi vẽ lại không hoạt cảnh; huỷ thì `dispose()` và gỡ mọi bộ nghe.
 * Không biết Angular — component tạo và huỷ nó.
 */
export class ChartRenderer {
  private engine: ChartEngine | null = null;
  private instance: ChartInstance | null = null;
  private input: ChartRenderInput | null = null;
  private tokens: ChartTokens | null = null;
  private lastKey: string | null = null;
  private disposed = false;
  private readonly resizeObserver: ResizeObserver;
  private readonly unwatch: () => void;
  private readonly reducedMotion: MediaQueryList | undefined;

  constructor(
    private readonly frame: HTMLElement,
    private readonly probe: HTMLElement,
    doc: Document,
    private readonly onDrawn: () => void,
  ) {
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(frame);
    this.reducedMotion = doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)');
    // Đổi theme: giải lại token, vẽ lại, KHÔNG hoạt cảnh.
    this.unwatch = watchTokenSources(doc, () => {
      this.tokens = null;
      this.draw(true);
    });
  }

  /** Thư viện đã về (và phông đã sẵn sàng). Huỷ trước đó thì không `init`. */
  attach(engine: ChartEngine): void {
    if (this.disposed) return;
    this.engine = engine;
    this.draw(false);
  }

  setInput(input: ChartRenderInput): void {
    this.input = input;
    this.draw(false);
  }

  dispose(): void {
    this.disposed = true;
    this.resizeObserver.disconnect();
    this.unwatch();
    this.instance?.dispose();
    this.instance = null;
  }

  private onResize(): void {
    if (this.disposed) return;
    if (this.instance) this.instance.resize();
    else this.draw(false);
  }

  private draw(forceReplace: boolean): void {
    if (this.disposed || !this.engine || !this.input) return;
    // Khung đang ẩn (thẻ chưa mở): chờ có bề rộng.
    if (!this.instance && this.frame.clientWidth <= 0) return;
    const first = !this.instance;
    this.instance ??= this.engine.create(this.frame);

    this.tokens ??= readChartTokens(this.probe);
    const motion = resolveMotion(this.tokens, {
      reducedMotion: this.reducedMotion?.matches ?? false,
      points: countPoints(this.input.series),
    });
    const full: ChartOptionInput = { ...this.input, tokens: this.tokens, motion };
    const key = structureKey(full);
    const replace = forceReplace || key !== this.lastKey;
    this.lastKey = key;
    // Hoạt cảnh chỉ ở lần vào đầu và ở cập nhật gộp; thay toàn bộ (cấu trúc, theme) thì không.
    const animate = first || !replace;
    this.instance.setOption(
      buildOption({ ...full, motion: { ...motion, animation: motion.animation && animate } }),
      replace,
    );
    if (first) this.onDrawn();
  }
}
