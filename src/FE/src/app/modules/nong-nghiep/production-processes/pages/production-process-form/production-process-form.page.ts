import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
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
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { PROCESS_STATUS_TAGS, PROCESS_UNPUBLISHED_TAG } from '../../../shared/models/status-tags';
import { ProcessBasicFieldsComponent } from '../../components/process-basic-fields/process-basic-fields.component';
import { ProcessStructureComponent } from '../../components/process-structure/process-structure.component';
import { ProcessTaskDialogComponent } from '../../components/process-task-dialog/process-task-dialog.component';
import type { StructureLevels } from '../../models/production-process.model';
import { ProcessTaskDialogStore } from '../../state/process-task-dialog.store';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { PROCESS_FIELD_ID, ProcessFormStore } from '../../state/process-form.store';
import { type TreePath, countKinds, getNode, nodeNumber } from '../../state/process-tree';

const ROUTE = nongNghiepRoute('production-processes');

/** Hộp xác nhận đang mở của trình dựng: đổi cấp (mất nội dung) hay xoá nút có nhánh con. */
type StructureConfirm =
  | { readonly kind: 'levels'; readonly levels: StructureLevels }
  | {
      readonly kind: 'remove';
      readonly path: TreePath;
      readonly label: string;
      readonly number: string;
      readonly phases: number;
      readonly tasks: number;
    };

/**
 * Trang Thêm / Sửa quy trình — `Design/Screens/53-nong-nghiep-quy-trinh-san-xuat.md`, mục *Form Thêm / Sửa quy trình và trình
 * dựng cấu trúc*. Một trang cho `new` và `:id/edit`; `ObjectPage` thanh neo, hai phần (Thông tin cơ bản, Cấu trúc quy trình);
 * thanh chân dính đáy: [Huỷ] · [Lưu nháp] · [Xuất bản]. [Lưu nháp] ở lại trang; [Xuất bản] lưu rồi hỏi xác nhận rồi về chi tiết.
 * Rời trang khi còn thay đổi chưa lưu: `unsavedChangesGuard` hỏi; riêng [Huỷ] hỏi bằng hộp `chung.roiBieuMau.*`.
 */
@Component({
  selector: 'app-production-process-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    ProcessBasicFieldsComponent,
    ProcessStructureComponent,
    ProcessTaskDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ProcessFormStore, ProcessTaskDialogStore],
  templateUrl: './production-process-form.page.html',
  styleUrl: './production-process-form.page.scss',
})
export class ProductionProcessFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(ProcessFormStore);
  protected readonly task = inject(ProcessTaskDialogStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');

  protected readonly listRoute = ROUTE;
  protected readonly statusTags = PROCESS_STATUS_TAGS;
  protected readonly unpublishedTag = PROCESS_UNPUBLISHED_TAG;
  protected readonly structure = viewChild(ProcessStructureComponent);

  /** Về danh sách (giữ truy vấn) — breadcrumb đầu và nút quay lại. */
  protected readonly backLink = [ROUTE];

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const p = this.store.editing();
    return [
      {
        label: this.translate.instant('nongNghiep.productionProcesses.title') as string,
        link: ROUTE,
        queryParamsHandling: 'preserve',
      },
      {
        label: p
          ? p.name
          : (this.translate.instant('nongNghiep.productionProcesses.form.titleCreate') as string),
      },
    ];
  });

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  /** Trạng thái hiện trong `corePageMeta`: "Bản nháp" khi thêm mới. */
  protected readonly status = computed(() => this.store.editing()?.status ?? 'draft');
  /** Alert "đang sửa bản đang soạn" — chỉ khi sửa quy trình Hoạt động hay Dừng hoạt động (QT-AC-05.3). */
  protected readonly showEditNotice = computed(() => {
    const p = this.store.editing();
    return p !== null && p.status !== 'draft';
  });
  /** [Xuất bản] không vẽ khi quy trình Hoạt động mà không có thay đổi chưa xuất bản (card §6 `NOTHING_TO_PUBLISH`). */
  protected readonly canPublish = computed(() => {
    const p = this.store.editing();
    return p === null || p.status !== 'active' || p.hasUnpublishedChanges;
  });
  protected readonly busy = computed(() => this.store.saving() || this.store.publishing());

  protected readonly baseUnitText = computed(() => {
    const unit = this.store.baseUnit();
    if (unit === null) return '';
    const key = `nongNghiep.chung.donVi.${unit}`;
    const text = this.translate.instant(key) as string;
    return text === key ? unit : text;
  });

  protected readonly pending = signal<StructureConfirm | null>(null);
  /** Chữ của hộp xác nhận đang mở của trình dựng: đổi cấp (mất nội dung) hay xoá nút có nhánh con. */
  protected readonly pendingTexts = computed(() => {
    const p = this.pending();
    if (p === null) return null;
    const t = (key: string, params?: object): string =>
      this.translate.instant(`nongNghiep.productionProcesses.structure.${key}`, params) as string;
    if (p.kind === 'levels') {
      return {
        title: t('levelChangeTitle', { levels: p.levels }),
        message: t('levelChangeMessage', this.levelCounts()),
        confirmLabel: t('levelChangeConfirm'),
        cancelLabel: t('levelChangeKeep'),
      };
    }
    return {
      title: t('removeTitle', { kind: p.label, number: p.number }),
      message:
        p.phases > 0
          ? t('removeMessage', { phases: p.phases, tasks: p.tasks })
          : t('removeMessageTasks', { tasks: p.tasks }),
      confirmLabel: t('removeAction'),
      cancelLabel: this.translate.instant('chung.huy') as string,
    };
  });
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô Tên một lần, khi form đã sẵn sàng.
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => {
          focusFieldOnOpen(PROCESS_FIELD_ID.name);
        },
        { injector: this.injector },
      );
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  // ---- Lưu, xuất bản, huỷ ----
  protected saveDraft(): void {
    this.store.saveDraft(({ id, created }) => {
      // Thêm lần đầu: địa chỉ đổi sang `/:id/edit` (thay lịch sử), form đã có bản ghi để Sửa tiếp.
      if (created) void this.router.navigate([ROUTE, id, 'edit'], { replaceUrl: true });
    });
  }

  protected startPublish(): void {
    this.store.startPublish();
  }

  protected publish(): void {
    this.store.publish((id) => void this.router.navigate([ROUTE, id]));
  }

  protected cancel(): void {
    if (this.busy()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave();
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.form.markAsPristine();
    this.store.markTreeSaved();
    this.leave();
  }

  private leave(): void {
    void this.router.navigate(this.backLink, { queryParamsHandling: 'preserve' });
  }

  // ---- Trình dựng ----
  protected onLevels(levels: StructureLevels): void {
    if (this.store.requestLevels(levels)) return;
    this.pending.set({ kind: 'levels', levels });
  }

  protected onRemove(path: TreePath): void {
    const node = getNode(this.store.tree(), path);
    if (!node) return;
    if (node.children.length === 0) {
      this.store.remove(path);
      return;
    }
    const d = this.store.descendants(path);
    this.pending.set({
      kind: 'remove',
      path,
      label: this.translate.instant(
        `nongNghiep.productionProcesses.structure.kind.${node.kind}`,
      ) as string,
      number: nodeNumber(path),
      phases: d.phases,
      tasks: d.tasks,
    });
  }

  protected confirmStructure(): void {
    const p = this.pending();
    this.pending.set(null);
    if (p?.kind === 'levels') this.store.applyLevels(p.levels);
    else if (p?.kind === 'remove') this.store.remove(p.path);
  }

  protected cancelStructure(): void {
    const p = this.pending();
    this.pending.set(null);
    if (p?.kind === 'levels') this.structure()?.resetLevels();
  }

  private levelCounts(): { stages: number; phases: number; tasks: number } {
    return countKinds(this.store.tree().roots);
  }

  protected addTask(parentPath: TreePath): void {
    const tree = this.store.tree();
    const parent = getNode(tree, parentPath);
    const count = parent ? parent.children.length : tree.roots.length;
    this.task.openFor(
      { mode: 'create', parentPath },
      null,
      nodeNumber([...parentPath, count]),
      this.baseUnitText(),
      (r) => this.store.applyTask({ parentPath }, r),
    );
  }

  protected openTask(path: TreePath): void {
    const node = getNode(this.store.tree(), path);
    if (!node) return;
    this.task.openFor({ mode: 'edit', path }, node, nodeNumber(path), this.baseUnitText(), (r) =>
      this.store.applyTask({ path }, r),
    );
  }
}
