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
import { map, switchMap } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  type CoreCardState,
  CoreStat,
} from '../../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTab, CoreTabs } from '../../../../../shared/components/tabs/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { displayUnit } from '../../../../../shared/pipes/format/format-number';
import {
  DisplayNumberPipe,
  FORMAT_DEFAULTS,
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { PlotPickerDialogComponent } from '../../../shared/components/plot-picker-dialog/plot-picker-dialog.component';
import { ReasonDialogComponent } from '../../../shared/components/reason-dialog/reason-dialog.component';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { SEASON_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { PlotPickerStore } from '../../../shared/state/plot-picker.store';
import { ReasonDialogStore } from '../../../shared/state/reason-dialog.store';
import { unitLabel } from '../../../shared/state/summary-text';
import { SeasonLaunchDialogComponent } from '../../components/season-launch-dialog/season-launch-dialog.component';
import {
  type SeasonRelatedLinks,
  SeasonOverviewComponent,
} from '../../components/season-overview/season-overview.component';
import { SeasonPlotsTabComponent } from '../../components/season-plots-tab/season-plots-tab.component';
import type { Season } from '../../models/season.model';
import { SeasonsService } from '../../services/seasons.service';
import { SeasonActions } from '../../state/season-actions';
import { SeasonDetailStore } from '../../state/season-detail.store';
import { SeasonLaunchStore } from '../../state/season-launch.store';

const ROUTE = nongNghiepRoute('seasons');
const MENU_CANCEL = 'cancel';

/** Giá trị `?tab=` của hai tab (spec màn 55: `overview|plots`). */
export type SeasonTab = 'overview' | 'plots';
const TABS: readonly SeasonTab[] = ['overview', 'plots'];

/**
 * Chi tiết mùa vụ — `Design/Screens/55-nong-nghiep-mua-vu.md`, mục *Chi tiết mùa vụ*. Trang đọc, lối vào hằng ngày của quản lý nhóm:
 * dải bốn thẻ số (số nông hộ, số vườn, diện tích, sản lượng dự kiến — máy chủ tính, `MV-BR-10`), rồi `Tabs` Tổng quan · Nông hộ và
 * vườn (`value` trên URL `?tab=`). Nút ở `[corePageActions]` theo trạng thái, quyền và phạm vi (bảng *Thao tác theo trạng thái*):
 * Khởi tạo — Khởi chạy…, Sửa…, menu Huỷ; Trong mùa vụ — Hoàn thành…, Sửa…, menu Huỷ; đã đóng — không nút. Tài khoản liên kết
 * nông hộ chỉ đọc (`MV-AC-06.8`): không nút nào. Không có Xoá (`P2-Q54`).
 */
@Component({
  selector: 'app-season-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CorePageHeader,
    CoreSpan,
    CoreStat,
    CoreTab,
    CoreTabs,
    CoreTag,
    CoreTooltip,
    DisplayNumberPipe,
    ConfirmActionDialogComponent,
    PlotPickerDialogComponent,
    ReasonDialogComponent,
    SeasonLaunchDialogComponent,
    SeasonOverviewComponent,
    SeasonPlotsTabComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    SeasonDetailStore,
    ConfirmActionStore,
    ReasonDialogStore,
    SeasonLaunchStore,
    PlotPickerStore,
  ],
  templateUrl: './season-detail.page.html',
  styleUrl: './season-detail.page.scss',
})
export class SeasonDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly service = inject(SeasonsService);
  private readonly actions = inject(SeasonActions);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  protected readonly detail = inject(SeasonDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly reason = inject(ReasonDialogStore);
  protected readonly launch = inject(SeasonLaunchStore);
  protected readonly picker = inject(PlotPickerStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = SEASON_STATUS_TAGS;
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  /** Form Sửa chuyển về đây khi mùa vụ đã đóng: nêu "Mùa vụ đã đóng, chỉ xem." (spec màn 55). */
  protected readonly closedNotice =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        closedNotice?: boolean;
      } | null
    )?.closedNotice === true;

  private readonly can = (action: 'update' | 'launch' | 'transition' | 'assign'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('seasons', action)) && !this.scope.scoped();
  protected readonly canEdit = computed(() => this.can('update'));
  private readonly canLaunch = computed(() => this.can('launch'));
  private readonly canTransition = computed(() => this.can('transition'));
  private readonly canAssign = computed(() => this.can('assign'));

  /** Nút theo bảng *Thao tác theo trạng thái* — mỗi nút cần cả quyền lẫn đúng trạng thái. */
  protected readonly showLaunch = computed(
    () => this.canLaunch() && this.detail.item()?.status === 'created',
  );
  protected readonly showComplete = computed(
    () => this.canTransition() && this.detail.item()?.status === 'running',
  );
  protected readonly showEdit = computed(() => {
    const s = this.detail.item()?.status;
    return this.canEdit() && (s === 'created' || s === 'running');
  });
  protected readonly showPick = computed(
    () => this.canAssign() && this.detail.item()?.status === 'created',
  );

  protected readonly menuItems = computed<UiMenuItem[]>(() => {
    const s = this.detail.item()?.status;
    if (!this.canTransition() || (s !== 'created' && s !== 'running')) return [];
    return [
      {
        key: MENU_CANCEL,
        label: this.translate.instant('nongNghiep.seasons.detail.action.cancel') as string,
        icon: 'sys-cancel',
        danger: true,
      },
    ];
  });

  private readonly tabParam = toSignal(this.route.queryParamMap.pipe(map((q) => q.get('tab'))), {
    initialValue: this.route.snapshot.queryParamMap.get('tab'),
  });
  protected readonly activeTab = computed<SeasonTab>(
    () => TABS.find((t) => t === this.tabParam()) ?? 'overview',
  );

  protected readonly cardState = computed<CoreCardState>(() =>
    this.detail.loading() && this.detail.item() === null ? 'loading' : 'ready',
  );

  /** "Mùa vụ" (về danh sách, giữ truy vấn) › tên mùa vụ. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const s = this.detail.item();
    return s
      ? [
          {
            label: this.translate.instant('nongNghiep.seasons.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: s.name },
        ]
      : [];
  });

  /** Quy trình: liên kết chỉ khi có quyền Xem quy trình (hộ không thấy liên kết — spec màn 60 *Cần chốt* 5). */
  protected readonly processLink = computed<readonly string[] | null>(() => {
    const s = this.detail.item();
    if (!s || !this.auth.coQuyen(nongNghiepPermission('production-processes', 'read'))) return null;
    const base = nongNghiepRoute('production-processes');
    return s.processVersionNo > 0
      ? [base, s.processId, 'versions', String(s.processVersionNo)]
      : [base, s.processId];
  });

  /** Thẻ *Liên quan*: kế hoạch chỉ có sau khi khởi chạy và chỉ khi có quyền Xem của chính kế hoạch đó. */
  protected readonly related = computed<SeasonRelatedLinks>(() => {
    const s = this.detail.item();
    const link = (resource: 'production-plans' | 'cost-plans', planId: string | null) =>
      s && planId !== null && this.auth.coQuyen(nongNghiepPermission(resource, 'read'))
        ? [nongNghiepRoute(resource), planId]
        : null;
    return {
      productionPlan: link('production-plans', s?.productionPlanId ?? null),
      costPlan: link('cost-plans', s?.costPlanId ?? null),
    };
  });

  private readonly header = viewChild.required(CorePageHeader);
  protected readonly reload = (): void => this.detail.retry();

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected yieldText(s: Season): string {
    return s.expectedYield === null
      ? ''
      : displayUnit(s.expectedYield, s.yieldUnit ? unitLabel(this.translate, s.yieldUnit) : '', {
          ...this.fmt,
          maximumFractionDigits: 2,
        });
  }

  protected setTab(value: string | undefined): void {
    if (value === undefined || value === this.activeTab()) return;
    // Đổi tab: URL chỉ còn `tab` — lưới của tab mới về mặc định.
    void this.router.navigate([], { relativeTo: this.route, queryParams: { tab: value } });
  }

  // ---- thao tác ----

  protected openLaunch(s: Season): void {
    this.launch.ask({
      name: s.name,
      previewId: s.id,
      run: () =>
        this.service.get(s.id).pipe(
          switchMap((fresh) => this.service.launch(s.id, fresh.version)),
          map((result) => ({ id: s.id, result })),
        ),
      done: () => this.reload(),
    });
  }

  protected openComplete(s: Season): void {
    // Chặn TRƯỚC khi hỏi khi chi tiết đã biết còn việc bắt buộc (`MV-AC-04.4`).
    if (s.requiredTasksOpen > 0) this.actions.notifyRequiredOpen(s.requiredTasksOpen, s.id);
    else this.confirm.ask(this.actions.complete(s, this.reload));
  }

  protected onMenu(key: string, s: Season): void {
    if (key === MENU_CANCEL) this.reason.ask(this.actions.cancel(s, this.reload));
  }

  /** "Chọn vườn…" của tab *Nông hộ và vườn*: hộp C7, [Chọn] gán thẳng bằng lệnh `PUT …/plots`. */
  protected openPicker(s: Season): void {
    this.picker.openFor({
      loader: (q) =>
        this.service.plotOptions(
          s.productionGroupId,
          { seasonId: s.id, startDate: s.startDate, endDate: s.expectedEndDate },
          q,
        ),
      initial: s.plots,
      picked: (selected) => this.actions.assignPlots(s, selected, this.reload),
    });
  }
}
