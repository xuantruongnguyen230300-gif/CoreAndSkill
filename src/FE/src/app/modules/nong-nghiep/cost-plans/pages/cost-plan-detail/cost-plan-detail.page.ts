import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  type CoreCardState,
  CoreStat,
} from '../../../../../shared/components/card/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTab, CoreTabs } from '../../../../../shared/components/tabs/public-api';
import { DisplayMoneyPipe } from '../../../../../shared/pipes/format/format-label-pipes';
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { CostPlanItemsComponent } from '../../components/cost-plan-items/cost-plan-items.component';
import { CostPlanDetailStore } from '../../state/cost-plan-detail.store';

const ROUTE = nongNghiepRoute('cost-plans');

/** Giá trị `?tab=` của hai tab (spec màn 56: `info|items`). */
export type CostTab = 'info' | 'items';
const TABS: readonly CostTab[] = ['info', 'items'];

/**
 * Chi tiết kế hoạch chi phí — `Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`, mục *Kế hoạch chi phí*. Trang CHỈ ĐỌC, không
 * meta, không nút. Cảnh báo thiếu đơn giá (`KHCP-TB-01`, chỉ khi có khoản thiếu) và lời nhắc dự toán đã chốt lúc khởi chạy; dải ba
 * thẻ tiền (Tổng dự toán, Nhân công, Vật tư — số đã chốt của máy chủ, `KHCP-AC-03.3`); `Tabs` Thông tin · Chi tiết dự toán (`value`
 * trên URL `?tab=`). Liên kết "Mở mùa vụ", "Mở Ngân hàng giá" chỉ khi có quyền Xem của tài nguyên đích.
 */
@Component({
  selector: 'app-cost-plan-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCard,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CorePageHeader,
    CoreSpan,
    CoreStat,
    CoreTab,
    CoreTabs,
    DisplayMoneyPipe,
    DisplayNumberPipe,
    CostPlanItemsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CostPlanDetailStore],
  templateUrl: './cost-plan-detail.page.html',
  styleUrl: './cost-plan-detail.page.scss',
})
export class CostPlanDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  protected readonly detail = inject(CostPlanDetailStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly seasonsRoute = nongNghiepRoute('seasons');
  protected readonly priceBankRoute = nongNghiepRoute('price-bank');
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  protected readonly canOpenSeason = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('seasons', 'read')),
  );
  protected readonly canOpenPriceBank = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('price-bank', 'read')),
  );

  private readonly tabParam = toSignal(this.route.queryParamMap.pipe(map((q) => q.get('tab'))), {
    initialValue: this.route.snapshot.queryParamMap.get('tab'),
  });
  protected readonly activeTab = computed<CostTab>(
    () => TABS.find((t) => t === this.tabParam()) ?? 'info',
  );

  protected readonly cardState = computed<CoreCardState>(() =>
    this.detail.loading() && this.detail.item() === null ? 'loading' : 'ready',
  );

  /** "Kế hoạch chi phí" (về danh sách, giữ truy vấn) › tên kế hoạch. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const p = this.detail.item();
    return p
      ? [
          {
            label: this.translate.instant('nongNghiep.costPlans.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: p.name },
        ]
      : [];
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected setTab(value: string | undefined): void {
    if (value === undefined || value === this.activeTab()) return;
    // Đổi tab: URL chỉ còn `tab` — lưới của tab mới về mặc định.
    void this.router.navigate([], { relativeTo: this.route, queryParams: { tab: value } });
  }
}
