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
import {
  type CodePattern,
  WAREHOUSE_DOC_TYPES,
  WAREHOUSE_DOC_TYPE_KEY,
  type WarehouseDocType,
  formatCodePreview,
} from '../../material-warehouse-config/models/warehouse-config.model';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import {
  PRODUCE_CONFIG_ERROR,
  PRODUCE_CONFIG_LIMITS,
  type ProduceConfigTab,
  type ProduceWarehouseConfig,
} from '../models/produce-config.model';
import {
  type ProduceConfigFormValue,
  toProduceConfigPayload,
} from '../services/produce-config.mapper';
import { ProduceConfigService } from '../services/produce-config.service';
import { ClassificationStore } from './classification.store';

const K = {
  prefixDuplicate: 'nongNghiep.materialWarehouseConfig.validation.prefixDuplicate',
  expiryDays: 'nongNghiep.materialWarehouseConfig.validation.expiryDays',
  digits: 'nongNghiep.produceWarehouseConfig.validation.digits',
} as const;

/** Tab chứa ô nào — tab có ô lỗi hiện chấm cảnh báo (spec màn 62, 70). */
const TAB_OF: Readonly<Record<string, ProduceConfigTab>> = {
  companyWarehouseType: 'warehouseType',
  useGroupWarehouse: 'warehouseType',
  fiscalYearStartDay: 'business',
  fiscalYearStartMonth: 'business',
  allowNegativeStock: 'business',
  trackByLot: 'business',
  allowNegativeByLot: 'business',
  trackExpiry: 'business',
  expiryWarningDays: 'business',
  trackBySeason: 'business',
  trackByGrade: 'business',
};

const rule = (messageKey: string, params?: Record<string, string | number>) => ({
  nnRule: { messageKey, ...(params ? { params } : {}) },
});

/** Số chữ số chỉ nhận 3, 4, 5 (`NSCH-AC-02.2`). */
const digitsRule: ValidatorFn = (c) => {
  const raw = String(c.value ?? '').trim();
  if (raw === '') return { required: true };
  return ['3', '4', '5'].includes(raw) ? null : rule(K.digits);
};

/** Khoá lỗi trên dây → đường dẫn control: `Numbering.Items[1].Prefix` → `prefixes.ISSUE`, `Numbering.Digits` → `digits`. */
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
 * Cấu hình kho nông sản (spec màn 70; card `produce-warehouse-config.md`): một bộ cho mỗi đơn vị, độc lập với kho vật tư; bốn tab, MỘT
 * nút Lưu. Khác kho vật tư: công tắc Sử dụng kho nhóm sản xuất, công tắc Quản lý theo Phân loại sản phẩm (khoá khi đã có chứng từ ghi
 * sổ), không "xuất âm theo mùa vụ", không "độ dài tối đa", số chữ số chỉ 3, 4, 5. Cây Phân loại sản phẩm lưu cùng nút Lưu nhưng bằng
 * các lệnh từng nút của `ClassificationStore` (card không gộp vào `PUT`). Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ProduceConfigStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ProduceConfigService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  readonly classification = inject(ClassificationStore);

  readonly canEdit = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('produce-warehouse-config', 'update')),
  );

  readonly form = this.fb.group({
    companyWarehouseType: this.fb.control('PHYSICAL'),
    useGroupWarehouse: this.fb.control(false),
    warehouseCodeMode: this.fb.control('AUTO'),
    warehouseCodePrefix: this.fb.control('KHO', [this.autoOnly(textRequired)]),
    warehouseCodeSeparator: this.fb.control('-'),
    warehouseCodeDigits: this.fb.control('3', [digitsRule]),
    fiscalYearStartDay: this.fb.control('1'),
    fiscalYearStartMonth: this.fb.control('1'),
    allowNegativeStock: this.fb.control(false),
    trackByLot: this.fb.control(false),
    allowNegativeByLot: this.fb.control(false),
    trackExpiry: this.fb.control(false),
    expiryWarningDays: this.fb.control('', [this.whenExpiry()]),
    trackBySeason: this.fb.control(false),
    trackByGrade: this.fb.control(false),
    resetEnabled: this.fb.control(false),
    resetPeriod: this.fb.control('MONTH'),
    cycleSeparator: this.fb.control(''),
    yearFormat: this.fb.control('yyyy'),
    separator: this.fb.control(''),
    digits: this.fb.control('3', [digitsRule]),
    prefixes: this.fb.group({
      RECEIPT: this.fb.control('PNK', [textRequired, Validators.maxLength(10)]),
      ISSUE: this.fb.control('PXK', [textRequired, Validators.maxLength(10)]),
      TRANSFER: this.fb.control('PDCK', [textRequired, Validators.maxLength(10)]),
      STOCKTAKE: this.fb.control('PKK', [textRequired, Validators.maxLength(10)]),
    }),
  });

  /** Kho nông hộ luôn là kho ảo, chọn sẵn, chỉ đọc (`NSCH-BR-02`). */
  readonly virtualType = new FormControl({ value: 'VIRTUAL', disabled: true }, { nonNullable: true });

  private readonly _config = signal<ProduceWarehouseConfig | null>(null);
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
  readonly goToTab = signal<ProduceConfigTab | null>(null);

  /** Đơn vị chưa từng lưu cấu hình (dải `info`). */
  readonly isDefault = computed(() => this._config()?.isDefault === true);
  readonly locked = computed(() => new Set<string>(this._config()?.lockedSwitches ?? []));
  readonly limits = PRODUCE_CONFIG_LIMITS;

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
    c.trackExpiry.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.expiryWarningDays.updateValueAndValidity({ emitEvent: false });
    });
    c.trackByLot.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.syncChildren());
    c.warehouseCodeMode.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.warehouseCodePrefix.updateValueAndValidity({ emitEvent: false });
    });
  }

  private autoOnly(inner: ValidatorFn): ValidatorFn {
    return (c) => (c.parent?.get('warehouseCodeMode')?.value === 'MANUAL' ? null : inner(c));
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
    this.classification.load();
    this.service
      .get()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (config) => this.populate(config),
        error: (err: unknown) => this._loadError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  private populate(config: ProduceWarehouseConfig): void {
    this._config.set(config);
    this.names = {
      RECEIPT: '',
      ISSUE: '',
      TRANSFER: '',
      STOCKTAKE: '',
      ...Object.fromEntries(config.numbering.items.map((i) => [i.docType, i.displayName])),
    };
    const n = config.numbering;
    const prefixes = Object.fromEntries(n.items.map((i) => [i.docType, i.prefix]));
    this.form.reset({
      companyWarehouseType: config.companyWarehouseType,
      useGroupWarehouse: config.useGroupWarehouse,
      warehouseCodeMode: config.warehouseCodeMode,
      warehouseCodePrefix: config.warehouseCodePrefix,
      warehouseCodeSeparator: config.warehouseCodeSeparator,
      warehouseCodeDigits: String(config.warehouseCodeDigits),
      fiscalYearStartDay: String(config.fiscalYearStartDay),
      fiscalYearStartMonth: String(config.fiscalYearStartMonth),
      allowNegativeStock: config.allowNegativeStock,
      trackByLot: config.trackByLot,
      allowNegativeByLot: config.allowNegativeByLot,
      trackExpiry: config.trackExpiry,
      expiryWarningDays: config.expiryWarningDays === null ? '' : String(config.expiryWarningDays),
      trackBySeason: config.trackBySeason,
      trackByGrade: config.trackByGrade,
      resetEnabled: n.resetEnabled,
      resetPeriod: n.resetPeriod,
      cycleSeparator: n.cycleSeparator,
      yearFormat: n.yearFormat,
      separator: n.separator,
      digits: String(n.digits),
      prefixes: prefixes as Record<WarehouseDocType, string>,
    });
    // Công tắc khoá khi đã có dữ liệu (NSCH-AC-01.3, 01.4, 03.8): ô disabled, giá trị giữ nguyên.
    const c = this.form.controls;
    const lockedNow = new Set<string>(config.lockedSwitches);
    for (const name of [
      'companyWarehouseType',
      'useGroupWarehouse',
      'trackByLot',
      'trackBySeason',
      'trackByGrade',
    ] as const) {
      if (lockedNow.has(name) || !this.canEdit()) c[name].disable({ emitEvent: false });
      else c[name].enable({ emitEvent: false });
    }
    if (!this.canEdit()) this.form.disable({ emitEvent: false });
    this.syncChildren();
    this.form.markAsPristine();
    this._submitted.set(false);
    this.tick.update((x) => x + 1);
  }

  /** Ô xuất âm theo lô khoá khi công tắc `Quản lý theo lô hàng` tắt; giá trị đã lưu giữ nguyên (`KHO-AC-02.4b`). */
  private syncChildren(): void {
    if (!this.canEdit()) return;
    const c = this.form.controls;
    const parentOn = c.trackByLot.value;
    if (parentOn && c.allowNegativeByLot.disabled) c.allowNegativeByLot.enable({ emitEvent: false });
    else if (!parentOn && c.allowNegativeByLot.enabled) c.allowNegativeByLot.disable({ emitEvent: false });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty || this.classification.hasUnsavedChanges();
  }

  /** [Huỷ] khi đã đổi: đưa form và cây về giá trị đã lưu (`NSCH-AC-01.5`). */
  revert(): void {
    const config = this._config();
    if (config !== null) this.populate(config);
    this.classification.revert();
    this._error.set(null);
  }

  private value(): ProduceConfigFormValue {
    return this.form.getRawValue() as ProduceConfigFormValue;
  }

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
    return [v.warehouseCodePrefix.trim(), '1'.padStart(Number(v.warehouseCodeDigits) || 1, '0')].join(
      v.warehouseCodeSeparator,
    );
  });

  /** Xem trước mã của từng loại phiếu. */
  readonly docPreviews = computed<Readonly<Record<WarehouseDocType, string>>>(() => {
    this.tick();
    const v = this.value();
    const now = new Date();
    return Object.fromEntries(
      WAREHOUSE_DOC_TYPES.map((t) => [t, formatCodePreview(this.pattern(v.prefixes[t].trim()), now)]),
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

  /** Các tab đang có ô lỗi (hiện chấm cảnh báo). */
  readonly invalidTabs = computed<readonly ProduceConfigTab[]>(() => {
    this.tick();
    const tabs = new Set<ProduceConfigTab>();
    for (const [name, control] of Object.entries(this.form.controls)) {
      if (this.shows(control as AbstractControl)) tabs.add(TAB_OF[name] ?? 'numbering');
    }
    if (this.classification.invalidCount() > 0 || this.classification.hasIssues()) {
      tabs.add('classification');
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

  /** Số ô đang lỗi (dải `danger` đầu trang), kể cả nút phân loại sai tên. */
  readonly invalidCount = computed(() => {
    this.tick();
    let count = this.classification.invalidCount();
    const walk = (control: AbstractControl): void => {
      if ('controls' in control) {
        Object.values((control as { controls: Record<string, AbstractControl> }).controls).forEach(walk);
      } else if (control.invalid && (control.touched || this._submitted())) count++;
    };
    walk(this.form);
    return count;
  });

  /** Kiểm chéo giữa các ô: tiền tố trùng giữa bốn loại phiếu, lỗi dưới hai ô trùng (`NSCH-AC-02.4`). */
  private crossCheck(): void {
    const v = this.value();
    const group = this.form.controls.prefixes.controls;
    const seen = new Map<string, WarehouseDocType>();
    for (const type of WAREHOUSE_DOC_TYPES) {
      const key = v.prefixes[type].trim().toLowerCase();
      if (key === '') continue;
      const first = seen.get(key);
      if (first !== undefined) {
        group[type].setErrors({ nnRule: { messageKey: K.prefixDuplicate } });
        group[first].setErrors({ nnRule: { messageKey: K.prefixDuplicate } });
      } else seen.set(key, type);
    }
  }

  /**
   * [Lưu]: kiểm form và tên các nút phân loại — không hợp lệ thì không gửi, chuyển sang tab có lỗi đầu. Hợp lệ thì lưu cây bằng lệnh từng
   * nút (nếu đã đổi), rồi `PUT` cấu hình. Lỗi giữa chừng nêu rõ phần nào đã lưu.
   */
  async save(): Promise<void> {
    if (this._saving() || this._loading() || this._stale() || !this.canEdit()) return;
    const config = this._config();
    if (config === null) return;
    this._error.set(null);
    this._submitted.set(true);
    this.form.updateValueAndValidity();
    this.crossCheck();
    const treeOk = this.classification.validate();
    if (this.form.invalid || !treeOk) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      this.tick.update((n) => n + 1);
      this.goToTab.set(this.invalidTabs()[0] ?? null);
      return;
    }
    this._saving.set(true);
    try {
      const treeDirty = this.classification.dirty();
      let treeApplied = 0;
      if (treeDirty) {
        const result = await this.classification.apply();
        if (!result.ok) {
          this._error.set(this.treeFailureText(result.applied, result.message));
          this._failedSubmits.update((n) => n + 1);
          this.goToTab.set('classification');
          return;
        }
        treeApplied = result.applied;
      }
      // Chỉ đổi cây (form còn nguyên): không cần ghi lại cấu hình.
      if (treeDirty && !this.form.dirty) {
        this.toast.thanhCong(
          this.translate.instant('nongNghiep.produceWarehouseConfig.toast.saved') as string,
        );
        return;
      }
      await new Promise<void>((resolve) => {
        this.service.save(toProduceConfigPayload(this.value(), this.names, config.version)).subscribe({
          next: (saved) => {
            this.populate(saved);
            this.toast.thanhCong(
              this.translate.instant('nongNghiep.produceWarehouseConfig.toast.saved') as string,
            );
            resolve();
          },
          error: (err: unknown) => {
            this.fail(err, treeApplied);
            resolve();
          },
        });
      });
    } finally {
      this._saving.set(false);
    }
  }

  /** Câu báo khi lưu cây hỏng giữa chừng: nêu số thay đổi của phân loại đã lưu, cấu hình chưa lưu. */
  private treeFailureText(applied: number, message: string | null): string {
    const head =
      applied > 0
        ? (this.translate.instant('nongNghiep.produceWarehouseConfig.classification.partial', {
            count: applied,
          }) as string)
        : (this.translate.instant('nongNghiep.produceWarehouseConfig.classification.notSaved') as string);
    return message === null || message === '' ? head : `${head} ${message}`;
  }

  private fail(err: unknown, treeApplied: number): void {
    const prefix =
      treeApplied > 0
        ? `${this.translate.instant('nongNghiep.produceWarehouseConfig.classification.savedConfigNot', {
            count: treeApplied,
          }) as string} `
        : '';
    if (!(err instanceof ApiFailureError)) {
      this._error.set(prefix + cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === PRODUCE_CONFIG_ERROR.conflict) {
      this._stale.set(true);
      this._error.set(prefix + dichLoi(this.translate, err.body, err.status));
      return;
    }
    if (code === PRODUCE_CONFIG_ERROR.inUse) {
      const sw = err.body?.error.messageParams?.['Switch'] ?? '';
      this.dialogs
        .notify({
          title: this.translate.instant('nongNghiep.produceWarehouseConfig.locked.title') as string,
          message: this.translate.instant('nongNghiep.produceWarehouseConfig.locked.message', {
            ten: this.translate.instant(`nongNghiep.produceWarehouseConfig.switchName.${sw}`) as string,
          }) as string,
          tone: 'warning',
        })
        .subscribe(() => this.load());
      return;
    }
    const text = applyFormFailure(this.form, remapConfigKeys(err), this.translate);
    this._error.set(text === null ? (prefix === '' ? null : prefix.trim()) : prefix + text);
    this._failedSubmits.update((n) => n + 1);
    this.goToTab.set(this.invalidTabs()[0] ?? null);
  }
}
