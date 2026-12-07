import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormControl,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError, type ApiFieldError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import {
  type CodePattern,
  WAREHOUSE_CONFIG_LIMITS,
  WAREHOUSE_DOC_TYPES,
  WAREHOUSE_DOC_TYPE_KEY,
  type WarehouseConfig,
  type WarehouseDocType,
  formatCodePreview,
} from '../models/warehouse-config.model';
import {
  type WarehouseConfigFormValue,
  toWarehouseConfigPayload,
} from '../services/warehouse-config.mapper';
import { WarehouseConfigService } from '../services/warehouse-config.service';

const K = {
  prefixDuplicate: 'nongNghiep.materialWarehouseConfig.validation.prefixDuplicate',
  codeTooLong: 'nongNghiep.materialWarehouseConfig.validation.codeTooLong',
  expiryDays: 'nongNghiep.materialWarehouseConfig.validation.expiryDays',
  integerRange: 'nongNghiep.materialWarehouseConfig.validation.integerRange',
} as const;

/** Tab chứa ô nào — tab có ô lỗi hiện chấm cảnh báo (spec màn 62). */
export type ConfigTab = 'warehouseType' | 'numbering' | 'business';

const TAB_OF: Readonly<Record<string, ConfigTab>> = {
  companyWarehouseType: 'warehouseType',
  fiscalYearStartDay: 'business',
  fiscalYearStartMonth: 'business',
  allowNegativeStock: 'business',
  trackByLot: 'business',
  allowNegativeByLot: 'business',
  trackExpiry: 'business',
  expiryWarningDays: 'business',
  trackBySeason: 'business',
  allowNegativeBySeason: 'business',
};

const rule = (messageKey: string, params?: Record<string, string | number>) => ({
  nnRule: { messageKey, ...(params ? { params } : {}) },
});

const integerInRange =
  (min: number, max: number): ValidatorFn =>
  (c) => {
    const raw = String(c.value ?? '').trim();
    if (raw === '') return { required: true };
    const n = Number(raw);
    return Number.isInteger(n) && n >= min && n <= max ? null : rule(K.integerRange, { min, max });
  };

/** Khoá lỗi trên dây → đường dẫn control: `Numbering.Items[1].Prefix` → `prefixes.ISSUE`, `Numbering.MaxLength` → `maxLength`. */
function remapConfigKeys(err: ApiFailureError): ApiFailureError {
  const body = err.body;
  const fieldErrors = body?.error.fieldErrors;
  if (!body || !fieldErrors) return err;
  const mapped: Record<string, ApiFieldError[]> = {};
  for (const [key, list] of Object.entries(fieldErrors)) {
    let next = key;
    const item = /^Numbering\.Items\[(\d+)\]\.Prefix$/.exec(key);
    if (item) next = `prefixes.${WAREHOUSE_DOC_TYPES[Number(item[1])] ?? 'RECEIPT'}`;
    else if (key.startsWith('Numbering.')) next = key.slice('Numbering.'.length);
    mapped[next] = [...(mapped[next] ?? []), ...list];
  }
  return new ApiFailureError(
    { ...body, error: { ...body.error, fieldErrors: mapped } },
    err.status,
  );
}

/**
 * Cấu hình kho nguyên vật liệu (spec màn 62; card `material-warehouse-config.md`): một bộ cho mỗi đơn vị, ba tab, MỘT nút Lưu. Chưa
 * từng lưu thì hiện giá trị mặc định kèm dải `info`. Công tắc khoá khi đã có chứng từ ghi sổ (`lockedSwitches` của máy chủ). Xem
 * trước mã tính ở trình duyệt với số 1 (không đọc bộ đếm). Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class WarehouseConfigStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(WarehouseConfigService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly canEdit = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('material-warehouse-config', 'update')),
  );

  readonly form = this.fb.group({
    companyWarehouseType: this.fb.control('PHYSICAL'),
    warehouseCodeMode: this.fb.control('AUTO'),
    warehouseCodePrefix: this.fb.control('KHO', [this.autoOnly(textRequired)]),
    warehouseCodeSeparator: this.fb.control('-'),
    warehouseCodeDigits: this.fb.control('3', [integerInRange(1, 10)]),
    warehouseCodeMaxLength: this.fb.control('20', [integerInRange(5, 50)]),
    fiscalYearStartDay: this.fb.control('1'),
    fiscalYearStartMonth: this.fb.control('1'),
    allowNegativeStock: this.fb.control(false),
    trackByLot: this.fb.control(false),
    allowNegativeByLot: this.fb.control(false),
    trackExpiry: this.fb.control(false),
    expiryWarningDays: this.fb.control('', [this.whenExpiry()]),
    trackBySeason: this.fb.control(false),
    allowNegativeBySeason: this.fb.control(false),
    resetEnabled: this.fb.control(false),
    resetPeriod: this.fb.control('MONTH'),
    cycleSeparator: this.fb.control(''),
    yearFormat: this.fb.control('yyyy'),
    separator: this.fb.control(''),
    digits: this.fb.control('3', [integerInRange(1, 10)]),
    maxLength: this.fb.control('20', [integerInRange(5, 50)]),
    prefixes: this.fb.group({
      RECEIPT: this.fb.control('PNK', [textRequired, Validators.maxLength(10)]),
      ISSUE: this.fb.control('PXK', [textRequired, Validators.maxLength(10)]),
      TRANSFER: this.fb.control('PDCK', [textRequired, Validators.maxLength(10)]),
      STOCKTAKE: this.fb.control('PKK', [textRequired, Validators.maxLength(10)]),
    }),
  });

  /** Kho nhóm sản xuất, kho nông hộ luôn là kho ảo — hiện chỉ đọc (VTCH-BR-04). */
  readonly virtualType = new FormControl({ value: 'VIRTUAL', disabled: true }, { nonNullable: true });

  private readonly _config = signal<WarehouseConfig | null>(null);
  readonly config = this._config.asReadonly();
  private readonly _loading = signal(true);
  readonly loading = this._loading.asReadonly();
  private readonly _loadError = signal<string | null>(null);
  readonly loadError = this._loadError.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  readonly stale = this._stale.asReadonly();
  private readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
  private readonly _failedSubmits = signal(0);
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly tick = signal(0);
  /** Tab cần mở sau lần Lưu hỏng: tab có ô lỗi đầu tiên. */
  readonly goToTab = signal<ConfigTab | null>(null);

  /** Đơn vị chưa từng lưu cấu hình (dải `info`). */
  readonly isDefault = computed(() => this._config()?.isDefault === true);
  readonly locked = computed(() => new Set<string>(this._config()?.lockedSwitches ?? []));

  private names: Readonly<Record<WarehouseDocType, string>> = {
    RECEIPT: '',
    ISSUE: '',
    TRANSFER: '',
    STOCKTAKE: '',
  };

  constructor() {
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.tick.update((n) => n + 1);
    });
    const c = this.form.controls;
    // Đổi công tắc hạn sử dụng thì ô số ngày kiểm lại (hiện, ẩn).
    c.trackExpiry.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.expiryWarningDays.updateValueAndValidity({ emitEvent: false });
    });
    c.trackByLot.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.syncChildren());
    c.trackBySeason.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.syncChildren());
    c.warehouseCodeMode.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.warehouseCodePrefix.updateValueAndValidity({ emitEvent: false });
    });
  }

  private autoOnly(inner: ValidatorFn): ValidatorFn {
    return (c) =>
      c.parent?.get('warehouseCodeMode')?.value === 'MANUAL' ? null : inner(c);
  }

  private whenExpiry(): ValidatorFn {
    return (c) => {
      if (c.parent?.get('trackExpiry')?.value !== true) return null;
      const raw = String(c.value ?? '').trim();
      return /^[1-9]\d*$/.test(raw) ? null : rule(K.expiryDays);
    };
  }

  // ---- mở, đọc, ghi ----
  load(): void {
    this._loading.set(true);
    this._loadError.set(null);
    this._stale.set(false);
    this._error.set(null);
    this.service
      .get()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (config) => this.populate(config),
        error: (err: unknown) => this._loadError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  private populate(config: WarehouseConfig): void {
    this._config.set(config);
    this.names = {
      RECEIPT: '',
      ISSUE: '',
      TRANSFER: '',
      STOCKTAKE: '',
      ...Object.fromEntries(config.numbering.items.map((i) => [i.docType, i.displayName])),
    };
    const n = config.numbering;
    const prefixes = Object.fromEntries(config.numbering.items.map((i) => [i.docType, i.prefix]));
    this.form.reset({
      companyWarehouseType: config.companyWarehouseType,
      warehouseCodeMode: config.warehouseCodeMode,
      warehouseCodePrefix: config.warehouseCodePrefix,
      warehouseCodeSeparator: config.warehouseCodeSeparator,
      warehouseCodeDigits: String(config.warehouseCodeDigits),
      warehouseCodeMaxLength: String(config.warehouseCodeMaxLength),
      fiscalYearStartDay: String(config.fiscalYearStartDay),
      fiscalYearStartMonth: String(config.fiscalYearStartMonth),
      allowNegativeStock: config.allowNegativeStock,
      trackByLot: config.trackByLot,
      allowNegativeByLot: config.allowNegativeByLot,
      trackExpiry: config.trackExpiry,
      expiryWarningDays: config.expiryWarningDays === null ? '' : String(config.expiryWarningDays),
      trackBySeason: config.trackBySeason,
      allowNegativeBySeason: config.allowNegativeBySeason,
      resetEnabled: n.resetEnabled,
      resetPeriod: n.resetPeriod,
      cycleSeparator: n.cycleSeparator,
      yearFormat: n.yearFormat,
      separator: n.separator,
      digits: String(n.digits),
      maxLength: String(n.maxLength),
      prefixes: prefixes as Record<WarehouseDocType, string>,
    });
    // Công tắc khoá khi đã có dữ liệu (VTCH-AC-01.4, 03.10): ô disabled, giá trị giữ nguyên.
    const c = this.form.controls;
    const lockedNow = new Set<string>(config.lockedSwitches);
    for (const name of ['companyWarehouseType', 'trackByLot', 'trackBySeason'] as const) {
      if (lockedNow.has(name) || !this.canEdit()) c[name].disable({ emitEvent: false });
      else c[name].enable({ emitEvent: false });
    }
    if (!this.canEdit()) this.form.disable({ emitEvent: false });
    this.syncChildren();
    this.form.markAsPristine();
    this._submitted.set(false);
    this.tick.update((n2) => n2 + 1);
  }

  /** Ô xuất âm theo lô, theo mùa vụ khoá khi công tắc cha tắt; giá trị đã lưu của ô con giữ nguyên (spec màn 62). */
  private syncChildren(): void {
    if (!this.canEdit()) return;
    const c = this.form.controls;
    const set = (child: AbstractControl, parentOn: boolean): void => {
      if (parentOn && child.disabled) child.enable({ emitEvent: false });
      else if (!parentOn && child.enabled) child.disable({ emitEvent: false });
    };
    set(c.allowNegativeByLot, c.trackByLot.value);
    set(c.allowNegativeBySeason, c.trackBySeason.value);
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  /** [Huỷ] khi đã đổi: đưa form về giá trị đã lưu (VTCH-AC-01.5, 03.11). */
  revert(): void {
    const config = this._config();
    if (config !== null) this.populate(config);
    this._error.set(null);
  }

  private value(): WarehouseConfigFormValue {
    return this.form.getRawValue() as WarehouseConfigFormValue;
  }

  /** Khuôn mã hiện tại của form (xem trước tính ở trình duyệt). */
  private pattern(prefix: string): CodePattern {
    const v = this.value();
    return {
      prefix,
      separator: v.separator,
      digits: Number(v.digits) || 1,
      resetEnabled: v.resetEnabled,
      resetPeriod: v.resetPeriod === 'YEAR' ? 'YEAR' : 'MONTH',
      cycleSeparator: v.cycleSeparator,
      yearFormat: v.yearFormat === 'yy' ? 'yy' : 'yyyy',
    };
  }

  /** Xem trước mã kho (chỉ khi tự động) — mẫu với số 1, không phải số sẽ cấp. */
  readonly warehouseCodePreview = computed(() => {
    this.tick();
    const v = this.value();
    return [
      v.warehouseCodePrefix.trim(),
      '1'.padStart(Number(v.warehouseCodeDigits) || 1, '0'),
    ].join(v.warehouseCodeSeparator);
  });

  /** Xem trước mã của từng loại phiếu. */
  readonly docPreviews = computed<Readonly<Record<WarehouseDocType, string>>>(() => {
    this.tick();
    const v = this.value();
    const now = new Date();
    return Object.fromEntries(
      WAREHOUSE_DOC_TYPES.map((t) => [
        t,
        formatCodePreview(this.pattern(v.prefixes[t].trim()), now),
      ]),
    ) as Record<WarehouseDocType, string>;
  });

  docTypeName(type: WarehouseDocType): string {
    return this.translate.instant(
      `nongNghiep.materialWarehouseConfig.docType.${WAREHOUSE_DOC_TYPE_KEY[type]}`,
    ) as string;
  }

  /** Câu dưới một ô — LÚC NÀO hiện do `ruleErrorText` quyết (fe-ui-conventions.md §6.5). */
  errorOf(control: AbstractControl): string | null {
    this.tick();
    return ruleErrorText(control, this._submitted(), this.translate);
  }

  /** Các tab đang có ô lỗi (hiện chấm cảnh báo; spec màn 62). */
  readonly invalidTabs = computed<readonly ConfigTab[]>(() => {
    this.tick();
    const c = this.form.controls;
    const tabs = new Set<ConfigTab>();
    for (const [name, control] of Object.entries(c)) {
      const tab = TAB_OF[name] ?? 'numbering';
      if (this.shows(control as AbstractControl)) tabs.add(tab);
    }
    return [...tabs];
  });

  private shows(control: AbstractControl): boolean {
    if ('controls' in control) {
      return Object.values((control as { controls: Record<string, AbstractControl> }).controls).some(
        (child) => this.shows(child),
      );
    }
    return control.invalid && (control.touched || this._submitted());
  }

  /** Số ô đang lỗi (dải `danger` đầu trang). */
  readonly invalidCount = computed(() => {
    this.tick();
    let count = 0;
    const walk = (control: AbstractControl): void => {
      if ('controls' in control) {
        Object.values((control as { controls: Record<string, AbstractControl> }).controls).forEach(
          walk,
        );
      } else if (control.invalid && (control.touched || this._submitted())) count++;
    };
    walk(this.form);
    return count;
  });

  /** Kiểm chéo giữa các ô (tiền tố trùng, mã dài hơn độ dài tối đa) trước khi gửi (VTCH-AC-02.8, 02.9). */
  private crossCheck(): void {
    const v = this.value();
    const group = this.form.controls.prefixes.controls;
    const seen = new Map<string, WarehouseDocType>();
    for (const type of WAREHOUSE_DOC_TYPES) {
      const key = v.prefixes[type].trim().toLowerCase();
      if (key === '') continue;
      if (seen.has(key)) group[type].setErrors({ nnRule: { messageKey: K.prefixDuplicate } });
      else seen.set(key, type);
    }
    const max = Number(v.maxLength);
    for (const type of WAREHOUSE_DOC_TYPES) {
      const control = group[type];
      if (control.errors !== null) continue;
      const length = formatCodePreview(this.pattern(v.prefixes[type].trim())).length;
      if (Number.isFinite(max) && length > max) {
        control.setErrors(
          rule(K.codeTooLong, { loai: this.docTypeName(type).toLowerCase(), dai: length, max }),
        );
      }
    }
  }

  /** [Lưu]: không hợp lệ thì không gửi, chuyển sang tab có lỗi đầu (spec màn 62). */
  save(): void {
    if (this._saving() || this._loading() || this._stale() || !this.canEdit()) return;
    const config = this._config();
    if (config === null) return;
    this._error.set(null);
    this._submitted.set(true);
    this.form.updateValueAndValidity();
    this.crossCheck();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      this.tick.update((n) => n + 1);
      this.goToTab.set(this.invalidTabs()[0] ?? null);
      return;
    }
    this._saving.set(true);
    this.service
      .save(toWarehouseConfigPayload(this.value(), this.names, config.version))
      .pipe(finalize(() => this._saving.set(false)))
      .subscribe({
        next: (saved) => {
          this.populate(saved);
          this.toast.thanhCong(
            this.translate.instant('nongNghiep.materialWarehouseConfig.toast.saved') as string,
          );
        },
        error: (err: unknown) => this.fail(err),
      });
  }

  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === 'CORE.CONCURRENCY.CONFLICT') {
      this._stale.set(true);
      this._error.set(dichLoi(this.translate, err.body, err.status));
      return;
    }
    if (code === 'NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE') {
      const sw = err.body?.error.messageParams?.['Switch'] ?? '';
      this.dialogs
        .notify({
          title: this.translate.instant('nongNghiep.materialWarehouseConfig.locked.title') as string,
          message: this.translate.instant('nongNghiep.materialWarehouseConfig.locked.message', {
            ten: sw,
          }) as string,
          tone: 'warning',
        })
        .subscribe(() => this.load());
      return;
    }
    this._error.set(applyFormFailure(this.form, remapConfigKeys(err), this.translate));
    this._failedSubmits.update((n) => n + 1);
    this.goToTab.set(this.invalidTabs()[0] ?? null);
  }

  limits = WAREHOUSE_CONFIG_LIMITS;
}
