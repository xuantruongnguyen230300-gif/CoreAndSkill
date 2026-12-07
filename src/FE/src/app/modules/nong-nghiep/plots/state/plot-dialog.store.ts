import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, type ValidatorFn, Validators } from '@angular/forms';
import { EMPTY, Observable, catchError, of } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { LookupItem } from '../../shared/models/lookup.model';
import {
  PRODUCTION_MAX,
  numberToInput,
  parseDecimal,
} from '../../shared/models/production-numbers';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import { AddressFieldState, buildAddressControls } from '../../shared/state/address-field.state';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordFormStore } from '../../shared/state/record-form.store';
import { PLOT_ERROR, type Plot } from '../models/plot.model';
import { toPlotPayload } from '../services/plots.mapper';
import { PlotsService } from '../services/plots.service';

/** Việc nơi dùng làm sau khi hộp ghi xong: tải lại lưới vườn. */
export interface PlotDialogHooks {
  readonly saved: () => void;
}

/** Bối cảnh mở hộp Thêm: nông hộ điền sẵn (có thể khoá), và nhóm thu hẹp danh sách nông hộ (tab của nhóm). */
export interface PlotCreateContext {
  readonly householdId?: string | null;
  /** `true` — khoá ô Nông hộ (hồ sơ của tôi, Thêm vườn ngay trong chi tiết nông hộ). */
  readonly lockHousehold?: boolean;
  readonly groupId?: string | null;
}

const NO_ITEMS: readonly LookupItem[] = [];
const MESSAGE = {
  area: 'nongNghiep.plots.validation.area',
  capacity: 'nongNghiep.plots.validation.productionCapacity',
  productionArea: 'nongNghiep.plots.validation.productionArea',
} as const;

/** `id` của các ô — để focus ô lỗi và nối nhãn. */
export const PLOT_FIELD_ID = {
  household: 'plot-dialog-household',
  name: 'plot-dialog-name',
  areaHa: 'plot-dialog-area',
  productionAreaHa: 'plot-dialog-production-area',
  productionCapacity: 'plot-dialog-capacity',
  landTenure: 'plot-dialog-land-tenure',
  leaseExpiresOn: 'plot-dialog-lease',
} as const;

/**
 * Hộp Thêm / Sửa vườn (spec màn 50, mục *Danh sách vườn*; VAC-BR-01…11): `Dialog` `md`, hai cột — Nông hộ (nông hộ Hoạt động;
 * ở tab nhóm chỉ hộ của nhóm; Sửa: chỉ đọc, không đổi chủ vườn), Tên vườn (được trùng), Diện tích (ha, > 0, tối đa 4 chữ số
 * thập phân), Diện tích sản xuất (không quá diện tích), Năng lực sản xuất (tấn/ha, ≥ 0), khối địa chỉ (chi tiết tuỳ chọn),
 * Quyền sở hữu (hình thức, hạn hợp đồng thuê), Hoạt động. Mã vườn do hệ thống cấp nên KHÔNG có ô. 🚧 Chưa khối ảnh. Cấp ở
 * `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class PlotDialogStore extends RecordFormStore<Plot> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(PlotsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = PLOT_ERROR.notFound;

  private readonly addressControls = buildAddressControls(this.fb, true);
  readonly form = this.fb.group({
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    name: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.plotName)]),
    areaHa: this.fb.control('', [
      decimalRule({
        messageKey: MESSAGE.area,
        required: true,
        min: 0,
        exclusiveMin: true,
        maxPlaces: 4,
      }),
    ]),
    productionAreaHa: this.fb.control('', [
      decimalRule({
        messageKey: MESSAGE.productionArea,
        required: false,
        min: 0,
        exclusiveMin: true,
        maxPlaces: 4,
      }),
    ]),
    productionCapacity: this.fb.control('', [
      decimalRule({ messageKey: MESSAGE.capacity, required: false, min: 0, maxPlaces: 2 }),
    ]),
    ...this.addressControls,
    landTenure: this.fb.control('', [Validators.maxLength(PRODUCTION_MAX.landTenure)]),
    leaseExpiresOn: this.fb.control<string | null>(null),
    isActive: this.fb.control(true),
  });
  readonly address = new AddressFieldState(
    this.addressControls,
    this.units,
    this.translate,
    this.destroyRef,
    this.submitted,
  );

  private readonly version = signal(0);
  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _confirmDiscard = signal(false);
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private readonly _householdLocked = signal(false);
  /** Ô Nông hộ chỉ đọc: khi Sửa (không đổi chủ vườn) hay khi mở từ hồ sơ nông hộ. */
  readonly householdReadonly = computed(() => this.isEdit() || this._householdLocked());
  private readonly households = signal<readonly LookupItem[]>(NO_ITEMS);
  private hooks: PlotDialogHooks | null = null;

  readonly householdOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.households(),
      activeOnly: true,
      keep: own ? { id: own.householdId, label: own.householdName, active: true } : null,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    // Diện tích đổi thì kiểm lại "diện tích sản xuất không quá diện tích" (VAC-BR-09).
    this.form.controls.productionAreaHa.addValidators(this.notAboveArea());
    this.form.controls.areaHa.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.productionAreaHa.updateValueAndValidity());
  }

  /** Ô *Thời hạn hợp đồng thuê* chỉ hiện khi hình thức sở hữu là thuê (card `gardens.md` §0: máy chủ không kiểm quan hệ). */
  readonly showLease = computed(() => {
    this.version();
    return /thuê/i.test(this.form.controls.landTenure.value);
  });

  titleKey(): string {
    return this.isEdit() ? 'nongNghiep.plots.form.titleEdit' : 'nongNghiep.plots.form.titleCreate';
  }

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: Parameters<typeof ruleErrorText>[0]): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      householdId: text(c.householdId),
      name: text(c.name),
      areaHa: text(c.areaHa),
      productionAreaHa: text(c.productionAreaHa),
      productionCapacity: text(c.productionCapacity),
      landTenure: text(c.landTenure),
      leaseExpiresOn: text(c.leaseExpiresOn),
    };
  });

  openCreate(context: PlotCreateContext, hooks: PlotDialogHooks): void {
    this.hooks = hooks;
    this._householdLocked.set(context.lockHousehold === true);
    this.begin(null);
    if (context.householdId) this.form.controls.householdId.setValue(context.householdId);
    this.address.load();
    this.loadHouseholds(context.groupId ?? null);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  openEdit(plot: Plot, hooks: PlotDialogHooks): void {
    this.hooks = hooks;
    this._householdLocked.set(false);
    this.begin(plot);
    this.address.load();
    this.loadHouseholds(null);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  close(): void {
    if (this.saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
  }

  cancel(): void {
    if (this.saving()) return;
    if (!this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.form.markAsPristine();
    this.close();
  }

  submit(): void {
    this.save(() => {
      this._open.set(false);
      this.hooks?.saved();
    });
  }

  /** [Lưu và tạo mới] (chỉ hộp Thêm): lưu xong ở lại hộp với form trống, giữ nông hộ đã điền sẵn (K3). */
  submitAndNew(): void {
    this.save(() => {
      this.hooks?.saved();
      const householdId = this.form.controls.householdId.value;
      this.begin(null);
      if (householdId !== null) this.form.controls.householdId.setValue(householdId);
    });
  }

  protected fetch(): Observable<Plot> {
    return EMPTY;
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toPlotPayload(this.value()));
  }

  protected replace(record: Plot): Observable<unknown> {
    return this.service.update(record.id, toPlotPayload(this.value(), record.version));
  }

  protected populate(p: Plot | null): void {
    this.address.setStored(p?.address ?? null);
    this.form.reset({
      householdId: p?.householdId ?? null,
      name: p?.name ?? '',
      areaHa: numberToInput(p?.areaHa),
      productionAreaHa: numberToInput(p?.productionAreaHa),
      productionCapacity: numberToInput(p?.productionCapacity),
      provinceCode: p?.address.provinceCode ?? null,
      wardCode: p?.address.wardCode ?? null,
      addressDetail: p?.address.detail ?? '',
      landTenure: p?.landTenure ?? '',
      leaseExpiresOn: p?.leaseExpiresOn ?? null,
      isActive: p ? p.status === 'active' : true,
    });
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created ? 'nongNghiep.plots.toast.created' : 'nongNghiep.plots.toast.updated',
      { name: this.form.controls.name.value.trim() },
    ) as string;
  }

  private value(): Parameters<typeof toPlotPayload>[0] {
    const v = this.form.getRawValue();
    return {
      householdId: v.householdId ?? '',
      name: v.name,
      areaHa: parseDecimal(v.areaHa) ?? 0,
      productionAreaHa: parseDecimal(v.productionAreaHa),
      productionCapacity: parseDecimal(v.productionCapacity),
      address: this.address.value(),
      landTenure: v.landTenure,
      // Hình thức không phải thuê thì không gửi hạn thuê (ô đã ẩn).
      leaseExpiresOn: /thuê/i.test(v.landTenure) ? v.leaseExpiresOn : null,
      isActive: v.isActive,
    };
  }

  /** Diện tích sản xuất không quá diện tích (VAC-BR-09); chỉ kiểm khi cả hai đọc được. */
  private notAboveArea(): ValidatorFn {
    return (c) => {
      const production = parseDecimal(typeof c.value === 'string' ? c.value : '');
      const area = parseDecimal(this.form.controls.areaHa.value);
      return production !== null && area !== null && production > area
        ? { nnRule: { messageKey: MESSAGE.productionArea } }
        : null;
    };
  }

  private loadHouseholds(groupId: string | null): void {
    this._optionsLoading.set(true);
    const filters: Record<string, string> = { isActive: 'true' };
    if (groupId !== null) filters['productionGroupId'] = groupId;
    this.lookups
      .items('households', filters)
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.households.set(items);
        this._optionsLoading.set(false);
      });
  }
}
