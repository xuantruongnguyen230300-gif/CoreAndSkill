import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { FORMAT_DEFAULTS } from '../../../../../shared/pipes/format/format-pipes';
import { monthLabel } from '../../../classes/state/class-fee-lookup';
import { RECEIVABLE_PERMISSION } from '../../../receivables/models/receivable-permissions';
import { HomeChartCardComponent } from '../../components/home-chart-card/home-chart-card.component';
import { HomeDebtBlockComponent } from '../../components/home-debt-block/home-debt-block.component';
import { HomeMonthPickerComponent } from '../../components/home-month-picker/home-month-picker.component';
import { HomeStatGridComponent } from '../../components/home-stat-grid/home-stat-grid.component';
import { buildChartBlocks } from '../../state/home-charts';
import { HomeDebtStore } from '../../state/home-debt.store';
import { HomeOverviewStore } from '../../state/home-overview.store';
import { buildStatCards, type StatFormat } from '../../state/home-stats';

/** Bề rộng của bốn khối biểu đồ theo bề rộng của chính lưới (Screens/43, *Responsive*): 8 + 4, rồi 6 + 6 từ `md`. */
const SPAN_REVENUE: CoreResponsiveSpan = { base: 12, lg: 8 };
const SPAN_BY_SUBJECT: CoreResponsiveSpan = { base: 12, lg: 4 };
const SPAN_HALF: CoreResponsiveSpan = { base: 12, md: 6 };

/**
 * Trang chủ doanh thu của module `trung-tam` — `Design/Screens/43-trung-tam-trang-chu-doanh-thu.md`: chọn tháng, năm thẻ số
 * liệu, bốn biểu đồ, bảng học sinh còn nợ. Chỉ đọc. Thẻ và biểu đồ hiện với mọi người dùng của đơn vị, không xét khoá
 * nào; khối nợ hiện khi phiên có `trung-tam.receivables.read` (ADR-0175 quyết định 3, Q-54). Năm thẻ và bốn biểu đồ cùng đọc
 * MỘT lời gọi `reports/overview` (`HomeOverviewStore`) nên không khối nào lệch tháng với khối khác; bảng nợ có store riêng vì
 * có quyền riêng và không theo tháng. Mọi con số đã định dạng ở `state/` (hàm thuần) — trang chỉ nối store với component.
 */
@Component({
  selector: 'app-home-dashboard',
  imports: [
    TranslatePipe,
    CoreGrid,
    CorePageHeader,
    CoreSpan,
    HomeChartCardComponent,
    HomeDebtBlockComponent,
    HomeMonthPickerComponent,
    HomeStatGridComponent,
  ],
  providers: [HomeOverviewStore, HomeDebtStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-dashboard.page.html',
  styleUrl: './home-dashboard.page.scss',
})
export class HomeDashboardPage {
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly defaults = inject(FORMAT_DEFAULTS);
  protected readonly overview = inject(HomeOverviewStore);
  protected readonly debt = inject(HomeDebtStore);

  protected readonly spanRevenue = SPAN_REVENUE;
  protected readonly spanBySubject = SPAN_BY_SUBJECT;
  protected readonly spanHalf = SPAN_HALF;

  /** Khối nợ chỉ có khi phiên có quyền xem khoản phải thu và công nợ; thiếu thì không vẽ, không gọi API (TC-AC-06.8). */
  protected readonly canViewDebts = computed(() => this.auth.coQuyen(RECEIVABLE_PERMISSION.read));

  protected readonly monthText = computed(() => monthLabel(this.overview.month()));
  /** Câu đọc lên sau mỗi lần đổi tháng — vùng `aria-live="polite"` của trang. */
  protected readonly announce = computed(
    () =>
      this.translate.instant('trungTam.trangChu.month.announce', {
        thang: this.monthText(),
      }) as string,
  );

  /** Đổi khi bản dịch về hay đổi ngôn ngữ — mốc để các chuỗi dựng ở đây tính lại. */
  private readonly banDich = toSignal(this.translate.stream('trungTam.trangChu.title'));

  private readonly i18n = computed(() => {
    this.banDich();
    const t = (key: string, params?: Readonly<Record<string, string | number>>): string =>
      this.translate.instant(key, params) as string;
    const compactLabels = {
      thousand: t('chung.dinhDang.soGon.nghin'),
      million: t('chung.dinhDang.soGon.trieu'),
      millionShort: t('chung.dinhDang.soGon.trieuNgan'),
      billion: t('chung.dinhDang.soGon.ty'),
      trillion: t('chung.dinhDang.soGon.nghinTy'),
    };
    const stat: StatFormat = {
      defaults: this.defaults,
      labels: { million: compactLabels.million, billion: compactLabels.billion },
      moneyFull: (soTien) => t('trungTam.trangChu.stat.moneyFull', { soTien }),
      deltaPoints: (diem) => t('trungTam.trangChu.stat.deltaPoints', { diem }),
      noData: t('trungTam.trangChu.stat.noData'),
    };
    return { t, stat, compactLabels };
  });

  protected readonly cards = computed(() => {
    const o = this.overview.overview();
    return o === null ? null : buildStatCards(o, this.i18n().stat);
  });

  /** Mốc nhấn của biểu đồ là tháng của SỐ ĐANG HIỆN (`overview.month`), không phải tháng vừa bấm: đổi tháng thì số cũ còn đó, mờ. */
  protected readonly charts = computed(() => {
    const o = this.overview.overview();
    return o === null ? null : buildChartBlocks(o, { ...this.i18n(), month: o.month });
  });

  constructor() {
    this.overview.load();
    // Quyền công nợ về (hay đổi giữa phiên) thì tải bảng nợ; mất quyền thì khối biến mất, store không bị gọi nữa.
    effect(() => {
      if (this.canViewDebts()) untracked(() => this.debt.load());
    });
  }
}
