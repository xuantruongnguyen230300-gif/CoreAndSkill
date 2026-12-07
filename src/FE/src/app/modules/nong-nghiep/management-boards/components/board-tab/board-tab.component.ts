import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  type DataGridColumn,
  type DataGridRowContext,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import type {
  ToolbarActionEvent,
  ToolbarConfig,
} from '../../../../../shared/components/toolbar/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { BOARD_ERROR, type BoardMember } from '../../models/management-board.model';
import { ManagementBoardsService } from '../../services/management-boards.service';
import { BoardDialogStore } from '../../state/board-dialog.store';
import { BoardDialogComponent } from '../board-dialog/board-dialog.component';

const ACTION_ADD = 'add';
const k = (path: string): string => `nongNghiep.managementBoards.${path}`;

const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'householdName',
    labelKey: k('column.member'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '16rem',
  },
  { key: 'roleType', labelKey: k('column.roleType'), sortable: true, width: '14rem' },
  { key: 'roleName', labelKey: k('column.roleName'), sortable: true, width: '14rem' },
];

const FILTERS = [{ key: 'roleName', labelKey: k('filter.roleName') }] as const;

/**
 * Tab *Ban quản lý* của chi tiết nhóm — `Design/Screens/49-nong-nghiep-nhom-san-xuat.md`, mục *Tab Ban quản lý*. Một dòng là
 * một nông hộ của nhóm cộng Loại vai trò, Vai trò (chữ tự do); lưới không `fill`, ô tìm theo tên thành viên, MỘT bộ lọc Vai
 * trò. Nút "Thêm thành viên" (`create`), `edit` (`update`), `delete` = gỡ (`delete`) — thiếu khoá thì KHÔNG vẽ; người liên kết
 * nông hộ chỉ đọc. Gỡ thành viên: nông hộ vẫn thuộc nhóm (BQL-AC-02.6). Lưới chỉ hiện dòng còn hiệu lực (BQL-BR-04).
 */
@Component({
  selector: 'app-board-tab',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CoreTooltip,
    BoardDialogComponent,
    ListFilterPanelComponent,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ConfirmActionStore, BoardDialogStore],
  templateUrl: './board-tab.component.html',
})
export class BoardTabComponent {
  /** Nhóm sản xuất của chi tiết đang mở. */
  readonly groupId = input.required<string>();

  private readonly service = inject(ManagementBoardsService);
  private readonly store = inject<ListStateStore<BoardMember>>(ListStateStore);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly dialog = inject(BoardDialogStore);

  protected readonly columns = COLUMNS;
  protected readonly filterPanelId = 'board-filter';

  protected readonly list = this.store.connect(
    (q) =>
      this.service.list({ ...q, filters: { ...q.filters, productionGroupId: this.groupId() } }),
    { rowKey: 'id' },
  );
  protected readonly rowKey = (m: BoardMember): string => m.id;

  private readonly readOnly = this.scope.scoped;
  protected readonly canCreate = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('management-boards', 'create')) && !this.readOnly(),
  );
  protected readonly canUpdate = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('management-boards', 'update')) && !this.readOnly(),
  );
  protected readonly canDelete = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('management-boards', 'delete')) && !this.readOnly(),
  );

  private readonly roleNames = signal<readonly string[]>([]);
  protected readonly filterOptions = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => ({
      roleName: this.roleNames().map((r) => ({ key: r, label: r })),
    }),
  );
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptions()[key] ?? [],
  );

  private readonly tplRowActions =
    viewChild.required<TemplateRef<DataGridRowContext<BoardMember>>>('tplRowActions');
  /** Chỉ có Xem thì lưới không nút hành động nào (BQL-AC-02.8). */
  protected readonly rowActions = computed(() =>
    this.canUpdate() || this.canDelete() ? this.tplRowActions() : null,
  );

  protected readonly toolbarConfig = computed<ToolbarConfig>(() => ({
    search: { placeholderKey: k('search.label') },
    filter: true,
    primary: { id: ACTION_ADD, labelKey: k('action.add'), icon: 'add', hidden: !this.canCreate() },
  }));

  protected readonly reload = (): void => this.list.reload({ keepPage: true });
  private readonly hooks = { saved: () => this.list.reload({ keepPage: true }) };

  protected openFilter(): void {
    this.filter.open();
    // Các vai trò đang có trong ban quản lý của nhóm (card §3, ngoài phân trang của lưới).
    this.service
      .roleNames(this.groupId())
      .pipe(catchError(() => of([] as readonly string[])))
      .subscribe((names) => this.roleNames.set(names));
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected onToolbar(e: ToolbarActionEvent): void {
    if (e.id === ACTION_ADD) this.dialog.openCreate(this.groupId(), this.hooks);
  }

  protected openAdd(): void {
    this.dialog.openCreate(this.groupId(), this.hooks);
  }

  protected openEdit(m: BoardMember): void {
    this.dialog.openEdit(m, this.hooks);
  }

  /** Gỡ thành viên: hộp `warning`, nông hộ vẫn thuộc nhóm (BQL-AC-02.6). */
  protected askRemove(m: BoardMember): void {
    const t = (key: string, params?: object): string =>
      this.translate.instant(k(key), params) as string;
    this.confirm.ask({
      severity: 'warning',
      title: t('remove.confirmTitle', { name: m.householdName }),
      message: t('remove.confirmMessage'),
      confirmLabel: t('remove.confirm'),
      run: () => this.service.delete(m.id),
      success: t('toast.removed', { name: m.householdName }),
      done: this.reload,
      notFoundCode: BOARD_ERROR.notFound,
    });
  }
}
