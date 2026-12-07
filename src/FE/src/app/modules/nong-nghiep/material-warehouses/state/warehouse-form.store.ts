import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, Subject, catchError, of, switchMap } from 'rxjs';

import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { numberToInput } from '../../shared/models/production-numbers';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import { AddressFieldState, buildAddressControls } from '../../shared/state/address-field.state';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { RecordFormStore } from '../../shared/state/record-form.store';
import { STOCK_CONFIG_OFF, type StockConfig } from '../../shared/stock/models/stock.model';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import {
  type UserChoice,
  WAREHOUSE_ERROR,
  WAREHOUSE_MAX,
  type Warehouse,
} from '../models/warehouse.model';
import { type WarehouseFormValue, toWarehousePayload } from '../services/warehouses.mapper';
import { WAREHOUSE_SCREEN } from '../models/warehouse-screen.model';
import { WarehousesService } from '../services/warehouses.service';
import type { LookupItem } from '../../shared/models/lookup.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { lookupComboOptions } from '../../shared/state/lookup-combo';

/** `id` của các ô — bấm tin ở thanh chân là tới đúng ô. */
export const WAREHOUSE_FIELD_ID = {
  code: 'warehouse-form-code',
  name: 'warehouse-form-name',
  manager: 'warehouse-form-manager',
  group: 'warehouse-form-group',
  area: 'warehouse-form-area',
  capacity: 'warehouse-form-capacity',
  description: 'warehouse-form-description',
  province: 'warehouse-form-province',
  ward: 'warehouse-form-ward',
  detail: 'warehouse-form-detail',
} as const;

const NO_USERS: readonly UserChoice[] = [];

/**
 * Form Thêm / Sửa kho (spec màn 62, *Form Thêm / Sửa kho*; card `material-warehouses.md` §4, §5): mười ô — Mã kho (tự sinh khi cấu
 * hình `AUTO`, gõ tay khi `MANUAL`, không đổi sau khi tạo), Tên, Loại kho chỉ đọc, Người phụ trách, Diện tích, Sức chứa, Mô tả, Hoạt
 * động và khối địa chỉ. Kho ảo không bắt buộc địa chỉ, diện tích, sức chứa, người phụ trách (`VTKH-BR-05`). Kho cấp nhóm chưa có
 * ô chủ kho (spec màn 62 *Cần chốt* 2).
 */
@Injectable()
export class WarehouseFormStore extends RecordFormStore<Warehouse> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(WarehousesService);
  readonly screen = inject(WAREHOUSE_SCREEN);
  readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  private readonly lookups = inject(LookupOptionsService);
  private readonly lookup = inject(StockLookupService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = WAREHOUSE_ERROR.notFound;

  private readonly addressControls = buildAddressControls(this.fb, false);
  readonly form = this.fb.group({
    code: this.fb.control('', [Validators.maxLength(WAREHOUSE_MAX.code)]),
    name: this.fb.control('', [textRequired, Validators.maxLength(WAREHOUSE_MAX.name)]),
    responsibleUserId: this.fb.control<string | null>(null),
    area: this.fb.control('', [this.positive()]),
    capacity: this.fb.control('', [this.positive()]),
    description: this.fb.control('', [Validators.maxLength(WAREHOUSE_MAX.description)]),
    isActive: this.fb.control(true),
    /** Kho nông sản: nhóm sản xuất (chỉ khi công tắc `Sử dụng kho nhóm sản xuất` bật; để trống = kho cấp công ty). */
    productionGroupId: this.fb.control<string | null>(null),
    ...this.addressControls,
  });
  readonly address = new AddressFieldState(
    this.addressControls,
    this.units,
    this.translate,
    this.destroyRef,
    this.submitted,
  );

  private readonly _config = signal<StockConfig>(STOCK_CONFIG_OFF);
  private readonly version = signal(0);
  private readonly candidates = signal<readonly UserChoice[]>(NO_USERS);
  private readonly _groups = signal<readonly LookupItem[]>([]);
  private readonly picked = signal<UserChoice | null>(null);
  private readonly userQuery$ = new Subject<string>();
  readonly max = WAREHOUSE_MAX;
  readonly ids = WAREHOUSE_FIELD_ID;

  /** Kho vật lý: bắt buộc đủ địa chỉ, diện tích, sức chứa, người phụ trách. Kho đã có theo loại đã lưu; kho mới theo cấu hình. */
  readonly physical = computed(() => this.editing()?.physical ?? this._config().companyPhysical);
  /** Mã kho tự sinh (cấu hình `AUTO`), hay Sửa (mã khoá sau khi tạo). */
  readonly codeReadonly = computed(() => this.isEdit() || this._config().warehouseCodeAuto);
  readonly codeText = computed(() => this.editing()?.code ?? '');
  readonly produce = this.screen.itemKind === 'produce';
  /** Ô Nhóm sản xuất chỉ vẽ khi công tắc bật (nhãn không có nghĩa khi tắt — spec màn 70). */
  readonly showGroup = computed(() => this.produce && this._config().useGroupWarehouse);
  /** Kho đã có chứng từ hay tồn: không đổi nhóm (suy diễn — spec màn 70 *Cần chốt* 10). */
  readonly groupLocked = computed(() => this.editing()?.hasStock === true);
  readonly groupOptions = computed(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this._groups(),
      activeOnly: true,
      withCode: false,
      keep:
        own?.productionGroupId && own.productionGroupName
          ? { id: own.productionGroupId, label: own.productionGroupName, active: true }
          : null,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });

  readonly userOptions = computed<CoreComboboxOption[]>(() => {
    const label = (u: UserChoice): string =>
      u.fullName ? `${u.userName} — ${u.fullName}` : u.userName;
    const options = this.candidates().map((u) => ({ key: u.id, label: label(u) }));
    const own = this.editing();
    const keeps: { key: string; label: string }[] = [];
    const picked = this.picked();
    if (own?.responsibleUserId) {
      keeps.push({ key: own.responsibleUserId, label: own.responsibleUserName ?? '' });
    }
    if (picked) keeps.push({ key: picked.id, label: label(picked) });
    for (const k of keeps) if (!options.some((o) => o.key === k.key)) options.push(k);
    return options;
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    this.userQuery$
      .pipe(
        switchMap((text) =>
          this.service.users(text.trim()).pipe(catchError(() => of(NO_USERS))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => this.candidates.set(items));
    this.form.controls.responsibleUserId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => this.picked.set(this.candidates().find((c) => c.id === id) ?? null));
  }

  override init(id: string | null): void {
    if (this.produce) {
      this.lookups
        .items('production-groups')
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((g) => this._groups.set(g));
    }
    this.lookup
      .config(this.screen.itemKind)
      .pipe(catchError(() => of(STOCK_CONFIG_OFF)))
      .subscribe((c) => {
        this._config.set(c);
        this.applyRequired();
      });
    this.userQuery$.next('');
    this.address.load();
    super.init(id);
  }

  titleKey(): string {
    return this.k(this.isEdit() ? 'form.titleEdit' : 'form.titleCreate');
  }

  searchUsers(text: string): void {
    this.userQuery$.next(text);
  }

  private positive() {
    return (c: AbstractControl) => {
      const physical = this.physical?.() ?? true;
      return decimalRule({
        messageKey: this.k('validation.positive'),
        required: physical,
        min: 0,
        exclusiveMin: true,
        maxPlaces: 2,
      })(c);
    };
  }

  /** Kho vật lý bắt buộc đủ địa chỉ, người phụ trách, diện tích, sức chứa; kho ảo không (`VTKH-BR-05`). */
  private applyRequired(): void {
    const c = this.form.controls;
    const physical = this.physical();
    const required = physical ? [Validators.required] : [];
    c.provinceCode.setValidators(required);
    c.wardCode.setValidators(required);
    c.addressDetail.setValidators(
      physical
        ? [textRequired, Validators.maxLength(200)]
        : [Validators.maxLength(200)],
    );
    c.responsibleUserId.setValidators(required);
    c.code.setValidators(
      !this.codeReadonly()
        ? [textRequired, Validators.maxLength(WAREHOUSE_MAX.code)]
        : [Validators.maxLength(WAREHOUSE_MAX.code)],
    );
    for (const control of [
      c.provinceCode,
      c.wardCode,
      c.addressDetail,
      c.responsibleUserId,
      c.code,
      c.area,
      c.capacity,
    ]) {
      control.updateValueAndValidity({ emitEvent: false });
    }
    this.version.update((n) => n + 1);
  }

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      code: text(c.code),
      name: text(c.name),
      responsibleUserId: text(c.responsibleUserId),
      area: text(c.area),
      capacity: text(c.capacity),
      description: text(c.description),
      productionGroupId: text(c.productionGroupId),
    };
  });

  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const a = this.address.errors();
    const f = (name: string): string => this.k(`form.field.${name}`);
    const basic = this.k('form.section.basic');
    const addr = this.k('form.section.address');
    const spec = (
      id: string,
      target: string,
      section: string,
      label: string,
      text: string | null,
    ): FormMessageSpec => ({ id: `warehouse-${id}`, sectionKey: section, labelKey: label, target, text });
    return buildFormMessages(
      [
        spec('code', WAREHOUSE_FIELD_ID.code, basic, f('code'), e.code),
        spec('name', WAREHOUSE_FIELD_ID.name, basic, f('name'), e.name),
        spec('manager', WAREHOUSE_FIELD_ID.manager, basic, f('manager'), e.responsibleUserId),
        spec('area', WAREHOUSE_FIELD_ID.area, basic, f('area'), e.area),
        spec('capacity', WAREHOUSE_FIELD_ID.capacity, basic, f('capacity'), e.capacity),
        spec('description', WAREHOUSE_FIELD_ID.description, basic, f('description'), e.description),
        spec('province', WAREHOUSE_FIELD_ID.province, addr, 'nongNghiep.chung.diaChi.tinh', a.provinceCode),
        spec('ward', WAREHOUSE_FIELD_ID.ward, addr, 'nongNghiep.chung.diaChi.xa', a.wardCode),
        spec('detail', WAREHOUSE_FIELD_ID.detail, addr, 'nongNghiep.chung.diaChi.chiTiet', a.addressDetail),
      ],
      (key) => this.translate.instant(key) as string,
    );
  });

  // ---- RecordFormStore ----
  protected fetch(id: string): Observable<Warehouse> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(
      toWarehousePayload(this.value(), {
        sendCode: !this._config().warehouseCodeAuto,
        sendGroup: this.showGroup(),
      }),
    );
  }

  protected replace(record: Warehouse): Observable<unknown> {
    return this.service.update(
      record.id,
      toWarehousePayload(this.value(), {
        sendCode: false,
        sendGroup: this.showGroup() && !this.groupLocked(),
        version: record.version,
      }),
    );
  }

  private value(): WarehouseFormValue {
    const v = this.form.getRawValue();
    const num = (raw: string): number | null => {
      const t = raw.trim().replace(',', '.');
      return t === '' || Number.isNaN(Number(t)) ? null : Number(t);
    };
    return {
      code: v.code,
      name: v.name,
      responsibleUserId: v.responsibleUserId,
      areaM2: num(v.area),
      capacityTons: num(v.capacity),
      description: v.description,
      isActive: v.isActive,
      address: this.address.value(),
      productionGroupId: v.productionGroupId,
    };
  }

  protected populate(w: Warehouse | null): void {
    this.address.setStored(w?.address ?? null);
    this.form.reset({
      code: w?.code ?? '',
      name: w?.name ?? '',
      responsibleUserId: w?.responsibleUserId ?? null,
      area: numberToInput(w?.areaM2),
      capacity: numberToInput(w?.capacityTons),
      description: w?.description ?? '',
      isActive: w?.isActive ?? true,
      productionGroupId: w?.productionGroupId ?? null,
      provinceCode: w?.address?.provinceCode ?? null,
      wardCode: w?.address?.wardCode ?? null,
      addressDetail: w?.address?.detail ?? '',
    });
    this.address.load();
    this.applyRequired();
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created
        ? this.k('toast.created')
        : this.k('toast.updated'),
      { name: this.form.controls.name.value.trim() },
    ) as string;
  }
}
