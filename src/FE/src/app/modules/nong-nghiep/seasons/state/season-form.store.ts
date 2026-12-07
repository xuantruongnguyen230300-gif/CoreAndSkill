import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { ProductionGroupsService } from '../../production-groups/services/production-groups.service';
import { ProductionProcessesService } from '../../production-processes/services/production-processes.service';
import { dateText } from '../../shared/models/date-text';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { AdministrativeUnitsStore } from '../../shared/state/administrative-units.store';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import type { PlotPickerStore } from '../../shared/state/plot-picker.store';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  type LaunchBlocker,
  type LaunchResult,
  SEASON_ERROR,
  SEASON_MAX,
  type Season,
} from '../models/season.model';
import { type SeasonFormValue, toSeasonPayload } from '../services/seasons.mapper';
import { SeasonsService } from '../services/seasons.service';
import { SeasonFormOptions } from './season-form-options';
import { normalizeSeasonFailure } from './season-failure';

/** `id` của các ô — bấm tin ở thanh chân là tới đúng ô. */
export const SEASON_FIELD_ID = {
  productionGroupId: 'season-form-group',
  name: 'season-form-name',
  cropVarietyId: 'season-form-variety',
  provinceCode: 'season-form-province',
  seasonType: 'season-form-type',
  mainProductId: 'season-form-product',
  processId: 'season-form-process',
  diseaseRegulationId: 'season-form-regulation',
  startDate: 'season-form-start',
  expectedEndDate: 'season-form-end',
  harvest: 'season-form-harvest',
  lastLaunchDate: 'season-form-deadline',
  note: 'season-form-note',
  plots: 'season-form-plots',
} as const;

const K = {
  endBeforeStart: 'nongNghiep.seasons.validation.endBeforeStart',
  harvestOutOfRange: 'nongNghiep.seasons.validation.harvestOutOfRange',
  deadlineOutOfRange: 'nongNghiep.seasons.validation.deadlineOutOfRange',
} as const;

const NO_PLOTS: readonly PlotChoice[] = [];

/** Lỗi theo khoảng ngày — mang khoảng hợp lệ để câu nêu đúng ngày (`{{from}}` – `{{to}}`). */
interface RangeError {
  readonly messageKey: string;
  readonly from: string;
  readonly to: string;
}
const rangeError = (messageKey: string, from: string, to: string) => ({
  nnRange: { messageKey, from, to } satisfies RangeError,
});
const sibling = (c: AbstractControl, name: string): string | null =>
  (c.parent?.get(name)?.value as string | null | undefined) ?? null;

/** Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu (`MV-AC-01.8`). */
const endAfterStart: ValidatorFn = (c) => {
  const start = sibling(c, 'startDate');
  const value = c.value as string | null;
  return start && value && value < start ? rangeError(K.endBeforeStart, start, '') : null;
};
/** Ngày phải nằm trong [bắt đầu, kết thúc dự kiến] (`MV-AC-01.9`, `MV-BR-09`). */
const withinSeason =
  (messageKey: string): ValidatorFn =>
  (c) => {
    const start = sibling(c, 'startDate');
    const end = sibling(c, 'expectedEndDate');
    const value = c.value as string | null;
    if (!value || !start || !end) return null;
    return value < start || value > end ? rangeError(messageKey, start, end) : null;
  };

/**
 * Form Thêm / Sửa mùa vụ (spec màn 55, mục *Form Thêm / Sửa mùa vụ*; MV-BR-01…03, 06…09, 11). Mười ba ô cộng khối vườn: Nhóm sản
 * xuất (điền Lĩnh vực, Loài, Sản phẩm chính; đổi nhóm thì xoá Giống, Quy trình, Quy định, Vườn — K7), Tên, Giống, Khu vực, Loại
 * thời vụ, Quy trình (Hoạt động, cùng loài, khớp giống và khu vực nếu quy trình có — `GĐ P2-Q08`), Quy định, năm ô ngày. Mùa vụ
 * Trong mùa vụ chỉ sửa ba ô (kết thúc dự kiến, thu hoạch, ghi chú; `MV-AC-05.2`). Khởi chạy từ form: lưu và khởi chạy trong MỘT
 * lệnh máy chủ khi người dùng xác nhận (`MV-AC-03.2`).
 */
@Injectable()
export class SeasonFormStore extends RecordFormStore<Season> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(SeasonsService);
  private readonly auth = inject(AuthService);
  private readonly units = inject(AdministrativeUnitsStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = SEASON_ERROR.notFound;

  readonly options = new SeasonFormOptions(
    inject(ProductionGroupsService),
    inject(ProductionProcessesService),
    inject(LookupOptionsService),
  );

  readonly form = this.fb.group({
    productionGroupId: this.fb.control<string | null>(null, [Validators.required]),
    name: this.fb.control('', [textRequired, Validators.maxLength(SEASON_MAX.name)]),
    cropVarietyId: this.fb.control<string | null>(null),
    provinceCode: this.fb.control<string | null>(null),
    seasonType: this.fb.control(''),
    mainProductId: this.fb.control<string | null>(null),
    processId: this.fb.control<string | null>(null, [Validators.required]),
    diseaseRegulationId: this.fb.control<string | null>(null),
    startDate: this.fb.control<string | null>(null, [Validators.required]),
    expectedEndDate: this.fb.control<string | null>(null, [Validators.required, endAfterStart]),
    harvestFrom: this.fb.control<string | null>(null, [
      Validators.required,
      withinSeason(K.harvestOutOfRange),
    ]),
    harvestTo: this.fb.control<string | null>(null, [
      Validators.required,
      withinSeason(K.harvestOutOfRange),
    ]),
    lastLaunchDate: this.fb.control<string | null>(null, [
      Validators.required,
      withinSeason(K.deadlineOutOfRange),
    ]),
    note: this.fb.control('', [Validators.maxLength(SEASON_MAX.note)]),
    /** Vườn đã chọn (chỉ id) — lỗi `PlotIds` của máy chủ hiện dưới khối vườn. */
    plotIds: this.fb.control<readonly string[]>([]),
  });

  private readonly version = signal(0);
  private readonly speciesId = signal<string | null>(null);
  private readonly _plots = signal<readonly PlotChoice[]>(NO_PLOTS);
  /** Vườn đã chọn của form (bảng *Nông hộ và vườn*). */
  readonly plots = this._plots.asReadonly();
  private readonly _announcement = signal('');
  /** Câu đọc lên (vùng `aria-live`): "Đã xoá giống vì đổi nhóm sản xuất", "Đã gỡ vườn …". */
  readonly announcement = this._announcement.asReadonly();

  /** Mùa vụ Trong mùa vụ: chỉ ba ô sửa được; khối vườn chỉ đọc (`MV-AC-05.2`, `GĐ P2-Q06`). */
  readonly locked = computed(() => this.editing()?.status === 'running');
  /** Mùa vụ đã đóng (Hoàn thành, Đã huỷ): form Sửa chuyển về chi tiết. */
  readonly closed = computed(() => {
    const s = this.editing()?.status;
    return s === 'completed' || s === 'cancelled';
  });
  /** Khối *Nông hộ và vườn* chỉ vẽ khi có quyền Gán vườn. */
  readonly canAssign = computed(() => this.auth.coQuyen(nongNghiepPermission('seasons', 'assign')));
  readonly canLaunch = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('seasons', 'launch')) &&
      !this.locked() &&
      !this.closed(),
  );
  readonly groupChosen = computed(() => this.speciesId() !== null);

  /** Số vườn và số nông hộ khác nhau đang chọn — chữ tạm; số chính thức do máy chủ tính sau khi lưu (`MV-AC-02.2`). */
  readonly plotSummary = computed(() => ({
    plots: this._plots().length,
    households: new Set(this._plots().map((p) => p.householdId)).size,
  }));

  private readonly group = computed(() => {
    const id = this.formValue().productionGroupId;
    return id === null ? null : (this.options.groups().find((g) => g.id === id) ?? null);
  });
  /** Giá trị cả form, tính lại mỗi lần form đổi (điều khiển của Angular không phải signal). */
  private readonly formValue = computed(() => {
    this.version();
    return this.form.getRawValue();
  });

  readonly speciesName = computed(
    () => this.group()?.cropSpeciesName ?? this.editing()?.cropSpeciesName ?? '',
  );
  /** Tiêu chuẩn lấy từ quy trình đang chọn (chỉ đọc, `MV-AC-01.6`). */
  readonly standard = computed(() => {
    const id = this.formValue().processId;
    const own = this.editing();
    return (
      this.options.processes().find((p) => p.id === id)?.standard ??
      (own && own.processId === id ? own.standard : '')
    );
  });

  readonly dateLimits = computed(() => {
    const v = this.formValue();
    return { start: v.startDate, end: v.expectedEndDate };
  });
  /** Giá trị cho ô khoảng ngày thu hoạch; chỉ khi đủ hai đầu. */
  readonly harvestRange = computed(() => {
    const v = this.formValue();
    return v.harvestFrom && v.harvestTo ? { start: v.harvestFrom, end: v.harvestTo } : null;
  });

  readonly groupOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.options
        .groups()
        .map((g) => ({ id: g.id, code: g.code, name: g.name, active: true })),
      activeOnly: true,
      withCode: false,
      keep: own
        ? {
            id: own.productionGroupId,
            label: own.productionGroupName,
            active: own.productionGroupActive,
          }
        : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly varietyOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.options.varieties(),
      activeOnly: true,
      withCode: false,
      keep:
        own?.cropVarietyId && own.cropSpeciesId === this.speciesId()
          ? {
              id: own.cropVarietyId,
              label: own.cropVarietyName ?? '',
              active: own.cropVarietyActive !== false,
            }
          : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly productOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.options.products(),
      activeOnly: true,
      withCode: false,
      keep:
        own?.mainProductId && own.cropSpeciesId === this.speciesId()
          ? {
              id: own.mainProductId,
              label: own.mainProductName ?? '',
              active: own.mainProductActive !== false,
            }
          : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly regulationOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.options.regulations(),
      activeOnly: true,
      withCode: false,
      keep:
        own?.regulationId && own.cropSpeciesId === this.speciesId()
          ? {
              id: own.regulationId,
              label: own.regulationName ?? '',
              active: own.regulationActive !== false,
            }
          : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });
  readonly provinceOptions = computed<CoreComboboxOption[]>(() =>
    this.units.provinces().map((p) => ({ key: p.code, label: p.name })),
  );

  /**
   * Quy trình cùng loài (nguồn đã lọc), cộng khớp giống và khu vực khi quy trình có khai (`GĐ P2-Q08`): quy trình có giống thì
   * phải cùng giống mùa vụ; có khu vực thì tỉnh của mùa vụ (khi chọn) nằm trong đó. Máy chủ kiểm lại khi lưu. Quy trình đang
   * trỏ tới ở form Sửa luôn có mặt — kể cả đã Dừng hoạt động, kèm chữ "Ngừng hoạt động" (`MV-AC-03.4`).
   */
  readonly processOptions = computed<CoreComboboxOption[]>(() => {
    const v = this.formValue();
    const own = this.editing();
    const options = this.options
      .processes()
      .filter(
        (p) =>
          (p.cropVarietyId === null || p.cropVarietyId === v.cropVarietyId) &&
          (p.provinces.length === 0 ||
            v.provinceCode === null ||
            p.provinces.some((x) => x.code === v.provinceCode)),
      )
      .map((p): CoreComboboxOption => ({ key: p.id, label: p.name }));
    if (own && own.processId === v.processId && !options.some((o) => o.key === own.processId)) {
      const stopped = own.processStatus !== 'active';
      options.push({
        key: own.processId,
        label: own.processName,
        ...(stopped ? { description: this.t('nongNghiep.chung.trangThai.inactive') } : {}),
      });
    }
    return options;
  });

  constructor() {
    super();
    const c = this.form.controls;
    c.productionGroupId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      const group = this.options.groups().find((g) => g.id === id) ?? null;
      this.speciesId.set(group?.cropSpeciesId ?? null);
      this.syncEnabled();
      // Chỉ NGƯỜI DÙNG đổi nhóm (ô `dirty`) mới xoá ô con; `form.reset()` đặt mọi ô cùng lúc (K7).
      if (c.productionGroupId.dirty) this.clearChildrenOfGroup(group?.mainProductId ?? null);
      this.options.loadForSpecies(group?.cropSpeciesId ?? null);
    });
    c.cropVarietyId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (c.cropVarietyId.dirty)
        this.dropProcessIfMismatched('nongNghiep.seasons.form.field.variety');
    });
    c.provinceCode.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (c.provinceCode.dirty)
        this.dropProcessIfMismatched('nongNghiep.seasons.form.field.region');
    });
    // Ngày bắt đầu, kết thúc đổi thì các ô ngày phụ thuộc kiểm lại (hiện lỗi, không tự xoá giá trị — spec màn 55).
    c.startDate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.revalidate(c.expectedEndDate, c.harvestFrom, c.harvestTo, c.lastLaunchDate);
    });
    c.expectedEndDate.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.revalidate(c.harvestFrom, c.harvestTo, c.lastLaunchDate);
    });
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    this.syncEnabled();
  }

  /** Mở trang: nạp tỉnh, nhóm; Sửa thì sau khi bản ghi về còn nạp giống, quy trình… theo loài. */
  override init(id: string | null): void {
    this.units.loadProvinces();
    this.options.loadGroups();
    super.init(id);
  }

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.seasons.form.titleEdit'
      : 'nongNghiep.seasons.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `ruleErrorText` quyết (fe-ui-conventions.md §6.5); lỗi khoảng ngày nêu đúng ngày. */
  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null => {
      const range: unknown = control.errors?.['nnRange'];
      if (
        range !== undefined &&
        (control.touched || submitted) &&
        !('server' in (control.errors ?? {}))
      ) {
        const r = range as RangeError;
        return this.translate.instant(r.messageKey, {
          from: dateText(r.from),
          to: dateText(r.to),
        }) as string;
      }
      return ruleErrorText(control, submitted, this.translate);
    };
    return {
      productionGroupId: text(c.productionGroupId),
      name: text(c.name),
      cropVarietyId: text(c.cropVarietyId),
      provinceCode: text(c.provinceCode),
      seasonType: text(c.seasonType),
      mainProductId: text(c.mainProductId),
      processId: text(c.processId),
      diseaseRegulationId: text(c.diseaseRegulationId),
      startDate: text(c.startDate),
      expectedEndDate: text(c.expectedEndDate),
      harvest: text(c.harvestFrom) ?? text(c.harvestTo),
      lastLaunchDate: text(c.lastLaunchDate),
      note: text(c.note),
      plots: text(c.plotIds),
    };
  });

  /** Tin của nút thông báo ở thanh chân: mỗi ô đang lỗi một tin. */
  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const f = (name: string): string => `nongNghiep.seasons.form.field.${name}`;
    const s = (name: string): string => `nongNghiep.seasons.form.section.${name}`;
    const spec = (
      key: keyof typeof SEASON_FIELD_ID,
      section: string,
      label: string,
    ): FormMessageSpec => ({
      id: `season-form-${key}`,
      sectionKey: section,
      labelKey: label,
      target: SEASON_FIELD_ID[key],
      text: e[key as keyof typeof e] ?? null,
    });
    return buildFormMessages(
      [
        spec('productionGroupId', s('general'), f('group')),
        spec('name', s('general'), f('name')),
        spec('cropVarietyId', s('general'), f('variety')),
        spec('provinceCode', s('general'), f('region')),
        spec('mainProductId', s('general'), f('mainProduct')),
        spec('processId', s('process'), f('process')),
        spec('diseaseRegulationId', s('process'), f('regulation')),
        spec('startDate', s('time'), f('startDate')),
        spec('expectedEndDate', s('time'), f('expectedEnd')),
        spec('harvest', s('time'), f('harvestRange')),
        spec('lastLaunchDate', s('time'), f('launchDeadline')),
        spec('note', s('time'), f('note')),
        spec('plots', s('plots'), f('plots')),
      ],
      (key) => this.t(key),
    );
  });

  /** Ô khoảng ngày thu hoạch (một ô, hai điều khiển `harvestFrom`, `harvestTo`); `null` là xoá ô. */
  setHarvest(range: { readonly start: string; readonly end: string } | null): void {
    const c = this.form.controls;
    c.harvestFrom.setValue(range?.start ?? null);
    c.harvestTo.setValue(range?.end ?? null);
    c.harvestFrom.markAsDirty();
    c.harvestTo.markAsDirty();
    c.harvestFrom.markAsTouched();
    c.harvestTo.markAsTouched();
  }

  // ---- vườn ----

  /** [Chọn vườn…]: mở hộp C7 cho nhóm đang chọn; [Chọn] đưa tập chọn vào bảng, lưu cùng [Lưu]. */
  openPicker(picker: PlotPickerStore): void {
    const groupId = this.form.controls.productionGroupId.value;
    if (groupId === null) return;
    const v = this.form.getRawValue();
    picker.openFor({
      loader: (q) =>
        this.service.plotOptions(
          groupId,
          {
            seasonId: this.editing()?.id ?? null,
            startDate: v.startDate,
            endDate: v.expectedEndDate,
          },
          q,
        ),
      initial: this._plots(),
      picked: (selected) => this.setPlots(selected),
    });
  }

  private setPlots(list: readonly PlotChoice[]): void {
    this._plots.set(list);
    const control = this.form.controls.plotIds;
    control.setValue(list.map((p) => p.plotId));
    control.markAsDirty();
    this.form.markAsDirty();
  }

  /** Gỡ một vườn khỏi bảng; trả `plotId` của vườn kế để trang đưa focus (hết thì `null` — vào nút "Chọn vườn…"). */
  removePlot(plotId: string): string | null {
    const list = this._plots();
    const index = list.findIndex((p) => p.plotId === plotId);
    if (index < 0) return null;
    const removed = list[index];
    this.setPlots(list.filter((p) => p.plotId !== plotId));
    this._announcement.set(
      this.t('nongNghiep.seasons.form.plots.announceRemoved', { name: removed.plotName }),
    );
    const rest = this._plots();
    return rest[Math.min(index, rest.length - 1)]?.plotId ?? null;
  }

  // ---- Khởi chạy từ form ----

  /** Điều kiện khởi chạy kiểm được ngay ở form: chưa có vườn (`MV-AC-03.1`), quá hạn khởi chạy (`MV-AC-03.3`). */
  launchBlockers(today: string): LaunchBlocker[] {
    const blockers: LaunchBlocker[] = [];
    if (this._plots().length === 0) blockers.push({ code: 'noPlots', params: {} });
    const deadline = this.form.controls.lastLaunchDate.value;
    if (deadline !== null && today > deadline) {
      blockers.push({ code: 'deadlinePassed', params: { Deadline: deadline } });
    }
    return blockers;
  }

  /**
   * Lưu và khởi chạy khi người dùng xác nhận trong hộp. Thêm: MỘT lệnh `POST` với `launch = true` (một giao dịch,
   * `MV-AC-03.2`). Sửa: lưu phần đã đổi, đọc lại `version`, rồi khởi chạy.
   */
  saveAndLaunch(): Observable<{ readonly id: string; readonly result: LaunchResult }> {
    const editing = this.editing();
    const plotCount = this._plots().length;
    const households = this.plotSummary().households;
    const local = (id: string): { id: string; result: LaunchResult } => ({
      id,
      result: { taskCount: 0, plotCount, householdCount: households, missingPriceItemCount: 0 },
    });
    if (editing === null) {
      return this.service.create(toSeasonPayload(this.value(), { launch: true })).pipe(
        map(({ id }) => local(id)),
        catchError((err: unknown) => throwError(() => normalizeSeasonFailure(err))),
      );
    }
    const save$ = this.form.dirty
      ? this.service.update(editing.id, toSeasonPayload(this.value(), { version: editing.version }))
      : of(undefined);
    return save$.pipe(
      switchMap(() => this.service.get(editing.id)),
      switchMap((fresh) => this.service.launch(editing.id, fresh.version)),
      map((result) => ({ id: editing.id, result })),
      catchError((err: unknown) => throwError(() => normalizeSeasonFailure(err))),
    );
  }

  /** Sau khi khởi chạy xong form về `pristine` để `unsavedChangesGuard` không hỏi lại. */
  markSaved(): void {
    this.form.markAsPristine();
  }

  // ---- RecordFormStore ----

  protected fetch(id: string): Observable<Season> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service
      .create(toSeasonPayload(this.value()))
      .pipe(catchError((err: unknown) => throwError(() => normalizeSeasonFailure(err))));
  }

  protected replace(record: Season): Observable<unknown> {
    return this.service
      .update(record.id, toSeasonPayload(this.value(), { version: record.version }))
      .pipe(catchError((err: unknown) => throwError(() => normalizeSeasonFailure(err))));
  }

  protected populate(s: Season | null): void {
    this.form.enable({ emitEvent: false });
    this.form.reset({
      productionGroupId: s?.productionGroupId ?? null,
      name: s?.name ?? '',
      cropVarietyId: s?.cropVarietyId ?? null,
      provinceCode: s?.provinceCode ?? null,
      seasonType: s?.seasonType ?? '',
      mainProductId: s?.mainProductId ?? null,
      processId: s?.processId ?? null,
      diseaseRegulationId: s?.regulationId ?? null,
      startDate: s?.startDate ?? null,
      expectedEndDate: s?.expectedEndDate ?? null,
      harvestFrom: s?.harvestFrom ?? null,
      harvestTo: s?.harvestTo ?? null,
      lastLaunchDate: s?.lastLaunchDate ?? null,
      note: s?.note ?? '',
      plotIds: (s?.plots ?? []).map((p) => p.plotId),
    });
    this._plots.set(s?.plots ?? NO_PLOTS);
    this.speciesId.set(s?.cropSpeciesId ?? null);
    this.options.loadForSpecies(s?.cropSpeciesId ?? null);
    this._announcement.set('');
    this.syncEnabled();
    if (s?.status === 'running') this.lockToThreeFields();
  }

  protected savedMessage(created: boolean): string {
    const name = this.form.controls.name.value.trim();
    return this.t(
      created ? 'nongNghiep.seasons.toast.created' : 'nongNghiep.seasons.toast.updated',
      {
        name,
      },
    );
  }

  // ---- nội bộ ----

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  private value(): SeasonFormValue {
    const v = this.form.getRawValue();
    const editing = this.editing();
    // Gửi `plotIds` khi có quyền Gán vườn và mùa vụ chưa chạy; ngược lại vắng = giữ nguyên (card §6).
    const sendPlots = this.canAssign() && editing?.status !== 'running';
    return {
      productionGroupId: v.productionGroupId ?? '',
      name: v.name,
      cropVarietyId: v.cropVarietyId,
      provinceCode: v.provinceCode,
      seasonType: v.seasonType === 'main' || v.seasonType === 'offSeason' ? v.seasonType : null,
      mainProductId: v.mainProductId,
      processId: v.processId ?? '',
      regulationId: v.diseaseRegulationId,
      startDate: v.startDate ?? '',
      expectedEndDate: v.expectedEndDate ?? '',
      harvestFrom: v.harvestFrom ?? '',
      harvestTo: v.harvestTo ?? '',
      lastLaunchDate: v.lastLaunchDate ?? '',
      note: v.note,
      ...(sendPlots ? { plotIds: this._plots().map((p) => p.plotId) } : {}),
    };
  }

  /** Giống, quy trình, quy định, vườn khoá tới khi chọn nhóm (K7); khi đã khoá theo trạng thái thì không mở lại. */
  private syncEnabled(): void {
    if (this.locked()) return;
    const c = this.form.controls;
    const dependents = [c.cropVarietyId, c.mainProductId, c.processId, c.diseaseRegulationId];
    for (const control of dependents) {
      if (this.speciesId() === null) {
        if (control.enabled) control.disable({ emitEvent: false });
      } else if (control.disabled) {
        control.enable({ emitEvent: false });
      }
    }
  }

  private lockToThreeFields(): void {
    const c = this.form.controls;
    for (const control of [
      c.productionGroupId,
      c.name,
      c.cropVarietyId,
      c.provinceCode,
      c.seasonType,
      c.mainProductId,
      c.processId,
      c.diseaseRegulationId,
      c.startDate,
      c.lastLaunchDate,
      c.plotIds,
    ]) {
      control.disable({ emitEvent: false });
    }
  }

  /** Đổi nhóm: xoá Giống, Quy trình, Quy định, Vườn; Sản phẩm chính điền theo nhóm mới; đọc lên các ô đã xoá (K7). */
  private clearChildrenOfGroup(mainProductId: string | null): void {
    const c = this.form.controls;
    const cleared: string[] = [];
    const clear = (control: AbstractControl, labelKey: string): void => {
      if (control.value !== null && control.value !== '') cleared.push(labelKey);
      control.setValue(null);
    };
    clear(c.cropVarietyId, 'nongNghiep.seasons.form.field.variety');
    clear(c.processId, 'nongNghiep.seasons.form.field.process');
    clear(c.diseaseRegulationId, 'nongNghiep.seasons.form.field.regulation');
    c.mainProductId.setValue(mainProductId);
    if (this._plots().length > 0) {
      cleared.push('nongNghiep.seasons.form.field.plots');
      this._plots.set(NO_PLOTS);
      c.plotIds.setValue([]);
    }
    this.announceCleared(cleared, 'nongNghiep.seasons.form.field.group');
  }

  /** Đổi giống hay khu vực: quy trình không còn hợp thì xoá (K7). */
  private dropProcessIfMismatched(parentKey: string): void {
    const id = this.form.controls.processId.value;
    if (id === null) return;
    // Chờ ô `processOptions` tính lại theo giá trị mới: đọc trực tiếp bằng cùng điều kiện lọc.
    queueMicrotask(() => {
      if (this.processOptions().some((o) => o.key === id)) return;
      this.form.controls.processId.setValue(null);
      this.announceCleared(['nongNghiep.seasons.form.field.process'], parentKey);
    });
  }

  private announceCleared(childKeys: readonly string[], parentKey: string): void {
    if (childKeys.length === 0) return;
    this._announcement.set(
      this.t('nongNghiep.chung.chon.daXoaCon', {
        truongCon: childKeys.map((k) => this.t(k).toLowerCase()).join(', '),
        truongCha: this.t(parentKey).toLowerCase(),
      }),
    );
  }

  private revalidate(...controls: readonly AbstractControl[]): void {
    for (const control of controls) control.updateValueAndValidity({ emitEvent: false });
    this.version.update((n) => n + 1);
  }
}
