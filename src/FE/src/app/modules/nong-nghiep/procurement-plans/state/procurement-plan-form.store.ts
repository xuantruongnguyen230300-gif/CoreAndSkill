import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormArray,
  type FormControl,
  FormGroup,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  Observable,
  Subject,
  catchError,
  forkJoin,
  map,
  of,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { YieldForecastsService } from '../../yield-forecasts/services/yield-forecasts.service';
import { dateText } from '../../shared/models/date-text';
import type { LookupItem } from '../../shared/models/lookup.model';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import { numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordFormStore } from '../../shared/state/record-form.store';
import { normalizeRowFailure } from '../../shared/state/row-failure';
import {
  PROCUREMENT_PLAN_ERROR,
  PROCUREMENT_PLAN_MAX,
  type ProcurementPlan,
  type ProcurementUserChoice,
} from '../models/procurement-plan.model';
import { type PlanFormValue, toPlanPayload } from '../services/procurement-plans.mapper';
import { ProcurementPlansService } from '../services/procurement-plans.service';

/** `id` TĨNH của các ô chung — bấm tin ở thanh chân là tới đúng ô; ô của dòng đợt đặt id theo chỉ số ở template. */
export const PLAN_FIELD_ID = {
  productionGroupId: 'plan-form-group',
  seasonId: 'plan-form-season',
  startDate: 'plan-form-start',
  endDate: 'plan-form-end',
  delayDays: 'plan-form-delay',
  note: 'plan-form-note',
} as const;

interface PeriodControls {
  id: FormControl<string | null>;
  name: FormControl<string>;
  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
  forecastQuantity: FormControl<string>;
  plannedQuantity: FormControl<string>;
  unitPrice: FormControl<string>;
  responsibleUserId: FormControl<string | null>;
}
export type PeriodGroup = FormGroup<PeriodControls>;

const K = {
  endBeforeStart: 'nongNghiep.procurementPlans.validation.endBeforeStart',
  batchOutOfRange: 'nongNghiep.procurementPlans.validation.batchOutOfRange',
  unitPrice: 'nongNghiep.procurementPlans.validation.unitPrice',
  quantity: 'nongNghiep.procurementPlans.validation.quantity',
  delayDays: 'nongNghiep.chung.validation.days',
} as const;

const rule = (messageKey: string, params?: Readonly<Record<string, string>>) => ({
  nnRule: { messageKey, ...(params === undefined ? {} : { params }) },
});

/** Điều khiển cha của dòng đợt là `FormGroup` của dòng → `FormArray` → form: đọc ngày của kế hoạch từ gốc. */
const planDates = (c: AbstractControl): { start: string | null; end: string | null } => {
  const root = c.parent?.parent?.parent;
  return {
    start: (root?.get('startDate')?.value as string | null | undefined) ?? null,
    end: (root?.get('endDate')?.value as string | null | undefined) ?? null,
  };
};

/** Ngày kết thúc của kế hoạch phải sau hoặc bằng ngày bắt đầu (`KHTM-AC-01.4`). */
const planEndAfterStart: ValidatorFn = (c) => {
  const start = (c.parent?.get('startDate')?.value as string | null | undefined) ?? null;
  const value = c.value as string | null;
  return start && value && value < start ? rule(K.endBeforeStart) : null;
};

/** Ngày của đợt nằm trong khoảng kế hoạch (`KHTM-AC-01.5`); đợt được chồng nhau (`KHTM-AC-01.6`). */
const inPlan: ValidatorFn = (c) => {
  const { start, end } = planDates(c);
  const value = c.value as string | null;
  if (!value || !start || !end) return null;
  return value < start || value > end
    ? rule(K.batchOutOfRange, { from: dateText(start), to: dateText(end) })
    : null;
};

const periodEndAfterStart: ValidatorFn = (c) => {
  const start = (c.parent?.get('startDate')?.value as string | null | undefined) ?? null;
  const value = c.value as string | null;
  return start && value && value < start ? rule(K.endBeforeStart) : null;
};

const NO_USERS: readonly ProcurementUserChoice[] = [];

/**
 * Form Thêm / Sửa kế hoạch thu mua (spec màn 66, mục *Trang form*; KHTM-BR-01…07). Ô chung: Nhóm sản xuất → Mùa vụ (đổi nhóm thì xoá
 * mùa vụ — K7), Tên, Căn cứ kỳ dự báo, Sản phẩm (ba ô tự điền, chỉ đọc), Ngày bắt đầu, Ngày kết thúc, Thời gian trễ, Ghi chú; khối đợt
 * K5 không bắt buộc có dòng. Sửa kế hoạch Đang tiến hành: chỉ Ghi chú (lưu qua `PUT {id}/note`); Hoàn thành: form chuyển về trang xem.
 * Chốt từ form: lưu rồi chốt trong MỘT lượt khi người dùng xác nhận (`saveAndConfirm`).
 */
@Injectable()
export class ProcurementPlanFormStore extends RecordFormStore<ProcurementPlan> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ProcurementPlansService);
  private readonly seasonsService = inject(SeasonsService);
  private readonly yieldService = inject(YieldForecastsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = PROCUREMENT_PLAN_ERROR.notFound;
  readonly max = PROCUREMENT_PLAN_MAX;

  readonly form = this.fb.group({
    productionGroupId: this.fb.control<string | null>(null, [Validators.required]),
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    startDate: this.fb.control<string | null>(null, [Validators.required]),
    endDate: this.fb.control<string | null>(null, [Validators.required, planEndAfterStart]),
    delayDays: this.fb.control('', [
      decimalRule({
        messageKey: K.delayDays,
        required: false,
        min: 0,
        max: PROCUREMENT_PLAN_MAX.delayDays,
        maxPlaces: 0,
      }),
    ]),
    note: this.fb.control('', [Validators.maxLength(PROCUREMENT_PLAN_MAX.note)]),
    periods: this.fb.array<PeriodGroup>([]),
  });
  readonly periods: FormArray<PeriodGroup> = this.form.controls.periods;

  private readonly version = signal(0);
  private readonly groups = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private readonly _productName = signal('');
  private readonly _forecastBasis = signal('');
  /** Ô tự điền (chỉ đọc): sản phẩm chính của mùa vụ, kỳ dự báo gần nhất. */
  readonly productName = this._productName.asReadonly();
  readonly forecastBasis = this._forecastBasis.asReadonly();

  private readonly userQuery$ = new Subject<string>();
  private readonly users = signal<ReadonlyMap<string, string>>(new Map());

  /** Kế hoạch Đang tiến hành: mọi ô khoá trừ Ghi chú (`KHTM-AC-02.1`). */
  readonly locked = computed(() => this.editing()?.status === 'inProgress');
  /** Kế hoạch Hoàn thành: form Sửa chuyển về trang xem. */
  readonly closed = computed(() => this.editing()?.status === 'completed');
  readonly canConfirm = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('procurement-plans', 'confirm')) &&
      !this.locked() &&
      !this.closed(),
  );
  /**
   * Số đợt trên form chưa có đơn giá: ô trống hay bằng `0` (người dùng chốt 2026-12-04: giá 0 là chưa có giá). Chữ sai dạng không
   * đếm — lỗi của nó đã hiện dưới ô.
   */
  readonly missingPriceCount = computed(() => {
    this.version();
    return this.periods.controls.filter((g) => {
      const raw = g.controls.unitPrice.value;
      return raw.trim() === '' || parseDecimal(raw) === 0;
    }).length;
  });
  readonly seasonChosen = computed(() => {
    this.version();
    return this.form.controls.seasonId.value !== null;
  });
  readonly groupChosen = computed(() => {
    this.version();
    return this.form.controls.productionGroupId.value !== null;
  });

  readonly groupOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.groups(),
      activeOnly: true,
      withCode: false,
      keep: own
        ? { id: own.productionGroupId, label: own.productionGroupName, active: true }
        : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly seasonOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.seasons(),
      activeOnly: false,
      withCode: false,
      keep: own ? { id: own.seasonId, label: own.seasonName, active: true } : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly userOptions = computed<CoreComboboxOption[]>(() =>
    [...this.users()].map(([key, label]) => ({ key, label })),
  );

  constructor() {
    super();
    const c = this.form.controls;
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    c.productionGroupId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      this.loadSeasons(id);
      // Chỉ NGƯỜI DÙNG đổi nhóm (ô `dirty`) mới xoá Mùa vụ; `form.reset()` đặt mọi ô cùng lúc (K7).
      if (c.productionGroupId.dirty) c.seasonId.setValue(null);
    });
    c.seasonId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (c.seasonId.dirty) this.loadSeasonInfo(id);
    });
    // Đổi ngày kế hoạch: ô ngày của mọi đợt kiểm lại — hiện lỗi, không tự xoá giá trị (spec màn 66).
    c.startDate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.endDate.updateValueAndValidity({ emitEvent: false });
      this.revalidatePeriodDates();
    });
    c.endDate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.revalidatePeriodDates();
    });
    this.userQuery$
      .pipe(
        switchMap((text) => this.service.users(text.trim()).pipe(catchError(() => of(NO_USERS)))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => this.rememberUsers(items.map((u) => [u.id, this.userLabel(u)])));
  }

  override init(id: string | null): void {
    this.lookups
      .items('production-groups', { isActive: 'true' })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.groups.set(items));
    this.userQuery$.next('');
    super.init(id);
  }

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.procurementPlans.form.titleEdit'
      : 'nongNghiep.procurementPlans.form.titleCreate';
  }

  /** Ô *Người phụ trách* tìm trên máy chủ theo chữ gõ. */
  searchUsers(text: string): void {
    this.userQuery$.next(text);
  }

  // ---- khối đợt ----

  addPeriod(): PeriodGroup {
    const group: PeriodGroup = this.newPeriod();
    this.periods.push(group);
    this.form.markAsDirty();
    return group;
  }

  removePeriod(index: number): void {
    this.periods.removeAt(index);
    this.form.markAsDirty();
  }

  periodError(group: PeriodGroup, name: keyof PeriodControls): string | null {
    this.version();
    return ruleErrorText(group.controls[name], this.submitted(), this.translate);
  }

  private newPeriod(): PeriodGroup {
    const quantity = (): ValidatorFn =>
      decimalRule({
        messageKey: K.quantity,
        required: false,
        min: 0,
        maxPlaces: PROCUREMENT_PLAN_MAX.quantityPlaces,
      });
    const group: PeriodGroup = this.fb.group({
      id: this.fb.control<string | null>(null),
      name: this.fb.control('', [
        textRequired,
        Validators.maxLength(PROCUREMENT_PLAN_MAX.periodName),
      ]),
      startDate: this.fb.control<string | null>(null, [Validators.required, inPlan]),
      endDate: this.fb.control<string | null>(null, [
        Validators.required,
        inPlan,
        periodEndAfterStart,
      ]),
      forecastQuantity: this.fb.control('', [quantity()]),
      plannedQuantity: this.fb.control('', [quantity()]),
      unitPrice: this.fb.control('', [
        decimalRule({
          messageKey: K.unitPrice,
          required: false,
          min: 0,
          max: PROCUREMENT_PLAN_MAX.maxMoney,
          maxPlaces: 0,
        }),
      ]),
      responsibleUserId: this.fb.control<string | null>(null, [Validators.required]),
    });
    group.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        group.controls.endDate.updateValueAndValidity({ emitEvent: false });
      });
    return group;
  }

  private revalidatePeriodDates(): void {
    for (const g of this.periods.controls) {
      g.controls.startDate.updateValueAndValidity({ emitEvent: false });
      g.controls.endDate.updateValueAndValidity({ emitEvent: false });
    }
    this.version.update((n) => n + 1);
  }

  // ---- lỗi và tin ----

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      productionGroupId: text(c.productionGroupId),
      seasonId: text(c.seasonId),
      startDate: text(c.startDate),
      endDate: text(c.endDate),
      delayDays: text(c.delayDays),
      note: text(c.note),
      periods: this.periods.controls.some((g) =>
        Object.values(g.controls).some((x) => text(x) !== null),
      ),
    };
  });

  /** Tin của nút thông báo ở thanh chân: mỗi ô chung đang lỗi một tin, cộng một tin gộp cho khối đợt. */
  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const f = (name: string): string => `nongNghiep.procurementPlans.form.field.${name}`;
    const s = (name: string): string => `nongNghiep.procurementPlans.form.section.${name}`;
    const spec = (key: keyof typeof PLAN_FIELD_ID, label: string): FormMessageSpec => ({
      id: `plan-form-${key}`,
      sectionKey: s('general'),
      labelKey: label,
      target: PLAN_FIELD_ID[key],
      text: e[key],
    });
    return buildFormMessages(
      [
        spec('productionGroupId', f('group')),
        spec('seasonId', f('season')),
        spec('startDate', f('startDate')),
        spec('endDate', f('endDate')),
        spec('delayDays', f('delayDays')),
        spec('note', f('note')),
        {
          id: 'plan-form-periods',
          sectionKey: s('batches'),
          labelKey: s('batches'),
          text: e.periods ? this.t('nongNghiep.procurementPlans.form.batch.hasErrors') : null,
        },
      ],
      (key) => this.t(key),
    );
  });

  // ---- chốt từ form ----

  /**
   * Lưu (nếu cần) rồi chốt trong MỘT lượt khi người dùng xác nhận: Thêm → `POST`, Sửa đã đổi → `PUT`; sau đó đọc lại `version` và
   * `POST …/confirm`. Trả `id` của kế hoạch. `onSaved` nhận `id` ngay khi bước lưu xong — kể cả khi bước chốt sau đó bị từ chối, để
   * trang Thêm biết bản ghi đã có mà rời tuyến `new`.
   *
   * Sửa mà `PUT` đã xong rồi bước chốt bị từ chối: form về `pristine` ngay sau `PUT` và bản ghi đang sửa đổi sang bản vừa đọc lại (có
   * `version` mới) — bấm Chốt lần nữa chỉ chạy lại bước chốt, không gửi `PUT` với `version` cũ (409). Đổi ô rồi bấm nữa thì `PUT`
   * mang `version` mới.
   */
  saveAndConfirm(onSaved?: (id: string) => void): Observable<string> {
    const editing = this.editing();
    const value = this.value();
    const wrote = editing !== null && this.form.dirty;
    const save$: Observable<string> =
      editing === null
        ? this.service.create(toPlanPayload(value, { create: true })).pipe(map((r) => r.id))
        : wrote
          ? this.service
              .update(editing.id, toPlanPayload(value, { version: editing.version }))
              .pipe(
                tap(() => this.form.markAsPristine()),
                map(() => editing.id),
              )
          : of(editing.id);
    return save$.pipe(
      tap((id) => onSaved?.(id)),
      switchMap((id) => this.service.get(id)),
      tap((fresh) => {
        if (wrote) this.begin(fresh);
      }),
      switchMap((fresh) => this.service.confirm(fresh.id, fresh.version).pipe(map(() => fresh.id))),
      catchError((err: unknown) => throwError(() => normalizeRowFailure(err))),
    );
  }

  /** Sau khi chốt xong form về `pristine` để `unsavedChangesGuard` không hỏi lại. */
  markSaved(): void {
    this.form.markAsPristine();
  }

  /** Chốt khi chưa có đợt nào: chặn TRƯỚC khi hỏi (`KHTM-AC-02.2`, `KHTM-TB-03`). */
  get hasPeriods(): boolean {
    return this.periods.length > 0;
  }

  // ---- RecordFormStore ----

  protected fetch(id: string): Observable<ProcurementPlan> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service
      .create(toPlanPayload(this.value(), { create: true }))
      .pipe(catchError((err: unknown) => throwError(() => normalizeRowFailure(err))));
  }

  protected replace(record: ProcurementPlan): Observable<unknown> {
    const v = this.value();
    const call$ = this.locked()
      ? this.service.updateNote(record.id, v.note.trim(), record.version)
      : this.service.update(record.id, toPlanPayload(v, { version: record.version }));
    return call$.pipe(catchError((err: unknown) => throwError(() => normalizeRowFailure(err))));
  }

  protected populate(plan: ProcurementPlan | null): void {
    this.form.enable({ emitEvent: false });
    this.periods.clear({ emitEvent: false });
    this.form.reset({
      productionGroupId: plan?.productionGroupId ?? null,
      seasonId: plan?.seasonId ?? null,
      startDate: plan?.startDate ?? null,
      endDate: plan?.endDate ?? null,
      delayDays: numberToInput(plan?.delayDays),
      note: plan?.note ?? '',
    });
    for (const p of plan?.periods ?? []) {
      const g = this.newPeriod();
      g.reset({
        id: p.id,
        name: p.name,
        startDate: p.startDate,
        endDate: p.endDate,
        forecastQuantity: numberToInput(p.forecastQuantity),
        plannedQuantity: numberToInput(p.plannedQuantity),
        unitPrice: numberToInput(p.unitPrice),
        responsibleUserId: p.responsibleUserId,
      });
      this.periods.push(g, { emitEvent: false });
    }
    this._productName.set(plan?.agriProductName ?? '');
    this._forecastBasis.set(plan?.forecastPeriodName ?? '');
    this.rememberUsers((plan?.periods ?? []).map((p) => [p.responsibleUserId, p.responsibleName]));
    if (plan !== null) {
      // Thêm đã có nhóm/mùa vụ bị khoá khi Sửa (card §5: không đổi `seasonId`).
      this.form.controls.productionGroupId.disable({ emitEvent: false });
      this.form.controls.seasonId.disable({ emitEvent: false });
    }
    if (plan?.status === 'inProgress') this.lockToNote();
    this.form.markAsPristine();
    this.version.update((n) => n + 1);
  }

  protected savedMessage(created: boolean): string {
    // Thêm: tên do máy chủ sinh nên lúc này chưa có — câu không nêu tên; Sửa nêu tên kế hoạch đang sửa.
    return created
      ? this.t('nongNghiep.procurementPlans.toast.createdPlain')
      : this.t('nongNghiep.procurementPlans.toast.updated', { name: this.editing()?.name ?? '' });
  }

  protected override fail(err: unknown): void {
    super.fail(normalizeRowFailure(err));
  }

  // ---- nội bộ ----

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  private value(): PlanFormValue {
    const v = this.form.getRawValue();
    return {
      seasonId: v.seasonId ?? '',
      startDate: v.startDate ?? '',
      endDate: v.endDate ?? '',
      delayDays: parseDecimal(v.delayDays),
      note: v.note,
      periods: v.periods.map((p) => ({
        id: p.id,
        name: p.name,
        startDate: p.startDate ?? '',
        endDate: p.endDate ?? '',
        forecastQuantity: parseDecimal(p.forecastQuantity),
        plannedQuantity: parseDecimal(p.plannedQuantity),
        unitPrice: parseDecimal(p.unitPrice),
        responsibleUserId: p.responsibleUserId ?? '',
      })),
    };
  }

  private lockToNote(): void {
    const c = this.form.controls;
    for (const control of [c.startDate, c.endDate, c.delayDays, c.periods]) {
      control.disable({ emitEvent: false });
    }
  }

  private userLabel(u: ProcurementUserChoice): string {
    return u.fullName ? `${u.userName} — ${u.fullName}` : u.userName;
  }

  private rememberUsers(entries: readonly (readonly [string, string])[]): void {
    const next = new Map(this.users());
    for (const [id, label] of entries) if (id !== '' && label !== '') next.set(id, label);
    this.users.set(next);
  }

  private loadSeasons(groupId: string | null): void {
    if (groupId === null) {
      this.seasons.set([]);
      return;
    }
    this.lookups
      .items('seasons', { productionGroupId: groupId })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.seasons.set(items));
  }

  /** Mùa vụ vừa chọn: điền Sản phẩm (sản phẩm chính) và Căn cứ kỳ dự báo (kỳ gần nhất, bắt đầu muộn nhất — `P4-Q04`). */
  private loadSeasonInfo(seasonId: string | null): void {
    this._productName.set('');
    this._forecastBasis.set('');
    if (seasonId === null) return;
    forkJoin({
      season: this.seasonsService.get(seasonId).pipe(catchError(() => of(null))),
      forecast: this.yieldService
        .list({
          page: 1,
          pageSize: 1,
          sortBy: 'startDate',
          sortDescending: true,
          filters: { seasonId },
        })
        .pipe(catchError(() => of(null))),
    }).subscribe(({ season, forecast }) => {
      if (this.form.controls.seasonId.value !== seasonId) return;
      this._productName.set(season?.mainProductName ?? '');
      this._forecastBasis.set(forecast?.items[0]?.name ?? '');
    });
  }
}
