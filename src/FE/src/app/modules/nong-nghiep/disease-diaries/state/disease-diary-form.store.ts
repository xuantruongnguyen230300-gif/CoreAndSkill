import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, of, switchMap, tap } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { dateText, todayIso } from '../../shared/models/date-text';
import type { LookupItem } from '../../shared/models/lookup.model';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { ruleErrorText } from '../../shared/state/form-rules';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { DIARY_ERROR, DIARY_MAX } from '../models/disease-diary.model';
import { toDiaryPayload } from '../services/disease-diaries.mapper';
import { DiseaseDiariesService } from '../services/disease-diaries.service';

/** `id` của các ô — để focus ô lỗi và nối nhãn. Ô nhập thô mang `id` TĨNH trong template (xem `focus-field.ts`). */
export const DIARY_FIELD_ID = {
  seasonId: 'diary-form-season',
  householdId: 'diary-form-household',
  plotId: 'diary-form-plot',
  diseaseId: 'diary-form-disease',
  recordedDate: 'diary-form-recorded',
  description: 'diary-form-description',
} as const;

const NO_ITEMS: readonly LookupItem[] = [];
const MSG = {
  future: 'nongNghiep.diseaseDiaries.validation.recordedAtFuture',
  beforeSeason: 'nongNghiep.diseaseDiaries.validation.beforeSeasonStart',
} as const;

/**
 * Hộp Ghi nhật ký dịch bệnh (spec màn 58, mục *Hộp ghi nhật ký*; NKDB-AC-02.*): `Dialog` `md`, hai cột. Chuỗi phụ thuộc (spec
 * màn 52, C5): Mùa vụ (chỉ Trong mùa vụ) → Nông hộ (hộ có vườn trong mùa vụ) → Vườn (vườn của hộ đó trong mùa vụ đó); đổi ô cha
 * thì xoá ô con và đọc lên. Tài khoản liên kết nông hộ: ô Nông hộ cố định là hộ mình (chỉ đọc), chuỗi còn Mùa vụ → Vườn.
 * Thời gian ghi nhận chỉ có ngày, không sau hôm nay và không trước ngày bắt đầu mùa vụ. Trạng thái yêu cầu cấp phát KHÔNG phải ô
 * nhập (luôn Không yêu cầu). Tệp đính kèm CHƯA có: card chưa có hợp đồng tệp (lệch spec, ghi ở báo cáo). [Lưu và tạo mới] giữ
 * Mùa vụ và Nông hộ. Cấp ở `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class DiseaseDiaryFormStore extends RecordDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(DiseaseDiariesService);
  private readonly seasons = inject(SeasonsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = DIARY_ERROR.notFound;
  protected readonly stateCodes = [DIARY_ERROR.seasonNotInSeason] as const;

  private readonly version = signal(0);
  /** Khai TRƯỚC `form`: bộ kiểm ngày chạy ngay lúc dựng control và đọc tín hiệu này. */
  private readonly _seasonStart = signal<string | null>(null);
  private readonly seasonStart = this._seasonStart.asReadonly();

  readonly form = this.fb.group({
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    plotId: this.fb.control<string | null>(null, [Validators.required]),
    diseaseId: this.fb.control<string | null>(null, [Validators.required]),
    recordedDate: this.fb.control<string | null>(todayIso(), [
      Validators.required,
      (c: AbstractControl) => {
        const value = c.value as string | null;
        if (!value) return null;
        if (value > todayIso()) return { nnRule: { messageKey: MSG.future } };
        const start = this.seasonStart();
        return start !== null && value < start
          ? { nnRule: { messageKey: MSG.beforeSeason, params: { date: dateText(start) } } }
          : null;
      },
    ]),
    description: this.fb.control('', [Validators.maxLength(DIARY_MAX.description)]),
  });
  readonly max = DIARY_MAX;
  /** Ngày lớn nhất chọn được: hôm nay. */
  readonly today = todayIso();

  // ---- nguồn của các ô ----
  private readonly seasonItems = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly diseaseItems = signal<readonly LookupItem[]>(NO_ITEMS);
  private readonly _seasonsLoading = signal(false);
  readonly seasonsLoading = this._seasonsLoading.asReadonly();
  private readonly _diseasesLoading = signal(false);
  readonly diseasesLoading = this._diseasesLoading.asReadonly();
  private readonly _plotsLoading = signal(false);
  /** Đang đọc vườn của mùa vụ vừa chọn: hai ô con `loading`. */
  readonly plotsLoading = this._plotsLoading.asReadonly();
  private readonly seasonPlots = signal<readonly PlotChoice[]>([]);
  private readonly _notice = signal<string | null>(null);
  /** Câu đọc lên khi đổi ô cha xoá ô con (K7): "Đã xoá nông hộ, vườn vì đổi mùa vụ." */
  readonly notice = this._notice.asReadonly();
  private readonly _focusPlotTick = signal(0);
  /** Tăng sau [Lưu và tạo mới]: hộp đưa focus vào ô Vườn. */
  readonly focusPlotTick = this._focusPlotTick.asReadonly();

  /** Ô Nông hộ cố định là hộ của phiên (tài khoản liên kết): chỉ đọc (`NKDB-AC-02.8`). */
  readonly householdFixed = computed(() => this.scope.scoped());

  readonly seasonOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this.seasonItems(),
      activeOnly: false,
      withCode: false,
      inactiveText: '',
    }),
  );
  readonly diseaseOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this.diseaseItems(),
      activeOnly: true,
      inactiveText: this.translate.instant('nongNghiep.chung.trangThai.inactive') as string,
    }),
  );
  readonly householdOptions = computed<CoreComboboxOption[]>(() => {
    const scoped = this.scope.scope();
    if (scoped !== null) return [{ key: scoped.householdId, label: scoped.householdName }];
    const seen = new Map<string, string>();
    for (const p of this.seasonPlots()) seen.set(p.householdId, p.householdName);
    return [...seen].map(([key, label]) => ({ key, label }));
  });
  readonly plotOptions = computed<CoreComboboxOption[]>(() => {
    this.version();
    const household = this.form.controls.householdId.value;
    return this.seasonPlots()
      .filter((p) => p.householdId === household)
      .map((p) => ({ key: p.plotId, label: p.plotName }));
  });

  /** Hướng dẫn của ô phụ thuộc đang khoá (K7): chỉ hiện khi ô cha chưa chọn. */
  readonly householdHint = computed<string | null>(() => {
    this.version();
    return this.form.controls.seasonId.value
      ? null
      : (this.translate.instant('nongNghiep.diseaseDiaries.form.hint.pickSeasonFirst') as string);
  });
  readonly plotHint = computed<string | null>(() => {
    this.version();
    if (!this.form.controls.seasonId.value) {
      return this.translate.instant(
        'nongNghiep.diseaseDiaries.form.hint.pickSeasonFirst',
      ) as string;
    }
    return this.form.controls.householdId.value
      ? null
      : (this.translate.instant(
          'nongNghiep.diseaseDiaries.form.hint.pickHouseholdFirst',
        ) as string);
  });
  /** Hộ chưa có mùa vụ Trong mùa vụ nào có vườn của mình: ô Mùa vụ rỗng kèm hướng dẫn. */
  readonly noSeasonHint = computed<string | null>(() =>
    this.scope.scoped() && !this._seasonsLoading() && this.seasonItems().length === 0
      ? (this.translate.instant('nongNghiep.diseaseDiaries.form.noSeason') as string)
      : null,
  );

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      seasonId: text(c.seasonId),
      householdId: text(c.householdId),
      plotId: text(c.plotId),
      diseaseId: text(c.diseaseId),
      recordedDate: text(c.recordedDate),
      description: text(c.description),
    };
  });

  /** Cận dưới của ô ngày: ngày bắt đầu mùa vụ đã chọn. */
  readonly minDate = computed(() => this.seasonStart());

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    // Đổi mùa vụ: xoá nông hộ và vườn (K7), đọc vườn của mùa vụ mới.
    this.form.controls.seasonId.valueChanges
      .pipe(
        tap(() => this.onSeasonChanged()),
        switchMap((id) => (id ? this.loadSeasonContext(id) : of(null))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
    // Đổi nông hộ: xoá vườn.
    this.form.controls.householdId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.onHouseholdChanged());
  }

  // ---- mở hộp ----
  openCreate(hooks: DialogHooks): void {
    this.seasonPlots.set([]);
    this._seasonStart.set(null);
    this._notice.set(null);
    this.loadSeasons();
    this.loadDiseases();
    this.openDialog(null, hooks);
    this.syncEnabled();
  }

  /** [Lưu và tạo mới]: lưu xong ở lại hộp, làm trắng form, GIỮ Mùa vụ và Nông hộ, focus vào ô Vườn (spec màn 58). */
  submitAndNew(): void {
    this.save(() => {
      this.hooks?.saved();
      const { seasonId, householdId } = this.form.getRawValue();
      this.begin(null);
      this.form.patchValue({ seasonId, householdId }, { emitEvent: false });
      this.syncEnabled();
      this.version.update((v) => v + 1);
      this._focusPlotTick.update((n) => n + 1);
    });
  }

  private onSeasonChanged(): void {
    const c = this.form.controls;
    const cleared: string[] = [];
    if (!this.scope.scoped()) {
      if (c.householdId.value !== null) cleared.push(this.label('household'));
      c.householdId.setValue(null, { emitEvent: false });
    }
    if (c.plotId.value !== null) cleared.push(this.label('plot'));
    c.plotId.setValue(null, { emitEvent: false });
    this.seasonPlots.set([]);
    this._seasonStart.set(null);
    this.setNotice(cleared, 'season');
    this.syncEnabled();
    this.version.update((v) => v + 1);
  }

  private onHouseholdChanged(): void {
    const c = this.form.controls;
    if (c.plotId.value !== null) {
      c.plotId.setValue(null, { emitEvent: false });
      this.setNotice([this.label('plot')], 'household');
    }
    this.syncEnabled();
  }

  private label(field: string): string {
    return (
      this.translate.instant(`nongNghiep.diseaseDiaries.form.field.${field}`) as string
    ).toLowerCase();
  }

  private setNotice(cleared: readonly string[], parent: 'season' | 'household'): void {
    this._notice.set(
      cleared.length === 0
        ? null
        : (this.translate.instant('nongNghiep.chung.chon.daXoaCon', {
            truongCon: cleared.join(', '),
            truongCha: this.label(parent),
          }) as string),
    );
  }

  /** Ô phụ thuộc `disabled` tới khi ô cha có giá trị (K7): Nông hộ theo Mùa vụ (hộ liên kết: luôn có); Vườn theo cả hai. */
  private syncEnabled(): void {
    const c = this.form.controls;
    const set = (control: AbstractControl, on: boolean): void => {
      if (on && control.disabled) control.enable({ emitEvent: false });
      if (!on && control.enabled) control.disable({ emitEvent: false });
    };
    set(c.householdId, c.seasonId.value !== null && !this.scope.scoped());
    set(c.plotId, c.seasonId.value !== null && c.householdId.value !== null);
    // Hộ liên kết: ô Nông hộ chỉ đọc nhưng vẫn là một control có giá trị — luôn bật để `getRawValue` và kiểm lỗi thấy nó.
    if (this.scope.scoped()) set(c.householdId, true);
  }

  // ---- đọc dữ liệu cho ô chọn ----
  private loadSeasons(): void {
    this._seasonsLoading.set(true);
    this.lookups
      .items('seasons', { status: 'IN_SEASON' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.seasonItems.set(items);
        this._seasonsLoading.set(false);
      });
  }

  private loadDiseases(): void {
    if (this.diseaseItems().length > 0) return;
    this._diseasesLoading.set(true);
    this.lookups
      .items('diseases', { isActive: 'true' })
      .pipe(catchError(() => of(NO_ITEMS)))
      .subscribe((items) => {
        this.diseaseItems.set(items);
        this._diseasesLoading.set(false);
      });
  }

  /** Vườn của mùa vụ (đã lọc theo phạm vi nông hộ) và ngày bắt đầu mùa vụ (cận dưới của ngày ghi nhận). */
  private loadSeasonContext(seasonId: string): Observable<unknown> {
    this._plotsLoading.set(true);
    return this.seasons.get(seasonId).pipe(
      tap((season) => {
        const scoped = this.scope.scope();
        this.seasonPlots.set(
          scoped === null
            ? season.plots
            : season.plots.filter((p) => p.householdId === scoped.householdId),
        );
        this._seasonStart.set(season.startDate);
        this.form.controls.recordedDate.updateValueAndValidity();
        this._plotsLoading.set(false);
        this.syncEnabled();
      }),
      catchError(() => {
        this._plotsLoading.set(false);
        return of(null);
      }),
    );
  }

  // ---- lệnh ----
  protected insert(): Observable<unknown> {
    const v = this.form.getRawValue();
    return this.service.create(
      toDiaryPayload({
        seasonId: v.seasonId ?? '',
        // Hộ liên kết: máy chủ bỏ qua `householdId` rỗng (hộ cố định là hộ mình) — vẫn gửi giá trị đã biết.
        householdId: v.householdId ?? '',
        plotId: v.plotId ?? '',
        diseaseId: v.diseaseId ?? '',
        recordedDate: v.recordedDate ?? '',
        description: v.description,
      }),
    );
  }

  protected replace(): Observable<unknown> {
    return of(null);
  }

  protected populate(): void {
    const scoped = this.scope.scope();
    this.form.reset(
      {
        seasonId: null,
        householdId: scoped?.householdId ?? null,
        plotId: null,
        diseaseId: null,
        recordedDate: todayIso(),
        description: '',
      },
      { emitEvent: false },
    );
    this.syncEnabled();
    this.version.update((v) => v + 1);
  }

  protected savedMessage(): string {
    return this.translate.instant('nongNghiep.diseaseDiaries.toast.created') as string;
  }
}
