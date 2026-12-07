import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { FORMAT_DEFAULTS } from '../../../../../shared/pipes/format/format-pipes';
import { HomeChartCardComponent } from '../../components/home-chart-card/home-chart-card.component';
import { HomeOverdueBlockComponent } from '../../components/home-overdue-block/home-overdue-block.component';
import { HomeStatCardsComponent } from '../../components/home-stat-cards/home-stat-cards.component';
import { buildChartBlocks } from '../../state/home-charts';
import { HomeOverviewStore } from '../../state/home-overview.store';
import { type HomeStatContext, buildOverviewStats } from '../../state/home-stats';

/** Bề rộng ba khối biểu đồ theo bề rộng của chính lưới (Screens/79, *Responsive*): hai khối đầu nửa hàng từ `md`, biểu đồ đường một hàng riêng rồi một phần ba từ `lg`. */
const SPAN_HALF: CoreResponsiveSpan = { base: 12, md: 6, lg: 4 };
const SPAN_LINE: CoreResponsiveSpan = { base: 12, lg: 4 };

/**
 * Dashboard của đơn vị — `Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`: bảy thẻ số, ba biểu đồ, bảng mười công việc
 * quá hạn nhiều nhất. Chỉ đọc; KHÔNG bộ lọc thời gian, KHÔNG chọn tháng (TC-BR-03). Một lời đọc `home/overview` cho cả trang
 * (`HomeOverviewStore`); khối thiếu quyền Xem nguồn là `null` nên KHÔNG được vẽ; không khối nào vẽ được thì rơi về trang chào của
 * Core (TC-AC-01.2). Chưa biết quyền thì chưa vẽ khối nào: một khung chờ chung, tránh vẽ rồi bỏ. Mọi con số đã định dạng ở
 * `state/` (hàm thuần) — trang chỉ nối store với component.
 */
@Component({
  selector: 'app-nong-nghiep-home-dashboard',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreCard,
    CoreGrid,
    CoreIcon,
    CorePageHeader,
    CoreSpan,
    HomeChartCardComponent,
    HomeOverdueBlockComponent,
    HomeStatCardsComponent,
    TrangChuPage,
  ],
  providers: [HomeOverviewStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-dashboard.page.html',
  styleUrl: './home-dashboard.page.scss',
})
export class HomeDashboardPage {
  private readonly translate = inject(TranslateService);
  private readonly defaults = inject(FORMAT_DEFAULTS);
  protected readonly store = inject(HomeOverviewStore);

  protected readonly spanHalf = SPAN_HALF;
  protected readonly spanLine = SPAN_LINE;

  /** Đổi khi bản dịch về hay đổi ngôn ngữ — mốc để các chuỗi dựng ở đây tính lại. */
  private readonly banDich = toSignal(this.translate.stream('nongNghiep.trangChu.title'));

  private readonly ctx = computed<HomeStatContext>(() => {
    this.banDich();
    return {
      t: (key, params) => this.translate.instant(key, params) as string,
      defaults: this.defaults,
    };
  });

  private readonly overview = computed(() =>
    this.store.view() === 'ready' ? this.store.data() : null,
  );
  protected readonly stats = computed(() => {
    const o = this.overview();
    return o === null ? [] : buildOverviewStats(o, this.ctx());
  });
  protected readonly charts = computed(() => {
    const o = this.overview();
    return o === null ? [] : buildChartBlocks(o, this.ctx());
  });
  protected readonly overdue = computed(() => this.overview()?.topOverdueTasks ?? null);

  /** Có lời đọc về mà không khối nào vẽ được (thiếu quyền mọi nguồn): trang chào của Core thay trọn nội dung (TC-AC-01.2). */
  protected readonly nothingToShow = computed(
    () =>
      this.overview() !== null &&
      this.stats().length === 0 &&
      this.charts().length === 0 &&
      this.overdue() === null,
  );

  constructor() {
    this.store.load();
  }

  protected span(id: string): CoreResponsiveSpan {
    return id === 'diary' ? this.spanLine : this.spanHalf;
  }
}
