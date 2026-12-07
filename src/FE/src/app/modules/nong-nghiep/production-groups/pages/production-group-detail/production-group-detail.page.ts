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
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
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
import {
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { BoardTabComponent } from '../../../management-boards/components/board-tab/board-tab.component';
import { HouseholdListComponent } from '../../../households/components/household-list/household-list.component';
import { PlotListComponent } from '../../../plots/components/plot-list/plot-list.component';
import { addressText } from '../../../shared/models/address.model';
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
import type { ProductionGroup } from '../../models/production-group.model';
import { ProductionGroupActions } from '../../state/production-group-actions';
import { ProductionGroupDetailStore } from '../../state/production-group-detail.store';

const ROUTE = nongNghiepRoute('production-groups');
const MENU_DEACTIVATE = 'deactivate';
const MENU_ACTIVATE = 'activate';
const MENU_DELETE = 'delete';

/** Giá trị `?tab=` của ba tab (spec màn 49: `households|board|plots`). */
export type GroupTab = 'households' | 'board' | 'plots';
const TABS: readonly GroupTab[] = ['households', 'board', 'plots'];

/**
 * Chi tiết nhóm sản xuất — `Design/Screens/49-nong-nghiep-nhom-san-xuat.md`, mục *Chi tiết nhóm sản xuất*. Trang đọc, không
 * ObjectPage: đầu trang, dải ba thẻ số (số nông hộ, tổng diện tích, năng lực — máy chủ tính, NSX-BR-04…06), khối thông tin,
 * rồi `Tabs` Nông hộ · Ban quản lý · Vườn. Chỉ vẽ tab mà người xem có quyền Xem của tài nguyên tương ứng; `value` của `Tabs`
 * nằm trên URL (`?tab=`), mỗi lúc MỘT tab dựng nên mỗi lúc một `ListStateStore` hoạt động. Người liên kết nông hộ chỉ đọc:
 * không `[corePageActions]`. Ngoại lệ so với spec: ba thẻ dùng chung MỘT trạng thái tải với trang (số đi cùng bản ghi).
 */
@Component({
  selector: 'app-production-group-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreCard,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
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
    DisplayTextPipe,
    BoardTabComponent,
    HouseholdListComponent,
    PlotListComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProductionGroupDetailStore, ConfirmActionStore],
  templateUrl: './production-group-detail.page.html',
  styleUrl: './production-group-detail.page.scss',
})
export class ProductionGroupDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(ProductionGroupActions);
  protected readonly detail = inject(ProductionGroupDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly editState = { from: 'detail' };
  protected readonly statusLabel = CATALOG_STATUS_LABEL_KEY;
  protected readonly statusTone = CATALOG_STATUS_TONE;

  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);

  private readonly canUpdate = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('production-groups', 'update')) &&
      !this.scope.scoped(),
  );
  private readonly canDelete = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('production-groups', 'delete')) &&
      !this.scope.scoped(),
  );
  protected readonly canEdit = this.canUpdate;

  /** Chỉ tab mà người xem có quyền Xem của tài nguyên tương ứng (spec màn 49, *Phân quyền theo nút*). */
  protected readonly tabs = computed<readonly GroupTab[]>(() =>
    TABS.filter((t) =>
      this.auth.coQuyen(
        nongNghiepPermission(
          t === 'households' ? 'households' : t === 'board' ? 'management-boards' : 'plots',
          'read',
        ),
      ),
    ),
  );
  private readonly tabParam = toSignal(this.route.queryParamMap.pipe(map((q) => q.get('tab'))), {
    initialValue: this.route.snapshot.queryParamMap.get('tab'),
  });
  /** Tab đang mở: giá trị trên URL nếu hợp lệ và có quyền, còn lại là tab đầu (mặc định Nông hộ). */
  protected readonly activeTab = computed<GroupTab | null>(() => {
    const available = this.tabs();
    const wanted = this.tabParam();
    return available.find((t) => t === wanted) ?? available[0] ?? null;
  });

  protected readonly cardState = computed<CoreCardState>(() =>
    this.detail.loading() && this.detail.item() === null ? 'loading' : 'ready',
  );

  /** "Nhóm sản xuất" (về danh sách, giữ truy vấn) › tên nhóm. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const g = this.detail.item();
    return g
      ? [
          {
            label: this.translate.instant('nongNghiep.productionGroups.title') as string,
            link: ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: g.name },
        ]
      : [];
  });

  protected readonly menuItems = computed<UiMenuItem[]>(() => {
    const g = this.detail.item();
    if (!g) return [];
    const t = (key: string): string =>
      this.translate.instant(`nongNghiep.productionGroups.detail.action.${key}`) as string;
    const items: UiMenuItem[] = [];
    if (this.canUpdate()) {
      items.push(
        g.status === 'active'
          ? { key: MENU_DEACTIVATE, label: t('deactivate') }
          : { key: MENU_ACTIVATE, label: t('activate') },
      );
    }
    if (this.canDelete()) {
      items.push({ key: MENU_DELETE, label: t('delete'), icon: 'delete', danger: true });
    }
    return items;
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected addressText(g: ProductionGroup): string {
    return addressText(g.address);
  }

  protected setTab(value: string | undefined): void {
    if (value === undefined || value === this.activeTab()) return;
    // Đổi tab: URL chỉ còn `tab` — lưới của tab mới về mặc định (spec màn 49).
    void this.router.navigate([], { relativeTo: this.route, queryParams: { tab: value } });
  }

  protected onMenu(key: string, g: ProductionGroup): void {
    const reload = (): void => this.detail.retry();
    if (key === MENU_DEACTIVATE) this.confirm.ask(this.actions.setActive(g, false, reload));
    else if (key === MENU_ACTIVATE) this.confirm.ask(this.actions.setActive(g, true, reload));
    else if (key === MENU_DELETE) {
      const toList = (): void => {
        void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
      };
      this.confirm.ask(this.actions.remove(g, toList));
    }
  }
}
