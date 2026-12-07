import { computed, signal } from '@angular/core';
import type {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
} from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { PRICE_MATERIAL_SOURCES } from '../../shared/catalog/models/catalog-units';
import { CatalogLookupService } from '../../shared/catalog/services/catalog-lookup.service';
import type { CatalogParent } from '../../shared/models/catalog.model';
import { numberToInput } from '../../shared/models/production-numbers';
import { decimalRule, ruleErrorText } from '../../shared/state/form-rules';
import { TASK_MAX_MATERIALS, type TaskMaterial } from '../models/task.model';

/** Một dòng nguyên vật liệu của form: ô chọn vật tư (khoá ghép `<nhóm>:<id>`) và định mức. */
export type TaskMaterialRow = FormGroup<{
  material: FormControl<string | null>;
  norm: FormControl<string>;
}>;

const MSG = {
  norm: 'nongNghiep.tasks.form.validation.normInvalid',
  materialRequired: 'nongNghiep.tasks.form.validation.materialRequired',
  materialRepeated: 'nongNghiep.tasks.form.validation.materialRepeated',
} as const;

const GROUP_I18N: Readonly<Record<string, string>> = {
  PESTICIDE: 'pesticide',
  FERTILIZER: 'fertilizer',
  EQUIPMENT: 'equipment',
  ACTIVE_INGREDIENT: 'activeIngredient',
  CROP_VARIETY: 'cropVariety',
};

const compose = (group: string, id: string): string => `${group}:${id}`;

/** Tách khoá ghép `<nhóm>:<id>`; `id` là uuid nên không chứa dấu hai chấm. */
export function splitMaterialKey(key: string): { readonly group: string; readonly id: string } {
  const i = key.indexOf(':');
  return { group: key.slice(0, i), id: key.slice(i + 1) };
}

/**
 * Các dòng nguyên vật liệu của hộp công việc phát sinh (spec màn 57, tab *Danh sách nguyên vật liệu*): mảng dòng của form, nguồn ô
 * chọn năm nhóm vật tư của Ngân hàng giá (cùng nguồn với công việc mẫu của quy trình), đơn vị tính chỉ đọc theo vật tư. Không bắt
 * buộc dòng nào (`CV-AC-04.8`); vật tư không lặp giữa hai dòng; định mức ≥ 0, tối đa 4 chữ số thập phân. Lớp thường, không DI:
 * store của hộp tự `new`, truyền `touch` để lỗi tính lại khi form đổi.
 */
export class TaskMaterialRows {
  readonly rows: FormArray<TaskMaterialRow>;
  private readonly source = signal<readonly CatalogParent[]>([]);
  private readonly known = signal<ReadonlyMap<string, TaskMaterial>>(new Map());
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private requested = false;

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly lookup: CatalogLookupService,
    private readonly translate: TranslateService,
    /** Tín hiệu tăng mỗi khi form đổi — để các hàm tính lỗi, tuỳ chọn, đơn vị tính lại. */
    private readonly version: () => number,
    private readonly submitted: () => boolean,
  ) {
    this.rows = fb.array<TaskMaterialRow>([]);
  }

  readonly full = computed(() => this.count() >= TASK_MAX_MATERIALS);
  /** Số dòng — đọc kèm `version` để theo form. */
  count(): number {
    this.version();
    return this.rows.length;
  }

  private newRow(material: string | null, norm: string): TaskMaterialRow {
    return this.fb.group({
      material: this.fb.control<string | null>(material, [
        (c: AbstractControl) =>
          c.value === null || c.value === ''
            ? { nnRule: { messageKey: MSG.materialRequired } }
            : null,
      ]),
      norm: this.fb.control(norm, [
        decimalRule({ messageKey: MSG.norm, required: false, min: 0, maxPlaces: 4 }),
      ]),
    });
  }

  /** Nạp dòng từ công việc đang sửa (hay xoá hết khi Thêm). */
  populate(materials: readonly TaskMaterial[]): void {
    this.rows.clear({ emitEvent: false });
    const known = new Map<string, TaskMaterial>();
    for (const m of materials) {
      const key = compose(m.materialGroup, m.materialId);
      known.set(key, m);
      this.rows.push(this.newRow(key, numberToInput(m.norm)), { emitEvent: false });
    }
    this.known.set(known);
  }

  add(): void {
    if (this.rows.length >= TASK_MAX_MATERIALS) return;
    this.rows.push(this.newRow(null, ''));
    this.rows.markAsDirty();
  }

  remove(index: number): void {
    this.rows.removeAt(index);
    this.rows.markAsDirty();
  }

  /** Nạp nguồn ô chọn một lần (mở hộp lần đầu); lỗi thì lần mở sau thử lại. */
  load(): void {
    if (this.requested) return;
    this.requested = true;
    this._loading.set(true);
    this.lookup.materials().subscribe({
      next: (items) => {
        this.source.set(items);
        this._loading.set(false);
      },
      error: () => {
        this.requested = false;
        this._loading.set(false);
      },
    });
  }

  private chosenElsewhere(index: number): ReadonlySet<string> {
    const chosen = new Set<string>();
    this.rows.controls.forEach((row, i) => {
      const v = row.controls.material.value;
      if (i !== index && v) chosen.add(v);
    });
    return chosen;
  }

  private groupLabel(group: string): string {
    return this.translate.instant(
      `nongNghiep.productionProcesses.task.material.group.${GROUP_I18N[group] ?? group}`,
    ) as string;
  }

  /** Ô vật tư của dòng `index`: vật tư Hoạt động chưa chọn ở dòng khác, cộng vật tư của chính dòng này. */
  optionsFor(index: number): CoreComboboxOption[] {
    this.version();
    const own = this.rows.at(index)?.controls.material.value ?? null;
    const taken = this.chosenElsewhere(index);
    const order = PRICE_MATERIAL_SOURCES.map((s) => s.group as string);
    const options: CoreComboboxOption[] = [];
    const seen = new Set<string>();
    for (const m of this.source()) {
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
      const k = this.known().get(own);
      if (k)
        options.push({ key: own, label: k.materialName, group: this.groupLabel(k.materialGroup) });
    }
    return options.sort(
      (a, b) =>
        order.indexOf(splitMaterialKey(a.key).group) -
          order.indexOf(splitMaterialKey(b.key).group) || a.label.localeCompare(b.label, 'vi'),
    );
  }

  /** Đơn vị tính của vật tư đã chọn ở dòng `index` (chữ đã dịch); "—" khi vật tư không có (hoạt chất). */
  unitOf(index: number): string {
    this.version();
    const key = this.rows.at(index)?.controls.material.value ?? null;
    if (key === null || key === '') return '—';
    const hit = this.source().find((m) => compose(m.materialGroup ?? '', m.id) === key);
    const unit = hit ? (hit.unit ?? '') : (this.known().get(key)?.unit ?? '');
    if (unit === '') return '—';
    const k = `nongNghiep.chung.donVi.${unit}`;
    const text = this.translate.instant(k) as string;
    return text === k ? unit : text;
  }

  errors(index: number): { material: string | null; norm: string | null } {
    this.version();
    const row = this.rows.at(index);
    if (!row) return { material: null, norm: null };
    const key = row.controls.material.value;
    const repeated = key !== null && key !== '' && this.chosenElsewhere(index).has(key);
    return {
      material:
        ruleErrorText(row.controls.material, this.submitted(), this.translate) ??
        (repeated ? (this.translate.instant(MSG.materialRepeated) as string) : null),
      norm: ruleErrorText(row.controls.norm, this.submitted(), this.translate),
    };
  }

  /** Số lỗi đang hiện ở tab vật tư — `count` của tab. */
  errorCount(): number {
    this.version();
    let n = 0;
    this.rows.controls.forEach((_, i) => {
      const e = this.errors(i);
      if (e.material !== null) n += 1;
      if (e.norm !== null) n += 1;
    });
    return n;
  }

  /** Có vật tư lặp giữa hai dòng (chặn gửi, máy chủ cũng từ chối `DUPLICATE_ITEMS`). */
  hasRepeat(): boolean {
    const keys = this.rows.controls
      .map((r) => r.controls.material.value)
      .filter((v): v is string => v !== null && v !== '');
    return new Set(keys).size !== keys.length;
  }

  /** Giá trị đã đọc xong cho thân lệnh: bỏ dòng chưa chọn vật tư, định mức trống là 0. */
  values(): { group: string; id: string; norm: number }[] {
    return this.rows.getRawValue().flatMap((row) => {
      if (row.material === null || row.material === '') return [];
      const { group, id } = splitMaterialKey(row.material);
      const n = Number(row.norm.trim().replace(',', '.'));
      return [{ group, id, norm: row.norm.trim() === '' || Number.isNaN(n) ? 0 : n }];
    });
  }
}
