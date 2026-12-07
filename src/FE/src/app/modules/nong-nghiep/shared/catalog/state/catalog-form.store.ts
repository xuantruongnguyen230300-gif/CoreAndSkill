import { Injectable, computed, inject, signal } from '@angular/core';
import { type AbstractControl, FormArray } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Subscription, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../../core/http/dich-loi';
import { ToastService } from '../../../../../core/toast/toast.service';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import { displayText } from '../../../../../shared/pipes/format/format-number';
import {
  type CatalogParent,
  type CatalogRecord,
  catalogErrorCode,
} from '../../models/catalog.model';
import type { AttachedFile } from '../../models/file-attachment.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import type {
  CatalogFieldDef,
  CatalogFormMode,
  CatalogScreenDef,
} from '../models/catalog-screen.model';
import { applyCatalogFailure } from './catalog-failure';
import type { CatalogForm, CatalogRowGroup } from '../models/catalog-form.model';
import {
  addRow,
  buildCatalogForm,
  buildCatalogPayload,
  catalogErrorText,
} from './catalog-form-group';
import { catalogKey } from './catalog-keys';
import { type LookupKeep, lookupOptions } from './catalog-lookup-options';
import { CatalogLookupStore } from './catalog-lookup.store';

/** Việc màn làm sau khi form ghi xong hay đóng. */
export interface CatalogFormHooks {
  /** Thêm xong: danh sách về trang 1 (K3); trang form thì về danh sách. */
  readonly created: () => void;
  /** Thêm xong bằng [Lưu và tạo mới]: danh sách tải lại, form ở lại (đã làm trắng). */
  readonly createdAndNew: () => void;
  /** Sửa xong: danh sách tải lại, GIỮ trang đang xem. */
  readonly updated: () => void;
  /** Đóng sau 409 hay 404: dữ liệu đã đổi dưới chân người dùng — danh sách tải lại (K5). */
  readonly stale: () => void;
  /** Đóng (hay rời trang) khi không có gì để ghi. */
  readonly closed: () => void;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

function allFields(screen: CatalogScreenDef): CatalogFieldDef[] {
  return screen.sections.flatMap((s) => s.fields ?? []);
}

/**
 * Form Thêm / Sửa của màn danh mục (K3, K4) — MỘT store cho hộp lẫn trang riêng: trạng thái và luồng ghi ở đây, hộp và trang
 * chỉ nhận giá trị. Cấu hình của màn đến từ `CATALOG_SCREEN`; không biết DTO (service của tài nguyên lo). Cấp ở `providers`
 * của trang (ADR-0049) nên chết cùng màn. Store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 */
@Injectable()
export class CatalogFormStore {
  readonly screen = inject(CATALOG_SCREEN);
  private readonly api = inject(this.screen.api);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly lookups = inject(CatalogLookupStore);

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _mode = signal<CatalogFormMode>('create');
  readonly mode = this._mode.asReadonly();
  private readonly _editing = signal<CatalogRecord | null>(null);
  /** Bản ghi đang sửa; `null` khi Thêm. */
  readonly editing = this._editing.asReadonly();
  private readonly _form = signal<CatalogForm | null>(null);
  readonly form = this._form.asReadonly();
  private readonly _files = signal<Readonly<Record<string, readonly AttachedFile[]>>>({});
  /** Tệp đính kèm theo khoá khối — chỉ giữ ở trình duyệt (chưa có hợp đồng tải tệp). */
  readonly files = this._files.asReadonly();
  private readonly _filesDirty = signal(false);
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm Lưu mà form không hợp lệ — nơi dùng đưa focus về ô sai đầu tiên. */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu cho khu lỗi chung: lỗi không gắn được vào ô nào (409, 404, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản ghi đã cũ (409, 404): gửi lại vô ích, nên [Lưu] vô hiệu. */
  readonly stale = this._stale.asReadonly();
  private readonly _confirmDiscard = signal(false);
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  private readonly _focusTick = signal(0);
  /** Tăng khi form làm trắng sau [Lưu và tạo mới] — hộp đưa focus về ô đầu (K3). */
  readonly focusTick = this._focusTick.asReadonly();
  private readonly _announcement = signal('');
  /** Câu đọc lên khi một ô con bị xoá vì đổi ô cha (K7). */
  readonly announcement = this._announcement.asReadonly();
  private readonly _parentValues = signal<Readonly<Record<string, string>>>({});

  // ---- Trang riêng (K4): lần tải bản ghi để sửa ----
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal(false);
  readonly loadError = this._loadError.asReadonly();

  private hooks: CatalogFormHooks | null = null;
  private watchSubs: Subscription[] = [];
  private loadSub: Subscription | null = null;
  private pageId: string | null = null;

  /** Tiêu đề: khoá dịch của form Thêm hay Sửa. */
  readonly titleKey = computed(() =>
    catalogKey(this.screen, this._mode() === 'edit' ? 'form.titleEdit' : 'form.titleCreate'),
  );

  /** Danh sách của từng ô `combobox` theo khoá ô — theo nguồn đã nạp, ô cha đang chọn và bản ghi đang sửa (K7). */
  readonly comboOptions = computed<Readonly<Record<string, CoreComboboxOption[]>>>(() => {
    const inactiveText = this.translate.instant('nongNghiep.chung.trangThai.inactive') as string;
    const record = this._editing() as Record<string, unknown> | null;
    const out: Record<string, CoreComboboxOption[]> = {};
    for (const f of allFields(this.screen)) {
      if (f.type !== 'combobox') continue;
      if (f.options || f.optionsByParent) {
        out[f.key] = this.fixedOptions(
          f,
          f.parentKey ? (this._parentValues()[f.parentKey] ?? '') : undefined,
          record?.[f.key],
        );
        continue;
      }
      if (!f.lookup) continue;
      const parentValue = f.parentKey ? (this._parentValues()[f.parentKey] ?? '') : undefined;
      const id = record?.[f.currentIdField ?? f.key];
      const label = f.currentLabelField ? record?.[f.currentLabelField] : undefined;
      const active = f.currentActiveField ? record?.[f.currentActiveField] : true;
      const narrowValue = f.narrowBy ? (this._parentValues()[f.narrowBy.key] ?? '') : '';
      out[f.key] = lookupOptions({
        items: this.lookups.itemsOf(f.lookup),
        activeOnly: true,
        parentId: f.softParent && parentValue === '' ? undefined : parentValue,
        parentField: f.parentField,
        narrow: f.narrowBy ? { field: f.narrowBy.field, value: narrowValue } : null,
        keep:
          !f.multiple && typeof id === 'string' && typeof label === 'string'
            ? { id, label, active: active !== false }
            : null,
        keepMany: f.multiple ? this.keepMany(f, record) : undefined,
        skipPriced: f.lookup === 'materials',
        optionLabel: f.optionLabel,
        inactiveText,
      });
    }
    return out;
  });

  /**
   * Id đang chọn của mỗi ô `combobox` nhiều giá trị — để danh sách luôn mang mục đã chọn dù ô cha (bộ lọc) nay loại nó. Chỉ
   * phát lại khi tập id đổi, nên gõ ở ô khác không làm danh sách của `Combobox` đổi danh tính.
   */
  private readonly multiSelected = computed<Readonly<Record<string, readonly string[]>>>(
    () => {
      this._tick();
      const form = this._form();
      const out: Record<string, readonly string[]> = {};
      for (const f of allFields(this.screen)) {
        if (!f.multiple || !form) continue;
        const v = form.get(f.key)?.value as unknown;
        out[f.key] = Array.isArray(v) ? (v as string[]) : [];
      }
      return out;
    },
    { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) },
  );

  /** Mục đã chọn của ô nhiều giá trị: tên theo nguồn đã nạp, hay theo bản ghi đang sửa khi nguồn không còn mục đó. */
  private keepMany(f: CatalogFieldDef, record: Record<string, unknown> | null): LookupKeep[] {
    const source = f.lookup ? this.lookups.itemsOf(f.lookup) : [];
    const own = f.currentItemsField ? record?.[f.currentItemsField] : undefined;
    const ownItems = (Array.isArray(own) ? own : []) as {
      id: string;
      name: string;
      isActive: boolean;
    }[];
    return (this.multiSelected()[f.key] ?? []).map((id) => {
      const hit: CatalogParent | undefined = source.find((p) => p.id === id);
      if (hit) return { id, label: hit.name, active: hit.active };
      const mine = ownItems.find((o) => o.id === id);
      return mine
        ? { id, label: mine.name, active: mine.isActive }
        : { id, label: id, active: true };
    });
  }

  /**
   * Chữ của ô *suy ra* (`derived`) theo bản ghi nguồn đang chọn ở ô `from` — đơn vị tính, doanh nghiệp của vật tư (NHG-BR-04).
   * Nguồn chưa nạp hay không còn bản đó thì lấy từ bản ghi đang sửa; không có thì "—".
   */
  readonly derivedText = computed<Readonly<Record<string, string>>>(() => {
    this._tick();
    const form = this._form();
    const record = this._editing() as Record<string, unknown> | null;
    const out: Record<string, string> = {};
    for (const f of allFields(this.screen)) {
      const d = f.derive;
      if (f.type !== 'derived' || !d) continue;
      const id = String(form?.get(d.from)?.value ?? '');
      const hit = id === '' ? undefined : this.lookups.itemsOf(d.lookup).find((p) => p.id === id);
      const raw = hit?.[d.attr] ?? (d.recordField ? record?.[d.recordField] : undefined);
      out[f.key] =
        typeof raw === 'string' && raw !== ''
          ? d.i18nPrefix
            ? (this.translate.instant(`${d.i18nPrefix}.${raw}`) as string)
            : raw
          : displayText(null);
    }
    return out;
  });

  private readonly _tick = signal(0);
  private rowCache = new Map<string, { src: unknown; out: readonly CoreComboboxOption[] }>();
  private rowCacheTick = -1;

  constructor() {
    this.lookups.load(this.screen.lookups);
  }

  /** Danh sách cố định của ô `combobox` (phân loại, nước xuất xứ): nhãn đã dịch; giá trị đang có ngoài danh sách vẫn hiện. */
  private fixedOptions(
    f: CatalogFieldDef,
    parentValue: string | undefined,
    current: unknown,
  ): CoreComboboxOption[] {
    const list = f.optionsByParent
      ? (f.optionsByParent[parentValue ?? ''] ?? [])
      : (f.options ?? []);
    const out = list.map((o) => ({
      key: o.value,
      label: this.translate.instant(o.labelKey) as string,
    }));
    if (
      !f.optionsByParent &&
      typeof current === 'string' &&
      current !== '' &&
      !out.some((o) => o.key === current)
    ) {
      out.unshift({ key: current, label: current });
    }
    return out;
  }

  /**
   * Danh sách của một ô `combobox` TRONG dòng lặp (K5, K7): theo dòng nên là hàm, không phải map. Đọc `_tick` (tăng mỗi lần
   * giá trị form đổi) nên mẫu gọi hàm này tự vẽ lại khi ô cha đổi hay dòng khác chọn mục — ô `uniqueField` loại bỏ mục đã
   * chọn ở dòng khác, ô có `parentKey` chỉ liệt kê bản của cha CÙNG DÒNG. Mục đang chọn của dòng này luôn hiện, kể cả đã
   * ngừng hoạt động. Kết quả nhớ theo (khối, dòng, ô) tới khi giá trị form hay nguồn đổi, để đầu vào của `Combobox` không đổi
   * danh tính mỗi lượt kiểm tra.
   */
  readonly rowOptions = (
    rowsKey: string,
    index: number,
    fieldKey: string,
  ): readonly CoreComboboxOption[] => {
    const tick = this._tick();
    if (tick !== this.rowCacheTick) {
      this.rowCache.clear();
      this.rowCacheTick = tick;
    }
    const rows = this.screen.sections.find((s) => s.rows?.key === rowsKey)?.rows;
    const rf = rows?.fields.find((x) => x.key === fieldKey);
    const array = this._form()?.get(rowsKey);
    if (!rows || !rf || rf.type !== 'combobox' || !(array instanceof FormArray)) return [];
    const row = array.at(index);
    if (!row) return [];
    const own = String(row.get(fieldKey)?.value ?? '');
    if (rf.options) return this.fixedOptions(rf, undefined, own);
    if (!rf.lookup) return [];
    const all = this.lookups.itemsOf(rf.lookup);
    const cacheKey = `${rowsKey}.${index}.${fieldKey}`;
    const hit = this.rowCache.get(cacheKey);
    if (hit && hit.src === all) return hit.out;
    const taken = new Set<string>();
    if (rows.uniqueField === fieldKey) {
      array.controls.forEach((g, i) => {
        const v = String(g.get(fieldKey)?.value ?? '');
        if (i !== index && v !== '') taken.add(v);
      });
    }
    const current = all.find((p) => p.id === own);
    const out = lookupOptions({
      items: all.filter((p) => !taken.has(p.id)),
      activeOnly: true,
      parentId: rf.parentKey ? String(row.get(rf.parentKey)?.value ?? '') : undefined,
      keep: current
        ? { id: current.id, label: current.name, active: current.active }
        : this.savedRowKeep(rowsKey, rf, own),
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
    this.rowCache.set(cacheKey, { src: all, out });
    return out;
  };

  /**
   * Mục đang chọn của một dòng đã lưu mà nguồn không còn mang (ngoài trang 200 mục đã nạp): lấy tên từ chính dòng của bản ghi
   * đang sửa (`diseaseName` của dòng đối tượng phòng trừ) để ô vẫn hiện giá trị cũ thay vì trống.
   */
  private savedRowKeep(rowsKey: string, rf: CatalogFieldDef, own: string): LookupKeep | null {
    if (own === '' || !rf.currentLabelField) return null;
    const saved = (this._editing() as Record<string, unknown> | null)?.[rowsKey];
    if (!Array.isArray(saved)) return null;
    const hit = (saved as Record<string, unknown>[]).find((x) => x[rf.key] === own);
    const label = hit?.[rf.currentLabelField];
    return typeof label === 'string' && label !== '' ? { id: own, label, active: true } : null;
  }

  /** Câu dưới một ô — lúc nào hiện do `fieldErrorText` quyết. */
  errorOf(path: string): string | null {
    return catalogErrorText(this._form()?.get(path) ?? null, this._submitted(), this.translate);
  }

  /** Có thay đổi chưa lưu: ô đã sửa hoặc tệp đã chọn/gỡ. */
  hasUnsavedChanges(): boolean {
    return (this._form()?.dirty ?? false) || this._filesDirty();
  }

  // ---- Mở ----

  openCreate(hooks: CatalogFormHooks): void {
    this.hooks = hooks;
    this.begin('create', null);
    this._open.set(true);
  }

  openEdit(record: CatalogRecord, hooks: CatalogFormHooks): void {
    this.hooks = hooks;
    this.begin('edit', record);
    this._open.set(true);
  }

  /** Trang riêng: `id` rỗng là Thêm, có `id` là tải bản ghi rồi dựng form Sửa. */
  initPage(id: string | null, hooks: CatalogFormHooks): void {
    this.hooks = hooks;
    this.pageId = id;
    this._notFound.set(false);
    this._loadError.set(false);
    if (id === null) {
      this.begin('create', null);
      return;
    }
    this._mode.set('edit');
    this._loading.set(true);
    this.loadSub?.unsubscribe();
    this.loadSub = this.api
      .get(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (record) => this.begin('edit', record),
        error: (err: unknown) => {
          if (
            err instanceof ApiFailureError &&
            err.body?.error.code === catalogErrorCode(this.screen.resource, 'NOT_FOUND')
          ) {
            this._notFound.set(true);
          } else this._loadError.set(true);
        },
      });
  }

  /** "Tải lại" của trang khi bản ghi đã cũ hay lần tải hỏng. */
  reloadPage(): void {
    this.initPage(this.pageId, this.hooks as CatalogFormHooks);
  }

  private begin(mode: CatalogFormMode, record: CatalogRecord | null): void {
    this.watchSubs.forEach((s) => s.unsubscribe());
    this.watchSubs = [];
    this._mode.set(mode);
    this._editing.set(record);
    const form = buildCatalogForm(
      this.screen,
      mode,
      record ? this.screen.toFormValue(record) : undefined,
    );
    this._form.set(form);
    this._files.set({});
    this._filesDirty.set(false);
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._announcement.set('');
    this.watchParents(form, mode);
    this.watchSubs.push(form.valueChanges.subscribe(() => this._tick.update((n) => n + 1)));
  }

  /**
   * Ô con `disabled` khi chưa chọn ô cha; đổi ô cha thì xoá giá trị ô con và đọc lên (K7). Ô cha chỉ thu hẹp (`softParent`)
   * không khoá ô con và chỉ xoá ô con một giá trị khi nó không còn thuộc cha mới. Giá trị mọi ô cha và ô thu hẹp
   * (`narrowBy`) được theo dõi ở `_parentValues` cho danh sách của các ô con. Hai ô cùng chọn MỘT bản ghi (`mirrorOf`)
   * đồng bộ nhau.
   */
  private watchParents(form: CatalogForm, mode: CatalogFormMode): void {
    const values: Record<string, string> = {};
    const track = (key: string): void => {
      const control = form.get(key);
      if (!control || key in values) return;
      values[key] = String(control.value ?? '');
      this.watchSubs.push(
        control.valueChanges.subscribe((v) =>
          this._parentValues.update((p) => ({ ...p, [key]: String(v ?? '') })),
        ),
      );
    };
    for (const f of allFields(this.screen)) {
      if (f.mode && f.mode !== mode) continue;
      if (f.narrowBy) track(f.narrowBy.key);
      this.mirror(form, f);
      if (!f.parentKey) continue;
      const parent = form.get(f.parentKey);
      const child = form.get(f.key);
      if (!parent || !child) continue;
      track(f.parentKey);
      if (f.softParent) {
        this.watchSubs.push(
          parent.valueChanges.subscribe((v) => this.dropMismatched(f, child, String(v ?? ''))),
        );
        continue;
      }
      const frozen = f.readonlyInEdit === true && mode === 'edit';
      const sync = (): void => {
        if (frozen) return;
        if (String(parent.value ?? '') === '') child.disable({ emitEvent: false });
        else child.enable({ emitEvent: false });
      };
      sync();
      this.watchSubs.push(
        parent.valueChanges.subscribe(() => {
          const had = f.multiple
            ? ((child.value as string[] | null) ?? []).length > 0
            : String(child.value ?? '') !== '';
          child.setValue(f.multiple ? [] : '');
          child.markAsPristine();
          sync();
          if (had) this.announceCleared(f);
        }),
      );
    }
    this._parentValues.set(values);
  }

  /** Ô con một giá trị của ô cha chỉ-thu-hẹp: xoá khi không còn thuộc cha mới; ô nhiều giá trị giữ nguyên (spec 47). */
  private dropMismatched(f: CatalogFieldDef, child: AbstractControl, parentValue: string): void {
    if (f.multiple || parentValue === '' || !f.lookup) return;
    const id = String(child.value ?? '');
    if (id === '') return;
    const hit = this.lookups.itemsOf(f.lookup).find((p) => p.id === id);
    if (hit && hit[f.parentField ?? 'cropGroupId'] !== parentValue) {
      child.setValue('');
      child.markAsPristine();
      this.announceCleared(f);
    }
  }

  /** Mã ↔ Tên cùng chọn một bản ghi: chọn bên này thì bên kia tự điền (NHG-AC-02.2, 02.3). */
  private mirror(form: CatalogForm, f: CatalogFieldDef): void {
    if (!f.mirrorOf) return;
    const mine = form.get(f.key);
    const other = form.get(f.mirrorOf);
    if (!mine || !other) return;
    this.watchSubs.push(
      mine.valueChanges.subscribe((v) => {
        if (other.value !== v) other.setValue(v);
      }),
      other.valueChanges.subscribe((v) => {
        if (mine.value !== v) mine.setValue(v, { emitEvent: false });
      }),
    );
  }

  private announceCleared(child: CatalogFieldDef): void {
    const t = (key: string): string =>
      (this.translate.instant(key) as string).toLocaleLowerCase('vi');
    this._announcement.set(
      this.translate.instant('nongNghiep.chung.chon.daXoaCon', {
        truongCon: t(child.labelKey),
        truongCha: child.parentLabelKey ? t(child.parentLabelKey) : '',
      }) as string,
    );
  }

  // ---- Khối dòng lặp và tệp ----

  addRowTo(key: string): void {
    const rows = this.screen.sections.find((s) => s.rows?.key === key)?.rows;
    const array = this._form()?.get(key);
    if (rows && array instanceof FormArray) {
      addRow(array as FormArray<CatalogRowGroup>, rows);
      array.markAsDirty();
    }
  }

  removeRowAt(key: string, index: number): void {
    const array = this._form()?.get(key);
    if (array instanceof FormArray) {
      array.removeAt(index);
      array.markAsDirty();
    }
  }

  setFiles(key: string, files: readonly AttachedFile[]): void {
    this._files.update((m) => ({ ...m, [key]: files }));
    this._filesDirty.set(true);
  }

  // ---- Đóng ----

  /** Đóng hộp; bản ghi đã cũ thì báo màn tải lại danh sách (K5). Bị chặn khi đang lưu. */
  close(): void {
    if (this._saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
    if (this._stale()) {
      this._stale.set(false);
      this.hooks?.stale();
    }
  }

  /** [Huỷ] / `Esc`: form chưa đổi hay bản ghi đã cũ thì đóng; còn lại hỏi "ở lại hay bỏ" (CH-TB-08). */
  cancel(): void {
    if (this._saving()) return;
    if (this._stale() || !this.hasUnsavedChanges()) this.leave();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this._form()?.markAsPristine();
    this._filesDirty.set(false);
    this.leave();
  }

  /** Đóng hộp (dialog) hay rời trang. */
  private leave(): void {
    if (this._stale()) {
      this._stale.set(false);
      this.hooks?.stale();
    }
    this._open.set(false);
    this.hooks?.closed();
  }

  // ---- Ghi ----

  /** [Lưu] / Enter; `andNew` là [Lưu và tạo mới]. Không hợp lệ thì không gửi; Sửa mà không đổi gì thì đóng như [Huỷ]. */
  save(andNew = false): void {
    const form = this._form();
    if (!form || this._saving() || this._stale()) return;
    this._submitted.set(true);
    this._error.set(null);
    if (form.invalid) {
      form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    const editing = this._editing();
    if (editing && !this.hasUnsavedChanges()) {
      this.leave();
      return;
    }
    const payload = buildCatalogPayload(this.screen, this._mode(), form, editing?.version);
    this._saving.set(true);
    const call = editing ? this.api.update(editing.id, payload) : this.api.create(payload);
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: () => this.saved(payload, editing !== null, andNew),
      error: (err: unknown) => this.fail(err),
    });
  }

  private saved(payload: Record<string, unknown>, wasEdit: boolean, andNew: boolean): void {
    const name = this.nameOf(payload);
    const key = wasEdit ? 'toast.updated' : 'toast.created';
    this.toast.thanhCong(this.translate.instant(catalogKey(this.screen, key), { name }) as string);
    this._form()?.markAsPristine();
    this._filesDirty.set(false);
    if (wasEdit) {
      this._open.set(false);
      this.hooks?.updated();
    } else if (andNew) {
      this.resetForNew();
      this.hooks?.createdAndNew();
    } else {
      this._open.set(false);
      this.hooks?.created();
    }
  }

  /** Tên hiện trong toast: tên bản ghi, tên của ô đánh dấu `toastName` (vật tư của dòng giá), hay các tên của khối dòng (sản phẩm). */
  private nameOf(payload: Record<string, unknown>): string {
    if (typeof payload['name'] === 'string') return payload['name'];
    const named = allFields(this.screen).find((f) => f.toastName === true);
    if (named) {
      const id = String(this._form()?.get(named.key)?.value ?? '');
      const label = this.comboOptions()[named.key]?.find((o) => o.key === id)?.label;
      if (label) return label;
    }
    const names: string[] = [];
    for (const value of Object.values(payload)) {
      if (!Array.isArray(value)) continue;
      for (const row of value as Record<string, unknown>[]) {
        if (typeof row['name'] === 'string') names.push(row['name']);
      }
    }
    return names.join(', ');
  }

  /** [Lưu và tạo mới]: form về Thêm trống, giữ giá trị ô chọn theo dữ liệu (nhóm, loài), không giữ ô nào khác (K3). */
  private resetForNew(): void {
    const old = this._form();
    const keep: Record<string, string> = {};
    for (const f of allFields(this.screen)) {
      const lookupBox =
        f.type === 'combobox' &&
        f.lookup !== undefined &&
        !f.multiple &&
        !f.softParent &&
        f.mirrorOf === undefined;
      if (((lookupBox && f.keepOnNew !== false) || f.keepOnNew === true) && f.mode !== 'edit')
        keep[f.key] = String(old?.get(f.key)?.value ?? '');
    }
    this.begin('create', null);
    const form = this._form();
    for (const [k, v] of Object.entries(keep)) form?.get(k)?.setValue(v);
    form?.markAsPristine();
    this._focusTick.update((n) => n + 1);
  }

  /**
   * Mọi `ApiFailureError` đi qua `applyCatalogFailure` (một luật của `applyFormFailure`): lỗi theo ô xuống ô; 409, 404
   * không có ô nên về khu lỗi chung và làm bản ghi cũ (K5).
   */
  private fail(err: unknown): void {
    const form = this._form();
    if (!(err instanceof ApiFailureError) || !form) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT || code === catalogErrorCode(this.screen.resource, 'NOT_FOUND')) {
      this._stale.set(true);
    }
    this._error.set(applyCatalogFailure(form, err, this.translate));
  }
}
