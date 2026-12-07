import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, of } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { dateText } from '../../shared/models/date-text';
import { standardLabelKey } from '../../shared/models/production-standards';
import { ruleErrorText } from '../../shared/state/form-rules';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { unitLabel } from '../../shared/state/summary-text';
import type { Season } from '../../seasons/models/season.model';
import { SeasonsService } from '../../seasons/services/seasons.service';
import {
  YIELD_CYCLES,
  YIELD_ERROR,
  type YieldCycle,
  type YieldPeriod,
} from '../models/yield-forecast.model';
import { toYieldCreatePayload, toYieldUpdatePayload } from '../services/yield-forecasts.mapper';
import { YieldForecastsService } from '../services/yield-forecasts.service';

/** `id` của các ô — để focus ô lỗi và nối nhãn. Ô nhập thô mang `id` TĨNH trong template (xem `focus-field.ts`). */
export const YIELD_PERIOD_FIELD_ID = {
  seasonId: 'yield-period-season',
  cycle: 'yield-period-cycle',
  startDate: 'yield-period-start',
  endDate: 'yield-period-end',
} as const;

const MSG = {
  endBeforeStart: 'nongNghiep.chung.khoangNgay.sai',
  outOfSeason: 'nongNghiep.yieldForecasts.validation.outOfSeason',
} as const;

/** Sáu ô chỉ đọc lấy từ mùa vụ (card §0: không lưu ở kỳ). */
export interface SeasonInfo {
  readonly cropSpecies: string;
  readonly variety: string;
  readonly mainProduct: string;
  readonly process: string;
  readonly standard: string;
  readonly expectedYield: string;
}

const NO_INFO: SeasonInfo = {
  cropSpecies: '—',
  variety: '—',
  mainProduct: '—',
  process: '—',
  standard: '—',
  expectedYield: '—',
};

/**
 * Hộp Thêm / Sửa kỳ dự báo (spec màn 59, mục *Hộp thêm / sửa kỳ dự báo*; DBSL-AC-01.*, 04.4…06): `Dialog` `lg`, hai cột — Mùa vụ
 * (chỉ Khởi tạo và Trong mùa vụ; Sửa: chỉ đọc), Loại kỳ, Ngày bắt đầu, Ngày kết thúc (chặn sẵn trên lịch theo khoảng của mùa vụ) và
 * sáu ô chỉ đọc lấy từ mùa vụ. Tên kỳ do máy chủ tự sinh nên KHÔNG có ô. Sửa theo trạng thái: kỳ Chưa diễn ra sửa Loại kỳ, Ngày
 * bắt đầu, Ngày kết thúc; kỳ Đang diễn ra chỉ Ngày kết thúc; kỳ Đã đóng không có hộp. [Lưu và thêm mới] (chỉ Thêm) giữ Mùa vụ.
 * Cấp ở `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class YieldPeriodFormStore extends RecordDialogStore<YieldPeriod> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(YieldForecastsService);
  private readonly seasons = inject(SeasonsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = YIELD_ERROR.notFound;
  protected readonly stateCodes = [
    YIELD_ERROR.invalidStatus,
    YIELD_ERROR.seasonInvalidStatus,
  ] as const;

  private readonly version = signal(0);
  /** Khai TRƯỚC `form`: bộ kiểm ngày chạy ngay lúc dựng control và đọc tín hiệu này. */
  private readonly _season = signal<Season | null>(null);

  readonly form = this.fb.group({
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    cycle: this.fb.control<YieldCycle | ''>('', [Validators.required]),
    startDate: this.fb.control<string | null>(null, [Validators.required, this.inSeason()]),
    endDate: this.fb.control<string | null>(null, [
      Validators.required,
      (c: AbstractControl) => {
        const start = c.parent?.get('startDate')?.value as string | null | undefined;
        const end = c.value as string | null;
        return start && end && end < start ? { nnRule: { messageKey: MSG.endBeforeStart } } : null;
      },
      this.inSeason(),
    ]),
  });

  private readonly seasonList = signal<readonly Season[]>([]);
  private readonly _seasonsLoading = signal(false);
  readonly seasonsLoading = this._seasonsLoading.asReadonly();
  private readonly _focusCycleTick = signal(0);
  /** Tăng sau [Lưu và thêm mới]: hộp đưa focus vào ô Loại kỳ. */
  readonly focusCycleTick = this._focusCycleTick.asReadonly();

  readonly cycleOptions = YIELD_CYCLES;

  readonly seasonOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    const options = this.seasonList().map((s) => ({ key: s.id, label: s.name }));
    // Sửa: mùa vụ của kỳ vẫn hiện dù đã chạy xong hay không còn trong danh sách đã tải.
    if (own && !options.some((o) => o.key === own.seasonId)) {
      options.push({ key: own.seasonId, label: own.seasonName });
    }
    return options;
  });

  /** Khoảng ngày của mùa vụ đã chọn: chặn sẵn trên lịch bằng `min`/`max` (`DBSL-BR-03`). */
  readonly limits = computed(() => {
    const s = this._season();
    return { start: s?.startDate ?? null, end: s?.expectedEndDate ?? null };
  });
  /** Ô ngày kết thúc: cận dưới là ngày bắt đầu đang nhập, không sớm hơn khoảng mùa vụ. */
  readonly minEnd = computed(() => {
    this.version();
    return this.form.controls.startDate.value ?? this.limits().start;
  });

  /** Sửa kỳ Đang diễn ra: chỉ Ngày kết thúc đổi được (`GĐ P2-Q30`); các ô còn lại chỉ đọc. */
  readonly onlyEndEditable = computed(() => this.editing()?.status === 'running');

  /** Chưa chọn mùa vụ: hướng dẫn "Chọn mùa vụ trước." dưới ô Ngày bắt đầu (K7); đã chọn thì `null`. */
  readonly seasonHint = computed<string | null>(() => {
    this.version();
    if (this.form.controls.seasonId.value !== null) return null;
    const parent = this.translate.instant('nongNghiep.yieldForecasts.form.field.season') as string;
    return this.translate.instant('nongNghiep.chung.chon.chonTruoc', {
      truongCha: parent.toLowerCase(),
    }) as string;
  });

  readonly info = computed<SeasonInfo>(() => {
    const s = this._season();
    if (s === null) return NO_INFO;
    const dash = (v: string | null): string => (v === null || v === '' ? '—' : v);
    return {
      cropSpecies: dash(s.cropSpeciesName),
      variety: dash(s.cropVarietyName),
      mainProduct: dash(s.mainProductName),
      process: dash(s.processName),
      standard:
        s.standard === '' ? '—' : (this.translate.instant(standardLabelKey(s.standard)) as string),
      expectedYield:
        s.expectedYield === null
          ? '—'
          : `${s.expectedYield}${s.yieldUnit ? ` ${unitLabel(this.translate, s.yieldUnit)}` : ''}`,
    };
  });

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      seasonId: text(c.seasonId),
      cycle: text(c.cycle),
      startDate: text(c.startDate),
      endDate: text(c.endDate),
    };
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    this.form.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.controls.endDate.updateValueAndValidity({ emitEvent: false }));
    // Chọn mùa vụ: điền sáu ô chỉ đọc, đặt khoảng ngày hợp lệ (chỉ khi Thêm; Sửa khoá mùa vụ).
    this.form.controls.seasonId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((id) => {
        this._season.set(this.seasonList().find((s) => s.id === id) ?? null);
        this.revalidateDates();
      });
  }

  /** Bộ kiểm "kỳ nằm trong khoảng của mùa vụ" (`DBSL-AC-01.5`…`01.7`): lỗi dưới ô nêu khoảng hợp lệ. */
  private inSeason() {
    return (c: AbstractControl) => {
      const value = c.value as string | null;
      const season = this._season();
      if (!value || season === null) return null;
      return value < season.startDate || value > season.expectedEndDate
        ? {
            nnRule: {
              messageKey: MSG.outOfSeason,
              params: { from: dateText(season.startDate), to: dateText(season.expectedEndDate) },
            },
          }
        : null;
    };
  }

  private revalidateDates(): void {
    this.form.controls.startDate.updateValueAndValidity({ emitEvent: false });
    this.form.controls.endDate.updateValueAndValidity({ emitEvent: false });
    this.version.update((v) => v + 1);
  }

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.yieldForecasts.form.titleEdit'
      : 'nongNghiep.yieldForecasts.form.titleCreate';
  }

  // ---- mở hộp ----
  /** Thêm kỳ dự báo. */
  openCreate(hooks: DialogHooks): void {
    this._season.set(null);
    this.loadSeasons();
    this.openDialog(null, hooks);
  }

  /** Sửa kỳ: `period` là bản MỚI NHẤT (đã đọc lại `version`); chỉ Chưa diễn ra, Đang diễn ra mới có hộp. */
  openEdit(period: YieldPeriod, hooks: DialogHooks): void {
    this._season.set(null);
    this.loadSeasons();
    this.seasons
      .get(period.seasonId)
      .pipe(catchError(() => of(null)))
      .subscribe((s) => {
        this._season.set(s);
        this.revalidateDates();
      });
    this.openDialog(period, hooks);
  }

  /** [Lưu và thêm mới] (chỉ Thêm): lưu xong ở lại hộp, làm trắng form GIỮ Mùa vụ, focus vào ô Loại kỳ (`DBSL-AC-01.11`). */
  submitAndNew(): void {
    this.save(() => {
      this.hooks?.saved();
      const seasonId = this.form.controls.seasonId.value;
      this.begin(null);
      this.form.controls.seasonId.setValue(seasonId, { emitEvent: false });
      this.revalidateDates();
      this._focusCycleTick.update((n) => n + 1);
    });
  }

  private loadSeasons(): void {
    this._seasonsLoading.set(true);
    this.seasons
      .list({
        page: 1,
        pageSize: 100,
        sortBy: 'name',
        filters: { status: 'CREATED,IN_SEASON' },
      })
      .pipe(catchError(() => of({ items: [] as readonly Season[] })))
      .subscribe((page) => {
        this.seasonList.set(page.items);
        const id = this.form.controls.seasonId.value;
        if (id !== null && this._season() === null) {
          this._season.set(page.items.find((s) => s.id === id) ?? null);
          this.revalidateDates();
        }
        this._seasonsLoading.set(false);
      });
  }

  // ---- lệnh ----
  protected insert(): Observable<unknown> {
    return this.service.create(toYieldCreatePayload(this.value()));
  }

  protected replace(record: YieldPeriod): Observable<unknown> {
    return this.service.update(record.id, toYieldUpdatePayload(this.value(), record.version));
  }

  protected populate(p: YieldPeriod | null): void {
    this.form.reset(
      {
        seasonId: p?.seasonId ?? null,
        cycle: p?.cycle ?? '',
        startDate: p?.startDate ?? null,
        endDate: p?.endDate ?? null,
      },
      { emitEvent: false },
    );
    this.version.update((v) => v + 1);
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created
        ? 'nongNghiep.yieldForecasts.toast.created'
        : 'nongNghiep.yieldForecasts.toast.updated',
      { name: this.generatedName() },
    ) as string;
  }

  /**
   * Tên kỳ do máy chủ sinh (card §0: `<tên mùa vụ> – <nhãn loại kỳ> <dd/MM/yyyy> – <dd/MM/yyyy>`); FE dựng lại đúng khuôn để
   * nêu trong toast, không phải nguồn của tên (máy chủ đặt, danh sách hiện tên máy chủ trả).
   */
  private generatedName(): string {
    const v = this.form.getRawValue();
    const season = this._season()?.name ?? this.editing()?.seasonName ?? '';
    const cycle =
      v.cycle === ''
        ? ''
        : (this.translate.instant(`nongNghiep.yieldForecasts.cycle.${v.cycle}`) as string);
    return `${season} – ${cycle} ${dateText(v.startDate)} – ${dateText(v.endDate)}`;
  }

  private value(): Parameters<typeof toYieldCreatePayload>[0] {
    const v = this.form.getRawValue();
    return {
      seasonId: v.seasonId ?? '',
      cycle: v.cycle === '' ? 'custom' : v.cycle,
      startDate: v.startDate ?? '',
      endDate: v.endDate ?? '',
    };
  }
}
