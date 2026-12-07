import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, of } from 'rxjs';

import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { LookupItem } from '../../shared/models/lookup.model';
import {
  PRODUCTION_MAX,
  numberToInput,
  parseDecimal,
} from '../../shared/models/production-numbers';
import { PRODUCTION_STANDARDS, standardLabelKey } from '../../shared/models/production-standards';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import {
  type AddressControls,
  AddressFieldState,
  buildAddressControls,
} from '../../shared/state/address-field.state';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordFormStore } from '../../shared/state/record-form.store';
import { PRODUCTION_GROUP_ERROR, type ProductionGroup } from '../models/production-group.model';
import { toProductionGroupPayload } from '../services/production-groups.mapper';
import { ProductionGroupsService } from '../services/production-groups.service';

/** `id` của các ô — bấm tin ở thanh chân là tới đúng ô. */
export const GROUP_FIELD_ID = {
  code: 'group-form-code',
  name: 'group-form-name',
  standard: 'group-form-standard',
  cropSpeciesId: 'group-form-species',
  mainProductId: 'group-form-product',
  plantingAreaCode: 'group-form-planting-area',
  longitude: 'group-form-longitude',
  latitude: 'group-form-latitude',
} as const;

const NO_ITEMS: readonly LookupItem[] = [];
const MESSAGE = {
  longitude: 'nongNghiep.productionGroups.validation.longitude',
  latitude: 'nongNghiep.productionGroups.validation.latitude',
} as const;

/**
 * Form Thêm / Sửa nhóm sản xuất (spec màn 49, mục *Form Thêm / Sửa nhóm sản xuất*; NSX-BR-01, 02, 03, 07, 08, 11). Mười ô
 * cộng khối địa chỉ: Mã (khoá khi Sửa, NSX-BR-02), Tên, Lĩnh vực (chỉ Trồng trọt), Tiêu chuẩn (22 giá trị), Loài nuôi
 * trồng (loài Hoạt động), Sản phẩm chính (phụ thuộc loài — đổi loài thì xoá sản phẩm, K7), Mã số vùng trồng, Công khai,
 * Hoạt động, địa chỉ (chi tiết bắt buộc — NSX-BR-11), Kinh độ, Vĩ độ (hai số nhập tay). 🚧 Chưa khối Hình ảnh (việc tải
 * tệp chưa có card): ô ảnh bắt buộc của spec chưa vẽ.
 */
@Injectable()
export class ProductionGroupFormStore extends RecordFormStore<ProductionGroup> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ProductionGroupsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = PRODUCTION_GROUP_ERROR.notFound;

  /** Địa chỉ chi tiết BẮT BUỘC ở nhóm (NSX-BR-11), khác nông hộ và vườn (tuỳ chọn). */
  private readonly addressControls = this.withRequiredDetail(buildAddressControls(this.fb, true));
  readonly form = this.fb.group({
    code: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.groupCode)]),
    name: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.groupName)]),
    field: this.fb.control('CROP'),
    standard: this.fb.control<string | null>(null, [Validators.required]),
    cropSpeciesId: this.fb.control<string | null>(null, [Validators.required]),
    mainProductId: this.fb.control<string | null>(null, [Validators.required]),
    plantingAreaCode: this.fb.control('', [Validators.maxLength(PRODUCTION_MAX.plantingAreaCode)]),
    isPublic: this.fb.control(true),
    isActive: this.fb.control(true),
    ...this.addressControls,
    longitude: this.fb.control('', [
      decimalRule({ messageKey: MESSAGE.longitude, required: true, min: -180, max: 180 }),
    ]),
    latitude: this.fb.control('', [
      decimalRule({ messageKey: MESSAGE.latitude, required: true, min: -90, max: 90 }),
    ]),
  });
  /** Khối địa chỉ — chi tiết bắt buộc ở nhóm (NSX-BR-11), khác nông hộ và vườn. */
  readonly address = new AddressFieldState(
    this.addressControls,
    this.units,
    this.translate,
    this.destroyRef,
    this.submitted,
  );

  private readonly version = signal(0);
  private readonly species = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly products = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  private readonly speciesId = signal<string | null>(null);
  /** Chưa chọn loài thì ô sản phẩm khoá, kèm hướng dẫn "Chọn loài nuôi trồng trước." (K7). */
  readonly productsDisabled = computed(() => this.speciesId() === null);

  readonly standardOptions = computed<CoreComboboxOption[]>(() =>
    PRODUCTION_STANDARDS.map((code) => ({
      key: code,
      label: this.translate.instant(standardLabelKey(code)) as string,
    })),
  );
  readonly speciesOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.species(),
      activeOnly: true,
      withCode: false,
      keep: own ? { id: own.cropSpeciesId, label: own.cropSpeciesName, active: true } : null,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });
  readonly productOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    const keep =
      own?.mainProductId && own.cropSpeciesId === this.speciesId()
        ? { id: own.mainProductId, label: own.mainProductName ?? '', active: true }
        : null;
    return lookupComboOptions({
      items: this.products(),
      activeOnly: true,
      withCode: false,
      keep,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });

  constructor() {
    super();
    const c = this.form.controls;
    c.cropSpeciesId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      this.speciesId.set(id);
      this.syncProductEnabled();
      // Chỉ NGƯỜI DÙNG đổi loài (ô `dirty`) mới xoá sản phẩm; `form.reset()` đặt cả hai cùng lúc (K7, NSX-AC-02.7).
      if (c.cropSpeciesId.dirty && c.mainProductId.value !== null) c.mainProductId.setValue(null);
      this.loadProducts(id);
    });
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    this.syncProductEnabled();
  }

  /** Mở trang: nạp tỉnh, loài; Sửa thì sau khi bản ghi về còn nạp sản phẩm, xã của nhóm. */
  override init(id: string | null): void {
    this.address.load();
    this.loadSpecies();
    super.init(id);
  }

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.productionGroups.form.titleEdit'
      : 'nongNghiep.productionGroups.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `ruleErrorText` quyết (fe-ui-conventions.md §6.5). */
  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: Parameters<typeof ruleErrorText>[0]): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      code: text(c.code),
      name: text(c.name),
      standard: text(c.standard),
      cropSpeciesId: text(c.cropSpeciesId),
      mainProductId: text(c.mainProductId),
      plantingAreaCode: text(c.plantingAreaCode),
      longitude: text(c.longitude),
      latitude: text(c.latitude),
    };
  });

  /** Tin của nút thông báo ở thanh chân: mỗi ô đang lỗi một tin (ô địa chỉ có lỗi ngay dưới ô). */
  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const k = (f: string): string => `nongNghiep.productionGroups.form.field.${f}`;
    const basic = 'nongNghiep.productionGroups.form.section.basic';
    const geo = 'nongNghiep.productionGroups.form.section.address';
    const spec = (
      key: keyof typeof GROUP_FIELD_ID,
      section: string,
      label: string,
    ): FormMessageSpec => ({
      id: `group-form-${key}`,
      sectionKey: section,
      labelKey: label,
      target: GROUP_FIELD_ID[key],
      text: e[key],
    });
    return buildFormMessages(
      [
        spec('code', basic, k('code')),
        spec('name', basic, k('name')),
        spec('standard', basic, k('standard')),
        spec('cropSpeciesId', basic, k('cropSpecies')),
        spec('mainProductId', basic, k('mainProduct')),
        spec('plantingAreaCode', basic, k('plantingAreaCode')),
        spec('longitude', geo, k('longitude')),
        spec('latitude', geo, k('latitude')),
      ],
      (key) => this.translate.instant(key) as string,
    );
  });

  protected fetch(id: string): Observable<ProductionGroup> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toProductionGroupPayload(this.value()));
  }

  protected replace(record: ProductionGroup): Observable<unknown> {
    return this.service.update(record.id, toProductionGroupPayload(this.value(), record.version));
  }

  protected populate(g: ProductionGroup | null): void {
    this.address.setStored(g?.address ?? null);
    this.form.reset({
      code: g?.code ?? '',
      name: g?.name ?? '',
      field: 'CROP',
      standard: g?.standard ?? null,
      cropSpeciesId: g?.cropSpeciesId ?? null,
      mainProductId: g?.mainProductId ?? null,
      plantingAreaCode: g?.plantingAreaCode ?? '',
      isPublic: g?.isPublic ?? true,
      isActive: g ? g.status === 'active' : true,
      provinceCode: g?.address.provinceCode ?? null,
      wardCode: g?.address.wardCode ?? null,
      addressDetail: g?.address.detail ?? '',
      longitude: numberToInput(g?.longitude),
      latitude: numberToInput(g?.latitude),
    });
    this.speciesId.set(g?.cropSpeciesId ?? null);
    this.syncProductEnabled();
    this.loadProducts(g?.cropSpeciesId ?? null);
    this.address.load();
  }

  protected savedMessage(created: boolean): string {
    const name = this.form.controls.name.value.trim();
    return this.translate.instant(
      created
        ? 'nongNghiep.productionGroups.toast.created'
        : 'nongNghiep.productionGroups.toast.updated',
      { name },
    ) as string;
  }

  /** Mã trùng (`CH-TB-12`): hiện dưới ô Mã dù máy chủ trả ở gốc envelope. */
  protected override rootCodeToField(): Record<string, 'code'> {
    return { 'NONGNGHIEP.CATALOG.CODE_TAKEN': 'code' };
  }

  private value(): Parameters<typeof toProductionGroupPayload>[0] {
    const v = this.form.getRawValue();
    return {
      code: v.code,
      name: v.name,
      standard: v.standard ?? '',
      cropSpeciesId: v.cropSpeciesId ?? '',
      mainProductId: v.mainProductId,
      plantingAreaCode: v.plantingAreaCode,
      isPublic: v.isPublic,
      isActive: v.isActive,
      address: this.address.value(),
      longitude: parseDecimal(v.longitude) ?? 0,
      latitude: parseDecimal(v.latitude) ?? 0,
    };
  }

  private withRequiredDetail(controls: AddressControls): AddressControls {
    controls.addressDetail.addValidators(textRequired);
    return controls;
  }

  private syncProductEnabled(): void {
    const product = this.form.controls.mainProductId;
    if (this.speciesId() === null) {
      if (product.enabled) product.disable({ emitEvent: false });
    } else if (product.disabled) {
      product.enable({ emitEvent: false });
    }
  }

  private loadSpecies(): void {
    this._optionsLoading.set(true);
    this.lookups
      .items('crop-species', { isActive: 'true' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.species.set(items);
        this._optionsLoading.set(false);
      });
  }

  private loadProducts(speciesId: string | null): void {
    if (speciesId === null) {
      this.products.set(NO_ITEMS);
      return;
    }
    this.lookups
      .items('agri-products', { cropSpeciesId: speciesId, isActive: 'true' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        if (this.speciesId() === speciesId) this.products.set(items);
      });
  }
}
