import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, of, switchMap, tap } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { CatalogLookupService } from '../../shared/catalog/services/catalog-lookup.service';
import type { LookupItem } from '../../shared/models/lookup.model';
import { numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { CropSpeciesService } from '../../crop-species/services/crop-species.service';
import { SeasonsService } from '../../seasons/services/seasons.service';
import {
  TASK_ERROR,
  TASK_MAX,
  TASK_REASONS,
  TASK_REASON_OTHER,
  type Task,
} from '../models/task.model';
import {
  toTaskCreatePayload,
  toTaskUpdatePayload,
  type TaskFormValue,
} from '../services/tasks.mapper';
import { TasksService } from '../services/tasks.service';
import { TaskMaterialRows } from './task-material-rows';

/** `id` của các ô — để focus ô lỗi và nối nhãn. Ô nhập thô mang `id` TĨNH trong template (xem `focus-field.ts`). */
export const TASK_FIELD_ID = {
  seasonId: 'task-form-season',
  reason: 'task-form-reason',
  name: 'task-form-name',
  instruction: 'task-form-instruction',
  plannedStartDate: 'task-form-start',
  plannedEndDate: 'task-form-end',
  laborCostType: 'task-form-labor-type',
  laborNorm: 'task-form-labor-norm',
} as const;

export type TaskFormTab = 'info' | 'materials' | 'households';

const NO_ITEMS: readonly LookupItem[] = [];
const MSG = {
  endBeforeStart: 'nongNghiep.tasks.form.validation.endBeforeStart',
  otherNeedsNote: 'nongNghiep.tasks.form.validation.otherNeedsNote',
  laborNorm: 'nongNghiep.tasks.form.validation.laborNormInvalid',
  plotsRequired: 'nongNghiep.tasks.form.validation.plotsRequired',
} as const;

/**
 * Hộp Thêm / Sửa công việc phát sinh (spec màn 57, mục *Hộp thêm / sửa công việc phát sinh*; CV-AC-04.*, 05.*): `Dialog` `lg` ba
 * tab — Thông tin công việc, Danh sách nguyên vật liệu, Danh sách nông hộ (chọn vườn của mùa vụ đã chọn). Mùa vụ chỉ liệt kê mùa
 * vụ Trong mùa vụ (máy chủ lọc theo phạm vi nông hộ); đơn vị cơ sở đọc theo loài của mùa vụ, chỉ đọc. Tài khoản liên kết nông hộ
 * không thấy hai ô cờ (`CV-BR-16`: máy chủ cũng bỏ qua). Sửa: mùa vụ và tab nông hộ chỉ đọc. Việc THEO QUY TRÌNH không đi qua
 * hộp này (hộp ngày riêng, `TaskDatesStore`). Cấp ở `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class TaskFormStore extends RecordDialogStore<Task> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(TasksService);
  private readonly seasons = inject(SeasonsService);
  private readonly species = inject(CropSpeciesService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = TASK_ERROR.notFound;
  protected readonly stateCodes = [TASK_ERROR.invalidStatus, TASK_ERROR.seasonNotInSeason] as const;

  private readonly version = signal(0);

  readonly materials = new TaskMaterialRows(
    this.fb,
    inject(CatalogLookupService),
    this.translate,
    () => this.version(),
    () => this.submitted(),
  );

  readonly form = this.fb.group({
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    reason: this.fb.control('', [Validators.required]),
    name: this.fb.control('', [textRequired, Validators.maxLength(TASK_MAX.name)]),
    instruction: this.fb.control('', [
      Validators.maxLength(TASK_MAX.instruction),
      (c: AbstractControl) =>
        c.parent?.get('reason')?.value === TASK_REASON_OTHER &&
        (typeof c.value !== 'string' || c.value.trim() === '')
          ? { nnRule: { messageKey: MSG.otherNeedsNote } }
          : null,
    ]),
    isRequired: this.fb.control(false),
    needsTechnicalCheck: this.fb.control(false),
    plannedStartDate: this.fb.control<string | null>(null, [Validators.required]),
    plannedEndDate: this.fb.control<string | null>(null, [
      Validators.required,
      (c: AbstractControl) => {
        const start = c.parent?.get('plannedStartDate')?.value as string | null | undefined;
        const end = c.value as string | null;
        return start && end && end < start ? { nnRule: { messageKey: MSG.endBeforeStart } } : null;
      },
    ]),
    laborCostType: this.fb.control('', [Validators.maxLength(TASK_MAX.laborCostType)]),
    laborNorm: this.fb.control('', [
      decimalRule({ messageKey: MSG.laborNorm, required: false, min: 0, maxPlaces: 4 }),
    ]),
    materials: this.materials.rows,
  });

  // ---- mùa vụ, vườn ----
  private readonly seasonItems = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly _seasonsLoading = signal(false);
  readonly seasonsLoading = this._seasonsLoading.asReadonly();
  private readonly _plots = signal<readonly PlotChoice[]>([]);
  /** Vườn của mùa vụ đã chọn (đã lọc theo phạm vi nông hộ của phiên): nguồn của tab *Danh sách nông hộ*. */
  readonly plots = this._plots.asReadonly();
  private readonly _plotsLoading = signal(false);
  readonly plotsLoading = this._plotsLoading.asReadonly();
  private readonly _plotIds = signal<string[]>([]);
  readonly plotIds = this._plotIds.asReadonly();
  private readonly _plotsTouched = signal(false);
  private readonly _baseUnit = signal('');
  /** Mã đơn vị cơ sở theo loài của mùa vụ ("" khi chưa biết): nơi dùng dịch bằng `nongNghiep.chung.donVi.<mã>`. */
  readonly baseUnit = this._baseUnit.asReadonly();
  private readonly _tab = signal<TaskFormTab>('info');
  readonly tab = this._tab.asReadonly();

  /** Ngày bắt đầu đang nhập: cận dưới của ô ngày kết thúc. */
  readonly startDate = computed(() => {
    this.version();
    return this.form.controls.plannedStartDate.value;
  });

  /** Hộ liên kết không thấy hai ô cờ (`CV-BR-16`). */
  readonly flagsHidden = computed(() => this.scope.scoped());
  readonly reasonOptions = TASK_REASONS;
  readonly reasonIsOther = (): boolean => {
    this.version();
    return this.form.controls.reason.value === TASK_REASON_OTHER;
  };

  readonly seasonOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this.seasonItems(),
      activeOnly: false,
      withCode: false,
      keep: own ? { id: own.seasonId, label: own.seasonName, active: true } : null,
      inactiveText: '',
    });
  });

  /** Dòng đếm "Đã chọn {{plots}} vườn của {{households}} nông hộ". */
  readonly selection = computed(() => {
    const ids = new Set(this._plotIds());
    const chosen = this._plots().filter((p) => ids.has(p.plotId));
    return { plots: chosen.length, households: new Set(chosen.map((p) => p.householdId)).size };
  });

  /** Sửa: vườn và nông hộ của việc, hiện chỉ đọc ở tab nông hộ. */
  readonly editTarget = computed(() => {
    const t = this.editing();
    return t ? { plotName: t.plotName, householdName: t.householdName } : null;
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    // "Khác" bật hay tắt thì kiểm lại Hướng dẫn thực hiện; ngày bắt đầu đổi thì kiểm lại ngày kết thúc.
    this.form.controls.reason.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.instruction.updateValueAndValidity());
    this.form.controls.plannedStartDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.plannedEndDate.updateValueAndValidity());
    // Đổi mùa vụ: bỏ các vườn đã chọn, đọc vườn và loài của mùa vụ mới (chỉ khi Thêm; Sửa khoá mùa vụ).
    this.form.controls.seasonId.valueChanges
      .pipe(
        tap(() => {
          this._plotIds.set([]);
          this._plots.set([]);
          this._baseUnit.set('');
        }),
        switchMap((id) => (id && !this.isEdit() ? this.loadSeasonContext(id) : of(null))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  titleKey(): string {
    return this.isEdit() ? 'nongNghiep.tasks.form.titleEdit' : 'nongNghiep.tasks.form.titleCreate';
  }

  // ---- mở hộp ----
  /** Thêm công việc phát sinh. */
  openCreate(hooks: DialogHooks): void {
    this.materials.populate([]);
    this._plotIds.set([]);
    this._plots.set([]);
    this._baseUnit.set('');
    this.openAndLoad(null, hooks);
  }

  /** Sửa công việc phát sinh: `task` là bản CHI TIẾT (có vật tư). */
  openEdit(task: Task, hooks: DialogHooks): void {
    this.materials.populate(task.materials);
    this._plotIds.set([task.plotId]);
    this._plots.set([]);
    this._baseUnit.set(task.baseUnit ?? '');
    this.openAndLoad(task, hooks);
  }

  private openAndLoad(task: Task | null, hooks: DialogHooks): void {
    this._tab.set('info');
    this._plotsTouched.set(false);
    this.materials.load();
    this.loadSeasons();
    this.openDialog(task, hooks);
  }

  setTab(tab: string | undefined): void {
    if (tab === 'info' || tab === 'materials' || tab === 'households') this._tab.set(tab);
  }

  /** Ô lọc theo chọn của ValueHelp ở tab nông hộ. */
  setPlotIds(ids: string[]): void {
    this._plotIds.set(ids);
    this._plotsTouched.set(true);
    this.form.markAsDirty();
    this.version.update((v) => v + 1);
  }

  // ---- lỗi ----
  readonly plotsError = computed<string | null>(() => {
    this.version();
    if (this.isEdit() || this._plotIds().length > 0) return null;
    if (!this._plotsTouched() && !this.submitted()) return null;
    return this.translate.instant(MSG.plotsRequired) as string;
  });

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      seasonId: text(c.seasonId),
      reason: text(c.reason),
      name: text(c.name),
      instruction: text(c.instruction),
      plannedStartDate: text(c.plannedStartDate),
      plannedEndDate: text(c.plannedEndDate),
      laborCostType: text(c.laborCostType),
      laborNorm: text(c.laborNorm),
    };
  });

  /** Số lỗi đang hiện ở mỗi tab — `count` của tab. */
  readonly tabErrors = computed(() => ({
    info: Object.values(this.errors()).filter((e) => e !== null).length,
    materials: this.materials.errorCount(),
    households: this.plotsError() === null ? 0 : 1,
  }));

  /** Kiểm như [Lưu] mà không gửi; lỗi ở tab nào thì mở tab đầu có lỗi để focus được ô lỗi (spec màn 57). */
  override validate(): boolean {
    const base = super.validate();
    const repeat = this.materials.hasRepeat();
    this._plotsTouched.set(true);
    const plotsOk = this.isEdit() || this._plotIds().length > 0;
    const ok = base && !repeat && plotsOk;
    if (!ok) {
      const e = this.tabErrors();
      const info = Object.values(this.errors()).some((x) => x !== null);
      this._tab.set(info ? 'info' : e.materials > 0 || repeat ? 'materials' : 'households');
    }
    return ok;
  }

  // ---- đọc dữ liệu cho ô chọn ----
  private loadSeasons(): void {
    if (this.seasonItems().length > 0) return;
    this._seasonsLoading.set(true);
    this.lookups
      .items('seasons', { status: 'IN_SEASON' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.seasonItems.set(items);
        this._seasonsLoading.set(false);
      });
  }

  /** Vườn của mùa vụ (theo phạm vi nông hộ) và đơn vị cơ sở theo loài của mùa vụ. */
  private loadSeasonContext(seasonId: string): Observable<unknown> {
    this._plotsLoading.set(true);
    return this.seasons.get(seasonId).pipe(
      tap((season) => {
        const scoped = this.scope.scope();
        this._plots.set(
          scoped === null
            ? season.plots
            : season.plots.filter((p) => p.householdId === scoped.householdId),
        );
        this._plotsLoading.set(false);
      }),
      switchMap((season) => this.species.get(season.cropSpeciesId)),
      tap((sp) => this._baseUnit.set(sp.baseUnit)),
      catchError(() => {
        this._plotsLoading.set(false);
        return of(null);
      }),
    );
  }

  // ---- lệnh ----
  protected insert(): Observable<unknown> {
    return this.service.create(toTaskCreatePayload(this.value()));
  }

  protected replace(record: Task): Observable<unknown> {
    return this.service.update(record.id, toTaskUpdatePayload(this.value(), record.version));
  }

  protected populate(t: Task | null): void {
    this.form.reset({
      seasonId: t?.seasonId ?? null,
      reason: t?.reason ? (TASK_REASONS.find(([, key]) => key === t.reason)?.[0] ?? '') : '',
      name: t?.name ?? '',
      instruction: t?.instruction ?? '',
      isRequired: t?.isRequired ?? false,
      needsTechnicalCheck: t?.needsTechnicalCheck ?? false,
      plannedStartDate: t?.plannedStartDate ?? null,
      plannedEndDate: t?.plannedEndDate ?? null,
      laborCostType: t?.laborCostType ?? '',
      laborNorm: numberToInput(t?.laborNorm),
    });
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created ? 'nongNghiep.tasks.toast.created' : 'nongNghiep.tasks.toast.updated',
      { name: this.form.controls.name.value.trim() },
    ) as string;
  }

  private value(): TaskFormValue {
    const v = this.form.getRawValue();
    const hidden = this.flagsHidden();
    return {
      seasonId: v.seasonId ?? '',
      reason: v.reason,
      name: v.name,
      instruction: v.instruction,
      isRequired: hidden ? false : v.isRequired,
      needsTechnicalCheck: hidden ? false : v.needsTechnicalCheck,
      plannedStartDate: v.plannedStartDate ?? '',
      plannedEndDate: v.plannedEndDate ?? '',
      laborCostType: v.laborCostType,
      laborNorm: parseDecimal(v.laborNorm),
      materials: this.materials.values(),
      plotIds: this._plotIds(),
    };
  }
}
