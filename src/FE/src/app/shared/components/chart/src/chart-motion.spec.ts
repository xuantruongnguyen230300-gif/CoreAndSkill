import { ANIMATION_POINT_LIMIT, easingFromCss, resolveMotion } from './chart-motion';
import type { ChartTokens } from './chart-tokens';

/** Chỉ phần chuyển động của token — spec này không đọc thứ khác. */
const tokens = (easing: string): ChartTokens =>
  ({ motion: { enterMs: 280, updateMs: 200, staggerMs: 25, easing } }) as unknown as ChartTokens;

const OVERSHOOT = 'cubic-bezier(0.34, 1.3, 0.64, 1)';

describe('easingFromCss', () => {
  it('cubic-bezier đã tính của token thành hàm: 0 → 0, 1 → 1, và vượt 1 ở giữa (nảy đúng token)', () => {
    const f = easingFromCss(OVERSHOOT);
    expect(typeof f).toBe('function');
    if (typeof f !== 'function') return;
    expect(f(0)).toBe(0);
    expect(f(1)).toBe(1);
    const peak = Math.max(...Array.from({ length: 99 }, (_, i) => f((i + 1) / 100)));
    expect(peak).toBeGreaterThan(1);
  });

  it('đường cong không vượt 1 và đơn điệu khi y nằm trong [0, 1]', () => {
    const f = easingFromCss('cubic-bezier(0.2, 0, 0, 1)');
    if (typeof f !== 'function') throw new Error('phải là hàm');
    let prev = 0;
    for (let k = 0.05; k < 1; k += 0.05) {
      expect(f(k)).toBeGreaterThanOrEqual(prev);
      expect(f(k)).toBeLessThanOrEqual(1);
      prev = f(k);
    }
  });

  it('chuỗi không phải cubic-bezier (từ khoá ease, linear) không dựng được hàm: tên gần nhất cubicOut', () => {
    expect(easingFromCss('ease')).toBe('cubicOut');
    expect(easingFromCss('linear')).toBe('cubicOut');
    expect(easingFromCss('cubic-bezier(a, b, c, d)')).toBe('cubicOut');
  });
});

describe('resolveMotion', () => {
  it('lần lượt tối đa mười phần tử: thứ mười một trở đi trễ như thứ mười; trễ + thời lượng vào ≤ 700 ms', () => {
    const m = resolveMotion(tokens(OVERSHOOT), { reducedMotion: false, points: 12 });
    expect(m.delay(0)).toBe(0);
    expect(m.delay(9)).toBe(9 * 25);
    expect(m.delay(10)).toBe(m.delay(9));
    expect(m.delay(500)).toBe(m.delay(9));
    expect(m.delay(9) + m.enterMs).toBeLessThanOrEqual(700);
    expect(m.enterMs).toBeLessThanOrEqual(350);
  });

  it('hoạt cảnh tắt khi giảm chuyển động, và khi tổng số điểm vượt ngưỡng', () => {
    const on = { reducedMotion: false, points: ANIMATION_POINT_LIMIT };
    expect(resolveMotion(tokens(OVERSHOOT), on).animation).toBe(true);
    expect(
      resolveMotion(tokens(OVERSHOOT), { ...on, points: ANIMATION_POINT_LIMIT + 1 }).animation,
    ).toBe(false);
    expect(resolveMotion(tokens(OVERSHOOT), { ...on, reducedMotion: true }).animation).toBe(false);
  });
});
