import type { ChartTokens } from './chart-tokens';

// Chuyển động của biểu đồ (ADR-0174 quyết định 7; Chart.md mục *Chuyển động*). Thời lượng, bước lần lượt, đường cong đọc
// từ token (chart-tokens.ts); tệp này đổi chúng thành tham số hoạt cảnh.

/** Tắt hoạt cảnh khi tổng số điểm vượt ngưỡng này — ngưỡng của bản xem trước (ADR-0174 quyết định 7). */
export const ANIMATION_POINT_LIMIT = 1000;
/** Lần lượt tối đa mười phần tử: phần tử thứ mười một trở đi cùng nhịp với thứ mười (ADR-0173 quyết định 2). */
const STAGGER_LIMIT = 10;

export type ChartEasing = ((k: number) => number) | 'cubicOut' | 'backOut';

export interface ChartMotion {
  readonly animation: boolean;
  readonly enterMs: number;
  readonly updateMs: number;
  readonly easing: ChartEasing;
  /** Trễ của phần tử thứ `index` (ms). */
  readonly delay: (index: number) => number;
}

const CUBIC = /cubic-bezier\(\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*\)/;

/**
 * `cubic-bezier(x1, y1, x2, y2)` đã tính của token → hàm `(k) => số` làm `animationEasing`. ECharts 6.1.0 nhận hàm
 * (zrender `Clip.setEasing`), nên nảy đúng token. Chuỗi không phải `cubic-bezier` (từ khoá `ease`, `linear`…) thì không
 * dựng được hàm → tên gần nhất: đường cong vượt 1 là `backOut`, còn lại `cubicOut`.
 */
export function easingFromCss(css: string): ChartEasing {
  const m = CUBIC.exec(css);
  if (!m) return 'cubicOut';
  const [x1, y1, x2, y2] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if ([x1, y1, x2, y2].some(Number.isNaN)) return 'cubicOut';
  const axis = (t: number, p1: number, p2: number) =>
    3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
  return (k) => {
    if (k <= 0) return 0;
    if (k >= 1) return 1;
    // Giải x(t) = k bằng chia đôi: x1, x2 nằm trong [0, 1] nên x(t) đơn điệu.
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (axis(mid, x1, x2) < k) lo = mid;
      else hi = mid;
    }
    return axis((lo + hi) / 2, y1, y2);
  };
}

export function resolveMotion(
  tokens: ChartTokens,
  options: { reducedMotion: boolean; points: number },
): ChartMotion {
  const { motion } = tokens;
  const animation = !options.reducedMotion && options.points <= ANIMATION_POINT_LIMIT;
  return {
    animation,
    enterMs: motion.enterMs,
    updateMs: motion.updateMs,
    easing: easingFromCss(motion.easing),
    delay: (index) => Math.min(index, STAGGER_LIMIT - 1) * motion.staggerMs,
  };
}
