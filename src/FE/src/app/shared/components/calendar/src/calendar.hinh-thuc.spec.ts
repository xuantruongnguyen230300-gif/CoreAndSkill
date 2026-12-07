// Ca hình thức của Calendar theo Design/Components/Calendar.md và DESIGN.md §2: trong panel DatePicker (lớp nổi) ô ngày khi
// rê đọc `bg-surface-raised-hover` — theme tối nhìn thấy trên nền panel; ngoài lớp nổi vẫn `bg-surface-hover`.
// Phép đo RÊ CHUỘT (`:hover`) nằm ở `e2e/trung-bay/re-chuot-hinh-thuc.spec.ts` (luật F66: spec không dùng browser mode của Vitest,
// sự kiện tự phát không bật được `:hover`). Ở đây còn điều kiện để phép đo đó phân biệt được hai bậc.
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { batTheme } from '../../lop-noi.testing';

describe('CoreCalendar — hình thức', () => {
  let tra: (() => void) | undefined;
  afterEach(() => {
    tra?.();
    tra = undefined;
  });

  it('theme tối: bậc nền rê trong lớp nổi (bg-surface-raised-hover) khác bậc ngoài lớp nổi (bg-surface-hover)', () => {
    tra = batTheme('dark');
    expect(giaTriToken('backgroundColor', '--core-color-bg-surface-raised-hover')).not.toBe(
      giaTriToken('backgroundColor', '--core-color-bg-surface-hover'),
    );
  });
});
