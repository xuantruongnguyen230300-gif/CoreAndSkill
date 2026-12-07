import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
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
import {
  CoreTimeline,
  CoreTimelineItem,
} from '../../../../../shared/components/timeline/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayDatePipe } from '../../../../../shared/pipes/format/format-pipes';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { PROCESS_STATUS_TAGS, PROCESS_UNPUBLISHED_TAG } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { ProcessBasicInfoComponent } from '../../components/process-basic-info/process-basic-info.component';
import { ProcessStructureComponent } from '../../components/process-structure/process-structure.component';
import { ProcessTaskDialogComponent } from '../../components/process-task-dialog/process-task-dialog.component';
import { ProcessActions } from '../../state/process-actions';
import { ProcessDetailStore } from '../../state/process-detail.store';
import { ProcessTaskDialogStore } from '../../state/process-task-dialog.store';
import { type TreePath, getNode, nodeNumber } from '../../state/process-tree';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';

const ROUTE = nongNghiepRoute('production-processes');
const MENU_STOP = 'stop';
const MENU_DUPLICATE = 'duplicate';
const MENU_DELETE = 'delete';

/**
 * Chi tiết quy trình — `Design/Screens/53-nong-nghiep-quy-trinh-san-xuat.md`, mục *Chi tiết quy trình và lịch sử phiên bản*.
 * Trang ĐỌC: thông tin cơ bản, cây cấu trúc chỉ đọc của bản đang soạn, lịch sử phiên bản (mới nhất trước, mỗi mục có liên kết
 * "Xem"). Cùng một trang cho tuyến `versions/:versionNo`: bản chụp một phiên bản đã xuất bản, chỉ đọc, chỉ có nút "Về bản hiện
 * hành". Nút theo quyền, trạng thái (bảng *Thao tác theo trạng thái*): không vẽ nút không áp dụng.
 */
@Component({
  selector: 'app-production-process-detail',
  imports: [
    ConfirmActionDialogComponent,
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreEmptyState,
    CoreIcon,
    CoreMenuList,
    CoreMenuTrigger,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTimeline,
    CoreTimelineItem,
    CoreTooltip,
    DisplayDatePipe,
    ProcessBasicInfoComponent,
    ProcessStructureComponent,
    ProcessTaskDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProcessDetailStore, ConfirmActionStore, ProcessTaskDialogStore],
  templateUrl: './production-process-detail.page.html',
  styleUrl: './production-process-detail.page.scss',
})
export class ProductionProcessDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly actions = inject(ProcessActions);
  protected readonly detail = inject(ProcessDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly task = inject(ProcessTaskDialogStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  private readonly versionParam = this.route.snapshot.paramMap.get('versionNo');
  /** Số phiên bản đang xem; `null` ở trang bản đang soạn. */
  protected readonly versionNo = this.versionParam === null ? null : Number(this.versionParam);
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PROCESS_STATUS_TAGS;
  protected readonly unpublishedTag = PROCESS_UNPUBLISHED_TAG;
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);

  protected readonly canCreate = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'create')),
  );
  protected readonly canUpdate = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'update')),
  );
  private readonly canDelete = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('production-processes', 'delete')),
  );

  protected readonly canPublish = computed(() => {
    const p = this.detail.item();
    return this.canCreate() && p !== null && (p.status !== 'active' || p.hasUnpublishedChanges);
  });

  protected readonly menuItems = computed<UiMenuItem[]>(() => {
    const p = this.detail.item();
    if (!p) return [];
    const t = (key: string): string =>
      this.translate.instant(`nongNghiep.productionProcesses.detail.action.${key}`) as string;
    const items: UiMenuItem[] = [];
    if (this.canUpdate() && p.status === 'active') items.push({ key: MENU_STOP, label: t('stop') });
    if (this.canCreate()) items.push({ key: MENU_DUPLICATE, label: t('duplicate') });
    if (this.canDelete()) {
      items.push({ key: MENU_DELETE, label: t('delete'), icon: 'delete', danger: true });
    }
    return items;
  });

  /** "Quy trình sản xuất" (về danh sách, giữ truy vấn) › tên › "Phiên bản n" (trang một phiên bản). */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const p = this.detail.item();
    if (!p) return [];
    const list: CoreBreadcrumbItem[] = [
      {
        label: this.translate.instant('nongNghiep.productionProcesses.title') as string,
        link: ROUTE,
        queryParamsHandling: 'preserve',
      },
    ];
    if (this.versionNo === null) return [...list, { label: p.name }];
    return [
      ...list,
      { label: p.name, link: `${ROUTE}/${p.id}` },
      {
        label: this.translate.instant('nongNghiep.productionProcesses.version.label', {
          n: this.versionNo,
        }) as string,
      },
    ];
  });

  protected readonly baseUnitText = computed(() => {
    const unit = this.detail.item()?.baseUnit ?? '';
    const key = `nongNghiep.chung.donVi.${unit}`;
    const text = this.translate.instant(key) as string;
    return text === key ? unit : text;
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.detail.load(this.id, this.versionNo);
    afterNextRender(() => this.header().focusTitle());
  }

  protected readonly reload = (): void => this.detail.retry();

  protected publish(): void {
    const p = this.detail.item();
    if (p) this.confirm.ask(this.actions.publish(p, this.reload));
  }

  protected onMenu(key: string): void {
    const p = this.detail.item();
    if (!p) return;
    if (key === MENU_STOP) this.confirm.ask(this.actions.stop(p, this.reload));
    else if (key === MENU_DUPLICATE) {
      this.actions.duplicate(p, (id) => void this.router.navigate([ROUTE, id, 'edit']));
    } else if (key === MENU_DELETE) {
      this.confirm.ask(
        this.actions.remove(p, () => {
          void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
        }),
      );
    }
  }

  /** Hộp công việc mẫu chỉ đọc: mở từ tên công việc trong cây. */
  protected openTask(path: TreePath): void {
    const tree = this.detail.item()?.tree;
    const node = tree ? getNode(tree, path) : null;
    if (!node) return;
    this.task.openFor(
      { mode: 'view', path },
      node,
      nodeNumber(path),
      this.baseUnitText(),
      () => undefined,
    );
  }
}
