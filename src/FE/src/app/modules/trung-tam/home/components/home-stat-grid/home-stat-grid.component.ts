import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  CoreStat,
  type CoreCardState,
} from '../../../../../shared/components/card/public-api';
import { CoreIcon, type CoreIconName } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import type { HomeBlockView } from '../../models/home.model';
import type { HomeStatCards } from '../../state/home-stats';

/** Một thẻ của dải: khoá trong `HomeStatCards`, khoá dịch của nhãn, icon, tông ô icon, khoá dịch của chú thích. */
interface StatDef {
  readonly key: keyof HomeStatCards;
  readonly label: string;
  readonly icon: CoreIconName;
  readonly tone: 'brand' | 'cat-2' | 'cat-3' | 'cat-4' | 'danger';
  /** Chú thích kỳ so sánh — chỉ hiện khi thẻ có biến động; `always` thì luôn hiện (thẻ Học sinh đang học). */
  readonly caption: string;
  readonly always?: true;
}

/** Thứ tự năm thẻ, icon và tông theo Screens/43 (Q-55: nhãn thẻ "Đã thu"). */
const DEFS: readonly StatDef[] = [
  {
    key: 'paid',
    label: 'trungTam.trangChu.stat.paid',
    icon: 'wallet',
    tone: 'brand',
    caption: 'trungTam.trangChu.stat.vsPrev',
  },
  {
    key: 'receivable',
    label: 'trungTam.trangChu.stat.receivable',
    icon: 'receipt',
    tone: 'cat-2',
    caption: 'trungTam.trangChu.stat.vsPrev',
  },
  {
    key: 'debt',
    label: 'trungTam.trangChu.stat.debt',
    icon: 'expense-report',
    tone: 'danger',
    caption: 'trungTam.trangChu.stat.debtVsPrev',
  },
  {
    key: 'studying',
    label: 'trungTam.trangChu.stat.studying',
    icon: 'group',
    tone: 'cat-3',
    caption: 'trungTam.trangChu.stat.studyingNote',
    always: true,
  },
  {
    key: 'attendance',
    label: 'trungTam.trangChu.stat.attendance',
    icon: 'accept',
    tone: 'cat-4',
    caption: 'trungTam.trangChu.stat.vsPrev',
  },
];

/**
 * Dải năm thẻ số liệu của trang chủ doanh thu (Screens/43): mỗi thẻ là `core-card` không `title` chứa một `core-stat`
 * (thẻ số liệu của bộ Pastel), lưới 10 cột — một cột, hai cột, rồi năm cột theo bề rộng lưới. Số tiền đã rút gọn và đã có
 * số đủ đồng (`fullValue`) do `state/home-stats.ts` tính; component không tự định dạng. Học sinh đang học là số hiện tại nên
 * không biến động và mang chú thích riêng. Dumb: nhận thẻ và trạng thái, phát `retry`.
 */
@Component({
  selector: 'app-home-stat-grid',
  imports: [TranslatePipe, CoreButton, CoreCard, CoreGrid, CoreIcon, CoreSpan, CoreStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-stat-grid.component.html',
  styleUrl: './home-stat-grid.component.scss',
  host: { '[attr.aria-busy]': 'busy() || null', '[attr.data-busy]': 'busy() || null' },
})
export class HomeStatGridComponent {
  /** `null` khi chưa có số (lần đầu, hay tải hỏng). */
  readonly cards = input.required<HomeStatCards | null>();
  readonly view = input.required<HomeBlockView>();
  /** Đang tải tháng khác trong khi vẫn hiện số cũ: làm mờ, `aria-busy`. */
  readonly busy = input(false);

  readonly retry = output<void>();

  protected readonly defs = DEFS;
  /** Một cột → hai cột → năm cột theo bề rộng của chính lưới (Screens/43, *Responsive*). */
  protected readonly span: CoreResponsiveSpan = { base: 10, sm: 5, lg: 2 };

  protected readonly state = computed<CoreCardState>(() =>
    this.view() === 'ready' && this.cards() !== null
      ? 'ready'
      : this.view() === 'error'
        ? 'error'
        : 'loading',
  );
}
