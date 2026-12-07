import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, Subject, catchError, of, switchMap } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { LookupItem } from '../../shared/models/lookup.model';
import { PRODUCTION_MAX } from '../../shared/models/production-numbers';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import { AddressFieldState, buildAddressControls } from '../../shared/state/address-field.state';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { patternRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  type AccountCandidate,
  HOUSEHOLD_ERROR,
  type Household,
  PHONE_PATTERN,
} from '../models/household.model';
import {
  type HouseholdFormValue,
  householdToFormValue,
  toHouseholdPayload,
} from '../services/households.mapper';
import { HouseholdsService } from '../services/households.service';

/** `id` của các ô — bấm tin ở thanh chân là tới đúng ô. */
export const HOUSEHOLD_FIELD_ID = {
  code: 'household-form-code',
  name: 'household-form-name',
  phone: 'household-form-phone',
  email: 'household-form-email',
  gender: 'household-form-gender',
  dateOfBirth: 'household-form-birth-date',
  idNumber: 'household-form-id-number',
  idIssuePlace: 'household-form-id-issue-place',
  idIssueDate: 'household-form-id-issue-date',
  productionGroupId: 'household-form-group',
  userId: 'household-form-account',
} as const;

/** Giá trị `select` Giới tính: `male` | `female` (hạ chữ thường); trống là không chọn. */
export const GENDERS = ['male', 'female'] as const;

const NO_GROUPS: readonly LookupItem[] = [];
const NO_USERS: readonly AccountCandidate[] = [];

/**
 * Form Thêm / Sửa nông hộ (spec màn 50, mục *Form Thêm / Sửa nông hộ*; NH-BR-01, 02, 06, 07, 08) và, ở chế độ **hồ sơ của
 * tôi**, form Sửa hồ sơ của spec màn 51. Ô: Mã (nhập tay), Tên, Số điện thoại (mười chữ số bắt đầu bằng 0 khi có), E-mail,
 * Giới tính, Ngày sinh, CCCD, Nơi cấp, Ngày cấp, Nhóm sản xuất (bắt buộc, nhóm Hoạt động), địa chỉ liên hệ (tỉnh, xã bắt
 * buộc), Tài khoản đăng nhập (người dùng của đơn vị, tuỳ chọn), Hoạt động. Hồ sơ của tôi BỎ bốn ô Mã, Nhóm, Tài khoản, Hoạt
 * động — không vẽ; thân `PUT` giữ nguyên bốn giá trị cũ của bản ghi.
 */
@Injectable()
export class HouseholdFormStore extends RecordFormStore<Household> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(HouseholdsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = HOUSEHOLD_ERROR.notFound;

  private readonly addressControls = buildAddressControls(this.fb, true);
  readonly form = this.fb.group({
    code: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.householdCode)]),
    name: this.fb.control('', [textRequired, Validators.maxLength(PRODUCTION_MAX.householdName)]),
    phone: this.fb.control('', [
      Validators.maxLength(PRODUCTION_MAX.phone),
      patternRule(PHONE_PATTERN, 'nongNghiep.households.validation.phone'),
    ]),
    email: this.fb.control('', [Validators.maxLength(PRODUCTION_MAX.email), Validators.email]),
    gender: this.fb.control<string | null>(null),
    dateOfBirth: this.fb.control<string | null>(null),
    idNumber: this.fb.control('', [Validators.maxLength(PRODUCTION_MAX.idNumber)]),
    idIssuePlace: this.fb.control('', [Validators.maxLength(PRODUCTION_MAX.idIssuePlace)]),
    idIssueDate: this.fb.control<string | null>(null),
    productionGroupId: this.fb.control<string | null>(null, [Validators.required]),
    ...this.addressControls,
    userId: this.fb.control<string | null>(null),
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
  private readonly _mine = signal(false);
  /** Chế độ hồ sơ của tôi: bỏ bốn ô Mã, Nhóm, Tài khoản, Hoạt động (spec màn 51). */
  readonly mine = this._mine.asReadonly();
  private readonly groups = signal<readonly LookupItem[]>(NO_GROUPS);
  private readonly candidates = signal<readonly AccountCandidate[]>(NO_USERS);
  /** Tài khoản vừa chọn ở ô: giữ nhãn khi lần tìm sau thay danh sách ứng viên (ô `searchMode="server"`). */
  private readonly picked = signal<AccountCandidate | null>(null);
  private readonly accountQuery$ = new Subject<string>();
  private readonly _optionsLoading = signal(false);
  readonly optionsLoading = this._optionsLoading.asReadonly();
  /** Có quyền Sửa nông hộ thì ô Tài khoản có danh sách ứng viên (card §3); không thì ô chỉ giữ tài khoản hiện tại. */
  readonly canListAccounts = computed(() => this.auth.coQuyen('nong-nghiep.households.update'));

  /** Hôm nay, ISO — `max` của hai ô ngày (ngày sinh, ngày cấp không ở tương lai). */
  readonly today = new Date().toISOString().slice(0, 10);

  readonly groupOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.groups(),
      activeOnly: true,
      withCode: false,
      keep:
        own && own.productionGroupId !== null
          ? { id: own.productionGroupId, label: own.productionGroupName ?? '', active: true }
          : null,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    });
  });
  readonly userOptions = computed<CoreComboboxOption[]>(() => {
    const label = (u: { userName: string; fullName: string }): string =>
      u.fullName ? `${u.userName} — ${u.fullName}` : u.userName;
    const options = this.candidates().map((u) => ({ key: u.userId, label: label(u) }));
    for (const keep of [this.editing()?.account ?? null, this.picked()]) {
      if (keep && !options.some((o) => o.key === keep.userId)) {
        options.push({ key: keep.userId, label: label(keep) });
      }
    }
    return options;
  });
  readonly genderOptions = computed<CoreComboboxOption[]>(() =>
    GENDERS.map((g) => ({
      key: g,
      label: this.translate.instant(`nongNghiep.households.gender.${g}`) as string,
    })),
  );

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    // Tìm ứng viên trên máy chủ: `switchMap` huỷ lần tìm cũ; lỗi chỉ làm danh sách trống (không kéo cả form đổ).
    this.accountQuery$
      .pipe(
        switchMap((text) =>
          this.service
            .accountCandidates(text.trim(), this.editing()?.id)
            .pipe(catchError(() => of(NO_USERS))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => this.candidates.set(items));
    this.form.controls.userId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => this.picked.set(this.candidates().find((c) => c.userId === id) ?? null));
  }

  /** Gõ vào ô Tài khoản (hay mở danh sách): tìm ứng viên trên máy chủ. */
  searchAccounts(text: string): void {
    if (this.canListAccounts()) this.accountQuery$.next(text);
  }

  /** Mở trang: `id` `null` là Thêm (kèm nhóm điền sẵn từ `?group=`); `mine` là chế độ hồ sơ của tôi. */
  initFor(id: string | null, mine: boolean, presetGroupId: string | null): void {
    this._mine.set(mine);
    const c = this.form.controls;
    // Hồ sơ của tôi không vẽ Mã, Nhóm: hai ô đó không được chặn việc lưu.
    for (const control of [c.code, c.productionGroupId]) {
      if (mine) control.disable({ emitEvent: false });
      else control.enable({ emitEvent: false });
    }
    this.address.load();
    this.loadOptions();
    super.init(id);
    if (id === null && presetGroupId !== null) c.productionGroupId.setValue(presetGroupId);
  }

  titleKey(): string {
    if (this.mine()) return 'nongNghiep.households.mine.form.title';
    return this.isEdit()
      ? 'nongNghiep.households.form.titleEdit'
      : 'nongNghiep.households.form.titleCreate';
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
      phone: text(c.phone),
      email: text(c.email),
      gender: text(c.gender),
      dateOfBirth: text(c.dateOfBirth),
      idNumber: text(c.idNumber),
      idIssuePlace: text(c.idIssuePlace),
      idIssueDate: text(c.idIssueDate),
      productionGroupId: text(c.productionGroupId),
      userId: text(c.userId),
    };
  });

  /** Tin của nút thông báo ở thanh chân: mỗi ô đang lỗi một tin (ô địa chỉ có lỗi ngay dưới ô). */
  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const basic = 'nongNghiep.households.form.section.basic';
    const spec = (
      key: keyof typeof HOUSEHOLD_FIELD_ID,
      section: string,
      label: string,
    ): FormMessageSpec => ({
      id: `household-form-${key}`,
      sectionKey: section,
      labelKey: label,
      target: HOUSEHOLD_FIELD_ID[key],
      text: e[key],
    });
    const f = (name: string): string => `nongNghiep.households.form.field.${name}`;
    return buildFormMessages(
      [
        spec('code', basic, f('code')),
        spec('name', basic, f('name')),
        spec('phone', basic, f('phone')),
        spec('email', basic, f('email')),
        spec('idNumber', basic, f('idNumber')),
        spec('idIssuePlace', basic, f('idIssuePlace')),
        spec('productionGroupId', 'nongNghiep.households.form.section.group', f('group')),
        spec('userId', 'nongNghiep.households.form.section.account', f('accountLink')),
      ],
      (key) => this.translate.instant(key) as string,
    );
  });

  protected fetch(id: string): Observable<Household> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toHouseholdPayload(this.value(null)));
  }

  protected replace(record: Household): Observable<unknown> {
    return this.service.update(record.id, toHouseholdPayload(this.value(record), record.version));
  }

  protected populate(h: Household | null): void {
    this.address.setStored(h?.address ?? null);
    this.form.reset({
      code: h?.code ?? '',
      name: h?.name ?? '',
      phone: h?.phone ?? '',
      email: h?.email ?? '',
      gender: h?.gender ?? null,
      dateOfBirth: h?.dateOfBirth ?? null,
      idNumber: h?.idNumber ?? '',
      idIssuePlace: h?.idIssuePlace ?? '',
      idIssueDate: h?.idIssueDate ?? null,
      productionGroupId: h?.productionGroupId ?? null,
      provinceCode: h?.address.provinceCode ?? null,
      wardCode: h?.address.wardCode ?? null,
      addressDetail: h?.address.detail ?? '',
      userId: h?.account?.userId ?? null,
      isActive: h ? h.status === 'active' : true,
    });
    this.address.load();
  }

  protected savedMessage(created: boolean): string {
    if (this.mine())
      return this.translate.instant('nongNghiep.households.mine.toast.updated') as string;
    return this.translate.instant(
      created ? 'nongNghiep.households.toast.created' : 'nongNghiep.households.toast.updated',
      { name: this.form.controls.name.value.trim() },
    ) as string;
  }

  /** Mã trùng (`CH-TB-12`) dưới ô Mã; tài khoản đã liên kết hộ khác (`CH-TB-12`) dưới ô Tài khoản. */
  protected override rootCodeToField(): Record<string, 'code' | 'userId'> {
    return {
      'NONGNGHIEP.CATALOG.CODE_TAKEN': 'code',
      'NONGNGHIEP.HOUSEHOLD.ACCOUNT_TAKEN': 'userId',
    };
  }

  /**
   * Giá trị ghi. Hồ sơ của tôi: bốn ô không vẽ giữ nguyên giá trị đã tải (`original`) để thân `PUT` đủ và máy chủ không
   * thấy thay đổi nào ở mã, nhóm, liên kết, trạng thái (spec màn 51).
   */
  private value(original: Household | null): HouseholdFormValue {
    const v = this.form.getRawValue();
    const kept = this.mine() && original ? householdToFormValue(original) : null;
    return {
      code: kept?.code ?? v.code,
      name: v.name,
      phone: v.phone,
      email: v.email,
      gender: v.gender,
      dateOfBirth: v.dateOfBirth,
      idNumber: v.idNumber,
      idIssuePlace: v.idIssuePlace,
      idIssueDate: v.idIssueDate,
      productionGroupId: kept ? kept.productionGroupId : v.productionGroupId,
      address: this.address.value(),
      userId: kept ? kept.userId : v.userId,
      isActive: kept ? kept.isActive : v.isActive,
    };
  }

  private loadOptions(): void {
    if (this.mine()) return;
    this._optionsLoading.set(true);
    this.lookups
      .items('production-groups', { isActive: 'true' })
      .pipe(catchError(() => of(NO_GROUPS)))
      .subscribe((items) => {
        this.groups.set(items);
        this._optionsLoading.set(false);
      });
  }
}
