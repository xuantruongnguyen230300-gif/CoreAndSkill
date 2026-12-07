import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreMenuList } from '../../../../../shared/components/menu-list/menu-list.component';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { CoreMenuTrigger } from '../../../../../shared/components/menu/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { BoardDialogComponent } from '../../../management-boards/components/board-dialog/board-dialog.component';
import { BoardDialogStore } from '../../../management-boards/state/board-dialog.store';
import type { ProductionGroup } from '../../../production-groups/models/production-group.model';
import { ProductionGroupsService } from '../../../production-groups/services/production-groups.service';
import {
  CATALOG_STATUS_LABEL_KEY,
  CATALOG_STATUS_TONE,
} from '../../../shared/models/catalog.model';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { HouseholdGeneralInfoComponent } from '../../components/household-general-info/household-general-info.component';
import { HouseholdAssessmentsComponent } from '../../components/household-assessments/household-assessments.component';
import { HouseholdMyGroupComponent } from '../../components/household-my-group/household-my-group.component';
import { HouseholdPlotsComponent } from '../../components/household-plots/household-plots.component';
import { HouseholdSummaryComponent } from '../../components/household-summary/household-summary.component';
import type { Household } from '../../models/household.model';
import { HouseholdMenu } from '../../state/household-menu';
import { HouseholdDetailStore } from '../../state/household-detail.store';

const ROUTE = nongNghiepRoute('households');

/**
 * Chi tiết nông hộ — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Chi tiết nông hộ*, và chế độ **Hồ sơ nông hộ của
 * tôi** của `Screens/51-nong-nghiep-ho-so-nong-ho-cua-toi.md` (khi hộ đang mở là hộ mà phiên liên kết). `ObjectPage` thanh
 * neo, header tóm tắt (avatar chữ cái đầu, năm cặp nhãn–giá trị), các phần Thông tin chung · Tài khoản đăng nhập · Vườn.
 * Chế độ của tôi: tiêu đề "Hồ sơ nông hộ của tôi", không đường dẫn, không menu `…`, không phần Tài khoản đăng nhập, có phần
 * *Nhóm sản xuất của tôi*, dải cảnh báo khi hộ Ngừng hoạt động, nút "Thêm vườn" ở phần Vườn khi có quyền Thêm vườn.
 */
@Component({
  selector: 'app-household-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    BoardDialogComponent,
    HouseholdAssessmentsComponent,
    HouseholdGeneralInfoComponent,
    HouseholdMyGroupComponent,
    HouseholdPlotsComponent,
    HouseholdSummaryComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [HouseholdDetailStore, ConfirmActionStore, BoardDialogStore],
  templateUrl: './household-detail.page.html',
  styleUrl: './household-detail.page.scss',
})
export class HouseholdDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly menu = inject(HouseholdMenu);
  private readonly groups = inject(ProductionGroupsService);
  protected readonly detail = inject(HouseholdDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly board = inject(BoardDialogStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly editState = { from: 'detail' };
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);

  /** Hồ sơ của tôi: hộ đang mở chính là hộ mà phiên liên kết (spec màn 51). */
  protected readonly mine = computed(() => this.scope.scope()?.householdId === this.id);
  /** Đường dẫn về hồ sơ của mình khi người liên kết mở nhầm bản ghi của hộ khác (`CH-TB-11`). */
  protected readonly myRoute = computed(() => {
    const mine = this.scope.scope();
    return mine ? [ROUTE, mine.householdId] : null;
  });

  private readonly can = (
    resource: 'households' | 'plots' | 'production-groups' | 'management-boards',
    action: 'read' | 'create' | 'update' | 'delete',
  ): boolean => this.auth.coQuyen(nongNghiepPermission(resource, action));
  protected readonly canUpdate = computed(() => this.can('households', 'update'));
  protected readonly canDelete = computed(() => this.can('households', 'delete') && !this.mine());
  protected readonly canSeeGroup = computed(() => this.can('production-groups', 'read'));
  protected readonly canSeePlots = computed(() => this.can('plots', 'read'));
  /** Section *Các lần đánh giá*: chỉ vẽ khi có quyền Xem kết quả đánh giá (spec màn 50, DG-AC-03.2); thiếu thì không gọi API. */
  protected readonly canSeeAssessments = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('control-assessments', 'read')),
  );
  protected readonly canEditPlots = computed(() => this.can('plots', 'update'));
  /** Thêm vườn ở chi tiết nông hộ chỉ trong hồ sơ của tôi (spec màn 50, 51). */
  protected readonly canAddPlot = computed(() => this.mine() && this.can('plots', 'create'));

  /** "Nông hộ" (về danh sách, giữ truy vấn) › tên nông hộ; hồ sơ của tôi không có đường dẫn (không có danh sách để quay về). */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const h = this.detail.item();
    return h && !this.mine()
      ? [
          {
            label: this.translate.instant('nongNghiep.households.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: h.name },
        ]
      : [];
  });

  /** Nhóm của tôi (chế độ hồ sơ của tôi): đọc khi có hộ và có nhóm. */
  protected readonly myGroup = signal<ProductionGroup | null>(null);

  protected readonly menuItems = computed<UiMenuItem[]>(() => {
    const h = this.detail.item();
    if (!h || this.mine()) return [];
    return this.menu.items(h, {
      canAssign: this.can('management-boards', 'create'),
      canUpdate: this.canUpdate(),
      canDelete: this.canDelete(),
    });
  });

  private readonly header = viewChild.required(CorePageHeader);
  private readonly plots = viewChild(HouseholdPlotsComponent);

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
    // Hồ sơ của tôi: đọc nhóm của hộ để vẽ phần *Nhóm sản xuất của tôi*.
    effect(() => {
      const h = this.detail.item();
      if (!h || !this.mine() || h.productionGroupId === null || !this.canSeeGroup()) return;
      const groupId = h.productionGroupId;
      untracked(() =>
        this.groups
          .get(groupId)
          .pipe(catchError(() => of(null)))
          .subscribe((g) => this.myGroup.set(g)),
      );
    });
  }

  protected openAddPlot(): void {
    this.plots()?.openAdd();
  }

  protected onMenu(key: string, h: Household): void {
    const reload = (): void => this.detail.retry();
    const toList = (): void => {
      void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
    };
    this.menu.select(key, h, {
      confirm: this.confirm,
      board: this.board,
      reload,
      afterDelete: toList,
    });
  }
}
