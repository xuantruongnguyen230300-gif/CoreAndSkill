import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { FORMAT_DEFAULTS } from '../../../../../shared/pipes/format/format-pipes';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { RowMenuComponent } from '../../../shared/components/row-menu/row-menu.component';
import {
  type SummaryItem,
  SummaryStripComponent,
} from '../../../shared/components/summary-strip/summary-strip.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { dateText } from '../../../shared/models/date-text';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import {
  CONTROL_ASSESSMENT_STATUS_TAGS,
  CONTROL_PLAN_STATUS_TAGS,
  CONTROL_RESULT_TAGS,
} from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { SUMMARY_EMPTY, summaryNumber } from '../../../shared/state/summary-text';
import type { AssessmentRow } from '../../../control-assessments/models/control-assessment.model';
import type { AssessmentSummary } from '../../../control-assessments/models/control-assessment.model';
import { ControlAssessmentsService } from '../../../control-assessments/services/control-assessments.service';
import { CONTROL_PLAN_ERROR, type ControlPlan } from '../../models/control-plan.model';
import { ControlPlansService } from '../../services/control-plans.service';
import { ControlPlanActions } from '../../state/control-plan-actions';

const ROUTE = nongNghiepRoute('control-plans');
const k = (path: string): string => `nongNghiep.controlPlans.${path}`;
const MENU_CANCEL = 'cancel';
const MENU_DELETE = 'delete';

const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'household',
    labelKey: 'nongNghiep.controlAssessments.col.household',
    identifier: true,
    grow: true,
    width: '22rem',
  },
  { key: 'group', labelKey: 'nongNghiep.controlAssessments.col.group', width: '14rem' },
  { key: 'plannedDate', labelKey: 'nongNghiep.controlAssessments.col.plannedDate', width: '12rem' },
  { key: 'status', labelKey: 'nongNghiep.controlAssessments.col.status', width: '12rem' },
  {
    key: 'score',
    labelKey: 'nongNghiep.controlAssessments.col.score',
    align: 'end',
    width: '9rem',
  },
  { key: 'result', labelKey: 'nongNghiep.controlAssessments.col.result', width: '11rem' },
];

/**
 * Chi tiết kế hoạch và danh sách phiếu — `Design/Screens/76-…`, mục *Chi tiết kế hoạch và danh sách phiếu đánh giá*. Chỉ đọc:
 * `Descriptions`, dải tổng ngoài ("Tiến độ đánh giá": Đã hoàn thành a/n, Đạt, Không đạt — số do máy chủ tính trên TOÀN BỘ phiếu,
 * không cộng từ trang) và khối phiếu theo nông hộ (lưới không Toolbar, hai mươi dòng một trang). Dải và khối phiếu CHỈ vẽ khi
 * kế hoạch đã chốt và người xem là người phụ trách hay có quyền Xem phiếu; thiếu thì không vẽ, không `Alert`. Nút theo trạng
 * thái và quyền: Sửa… (Mới; Chờ đánh giá, Đang đánh giá khi sửa được Ghi chú), Chốt… (Mới), menu `…` Hủy…, Xoá… (Mới).
 */
@Component({
  selector: 'app-control-plan-detail',
  imports: [
    ConfirmActionDialogComponent,
    RowMenuComponent,
    RouterLink,
    SummaryStripComponent,
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreIcon,
    CorePageHeader,
    CoreTag,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore],
  templateUrl: './control-plan-detail.page.html',
  styleUrl: './control-plan-detail.page.scss',
})
export class ControlPlanDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly plans = inject(ControlPlansService);
  private readonly assessments = inject(ControlAssessmentsService);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly actions = inject(ControlPlanActions);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly store = inject<ListStateStore<AssessmentRow>>(ListStateStore);
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly planTags = CONTROL_PLAN_STATUS_TAGS;
  protected readonly statusTags = CONTROL_ASSESSMENT_STATUS_TAGS;
  protected readonly resultTags = CONTROL_RESULT_TAGS;
  protected readonly columns = COLUMNS;

  protected readonly plan = signal<ControlPlan | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly failed = signal(false);
  private readonly summary = signal<AssessmentSummary | null>(null);
  protected readonly summaryState = signal<'loading' | 'ready' | 'error'>('loading');

  private readonly can = (a: 'update' | 'lock' | 'cancel' | 'delete'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('control-plans', a));
  private readonly canViewAssessments = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('control-assessments', 'read')),
  );
  private readonly canPerform = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('control-assessments', 'perform')),
  );
  /** Người xem là người phụ trách của kế hoạch. */
  private readonly isAssessor = computed(() => {
    const me = this.auth.nguoiDung()?.id;
    return me !== undefined && (this.plan()?.assessors.some((a) => a.userId === me) ?? false);
  });
  /** Khối phiếu và dải tổng: kế hoạch đã chốt, và người phụ trách hay có quyền Xem phiếu (`DG-AC-01.2`). */
  protected readonly showAssessments = computed(
    () =>
      (this.plan()?.status ?? 'new') !== 'new' && (this.isAssessor() || this.canViewAssessments()),
  );
  protected readonly canEdit = computed(() => {
    const s = this.plan()?.status;
    return this.can('update') && (s === 'new' || s === 'pending' || s === 'inProgress');
  });
  protected readonly canLock = computed(() => this.can('lock') && this.plan()?.status === 'new');
  protected readonly menu = computed<UiMenuItem[]>(() => {
    const p = this.plan();
    if (!p) return [];
    const t = (key: string): string => this.translate.instant(k(`action.${key}`)) as string;
    const items: UiMenuItem[] = [];
    if (this.can('cancel') && ['new', 'pending', 'inProgress'].includes(p.status)) {
      items.push({ key: MENU_CANCEL, label: t('cancel'), danger: true });
    }
    if (this.can('delete') && p.status === 'new')
      items.push({ key: MENU_DELETE, label: t('delete'), danger: true });
    return items;
  });

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant(k('title')) as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.plan()?.name ?? '' },
  ]);

  /** Không vẽ khối phiếu (kế hoạch Mới, hay người xem không có quyền) thì không gọi máy chủ: trang rỗng. */
  protected readonly list = this.store.connect(
    (q) =>
      this.showAssessments()
        ? this.assessments.listByPlan(this.id, q)
        : of({
            items: [] as readonly AssessmentRow[],
            page: 1,
            pageSize: q.pageSize,
            totalCount: 0,
          }),
    { rowKey: 'id' },
  );
  protected readonly rowKey = (r: AssessmentRow): string => r.id;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summary();
    const t = (key: string): string => this.translate.instant(k(`detail.${key}`)) as string;
    const n = (v: number | undefined): string =>
      v === undefined ? SUMMARY_EMPTY : summaryNumber(this.fmt, v);
    return [
      {
        key: 'done',
        label: t('statDone'),
        value: s ? `${n(s.completed)}/${n(s.total)}` : SUMMARY_EMPTY,
        icon: 'accept',
      },
      {
        key: 'passed',
        label: t('statPassed'),
        value: s && s.completed > 0 ? n(s.passed) : SUMMARY_EMPTY,
        icon: 'accept',
      },
      {
        key: 'failed',
        label: t('statFailed'),
        value: s && s.completed > 0 ? n(s.failed) : SUMMARY_EMPTY,
        icon: 'error',
      },
    ];
  });

  constructor() {
    this.load();
    // Dải tổng và lưới phiếu chỉ hỏi khi khối phiếu được vẽ.
    effect(() => {
      if (this.showAssessments()) {
        untracked(() => {
          this.loadSummary();
          this.list.reload();
        });
      }
    });
  }

  protected load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.notFound.set(false);
    this.plans.get(this.id).subscribe({
      next: (p) => {
        this.plan.set(p);
        this.loading.set(false);
      },
      error: (e: unknown) => {
        this.loading.set(false);
        if (e instanceof ApiFailureError && e.body?.error.code === CONTROL_PLAN_ERROR.notFound) {
          this.notFound.set(true);
        } else {
          this.failed.set(true);
        }
      },
    });
  }

  protected reloadAll(): void {
    this.load();
    this.list.reload({ keepPage: true });
    this.loadSummary();
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  protected period(p: ControlPlan): string {
    return this.translate.instant(k('detail.periodValue'), {
      start: dateText(p.startDate),
      end: dateText(p.endDate),
    }) as string;
  }

  protected assessorNames(p: ControlPlan): string {
    return p.assessors.map((a) => a.fullName || a.userName).join(', ');
  }

  /** "Thực hiện": phiếu Chưa làm, Đang làm; có quyền Thực hiện, là người phụ trách, kế hoạch chưa Hủy. */
  protected canPerformRow(r: AssessmentRow): boolean {
    return (
      this.canPerform() &&
      this.isAssessor() &&
      r.status !== 'completed' &&
      (this.plan()?.status === 'pending' || this.plan()?.status === 'inProgress')
    );
  }

  protected askLock(): void {
    const p = this.plan();
    if (p) this.confirm.ask(this.actions.lock(p, () => this.reloadAll()));
  }

  protected onMenu(key: string): void {
    const p = this.plan();
    if (!p) return;
    if (key === MENU_CANCEL) this.confirm.ask(this.actions.cancel(p, () => this.reloadAll()));
    else if (key === MENU_DELETE) {
      this.confirm.ask(
        this.actions.remove(
          p,
          () => void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' }),
        ),
      );
    }
  }

  protected readonly assessmentRoute = (r: AssessmentRow): readonly string[] => [
    ROUTE,
    this.id,
    'assessments',
    r.id,
  ];

  private loadSummary(): void {
    this.summaryState.set(this.summary() === null ? 'loading' : 'ready');
    this.assessments
      .summary(this.id)
      .pipe(catchError(() => of(null)))
      .subscribe((s) => {
        if (s === null) {
          this.summaryState.set('error');
          return;
        }
        this.summary.set(s);
        this.summaryState.set('ready');
      });
  }
}
