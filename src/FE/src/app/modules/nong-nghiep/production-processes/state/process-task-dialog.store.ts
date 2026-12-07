import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  type FormControl,
  type FormGroup,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { PRICE_MATERIAL_SOURCES } from '../../shared/catalog/models/catalog-units';
import { CatalogLookupService } from '../../shared/catalog/services/catalog-lookup.service';
import type { CatalogParent } from '../../shared/models/catalog.model';
import { decimalPlaces, numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import { ruleErrorText } from '../../shared/state/form-rules';
import {
  PROCESS_MAX,
  type ProcessMaterial,
  type ProcessNode,
  type ProcessTask,
  TREE_LIMITS,
} from '../models/production-process.model';
import type { TreePath } from './process-tree';

/** Một dòng nguyên vật liệu của form: ô chọn vật tư (khoá ghép `<nhóm>:<id>`) và định mức. */
export type MaterialRow = FormGroup<{
  material: FormControl<string | null>;
  norm: FormControl<string>;
}>;

/** Kết quả [Xong]: tên công việc cộng nội dung — chưa gọi máy chủ, nơi dùng đưa vào cây của form. */
export interface TaskResult {
  readonly name: string;
  readonly task: ProcessTask;
}

/** Nơi hộp được mở: nút cha của công việc mới (Thêm) hay chính nút (Sửa, xem). */
export type TaskTarget =
  | { readonly mode: 'create'; readonly parentPath: TreePath }
  | { readonly mode: 'edit'; readonly path: TreePath }
  | { readonly mode: 'view'; readonly path: TreePath };

const MSG = {
  day: 'nongNghiep.productionProcesses.task.validation.dayInvalid',
  dayOrder: 'nongNghiep.productionProcesses.task.validation.dayOrder',
  norm: 'nongNghiep.productionProcesses.task.validation.normInvalid',
  materialRequired: 'nongNghiep.productionProcesses.task.validation.materialRequired',
  materialRepeated: 'nongNghiep.productionProcesses.task.validation.materialRepeated',
} as const;

const rule = (messageKey: string): { nnRule: { messageKey: string } } => ({
  nnRule: { messageKey },
});

/** "Ngày thứ N": số nguyên 1–3650; trống thì bỏ qua (bản nháp để trống được — card §4). */
const dayRule: ValidatorFn = (c) => {
  const raw = typeof c.value === 'string' ? c.value.trim() : '';
  if (raw === '') return null;
  const n = Number(raw);
  return /^\d+$/.test(raw) && n >= 1 && n <= PROCESS_MAX.dayMax ? null : rule(MSG.day);
};

/** Số ≥ 0, tối đa `places` chữ số lẻ; trống thì bỏ qua. */
function normRule(places: number): ValidatorFn {
  return (c) => {
    const raw = typeof c.value === 'string' ? c.value.trim() : '';
    if (raw === '') return null;
    const n = parseDecimal(raw);
    return n !== null && n >= 0 && decimalPlaces(raw) <= places ? null : rule(MSG.norm);
  };
}

const compose = (group: string, id: string): string => `${group}:${id}`;

function splitKey(key: string): { group: string; id: string } {
  const i = key.indexOf(':');
  return { group: key.slice(0, i), id: key.slice(i + 1) };
}

/**
 * Hộp công việc mẫu của trình dựng cấu trúc (spec màn 53, mục *Hộp công việc mẫu*): hai tab — Thông tin công việc và Danh
 * sách nguyên vật liệu. KHÔNG gọi máy chủ khi [Xong]: chỉ đưa kết quả cho nơi dùng (`done`), lưu cùng [Lưu nháp]. Hộp KHÔNG
 * chặn [Xong] vì tên hay ngày còn trống (bản nháp để trống được); chỉ chặn ngày ngoài 1–3650, ngày kết thúc nhỏ hơn ngày bắt
 * đầu, số âm, vật tư lặp. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProcessTaskDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly lookup = inject(CatalogLookupService);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.group({
    name: this.fb.control('', [Validators.maxLength(PROCESS_MAX.taskName)]),
    instruction: this.fb.control('', [Validators.maxLength(PROCESS_MAX.instruction)]),
    isRequired: this.fb.control(false),
    needsTechnicalCheck: this.fb.control(false),
    needsApproval: this.fb.control(false),
    startDay: this.fb.control('', [dayRule]),
    endDay: this.fb.control('', [dayRule, this.endAfterStart()]),
    laborCostType: this.fb.control('', [Validators.maxLength(PROCESS_MAX.laborCostType)]),
    laborNorm: this.fb.control('', [normRule(2)]),
    materials: this.fb.array<MaterialRow>([]),
  });

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _target = signal<TaskTarget | null>(null);
  readonly target = this._target.asReadonly();
  /** Số thứ tự của nút ("1.2.3") để nêu trong tiêu đề khi Sửa/xem; Thêm thì chữ của nút mới. */
  private readonly _number = signal('');
  readonly number = this._number.asReadonly();
  private readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
  private readonly _confirmDiscard = signal(false);
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  private readonly _failedSubmits = signal(0);
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _tab = signal<'info' | 'materials'>('info');
  readonly tab = this._tab.asReadonly();
  private readonly _version = signal(0);

  private readonly materialSource = signal<readonly CatalogParent[]>([]);
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private materialsRequested = false;
  /** Vật tư của dòng đã có (kể cả đã ngừng hoạt động hay chưa nạp được danh sách): giữ tên, đơn vị để vẫn hiện được. */
  private readonly known = signal<ReadonlyMap<string, ProcessMaterial>>(new Map());

  private hooks: ((r: TaskResult) => void) | null = null;
  private readonly baseUnitText = signal('');

  readonly isView = computed(() => this._target()?.mode === 'view');
  readonly isEdit = computed(() => this._target()?.mode === 'edit');
  readonly baseUnit = this.baseUnitText.asReadonly();

  constructor() {
    this.form.controls.startDay.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.endDay.updateValueAndValidity({ emitEvent: false }));
    this.form.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this._version.update((v) => v + 1));
  }

  /** Ô ngày kết thúc phải sau hoặc bằng ngày bắt đầu khi có cả hai. */
  private endAfterStart(): ValidatorFn {
    return (c: AbstractControl) => {
      const start = parseDay(c.parent?.get('startDay')?.value);
      const end = parseDay(c.value);
      return start !== null && end !== null && end < start ? rule(MSG.dayOrder) : null;
    };
  }

  /** Mở hộp: Thêm (trống), Sửa (điền từ nút), xem (chỉ đọc). `baseUnit` là chữ đã dịch của đơn vị cơ sở của quy trình. */
  openFor(
    target: TaskTarget,
    node: ProcessNode | null,
    number: string,
    baseUnit: string,
    done: (r: TaskResult) => void,
  ): void {
    this._target.set(target);
    this._number.set(number);
    this.baseUnitText.set(baseUnit);
    this.hooks = done;
    this.populate(node);
    this._submitted.set(false);
    this._confirmDiscard.set(false);
    this._tab.set('info');
    this._open.set(true);
    if (target.mode !== 'view') this.loadMaterials();
    this.form.markAsPristine();
  }

  setTab(tab: string | undefined): void {
    if (tab === 'info' || tab === 'materials') this._tab.set(tab);
  }

  private populate(node: ProcessNode | null): void {
    const t = node?.task ?? null;
    this.form.controls.materials.clear({ emitEvent: false });
    const known = new Map<string, ProcessMaterial>();
    for (const m of t?.materials ?? []) {
      const key = compose(m.materialGroup, m.materialId);
      known.set(key, m);
      this.form.controls.materials.push(this.newRow(key, numberToInput(m.norm)), {
        emitEvent: false,
      });
    }
    this.known.set(known);
    this.form.reset(
      {
        name: node?.name ?? '',
        instruction: t?.instruction ?? '',
        isRequired: t?.isRequired ?? false,
        needsTechnicalCheck: t?.needsTechnicalCheck ?? false,
        needsApproval: t?.needsApproval ?? false,
        startDay: numberToInput(t?.startDay),
        endDay: numberToInput(t?.endDay),
        laborCostType: t?.laborCostType ?? '',
        laborNorm: numberToInput(t?.laborNorm),
      },
      { emitEvent: true },
    );
    this._isRecurring = t?.isRecurring ?? false;
  }

  /** Cờ "lặp theo chu kỳ" không có ô ở bản đầu (GĐ P2-Q19) nhưng được giữ nguyên khi sửa công việc đã có cờ. */
  private _isRecurring = false;

  private newRow(material: string | null, norm: string): MaterialRow {
    return this.fb.group({
      material: this.fb.control<string | null>(material, [
        (c: AbstractControl) =>
          c.value === null || c.value === '' ? rule(MSG.materialRequired) : null,
      ]),
      norm: this.fb.control(norm, [normRule(4)]),
    });
  }

  // ---- Dòng nguyên vật liệu ----
  readonly materialCount = computed(() => {
    this._version();
    return this.form.controls.materials.length;
  });
  readonly materialsFull = computed(() => this.materialCount() >= TREE_LIMITS.materials);

  addMaterial(): void {
    if (this.form.controls.materials.length >= TREE_LIMITS.materials) return;
    this.form.controls.materials.push(this.newRow(null, ''));
    this.form.markAsDirty();
  }

  removeMaterial(index: number): void {
    this.form.controls.materials.removeAt(index);
    this.form.markAsDirty();
  }

  /** Khoá ghép đang chọn ở các dòng khác — một vật tư không lặp giữa hai dòng. */
  private chosenElsewhere(index: number): ReadonlySet<string> {
    const chosen = new Set<string>();
    this.form.controls.materials.controls.forEach((row, i) => {
      const v = row.controls.material.value;
      if (i !== index && v) chosen.add(v);
    });
    return chosen;
  }

  private loadMaterials(): void {
    if (this.materialsRequested) return;
    this.materialsRequested = true;
    this._optionsLoading.set(true);
    this.lookup.materials().subscribe({
      next: (items) => {
        this.materialSource.set(items);
        this._optionsLoading.set(false);
      },
      error: () => {
        this.materialsRequested = false;
        this._optionsLoading.set(false);
      },
    });
  }

  private groupLabel(group: string): string {
    return this.translate.instant(
      `nongNghiep.productionProcesses.task.material.group.${GROUP_I18N[group] ?? group}`,
    ) as string;
  }

  /** Danh sách của ô vật tư ở dòng `index`: vật tư Hoạt động chưa chọn ở dòng khác, cộng vật tư của chính dòng này. */
  optionsFor(index: number): CoreComboboxOption[] {
    this._version();
    const own = this.form.controls.materials.at(index)?.controls.material.value ?? null;
    const taken = this.chosenElsewhere(index);
    const order = PRICE_MATERIAL_SOURCES.map((s) => s.group as string);
    const options: CoreComboboxOption[] = [];
    const known = this.known();
    const seen = new Set<string>();
    for (const m of this.materialSource()) {
      const group = m.materialGroup ?? '';
      const key = compose(group, m.id);
      seen.add(key);
      if (taken.has(key) || (!m.active && key !== own)) continue;
      options.push({
        key,
        label: m.name,
        ...(m.code ? { description: m.code } : {}),
        group: this.groupLabel(group),
      });
    }
    if (own !== null && own !== '' && !seen.has(own)) {
      const k = known.get(own);
      if (k) options.push({ key: own, label: k.name, group: this.groupLabel(k.materialGroup) });
    }
    return options.sort(
      (a, b) =>
        order.indexOf(splitKey(a.key).group) - order.indexOf(splitKey(b.key).group) ||
        a.label.localeCompare(b.label, 'vi'),
    );
  }

  /** Đơn vị tính của vật tư đang chọn ở dòng `index` (chữ đã dịch); "—" khi vật tư không có (hoạt chất). */
  unitOf(index: number): string {
    this._version();
    const key = this.form.controls.materials.at(index)?.controls.material.value ?? null;
    if (key === null || key === '') return '—';
    const hit = this.materialSource().find((m) => compose(m.materialGroup ?? '', m.id) === key);
    const unit = hit ? (hit.unit ?? null) : (this.known().get(key)?.unit ?? null);
    if (unit === null || unit === '') return '—';
    const k = `nongNghiep.chung.donVi.${unit}`;
    const text = this.translate.instant(k) as string;
    return text === k ? unit : text;
  }

  /** Dòng vật tư cho chế độ xem: tên, đơn vị (chữ đã dịch), định mức. */
  viewMaterials(): readonly {
    readonly name: string;
    readonly unit: string;
    readonly norm: string;
  }[] {
    return this.form.controls.materials.controls.map((row, i) => {
      const key = row.controls.material.value ?? '';
      return {
        name: this.known().get(key)?.name ?? '',
        unit: this.unitOf(i),
        norm: row.controls.norm.value === '' ? '—' : row.controls.norm.value,
      };
    });
  }

  // ---- Lỗi ----
  private text(control: AbstractControl): string | null {
    return ruleErrorText(control, this._submitted(), this.translate);
  }

  readonly errors = computed(() => {
    this._version();
    const c = this.form.controls;
    return {
      name: this.text(c.name),
      instruction: this.text(c.instruction),
      startDay: this.text(c.startDay),
      endDay: this.text(c.endDay),
      laborCostType: this.text(c.laborCostType),
      laborNorm: this.text(c.laborNorm),
    };
  });

  materialErrors(index: number): { material: string | null; norm: string | null } {
    this._version();
    const row = this.form.controls.materials.at(index);
    if (!row) return { material: null, norm: null };
    const repeated =
      row.controls.material.value !== null &&
      this.chosenElsewhere(index).has(row.controls.material.value);
    return {
      material:
        this.text(row.controls.material) ??
        (repeated ? (this.translate.instant(MSG.materialRepeated) as string) : null),
      norm: this.text(row.controls.norm),
    };
  }

  /** Số lỗi đang hiện ở mỗi tab — `count` của `Tabs`. */
  readonly tabErrors = computed(() => {
    const e = this.errors();
    this._version();
    const info = Object.values(e).filter((x) => x !== null).length;
    let materials = 0;
    this.form.controls.materials.controls.forEach((_, i) => {
      const m = this.materialErrors(i);
      if (m.material !== null) materials += 1;
      if (m.norm !== null) materials += 1;
    });
    return { info, materials };
  });

  // ---- Đóng, [Xong] ----
  /** Có vật tư lặp giữa hai dòng. */
  private hasRepeat(): boolean {
    const keys = this.form.controls.materials.controls
      .map((r) => r.controls.material.value)
      .filter((v): v is string => v !== null && v !== '');
    return new Set(keys).size !== keys.length;
  }

  submit(): void {
    if (this.isView()) return;
    this._submitted.set(true);
    this.form.updateValueAndValidity();
    this.form.controls.materials.controls.forEach((r) => r.markAllAsTouched());
    if (this.form.invalid || this.hasRepeat()) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      const info = Object.values(this.errors()).some((x) => x !== null);
      this._tab.set(info ? 'info' : 'materials');
      return;
    }
    const v = this.form.getRawValue();
    const result: TaskResult = {
      name: v.name.trim(),
      task: {
        instruction: v.instruction,
        isRequired: v.isRequired,
        needsTechnicalCheck: v.needsTechnicalCheck,
        needsApproval: v.needsApproval,
        isRecurring: this._isRecurring,
        startDay: parseDay(v.startDay),
        endDay: parseDay(v.endDay),
        laborCostType: v.laborCostType,
        laborNorm: parseDecimal(v.laborNorm),
        materials: v.materials.map((row) => this.toMaterial(row.material ?? '', row.norm)),
      },
    };
    this._open.set(false);
    this.form.markAsPristine();
    this.hooks?.(result);
  }

  private toMaterial(key: string, norm: string): ProcessMaterial {
    const { group, id } = splitKey(key);
    const source = this.materialSource().find((m) => compose(m.materialGroup ?? '', m.id) === key);
    const known = this.known().get(key);
    return {
      materialGroup: group,
      materialId: id,
      name: source?.name ?? known?.name ?? '',
      unit: source ? (source.unit ?? null) : (known?.unit ?? null),
      norm: parseDecimal(norm),
      active: source?.active ?? known?.active ?? true,
    };
  }

  /** [Huỷ], `Esc`, bấm đóng: có sửa thì hỏi bỏ thay đổi (K3); xem hay chưa sửa thì đóng ngay. */
  cancel(): void {
    if (this.form.dirty && !this.isView()) this._confirmDiscard.set(true);
    else this.close();
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.form.markAsPristine();
    this.close();
  }

  close(): void {
    this._open.set(false);
    this.hooks = null;
  }
}

const GROUP_I18N: Readonly<Record<string, string>> = {
  PESTICIDE: 'pesticide',
  FERTILIZER: 'fertilizer',
  EQUIPMENT: 'equipment',
  ACTIVE_INGREDIENT: 'activeIngredient',
  CROP_VARIETY: 'cropVariety',
};

function parseDay(raw: unknown): number | null {
  const t = typeof raw === 'string' ? raw.trim() : '';
  return /^\d+$/.test(t) ? Number(t) : null;
}
