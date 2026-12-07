import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  type ValidationErrors,
  type ValidatorFn,
} from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import { fieldErrorText } from '../../../../../shared/forms/field-error-text';
import type { CatalogForm, CatalogRowGroup } from '../models/catalog-form.model';
import type {
  CatalogFieldDef,
  CatalogFormMode,
  CatalogFormValue,
  CatalogRowsDef,
  CatalogScalar,
  CatalogScreenDef,
} from '../models/catalog-screen.model';

/** Khoá lỗi của validator phía client; nội dung là khoá dịch cộng tham số. */
const RULE = 'catalogRule';

interface CatalogRule {
  readonly messageKey: string;
  /** Khoá nhãn của ô — ghép vào `{{tenTruong}}` (viết thường giữa câu). */
  readonly labelKey?: string;
  readonly max?: number;
  readonly code?: string;
}

const REQUIRED = 'nongNghiep.chung.validation.required';
const REQUIRED_SELECT = 'nongNghiep.chung.validation.requiredSelect';
const MAX_LENGTH = 'nongNghiep.chung.validation.maxLength';
const NON_NEGATIVE = 'nongNghiep.chung.validation.nonNegative';

function rule(r: CatalogRule): ValidationErrors {
  return { [RULE]: r };
}

function isBlank(v: unknown): boolean {
  if (Array.isArray(v)) return v.length === 0;
  return typeof v !== 'string' || v.trim() === '';
}

/** Validator của một ô theo định nghĩa: bắt buộc (chỉ khoảng trắng coi là trống), độ dài, số nguyên trong miền. */
function fieldValidators(field: CatalogFieldDef): ValidatorFn[] {
  const list: ValidatorFn[] = [];
  const requiredKey =
    field.type === 'select' || field.type === 'combobox' ? REQUIRED_SELECT : REQUIRED;
  if (field.required && field.type !== 'checkbox') {
    list.push((c) =>
      isBlank(c.value) ? rule({ messageKey: requiredKey, labelKey: field.labelKey }) : null,
    );
  }
  if (field.maxLength !== undefined) {
    const max = field.maxLength;
    list.push((c) =>
      typeof c.value === 'string' && c.value.length > max
        ? rule({ messageKey: MAX_LENGTH, max })
        : null,
    );
  }
  if (field.type === 'integer') {
    const max = field.max ?? Number.MAX_SAFE_INTEGER;
    list.push((c) => {
      const text = typeof c.value === 'string' ? c.value.trim() : '';
      if (text === '') return null;
      const n = Number(text);
      return /^\d+$/.test(text) && n <= max
        ? null
        : rule({ messageKey: field.invalidKey ?? NON_NEGATIVE });
    });
  }
  if (field.type === 'decimal') {
    const max = field.max ?? Number.MAX_SAFE_INTEGER;
    const decimals = field.decimals ?? 4;
    const pattern = new RegExp(String.raw`^\d+([.,]\d{1,${decimals}})?$`);
    list.push((c) => {
      const text = typeof c.value === 'string' ? c.value.trim() : '';
      if (text === '') return null;
      return pattern.test(text) && Number(text.replace(',', '.')) <= max
        ? null
        : rule({ messageKey: field.invalidKey ?? NON_NEGATIVE });
    });
  }
  return list;
}

/** Giá trị đầu của control theo kiểu ô: chữ rỗng, cờ `false`, hay mặc định của định nghĩa. */
function initialValue(
  field: CatalogFieldDef,
  given: CatalogScalar | undefined,
): string | boolean | string[] {
  if (field.type === 'checkbox') {
    return typeof given === 'boolean' ? given : field.defaultValue === true;
  }
  if (field.multiple) return Array.isArray(given) ? [...(given as readonly string[])] : [];
  if (given !== undefined && given !== null) return String(given);
  return typeof field.defaultValue === 'string' ? field.defaultValue : '';
}

/** Ô có hiện ở chế độ `mode` không. */
export function inMode(def: { readonly mode?: CatalogFormMode }, mode: CatalogFormMode): boolean {
  return def.mode === undefined || def.mode === mode;
}

function buildRowGroup(
  rows: CatalogRowsDef,
  given: Readonly<Record<string, CatalogScalar>> | undefined,
): CatalogRowGroup {
  const controls: Record<string, AbstractControl> = {};
  for (const f of rows.fields) {
    controls[f.key] = new FormControl(initialValue(f, given?.[f.key]), {
      nonNullable: true,
      validators: fieldValidators(f),
    });
  }
  const group: CatalogRowGroup = new FormGroup(controls);
  watchRowParents(rows, group);
  return group;
}

/**
 * Ô con của một dòng (loài cây trồng theo nhóm cây trồng — K7): `disabled` khi ô cha CÙNG DÒNG chưa có giá trị, và đổi ô cha
 * thì xoá ô con. Đăng ký ở chính control của dòng nên chết cùng dòng; dòng nạp từ bản ghi đã có loài mà thiếu nhóm thì để
 * ô con mở, để người dùng vẫn đổi được.
 */
function watchRowParents(rows: CatalogRowsDef, group: CatalogRowGroup): void {
  for (const f of rows.fields) {
    if (!f.parentKey) continue;
    const parent = group.get(f.parentKey);
    const child = group.get(f.key);
    if (!parent || !child) continue;
    const sync = (): void => {
      if (String(parent.value ?? '') === '') child.disable({ emitEvent: false });
      else child.enable({ emitEvent: false });
    };
    if (String(parent.value ?? '') === '' && String(child.value ?? '') === '') sync();
    parent.valueChanges.subscribe(() => {
      child.setValue('');
      sync();
    });
  }
}

/** Khối dòng lặp: tối thiểu `min` dòng ở chế độ Thêm; ô duy nhất (mã) kiểm lại mọi dòng khi mảng đổi. */
function buildRowsArray(
  rows: CatalogRowsDef,
  mode: CatalogFormMode,
  given: readonly Readonly<Record<string, CatalogScalar>>[] | undefined,
): FormArray<CatalogRowGroup> {
  const start =
    given ?? (mode === 'create' ? Array.from({ length: rows.min }, () => undefined) : []);
  const array = new FormArray<CatalogRowGroup>(
    start.map((g) => buildRowGroup(rows, g)),
    (a) =>
      (a as FormArray).length < rows.min && rows.requiredKey
        ? rule({ messageKey: rows.requiredKey })
        : null,
  );
  const unique = rows.uniqueField;
  if (unique) {
    // Mã lặp: gắn vào dòng ĐỨNG SAU (như máy chủ), nên mỗi ô kiểm các dòng đứng trước nó.
    const repeated: ValidatorFn = (c) => {
      const own = c.value;
      if (isBlank(own)) return null;
      const index = array.controls.findIndex((g) => g.get(unique) === c);
      const key = (own as string).trim().toLowerCase();
      const hit = array.controls.slice(0, Math.max(index, 0)).some(
        (g) =>
          String(g.get(unique)?.value ?? '')
            .trim()
            .toLowerCase() === key,
      );
      return hit && rows.repeatedKey
        ? rule({ messageKey: rows.repeatedKey, code: (own as string).trim() })
        : null;
    };
    const attach = (g: CatalogRowGroup): void => g.get(unique)?.addValidators(repeated);
    array.controls.forEach(attach);
    array.valueChanges.subscribe(() => {
      array.controls.forEach((g) => {
        if (!g.get(unique)?.hasValidator(repeated)) attach(g);
        g.get(unique)?.updateValueAndValidity({ emitEvent: false });
      });
    });
    array.controls.forEach((g) => g.get(unique)?.updateValueAndValidity({ emitEvent: false }));
  }
  return array;
}

/** Thêm một dòng trống vào khối (nút "Thêm dòng"); đủ `max` dòng thì không thêm. */
export function addRow(array: FormArray<CatalogRowGroup>, rows: CatalogRowsDef): void {
  if (array.length >= rows.max) return;
  array.push(buildRowGroup(rows, undefined));
}

/** Dựng form theo cấu hình của màn ở chế độ `mode`, điền `value` (form Sửa) hay giá trị mặc định (form Thêm). */
export function buildCatalogForm(
  screen: CatalogScreenDef,
  mode: CatalogFormMode,
  value?: CatalogFormValue,
): CatalogForm {
  const controls: Record<string, AbstractControl> = {};
  for (const section of screen.sections) {
    for (const f of section.fields ?? []) {
      if (!inMode(f, mode) || f.type === 'derived') continue;
      const control = new FormControl(initialValue(f, value?.fields[f.key]), {
        nonNullable: true,
        validators: fieldValidators(f),
      });
      if (f.readonlyInEdit && mode === 'edit') control.disable({ emitEvent: false });
      controls[f.key] = control;
    }
    const rows = section.rows;
    if (rows && inMode(rows, mode)) {
      controls[rows.key] = buildRowsArray(rows, mode, value?.rows[rows.key]);
    }
  }
  return new FormGroup(controls);
}

function scalarOut(field: CatalogFieldDef, raw: unknown): CatalogScalar {
  if (field.type === 'checkbox') return raw === true;
  if (field.multiple) return Array.isArray(raw) ? [...(raw as string[])] : [];
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (field.type === 'integer') return text === '' ? null : Number(text);
  if (field.type === 'decimal') return text === '' ? null : Number(text.replace(',', '.'));
  if (text === '' && !field.required) return null;
  return text;
}

/**
 * Thân request từ form: mọi ô có `submit` ≠ `false` và hợp chế độ, cộng các khối dòng lặp (`stages`, `items`). Chữ cắt
 * khoảng trắng hai đầu; ô tuỳ chọn để trống thành `null`; ô số thành số nguyên hay `null`. Sửa thêm `version` (`PUT`).
 */
export function buildCatalogPayload(
  screen: CatalogScreenDef,
  mode: CatalogFormMode,
  form: CatalogForm,
  version?: string,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const section of screen.sections) {
    for (const f of section.fields ?? []) {
      if (!inMode(f, mode) || f.submit === false || f.type === 'derived') continue;
      body[f.key] = scalarOut(f, form.get(f.key)?.getRawValue());
    }
    const rows = section.rows;
    const array = rows && inMode(rows, mode) ? form.get(rows.key) : null;
    if (rows && array instanceof FormArray) {
      body[rows.key] = (array.controls as CatalogRowGroup[]).map((g) =>
        Object.fromEntries(
          rows.fields.map((f) => [f.key, scalarOut(f, g.get(f.key)?.getRawValue())]),
        ),
      );
    }
  }
  if (mode === 'edit' && version !== undefined) body['version'] = version;
  return body;
}

/** Câu của một ô cho `FormField` — lúc nào hiện do `fieldErrorText` quyết; câu của luật phía client do khoá `catalogRule` mang. */
export function catalogErrorText(
  control: AbstractControl | null,
  submitted: boolean,
  translate: TranslateService,
): string | null {
  if (control === null) return null;
  const errors = control.errors;
  if (errors === null || (!control.touched && !submitted) || 'server' in errors) {
    return fieldErrorText(control, submitted, translate);
  }
  const r = errors[RULE] as CatalogRule | undefined;
  if (r === undefined) return fieldErrorText(control, submitted, translate);
  const tenTruong =
    r.labelKey === undefined
      ? ''
      : (translate.instant(r.labelKey) as string).toLocaleLowerCase('vi');
  return translate.instant(r.messageKey, { tenTruong, max: r.max, code: r.code }) as string;
}

/** Ô đầu tiên (theo thứ tự `sections`) hiện ở chế độ này — nơi đặt focus lúc mở. */
export function firstFieldKey(screen: CatalogScreenDef, mode: CatalogFormMode): string | null {
  for (const section of screen.sections) {
    const f = (section.fields ?? []).find(
      (x) => inMode(x, mode) && x.type !== 'derived' && !(x.readonlyInEdit && mode === 'edit'),
    );
    if (f) return f.key;
  }
  return null;
}
