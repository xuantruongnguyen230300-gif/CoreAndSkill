import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, finalize, of, switchMap, tap } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { CatalogLookupService } from '../../shared/catalog/services/catalog-lookup.service';
import type { CatalogParent } from '../../shared/models/catalog.model';
import type { LookupItem } from '../../shared/models/lookup.model';
import { decimalPlaces, numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import { PRODUCTION_STANDARDS, standardLabelKey } from '../../shared/models/production-standards';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import {
  PROCESS_ERROR,
  PROCESS_MAX,
  type ProcessNode,
  type ProcessTree,
  type ProductionProcess,
  type StructureLevels,
} from '../models/production-process.model';
import { toProcessPayload } from '../services/production-processes.mapper';
import { ProductionProcessesService } from '../services/production-processes.service';
import {
  type TreeIssue,
  type TreePath,
  addNode,
  canAdd,
  emptyTree,
  getNode,
  hasContent,
  kindAt,
  moveNode,
  newNode,
  nodeNumber,
  pathKey,
  removeNode,
  treeIssues,
  updateNode,
} from './process-tree';
import type { TaskResult } from './process-task-dialog.store';

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';
const NO_ITEMS: readonly LookupItem[] = [];

/** `id` của các ô — bấm tin ở thanh chân là tới đúng ô. */
export const PROCESS_FIELD_ID = {
  name: 'process-form-name',
  cropSpeciesId: 'process-form-species',
  standard: 'process-form-standard',
  provinceCodes: 'process-form-regions',
  expectedYield: 'process-form-yield',
  yieldUnit: 'process-form-yield-unit',
} as const;

/**
 * Đích focus trong cây: `primary` là ô tên (giai đoạn, công đoạn) hay nút Sửa (công việc); `up`, `down` là nút đổi chỗ (giữ
 * focus ở nút vừa bấm dù DOM đã dời); `add` là nút Thêm cuối danh sách con của `key` (`root` — tầng trên cùng).
 */
export interface TreeFocus {
  readonly key: string;
  readonly action: 'primary' | 'up' | 'down' | 'add';
}

/** Kết quả một lần lưu: `created` — lần Lưu nháp đầu tiên (Thêm). */
export interface ProcessSaved {
  readonly id: string;
  readonly created: boolean;
}

/**
 * Form Thêm / Sửa quy trình (spec màn 53, mục *Form Thêm / Sửa quy trình và trình dựng cấu trúc*): chín ô cơ bản, cộng CÂY cấu
 * trúc giữ ở signal (không `FormArray` — cây tới 500 công việc, mỗi nút một control sẽ vượt ngân sách). Hai lệnh ghi:
 * [Lưu nháp] (`POST`/`PUT`, kiểm năm ô `*`, KHÔNG đòi cấu trúc đủ; ở lại trang) và [Xuất bản] (lưu rồi đọc lại lấy `version`
 * mới nhất, hỏi xác nhận, rồi `publish`; máy chủ trả MỌI chỗ thiếu một lượt). Cây là bất biến, mọi thao tác là hàm thuần ở
 * `process-tree.ts`; store chỉ giữ trạng thái (mở/thu từng nút, chỗ lỗi, lời đọc lên). Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProcessFormStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ProductionProcessesService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly catalog = inject(CatalogLookupService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.group({
    name: this.fb.control('', [textRequired, Validators.maxLength(PROCESS_MAX.name)]),
    field: this.fb.control('CROP'),
    cropSpeciesId: this.fb.control<string | null>(null, [Validators.required]),
    cropVarietyId: this.fb.control<string | null>(null),
    standard: this.fb.control<string | null>(null, [Validators.required]),
    provinceCodes: this.fb.control<string[]>([], [Validators.required]),
    expectedYield: this.fb.control('', [this.yieldRule()]),
    yieldUnit: this.fb.control<string | null>(null, [this.yieldUnitRule()]),
    requireTaskApproval: this.fb.control(false),
    description: this.fb.control('', [Validators.maxLength(PROCESS_MAX.description)]),
  });

  // ---- Cây ----
  private readonly _tree = signal<ProcessTree>(emptyTree(3));
  readonly tree = this._tree.asReadonly();
  private readonly _issues = signal<readonly TreeIssue[]>([]);
  /** Chỗ lỗi của cây do máy chủ trả; mất khi cây đổi cấu trúc (đường đi cũ không còn đúng). */
  readonly issues = this._issues.asReadonly();
  private readonly _collapsed = signal<ReadonlySet<string>>(new Set());
  /** Khoá các nút ĐANG THU GỌN (nhánh con không có trong DOM). */
  readonly collapsed = this._collapsed.asReadonly();
  private readonly _announcement = signal('');
  readonly announcement = this._announcement.asReadonly();
  private readonly _focus = signal<TreeFocus | null>(null);
  /** Nơi đưa focus sau lần vẽ kế tiếp: nút vừa thêm, vừa dời, nút kế sau khi xoá. */
  readonly focus = this._focus.asReadonly();

  // ---- Trạng thái chung ----
  private readonly _id = signal<string | null>(null);
  private readonly _editing = signal<ProductionProcess | null>(null);
  readonly editing = this._editing.asReadonly();
  readonly isEdit = computed(() => this._id() !== null);
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<{ readonly message: string | null } | null>(null);
  readonly loadError = this._loadError.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _publishing = signal(false);
  readonly publishing = this._publishing.asReadonly();
  private readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
  private readonly _failedSubmits = signal(0);
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Lỗi không gắn được vào ô nào (409, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản đang soạn đã cũ (409): lưu vô ích, nên các nút ghi vô hiệu; người dùng bấm Tải lại. */
  readonly stale = this._stale.asReadonly();
  private readonly _treeDirty = signal(false);
  private readonly version = signal(0);
  /** Hộp xác nhận xuất bản đang mở (sau khi đã lưu). */
  private readonly _confirmPublish = signal(false);
  readonly confirmPublish = this._confirmPublish.asReadonly();

  // ---- Danh mục cho các ô ----
  private readonly species = signal<readonly CatalogParent[]>([]);
  private readonly varieties = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private readonly speciesId = signal<string | null>(null);
  readonly varietiesDisabled = computed(() => this.speciesId() === null);
  private readonly provinceCodes = signal<readonly string[]>([]);

  readonly provinceOptions = computed<CoreComboboxOption[]>(() =>
    this.units.provinces().map((p) => ({ key: p.code, label: p.name })),
  );
  readonly allProvincesChecked = computed(
    () =>
      this.provinceOptions().length > 0 &&
      this.provinceCodes().length === this.provinceOptions().length,
  );
  readonly someProvincesChecked = computed(
    () => this.provinceCodes().length > 0 && !this.allProvincesChecked(),
  );
  readonly provinceCount = computed(() => this.provinceCodes().length);

  readonly standardOptions = computed<CoreComboboxOption[]>(() =>
    PRODUCTION_STANDARDS.map((code) => ({
      key: code,
      label: this.translate.instant(standardLabelKey(code)) as string,
    })),
  );
  readonly speciesOptions = computed<CoreComboboxOption[]>(() => {
    const own = this._editing();
    return lookupComboOptions({
      items: this.species().map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        active: s.active,
      })),
      activeOnly: true,
      withCode: false,
      keep: own
        ? { id: own.cropSpeciesId, label: own.cropSpeciesName, active: own.cropSpeciesIsActive }
        : null,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });
  readonly varietyOptions = computed<CoreComboboxOption[]>(() => {
    const own = this._editing();
    const keep =
      own?.cropVarietyId && own.cropSpeciesId === this.speciesId()
        ? {
            id: own.cropVarietyId,
            label: own.cropVarietyName ?? '',
            active: own.cropVarietyIsActive ?? true,
          }
        : null;
    return lookupComboOptions({
      items: this.varieties(),
      activeOnly: true,
      withCode: false,
      keep,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });
  /** Đơn vị cơ sở của loài đang chọn (mã) — "—" khi chưa chọn loài hay danh mục chưa nạp. Máy chủ lấy lại lúc lưu. */
  readonly baseUnit = computed<string | null>(() => {
    const id = this.speciesId();
    if (id === null) return null;
    return (
      this.species().find((s) => s.id === id)?.baseUnit ??
      (this._editing()?.cropSpeciesId === id ? (this._editing()?.baseUnit ?? null) : null)
    );
  });

  constructor() {
    const c = this.form.controls;
    c.cropSpeciesId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      this.speciesId.set(id);
      this.syncVarietyEnabled();
      // Chỉ NGƯỜI DÙNG đổi loài (`dirty`) mới xoá giống; `reset()` đặt cả hai cùng lúc (K7).
      if (c.cropSpeciesId.dirty && c.cropVarietyId.value !== null) c.cropVarietyId.setValue(null);
      this.loadVarieties(id);
    });
    c.provinceCodes.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((codes) => this.provinceCodes.set(codes));
    c.expectedYield.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => c.yieldUnit.updateValueAndValidity({ emitEvent: false }));
    this.form.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.version.update((v) => v + 1));
    this.syncVarietyEnabled();
  }

  // ---- Luật ô ----
  private yieldRule(): (c: AbstractControl) => { nnRule: { messageKey: string } } | null {
    return (c) => {
      const raw = typeof c.value === 'string' ? c.value.trim() : '';
      if (raw === '') return null;
      const n = parseDecimal(raw);
      return n !== null && n >= 0 && n <= 999_999_999.99 && decimalPlaces(raw) <= 2
        ? null
        : { nnRule: { messageKey: 'nongNghiep.productionProcesses.validation.yieldInvalid' } };
    };
  }

  /** Đơn vị tính bắt buộc khi có sản lượng dự kiến (card §4, `CH-TB-04`). */
  private yieldUnitRule(): (c: AbstractControl) => { nnRule: { messageKey: string } } | null {
    return (c) => {
      const yieldRaw = c.parent?.get('expectedYield')?.value;
      const has = typeof yieldRaw === 'string' && yieldRaw.trim() !== '';
      return has && (c.value === null || c.value === '')
        ? {
            nnRule: {
              messageKey: 'nongNghiep.productionProcesses.validation.yieldUnitRequired',
            },
          }
        : null;
    };
  }

  // ---- Mở trang ----
  init(id: string | null): void {
    this._id.set(id);
    this.units.loadProvinces();
    this.loadSpecies();
    if (id === null) this.begin(null);
    else this.loadRecord(id);
  }

  reload(): void {
    const id = this._id();
    if (id !== null) this.loadRecord(id);
  }

  private loadRecord(id: string): void {
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(false);
    this._stale.set(false);
    this._error.set(null);
    this.service
      .get(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (p) => this.begin(p),
        error: (err: unknown) => this.loadFailed(err),
      });
  }

  private loadFailed(err: unknown): void {
    if (err instanceof ApiFailureError && err.body?.error.code === PROCESS_ERROR.notFound) {
      this._notFound.set(true);
    } else {
      this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
    }
  }

  /** Điền form và cây từ bản ghi (Sửa) hay đặt về trống (Thêm). Mở trang sửa: chỉ nút đầu mở, còn lại thu gọn (spec 53). */
  private begin(p: ProductionProcess | null): void {
    this._editing.set(p);
    this.form.reset({
      name: p?.name ?? '',
      field: 'CROP',
      cropSpeciesId: p?.cropSpeciesId ?? null,
      cropVarietyId: p?.cropVarietyId ?? null,
      standard: p?.standard ?? null,
      provinceCodes: p ? p.provinces.map((x) => x.code) : [],
      expectedYield: numberToInput(p?.expectedYield),
      yieldUnit: p?.yieldUnit ?? null,
      requireTaskApproval: p?.requireTaskApproval ?? false,
      description: p?.description ?? '',
    });
    this.speciesId.set(p?.cropSpeciesId ?? null);
    this.provinceCodes.set(p ? p.provinces.map((x) => x.code) : []);
    this.syncVarietyEnabled();
    this.loadVarieties(p?.cropSpeciesId ?? null);
    const tree = p?.tree ?? emptyTree(3);
    this._tree.set(tree);
    this._issues.set([]);
    this._collapsed.set(p === null ? new Set() : new Set(tree.roots.slice(1).map((n) => n.key)));
    this._treeDirty.set(false);
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this.form.markAsPristine();
  }

  /** `unsavedChangesGuard` hỏi "còn thay đổi chưa lưu" qua đây: ô cơ bản HOẶC cây đã đổi. */
  hasUnsavedChanges(): boolean {
    return (this.form.dirty || this._treeDirty()) && !this._notFound();
  }

  /** Bỏ cờ "cây đã đổi" (rời trang có chủ đích: [Huỷ] sau khi người dùng đồng ý bỏ thay đổi). */
  markTreeSaved(): void {
    this._treeDirty.set(false);
  }

  // ---- Tên của trang ----
  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.productionProcesses.form.titleEdit'
      : 'nongNghiep.productionProcesses.form.titleCreate';
  }

  // ---- Lỗi dưới ô ----
  readonly errors = computed(() => {
    this.version();
    const submitted = this._submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      name: text(c.name),
      cropSpeciesId: text(c.cropSpeciesId),
      standard: text(c.standard),
      provinceCodes: text(c.provinceCodes),
      expectedYield: text(c.expectedYield),
      yieldUnit: text(c.yieldUnit),
      description: text(c.description),
    };
  });

  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const k = (f: string): string => `nongNghiep.productionProcesses.form.field.${f}`;
    const basic = 'nongNghiep.productionProcesses.form.section.basic';
    const spec = (
      key: keyof typeof PROCESS_FIELD_ID,
      label: string,
      text: string | null,
    ): FormMessageSpec => ({
      id: `process-form-${key}`,
      sectionKey: basic,
      labelKey: label,
      target: PROCESS_FIELD_ID[key],
      text,
    });
    return buildFormMessages(
      [
        spec('name', k('name'), e.name),
        spec('cropSpeciesId', k('cropSpecies'), e.cropSpeciesId),
        spec('standard', k('standard'), e.standard),
        spec('provinceCodes', k('regions'), e.provinceCodes),
        spec('expectedYield', k('expectedYield'), e.expectedYield),
        spec('yieldUnit', k('yieldUnit'), e.yieldUnit),
      ],
      (key) => this.translate.instant(key) as string,
    );
  });

  // ---- Khu vực "Chọn tất cả" ----
  setAllProvinces(on: boolean): void {
    this.form.controls.provinceCodes.setValue(on ? this.provinceOptions().map((o) => o.key) : []);
    this.form.controls.provinceCodes.markAsDirty();
  }

  // ---- Cây: thao tác ----
  private text(key: string, params?: object): string {
    return this.translate.instant(
      `nongNghiep.productionProcesses.structure.${key}`,
      params,
    ) as string;
  }

  private kindLabel(kind: ProcessNode['kind']): string {
    return this.text(`kind.${kind}`);
  }

  private touchTree(tree: ProcessTree, resetIssues: boolean): void {
    this._tree.set(tree);
    this._treeDirty.set(true);
    if (resetIssues) this._issues.set([]);
    this.version.update((v) => v + 1);
  }

  /** Mở/thu một nút. */
  toggle(key: string): void {
    this._collapsed.update((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  expandAll(nodes: readonly ProcessNode[] = this._tree().roots): void {
    const open = new Set(this._collapsed());
    const walk = (list: readonly ProcessNode[]): void => {
      for (const n of list) {
        open.delete(n.key);
        walk(n.children);
      }
    };
    walk(nodes);
    this._collapsed.set(open);
  }

  collapseAll(): void {
    const closed = new Set<string>();
    const walk = (list: readonly ProcessNode[]): void => {
      for (const n of list) {
        if (n.children.length > 0) closed.add(n.key);
        walk(n.children);
      }
    };
    walk(this._tree().roots);
    this._collapsed.set(closed);
  }

  /** Còn thêm được nút loại `kind` ở tầng này không (giới hạn của card §4). */
  canAddKind(kind: ProcessNode['kind']): boolean {
    return canAdd(this._tree(), kind);
  }

  /**
   * Thêm nút giai đoạn/công đoạn dưới `parentPath` ([] là tầng trên cùng). Nút mới mở sẵn, focus vào ô tên. Công việc không
   * thêm bằng hàm này mà qua hộp công việc mẫu (`applyTask`).
   */
  addContainer(parentPath: TreePath): void {
    const tree = this._tree();
    const kind = kindAt(tree.levels, parentPath.length);
    if (kind === null || kind === 'task' || !canAdd(tree, kind)) return;
    const node = newNode(kind);
    const next = addNode(tree, parentPath, node);
    const parent = getNode(next, parentPath);
    const index = (parent ? parent.children.length : next.roots.length) - 1;
    this.touchTree(next, true);
    this.openAncestors(parentPath);
    this._focus.set({ key: node.key, action: 'primary' });
    this._announcement.set(
      this.text('announceAdded', {
        kind: this.kindLabel(kind),
        number: nodeNumber([...parentPath, index]),
      }),
    );
  }

  private openAncestors(path: TreePath): void {
    const open = new Set(this._collapsed());
    for (let i = 1; i <= path.length; i += 1) {
      const n = getNode(this._tree(), path.slice(0, i));
      if (n) open.delete(n.key);
    }
    this._collapsed.set(open);
  }

  rename(path: TreePath, name: string): void {
    const node = getNode(this._tree(), path);
    if (!node || node.name === name) return;
    this._tree.set(updateNode(this._tree(), path, { name }));
    this._treeDirty.set(true);
    // Chỉ lỗi "thiếu tên" của chính nút này hết khi nó được đặt tên; lỗi chỗ khác giữ nguyên.
    if (name.trim() !== '') {
      this._issues.update((list) =>
        list.filter((i) => !(i.field === 'name' && pathKey(i.path) === pathKey(path))),
      );
    }
  }

  /** Số nhánh con và công việc bên trong nút (để hỏi trước khi xoá). */
  descendants(path: TreePath): { phases: number; tasks: number } {
    const node = getNode(this._tree(), path);
    let phases = 0;
    let tasks = 0;
    const walk = (list: readonly ProcessNode[]): void => {
      for (const n of list) {
        if (n.kind === 'phase') phases += 1;
        else if (n.kind === 'task') tasks += 1;
        walk(n.children);
      }
    };
    if (node) walk(node.children);
    return { phases, tasks };
  }

  remove(path: TreePath): void {
    const tree = this._tree();
    const node = getNode(tree, path);
    if (!node) return;
    const kind = this.kindLabel(node.kind);
    const number = nodeNumber(path);
    const next = removeNode(tree, path);
    this.touchTree(next, true);
    this._announcement.set(this.text('announceRemoved', { kind, number }));
    // Focus vào nút kế (hay nút ở vị trí cũ), không còn thì nút cha — nơi dùng tìm theo khoá.
    const siblings = getNode(next, path.slice(0, -1))?.children ?? next.roots;
    const target = siblings[Math.min(path[path.length - 1], siblings.length - 1)];
    this._focus.set(
      target
        ? { key: target.key, action: 'primary' }
        : { key: getNode(next, path.slice(0, -1))?.key ?? 'root', action: 'add' },
    );
  }

  move(path: TreePath, delta: -1 | 1): void {
    const result = moveNode(this._tree(), path, delta);
    if (!result) return;
    const node = getNode(result.tree, result.path);
    this.touchTree(result.tree, true);
    this._focus.set(node ? { key: node.key, action: delta < 0 ? 'up' : 'down' } : null);
    const position = result.path[result.path.length - 1] + 1;
    this._announcement.set(
      this.text(delta < 0 ? 'announceMovedUp' : 'announceMovedDown', {
        name: node && node.name.trim() !== '' ? node.name : this.text('unnamed'),
        position,
      }),
    );
  }

  /** Trang đã đưa focus về `focus`: xoá để lần sau cùng nút vẫn kích hoạt được. */
  clearFocus(): void {
    this._focus.set(null);
  }

  /**
   * Kết quả [Xong] của hộp công việc mẫu: đưa vào cây (Thêm công việc dưới `parentPath`, hay Sửa nút ở `path`). Chưa gọi máy
   * chủ — lưu cùng [Lưu nháp].
   */
  applyTask(target: { parentPath: TreePath } | { path: TreePath }, result: TaskResult): void {
    const tree = this._tree();
    if ('path' in target) {
      this.touchTree(
        updateNode(tree, target.path, { name: result.name, task: result.task }),
        false,
      );
      const node = getNode(tree, target.path);
      // Đã sửa xong: lỗi của chính công việc này (thiếu tên, thiếu ngày) được đánh giá lại ở lần xuất bản kế.
      this._issues.update((list) => list.filter((i) => pathKey(i.path) !== pathKey(target.path)));
      this._focus.set(node ? { key: node.key, action: 'primary' } : null);
      return;
    }
    if (!canAdd(tree, 'task')) return;
    const node = {
      ...newNode('task'),
      name: result.name,
      task: result.task,
    };
    const next = addNode(tree, target.parentPath, node);
    this.touchTree(next, true);
    this.openAncestors(target.parentPath);
    const parent = getNode(next, target.parentPath);
    const index = (parent ? parent.children.length : next.roots.length) - 1;
    this._focus.set({ key: node.key, action: 'primary' });
    this._announcement.set(
      this.text('announceAdded', {
        kind: this.kindLabel('task'),
        number: nodeNumber([...target.parentPath, index]),
      }),
    );
  }

  /** Đổi số cấp: chưa có nội dung thì đổi ngay (`true`); có nội dung thì cần hỏi (`false`) — nơi dùng mở hộp rồi gọi `applyLevels`. */
  requestLevels(levels: StructureLevels): boolean {
    if (levels === this._tree().levels) return true;
    if (hasContent(this._tree())) return false;
    this.applyLevels(levels);
    return true;
  }

  /** Dựng lại cây trống ở số cấp mới (sau khi người dùng xác nhận mất nội dung). */
  applyLevels(levels: StructureLevels): void {
    this.touchTree(emptyTree(levels), true);
    this._collapsed.set(new Set());
  }

  // ---- Ghi ----
  private value(): Parameters<typeof toProcessPayload>[0] {
    const v = this.form.getRawValue();
    return {
      name: v.name,
      field: v.field,
      cropSpeciesId: v.cropSpeciesId ?? '',
      cropVarietyId: v.cropVarietyId,
      standard: v.standard ?? '',
      provinceCodes: v.provinceCodes,
      expectedYield: parseDecimal(v.expectedYield),
      yieldUnit: v.yieldUnit,
      requireTaskApproval: v.requireTaskApproval,
      description: v.description,
    };
  }

  /** Kiểm năm ô `*` (không kiểm cấu trúc). `true` khi hợp lệ; không thì đánh dấu lỗi và báo trang đưa focus về ô sai. */
  private validate(): boolean {
    this._submitted.set(true);
    this._error.set(null);
    this.form.updateValueAndValidity();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return false;
    }
    return true;
  }

  /** `POST` (Thêm) hay `PUT` (Sửa); trả id của bản ghi. */
  private persist(): Observable<string> {
    const editing = this._editing();
    if (editing) {
      return this.service
        .update(editing.id, toProcessPayload(this.value(), this._tree(), editing.version))
        .pipe(switchMap(() => of(editing.id)));
    }
    return this.service
      .create(toProcessPayload(this.value(), this._tree()))
      .pipe(switchMap((r) => of(r.id)));
  }

  /**
   * [Lưu nháp]: không hợp lệ thì không gửi; xong thì đọc lại bản đang soạn (lấy `version`, `Tổng số ngày`, số ngày từng giai
   * đoạn do máy chủ tính) và ở lại trang. `done` báo nơi dùng (Thêm lần đầu thì đổi địa chỉ sang `/:id/edit`).
   */
  saveDraft(done: (saved: ProcessSaved) => void): void {
    if (this._saving() || this._publishing() || this._loading() || this._stale()) return;
    if (!this.validate()) return;
    this._saving.set(true);
    const created = this._editing() === null;
    this.persist()
      .pipe(
        switchMap((id) => this.service.get(id)),
        finalize(() => this._saving.set(false)),
      )
      .subscribe({
        next: (p) => {
          this.toast.thanhCong(
            this.translate.instant('nongNghiep.productionProcesses.toast.draftSaved', {
              name: p.name,
            }) as string,
          );
          this._id.set(p.id);
          this.begin(p);
          done({ id: p.id, created });
        },
        error: (err: unknown) => this.fail(err),
      });
  }

  /**
   * [Xuất bản], bước 1: lưu bản đang soạn rồi đọc lại lấy `version` mới nhất; xong thì mở hộp xác nhận (mức `ask`). Bước 2 là
   * `publish()` khi người dùng xác nhận.
   */
  startPublish(): void {
    if (this._saving() || this._publishing() || this._loading() || this._stale()) return;
    if (!this.validate()) return;
    this._publishing.set(true);
    this.persist()
      .pipe(
        switchMap((id) => this.service.get(id)),
        tap((p) => {
          this._id.set(p.id);
          this.begin(p);
        }),
        finalize(() => this._publishing.set(false)),
      )
      .subscribe({
        next: () => this._confirmPublish.set(true),
        error: (err: unknown) => this.fail(err),
      });
  }

  cancelPublish(): void {
    this._confirmPublish.set(false);
  }

  private readonly _publishError = signal<string | null>(null);
  /** Lỗi trong hộp xác nhận xuất bản không gắn được vào nút nào (mất kết nối, 409, `NOTHING_TO_PUBLISH`). */
  readonly publishError = this._publishError.asReadonly();

  /** [Xuất bản], bước 2: gọi `publish`. Thiếu nội dung → hộp đóng, chỗ thiếu lên cây; xong → `done(id)`. */
  publish(done: (id: string) => void): void {
    const p = this._editing();
    if (!p || this._publishing()) return;
    this._publishing.set(true);
    this._publishError.set(null);
    this.service
      .publish(p.id, p.version)
      .pipe(finalize(() => this._publishing.set(false)))
      .subscribe({
        next: () => {
          this._confirmPublish.set(false);
          this.form.markAsPristine();
          this._treeDirty.set(false);
          this.toast.thanhCong(
            this.translate.instant('nongNghiep.productionProcesses.toast.published', {
              name: p.name,
            }) as string,
          );
          done(p.id);
        },
        error: (err: unknown) => this.publishFailed(err),
      });
  }

  private publishFailed(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._publishError.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    const issues = treeIssues(err.body?.error.fieldErrors);
    if (issues.length > 0) {
      // Thiếu nội dung: bản đang soạn ĐÃ được lưu; đóng hộp, chỗ thiếu lên cây, nhánh chứa lỗi tự mở.
      this._confirmPublish.set(false);
      this.setIssues(issues);
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    if (code === CONFLICT) {
      this._confirmPublish.set(false);
      this._stale.set(true);
      this._error.set(applyFormFailure(this.form, err, this.translate));
      return;
    }
    if (code === PROCESS_ERROR.nothingToPublish) {
      this._confirmPublish.set(false);
      this._error.set(dichLoiBatKy(this.translate, err));
      this._stale.set(true);
      return;
    }
    this._publishError.set(
      applyFormFailure(this.form, err, this.translate) ?? dichLoiBatKy(this.translate, err),
    );
  }

  private setIssues(issues: readonly TreeIssue[]): void {
    this._issues.set(issues);
    const open = new Set(this._collapsed());
    for (const issue of issues) {
      for (let i = 1; i <= issue.path.length; i += 1) {
        const n = getNode(this._tree(), issue.path.slice(0, i));
        if (n) open.delete(n.key);
      }
    }
    this._collapsed.set(open);
    this.version.update((v) => v + 1);
  }

  /** Lỗi của lệnh ghi: chỗ lỗi của cây xuống cây, lỗi ô xuống ô, phần còn lại lên khu lỗi chung; 409 làm bản ghi cũ. */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT) this._stale.set(true);
    if (code === PROCESS_ERROR.notFound) this._notFound.set(true);
    const issues = treeIssues(err.body?.error.fieldErrors);
    if (issues.length > 0) this.setIssues(issues);
    const rest = withoutTreeKeys(err);
    // Mọi lỗi đã xuống cây: không còn gì cho khu lỗi chung (câu của mã gốc sai khi không ô nào được đánh dấu).
    if (issues.length > 0 && Object.keys(rest.body?.error.fieldErrors ?? {}).length === 0) {
      this._error.set(null);
      return;
    }
    this._error.set(
      applyFormFailure(this.form, rest, this.translate, { [PROCESS_ERROR.nameTaken]: 'name' }),
    );
  }

  // ---- Danh mục ----
  private syncVarietyEnabled(): void {
    const variety = this.form.controls.cropVarietyId;
    if (this.speciesId() === null) {
      if (variety.enabled) variety.disable({ emitEvent: false });
    } else if (variety.disabled) {
      variety.enable({ emitEvent: false });
    }
  }

  private loadSpecies(): void {
    this._optionsLoading.set(true);
    this.catalog
      .cropSpecies()
      .pipe(catchError(() => of([] as readonly CatalogParent[])))
      .subscribe((items) => {
        this.species.set(items);
        this._optionsLoading.set(false);
      });
  }

  private loadVarieties(speciesId: string | null): void {
    if (speciesId === null) {
      this.varieties.set(NO_ITEMS);
      return;
    }
    this.lookups
      .items('crop-varieties', { cropSpeciesId: speciesId, isActive: 'true' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        if (this.speciesId() === speciesId) this.varieties.set(items);
      });
  }
}

/**
 * Bỏ các khoá của cây (`Stages[0]…`) khỏi `fieldErrors` trước khi đưa cho `applyFormFailure`: chúng đã xuống cây, và không
 * khớp control nào nên nếu giữ thì `applyFormFailure` lại nêu từng mã ở khu lỗi chung.
 */
function withoutTreeKeys(err: ApiFailureError): ApiFailureError {
  const body = err.body;
  const fieldErrors = body?.error.fieldErrors;
  if (!body || !fieldErrors) return err;
  const kept = Object.fromEntries(
    Object.entries(fieldErrors).filter(([key]) => !/^(Stages|Steps|Tasks)\b/.test(key)),
  );
  return new ApiFailureError({ ...body, error: { ...body.error, fieldErrors: kept } }, err.status);
}
