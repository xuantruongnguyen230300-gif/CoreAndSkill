import { DestroyRef, type Signal, type WritableSignal, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type FormControl, type NonNullableFormBuilder, Validators } from '@angular/forms';
import type { TranslateService } from '@ngx-translate/core';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { fieldErrorText } from '../../../../shared/forms/field-error-text';
import { textRequired } from './form-rules';
import {
  ADDRESS_DETAIL_MAX,
  type Address,
  type AddressInput,
  type AdministrativeUnit,
} from '../models/address.model';
import type { AdministrativeUnitsStore } from './administrative-units.store';

/**
 * Ba control của khối địa chỉ — tên trùng field GHI của card (`provinceCode`, `wardCode`, `addressDetail`) để `fieldErrors`
 * `ProvinceCode` / `WardCode` của máy chủ gắn thẳng vào đúng ô qua `applyFormFailure` (card §3: địa chỉ là các field phẳng
 * trong thân của tài nguyên). Trải vào `fb.group({ …, ...buildAddressControls(fb) })` của form chứa nó.
 */
export interface AddressControls {
  readonly provinceCode: FormControl<string | null>;
  readonly wardCode: FormControl<string | null>;
  readonly addressDetail: FormControl<string>;
}

/** `required`: tỉnh và xã bắt buộc (theo card của tài nguyên). Địa chỉ chi tiết luôn không bắt buộc, tối đa 200 ký tự. */
export function buildAddressControls(fb: NonNullableFormBuilder, required = true): AddressControls {
  const batBuoc = required ? [Validators.required] : [];
  return {
    provinceCode: fb.control<string | null>(null, batBuoc),
    wardCode: fb.control<string | null>(null, batBuoc),
    addressDetail: fb.control('', [Validators.maxLength(ADDRESS_DETAIL_MAX)]),
  };
}

/** Câu lỗi dưới từng ô của khối — `null` là chưa có lỗi để hiện. */
export interface AddressErrors {
  readonly provinceCode: string | null;
  readonly wardCode: string | null;
  readonly addressDetail: string | null;
}

/**
 * Trạng thái của khối Tỉnh → Xã (spec màn 44, K7 ô phụ thuộc; spec 49, *Khối địa chỉ*): lựa chọn của hai ô, trạng thái nạp,
 * xoá xã khi người dùng đổi tỉnh, và dòng đọc lên cho trình đọc màn hình. Lớp THƯỜNG, không DI (ADR-0049): form chứa nó tự
 * `new` trong ngữ cảnh inject (đưa `DestroyRef` vào) rồi đưa cả lớp cho `AddressFieldComponent` qua `input()`.
 *
 * Địa chỉ đã lưu mà cặp (tỉnh, xã) không còn trong danh mục (`inCatalog: false`) vẫn hiện được trong ô nhờ `setStored`:
 * giá trị cũ được thêm vào lựa chọn của đúng tỉnh đó, và đổi tỉnh thì xã cũ bị xoá như mọi ca khác (`DCH-AC-02.1`).
 */
export class AddressFieldState {
  private readonly provinceCodeSig: WritableSignal<string | null>;
  private readonly version = signal(0);
  private readonly stored = signal<Address | null>(null);
  private previousProvince: string | null;

  private readonly _announcement = signal('');
  /** Câu đọc lên qua vùng `aria-live="polite"` khi xã bị xoá vì đổi tỉnh. */
  readonly announcement = this._announcement.asReadonly();

  readonly provinceOptions: Signal<readonly CoreComboboxOption[]>;
  readonly wardOptions: Signal<readonly CoreComboboxOption[]>;
  readonly provincesLoading = computed(() => this.units.provincesStatus() === 'loading');
  readonly provincesFailed = computed(() => this.units.provincesStatus() === 'error');
  readonly wardsLoading = computed(
    () => this.units.wardsStatusOf(this.provinceCodeSig()) === 'loading',
  );
  readonly wardsFailed = computed(
    () => this.units.wardsStatusOf(this.provinceCodeSig()) === 'error',
  );
  /** Ô xã chưa dùng được vì chưa chọn tỉnh (hướng dẫn "Chọn tỉnh/thành phố trước."). */
  readonly wardsDisabled = computed(() => this.provinceCodeSig() === null);
  readonly errors: Signal<AddressErrors>;

  constructor(
    readonly controls: AddressControls,
    private readonly units: AdministrativeUnitsStore,
    private readonly translate: TranslateService,
    destroyRef: DestroyRef,
    submitted: Signal<boolean>,
  ) {
    this.provinceCodeSig = signal(controls.provinceCode.value);
    this.previousProvince = controls.provinceCode.value;
    this.provinceOptions = computed(() => {
      const items = this.units.provinces();
      const own = this.stored();
      const extra =
        own && !items.some((u) => u.code === own.provinceCode)
          ? [{ code: own.provinceCode, name: own.provinceName }]
          : [];
      return [...items, ...extra].map(toOption);
    });
    this.wardOptions = computed(() => {
      const province = this.provinceCodeSig();
      const items = this.units.wardsOf(province);
      const own = this.stored();
      const extra =
        own && own.provinceCode === province && !items.some((u) => u.code === own.wardCode)
          ? [{ code: own.wardCode, name: own.wardName }]
          : [];
      return [...items, ...extra].map(toOption);
    });
    this.errors = computed(() => {
      this.version();
      const dangGui = submitted();
      const c = this.controls;
      const text = (control: FormControl): string | null =>
        fieldErrorText(control, dangGui, this.translate);
      return {
        provinceCode: text(c.provinceCode),
        wardCode: text(c.wardCode),
        addressDetail: text(c.addressDetail),
      };
    });

    this.syncWardEnabled();
    controls.provinceCode.valueChanges
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe((code) => this.onProvinceChanged(code));
    // Lỗi hiện theo đã chạm hay chưa: mọi sự kiện của control (giá trị, trạng thái, chạm) làm `errors` tính lại.
    for (const control of [controls.provinceCode, controls.wardCode, controls.addressDetail]) {
      control.events
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe(() => this.version.update((v) => v + 1));
    }
  }

  /** Tỉnh và xã bắt buộc hay không — nhãn ô mang dấu bắt buộc. */
  get required(): boolean {
    return this.controls.provinceCode.hasValidator(Validators.required);
  }

  /** Địa chỉ chi tiết bắt buộc (nhóm sản xuất, NSX-BR-11): nhãn ô mang dấu bắt buộc. */
  get detailRequired(): boolean {
    return this.controls.addressDetail.hasValidator(textRequired);
  }

  /** Mở form: nạp tỉnh, và xã của tỉnh đang chọn (Sửa). Gọi lại an toàn — store không gửi lời gọi trùng. */
  load(): void {
    this.units.loadProvinces();
    const province = this.controls.provinceCode.value;
    if (province !== null) this.units.loadWards(province);
  }

  /** Địa chỉ đang sửa (hay `null` khi Thêm): giữ để tên đã lưu vẫn hiện dù không còn trong danh mục. */
  setStored(address: Address | null): void {
    this.stored.set(address);
  }

  /** Giá trị hiện tại của khối, kể cả ô xã đang khoá. */
  value(): AddressInput {
    const c = this.controls;
    return {
      provinceCode: c.provinceCode.value,
      wardCode: c.wardCode.value,
      addressDetail: c.addressDetail.value,
    };
  }

  /** Nút "Thử lại" khi tỉnh hay xã nạp hỏng. */
  retry(): void {
    this.load();
  }

  private onProvinceChanged(code: string | null): void {
    const doi = code !== this.previousProvince;
    this.previousProvince = code;
    this.provinceCodeSig.set(code);
    if (code !== null) this.units.loadWards(code);
    this.syncWardEnabled();
    // Chỉ NGƯỜI DÙNG đổi tỉnh (control `dirty`) mới xoá xã; `form.reset()` đặt cả hai giá trị cùng lúc trên control sạch.
    if (doi && this.controls.provinceCode.dirty && this.controls.wardCode.value !== null) {
      this.controls.wardCode.setValue(null);
      this._announcement.set(
        this.translate.instant('nongNghiep.chung.chon.daXoaCon', {
          truongCon: this.translate.instant('nongNghiep.chung.diaChi.xa'),
          truongCha: this.translate.instant('nongNghiep.chung.diaChi.tinh'),
        }) as string,
      );
    }
  }

  private syncWardEnabled(): void {
    const ward = this.controls.wardCode;
    if (this.controls.provinceCode.value === null) {
      if (ward.enabled) ward.disable({ emitEvent: false });
    } else if (ward.disabled) {
      ward.enable({ emitEvent: false });
    }
  }
}

function toOption(unit: AdministrativeUnit): CoreComboboxOption {
  return { key: unit.code, label: unit.name };
}
