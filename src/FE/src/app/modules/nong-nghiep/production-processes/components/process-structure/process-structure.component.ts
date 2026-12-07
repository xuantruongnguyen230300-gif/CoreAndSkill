import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreSegmented,
  type CoreSegmentedOption,
} from '../../../../../shared/components/segmented/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import type { NodeKind, ProcessTree, StructureLevels } from '../../models/production-process.model';
import {
  type TreeIssue,
  type TreePath,
  canAdd,
  countKinds,
  kindAt,
} from '../../state/process-tree';
import { ProcessNodeActionsComponent } from '../process-node-actions/process-node-actions.component';
import {
  type IssueLink,
  type NodeView,
  buildIssueLinks,
  buildNodeViews,
} from '../../state/process-tree-view';

/** Đích focus do store đặt (`ProcessFormStore.focus`): nút `key` và nút con trong hàng. */
export interface StructureFocus {
  readonly key: string;
  readonly action: 'primary' | 'up' | 'down' | 'add';
}

const LEVELS: readonly StructureLevels[] = [1, 2, 3];

/**
 * Trình dựng cấu trúc quy trình — spec màn 53, mục *Trình dựng cấu trúc* (bố cục ghép của màn, KHÔNG component Core): `<ol>`
 * lồng nhau (giai đoạn › công đoạn › công việc) kèm nút thu/mở (mẫu *disclosure*, không `role="tree"` vì hàng có ô nhập), nút
 * Lên/Xuống/Xoá, `Segmented` số cấp. Chế độ `readonly` là cây chỉ đọc của trang chi tiết và hộp xem trước thư viện (chữ thay ô
 * nhập, không nút ghi). Component dumb về nghiệp vụ: nhận cây bất biến và phát lệnh (`rename`, `move`, `remove`…) — store là chủ;
 * hộp xác nhận xoá, hộp đổi cấp, hộp công việc mẫu do trang mở. Ngân sách DOM (ADR-0146): nhánh thu gọn KHÔNG dựng, hàng công việc
 * gọn không ô nhập, không component nặng trong dòng.
 */
@Component({
  selector: 'app-process-structure',
  imports: [
    NgTemplateOutlet,
    ProcessNodeActionsComponent,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreSegmented,
    CoreTag,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-structure.component.html',
  styleUrl: './process-structure.component.scss',
})
export class ProcessStructureComponent {
  readonly tree = input.required<ProcessTree>();
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly collapsed = input<ReadonlySet<string>>(new Set());
  readonly issues = input<readonly TreeIssue[]>([]);
  readonly focus = input<StructureFocus | null>(null);
  /** Lời đọc lên (vùng `aria-live="polite"`): "Đã thêm giai đoạn 2", "Đã đưa … lên vị trí 1". */
  readonly announcement = input('');
  /** Bản xem trước thư viện không cần hàng điều khiển số cấp; chỉ đọc ở trang chi tiết cũng chỉ hiện "Số cấp" dạng chữ ở Descriptions. */
  readonly showLevels = input(true, { transform: booleanAttribute });
  readonly idPrefix = input('process-structure');
  /** Chế độ chỉ đọc: tên công việc là nút mở hộp xem (trang chi tiết); tắt ở bản xem trước thư viện (không có hộp). */
  readonly viewTasks = input(true, { transform: booleanAttribute });
  /** Chữ phụ theo `id` của nút công việc, đứng sau "Ngày 1 – 7" (chỉ đọc): kế hoạch sản xuất nêu "Ngày dự kiến 01/03 – 07/03" (spec màn 56). */
  readonly extraText = input<ReadonlyMap<string, string>>(new Map());

  readonly toggleNode = output<string>();
  readonly expandAll = output<void>();
  readonly collapseAll = output<void>();
  readonly rename = output<{ readonly path: TreePath; readonly name: string }>();
  readonly addContainer = output<TreePath>();
  readonly addTask = output<TreePath>();
  /** Mở hộp công việc mẫu của nút công việc (Sửa, hay xem khi `readonly`). */
  readonly openTask = output<TreePath>();
  readonly move = output<{ readonly path: TreePath; readonly delta: -1 | 1 }>();
  readonly remove = output<TreePath>();
  /** Người dùng chọn một số cấp ở `Segmented` — trang quyết đổi ngay hay hỏi. */
  readonly levelsRequested = output<StructureLevels>();
  readonly focusDone = output<void>();

  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  protected readonly limits = computed(() => ({
    stage: canAdd(this.tree(), 'stage'),
    phase: canAdd(this.tree(), 'phase'),
    task: canAdd(this.tree(), 'task'),
  }));

  protected readonly views = computed<readonly NodeView[]>(() =>
    buildNodeViews({
      tree: this.tree(),
      collapsed: this.collapsed(),
      issues: this.issues(),
      limits: this.limits(),
      t: (key, params) => this.t(key, params),
    }),
  );

  protected readonly issueLinks = computed<readonly IssueLink[]>(() =>
    buildIssueLinks(this.tree(), this.issues(), (key, params) => this.t(key, params)),
  );

  protected readonly taskTotal = computed(() => countKinds(this.tree().roots).tasks);

  /** Loại nút của tầng trên cùng và chữ của nút Thêm ở đầu khối (theo số cấp). */
  protected readonly topKind = computed<NodeKind>(() => kindAt(this.tree().levels, 0) ?? 'task');
  protected readonly topAddDisabled = computed(() => !this.limits()[this.topKind()]);
  protected readonly topAddKey = computed(
    () =>
      `nongNghiep.productionProcesses.structure.${
        { stage: 'addStage', phase: 'addPhase', task: 'addTask' }[this.topKind()]
      }`,
  );
  protected readonly topEmptyKey = computed(
    () =>
      `nongNghiep.productionProcesses.structure.${
        { stage: 'emptyStage', phase: 'emptyPhase', task: 'emptyTask' }[this.topKind()]
      }`,
  );

  protected readonly levelOptions = computed<CoreSegmentedOption<string>[]>(() =>
    LEVELS.map((n) => ({
      value: String(n),
      label: this.t(`nongNghiep.productionProcesses.structure.level${n}`),
    })),
  );
  /** Giá trị `Segmented` đang hiện — theo cây; đặt tạm sang giá trị người dùng bấm rồi trả về nếu trang không đổi cấp. */
  protected readonly shownLevel = signal('3');

  constructor() {
    effect(() => {
      const levels = String(this.tree().levels);
      untracked(() => this.shownLevel.set(levels));
    });
    effect(() => {
      const target = this.focus();
      if (target === null) return;
      afterNextRender(
        () => {
          this.focusTarget(target);
          this.focusDone.emit();
        },
        { injector: this.injector },
      );
    });
  }

  /** Trang đã huỷ đổi cấp (hộp xác nhận): `Segmented` về số cấp của cây. */
  resetLevels(): void {
    this.shownLevel.set(String(this.tree().levels));
  }

  protected selectLevel(value: string): void {
    this.shownLevel.set(value);
    const levels = Number(value) as StructureLevels;
    if (levels === this.tree().levels) return;
    this.levelsRequested.emit(levels);
  }

  protected listId(v: NodeView): string {
    return `${this.idPrefix()}-list-${v.pathKey.replaceAll('.', '-')}`;
  }

  protected nameChanged(v: NodeView, event: Event): void {
    this.rename.emit({ path: v.path, name: (event.target as HTMLInputElement).value });
  }

  protected addLabelKey(kind: NodeKind): string {
    return `nongNghiep.productionProcesses.structure.${
      { stage: 'addStage', phase: 'addPhase', task: 'addTask' }[kind]
    }`;
  }

  protected add(v: NodeView): void {
    if (v.addKind === null || v.addDisabled) return;
    if (v.addKind === 'task') this.addTask.emit(v.path);
    else this.addContainer.emit(v.path);
  }

  protected addTop(): void {
    if (this.topAddDisabled()) return;
    if (this.topKind() === 'task') this.addTask.emit([]);
    else this.addContainer.emit([]);
  }

  protected nameLabelKey(v: NodeView): string {
    return `nongNghiep.productionProcesses.structure.${v.kind === 'stage' ? 'stageName' : 'phaseName'}`;
  }

  /** Bấm một mục của `Alert`: đưa focus tới nút thiếu (ô tên, nút Sửa công việc, hay nút Thêm ở tầng trên cùng). */
  protected goTo(link: IssueLink): void {
    let selector = '[data-role="add-top"]';
    if (link.nodeKey !== null) {
      selector =
        link.field === 'branch'
          ? `[data-add-for="${link.nodeKey}"]`
          : `[data-node-key="${link.nodeKey}"] > .process-structure__row [data-role="primary"]`;
    }
    this.host.querySelector<HTMLElement>(selector)?.focus();
  }

  private focusTarget(target: StructureFocus): void {
    const selector =
      target.action === 'add'
        ? `[data-add-for="${target.key}"]`
        : `[data-node-key="${target.key}"] > .process-structure__row [data-role="${target.action}"]`;
    const el =
      this.host.querySelector<HTMLElement>(selector) ??
      (target.action === 'add'
        ? this.host.querySelector<HTMLElement>('[data-role="add-top"]')
        : null);
    el?.focus();
  }
}
