import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  untracked,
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
import { DisplayNumberPipe } from '../../../../../shared/pipes/format/format-pipes';
import { SeasonPlotsTabComponent } from '../../../seasons/components/season-plots-tab/season-plots-tab.component';
import { ProcessStructureComponent } from '../../../production-processes/components/process-structure/process-structure.component';
import { ProcessTaskDialogComponent } from '../../../production-processes/components/process-task-dialog/process-task-dialog.component';
import { ProcessTaskDialogStore } from '../../../production-processes/state/process-task-dialog.store';
import {
  type TreePath,
  getNode,
  nodeNumber,
} from '../../../production-processes/state/process-tree';
import { dateText } from '../../../shared/models/date-text';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { ProductionPlanDetailStore } from '../../state/production-plan-detail.store';

const ROUTE = nongNghiepRoute('production-plans');

/** Giá trị `?tab=` của ba tab (spec màn 56: `info|plots|tasks`). */
export type PlanTab = 'info' | 'plots' | 'tasks';
const TABS: readonly PlanTab[] = ['info', 'plots', 'tasks'];

/**
 * Chi tiết kế hoạch sản xuất — `Design/Screens/56-nong-nghiep-ke-hoach-san-xuat-chi-phi.md`, mục *Chi tiết*. Trang CHỈ ĐỌC, không
 * `ObjectPage`: không `[corePageMeta]` (kế hoạch không có trạng thái), không `[corePageActions]`. Dải ba thẻ số (máy chủ tính,
 * `KHSX-BR-02`), rồi `Tabs` Thông tin · Nông hộ và vườn · Công việc theo giai đoạn (`value` trên URL `?tab=`). Tab công việc là cây
 * chỉ đọc của quy trình đã chốt, mỗi công việc thêm "Ngày dự kiến" thật (máy chủ tính từ ngày bắt đầu mùa vụ); chọn tên công việc mở
 * hộp công việc mẫu chỉ đọc.
 */
@Component({
  selector: 'app-production-plan-detail',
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
    DisplayNumberPipe,
    ProcessStructureComponent,
    ProcessTaskDialogComponent,
    SeasonPlotsTabComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProductionPlanDetailStore, ProcessTaskDialogStore],
  templateUrl: './production-plan-detail.page.html',
  styleUrl: './production-plan-detail.page.scss',
})
export class ProductionPlanDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  protected readonly detail = inject(ProductionPlanDetailStore);
  protected readonly task = inject(ProcessTaskDialogStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly seasonsRoute = nongNghiepRoute('seasons');
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  /** Liên kết "Mở mùa vụ" chỉ khi có quyền Xem mùa vụ (spec màn 56, *Phân quyền theo nút*). */
  protected readonly canOpenSeason = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('seasons', 'read')),
  );

  private readonly tabParam = toSignal(this.route.queryParamMap.pipe(map((q) => q.get('tab'))), {
    initialValue: this.route.snapshot.queryParamMap.get('tab'),
  });
  protected readonly activeTab = computed<PlanTab>(
    () => TABS.find((t) => t === this.tabParam()) ?? 'info',
  );

  protected readonly cardState = computed<CoreCardState>(() =>
    this.detail.loading() && this.detail.item() === null ? 'loading' : 'ready',
  );

  /** "Kế hoạch sản xuất" (về danh sách, giữ truy vấn) › tên kế hoạch. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const p = this.detail.item();
    return p
      ? [
          {
            label: this.translate.instant('nongNghiep.productionPlans.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: p.name },
        ]
      : [];
  });

  /** Chữ "Ngày dự kiến {{from}} – {{to}}" theo `id` của công việc mẫu. */
  protected readonly taskDateTexts = computed<ReadonlyMap<string, string>>(() => {
    const dates = this.detail.item()?.taskDates;
    const out = new Map<string, string>();
    if (!dates) return out;
    for (const [taskId, d] of dates) {
      out.set(
        taskId,
        this.translate.instant('nongNghiep.productionPlans.detail.taskDates', {
          from: dateText(d.from),
          to: dateText(d.to),
        }) as string,
      );
    }
    return out;
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
    // Cây mới về: mở giai đoạn đầu, thu các giai đoạn sau (ngân sách DOM).
    effect(() => {
      const tree = this.detail.item()?.process?.tree ?? null;
      untracked(() => this.detail.tree.reset(tree));
    });
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected setTab(value: string | undefined): void {
    if (value === undefined || value === this.activeTab()) return;
    // Đổi tab: URL chỉ còn `tab` — lưới của tab mới về mặc định.
    void this.router.navigate([], { relativeTo: this.route, queryParams: { tab: value } });
  }

  protected collapseAll(): void {
    this.detail.tree.collapseAll(this.detail.item()?.process?.tree ?? null);
  }

  /** Hộp công việc mẫu chỉ đọc: mở từ tên công việc trong cây. */
  protected openTask(path: TreePath): void {
    const process = this.detail.item()?.process;
    const node = process?.tree ? getNode(process.tree, path) : null;
    if (!process || !node) return;
    const unitKey = `nongNghiep.chung.donVi.${process.baseUnit}`;
    const unitText = this.translate.instant(unitKey) as string;
    this.task.openFor(
      { mode: 'view', path },
      node,
      nodeNumber(path),
      unitText === unitKey ? process.baseUnit : unitText,
      () => undefined,
    );
  }
}
