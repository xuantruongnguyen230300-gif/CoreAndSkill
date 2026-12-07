import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { SeasonsService } from '../../seasons/services/seasons.service';
import type { LookupItem } from '../../shared/models/lookup.model';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { parseDecimal } from '../../shared/models/production-numbers';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { decimalRule, ruleErrorText } from '../../shared/state/form-rules';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordDialogStore } from '../../shared/state/record-dialog.store';
import { SALE_REQUEST_ERROR, SALE_REQUEST_MAX } from '../models/sale-request.model';
import { SaleRequestsService } from '../services/sale-requests.service';

/** Thông tin mùa vụ đã chọn (điền sẵn, chỉ đọc): nhóm sản xuất, sản phẩm chính và các vườn của mùa vụ. */
interface SeasonInfo {
  readonly groupName: string;
  readonly productName: string;
  readonly plots: readonly PlotChoice[];
}
const NO_SEASON: SeasonInfo = { groupName: '', productName: '', plots: [] };

/**
 * Hộp Thêm phiếu yêu cầu bán hàng (spec màn 69): Nông hộ (nhân viên chọn; tài khoản liên kết chỉ đọc hộ mình), Mùa vụ (đang chạy), Vườn
 * (vườn CỦA NÔNG HỘ trong mùa vụ — `YCBH-AC-01.2`), Nhóm sản xuất và Sản phẩm (tự điền theo mùa vụ, chỉ đọc), Số lượng dự kiến (> 0),
 * Ngày dự kiến thu hoạch, Ghi chú. Mã và tên phiếu do hệ thống sinh, không là ô. Gửi xong chỉ xem, không sửa (`YCBH-AC-01.11`). Hộp chỉ
 * Thêm — dựng trên `RecordDialogStore`. Đổi nông hộ hay mùa vụ thì xoá Vườn (K7, đọc lên).
 */
@Injectable()
export class SaleRequestFormStore extends RecordDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(SaleRequestsService);
  private readonly seasonsService = inject(SeasonsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = SALE_REQUEST_ERROR.notFound;
  protected readonly stateCodes: readonly string[] = [];
  readonly max = SALE_REQUEST_MAX;

  readonly form = this.fb.group({
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    plotId: this.fb.control<string | null>(null, [Validators.required]),
    quantity: this.fb.control('', [
      decimalRule({
        messageKey: 'nongNghiep.saleRequests.validation.quantity',
        required: true,
        min: 0,
        exclusiveMin: true,
        maxPlaces: SALE_REQUEST_MAX.quantityPlaces,
      }),
    ]),
    expectedHarvestDate: this.fb.control<string | null>(null),
    note: this.fb.control('', [Validators.maxLength(SALE_REQUEST_MAX.note)]),
  });

  private readonly version = signal(0);
  private readonly households = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private readonly seasonInfo = signal<SeasonInfo>(NO_SEASON);
  private lastCode = '';
  readonly scoped = this.scope.scoped;
  readonly scopeName = computed(() => this.scope.scope()?.householdName ?? '');
  readonly groupName = computed(() => this.seasonInfo().groupName);
  readonly productName = computed(() => this.seasonInfo().productName);

  readonly householdOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this.households(),
      activeOnly: true,
      withCode: true,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    }),
  );
  readonly seasonOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this.seasons(),
      activeOnly: false,
      withCode: false,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    }),
  );
  /** Vườn của nông hộ đã chọn TRONG mùa vụ đã chọn — hộp liệt kê nên "vườn không thuộc mùa vụ" không xảy ra (`YCBH-TB-03`). */
  readonly plotOptions = computed<CoreComboboxOption[]>(() => {
    this.version();
    const household = this.scope.scope()?.householdId ?? this.form.controls.householdId.value;
    return this.seasonInfo()
      .plots.filter((p) => p.householdId === household)
      .map((p) => ({ key: p.plotId, label: p.plotName }));
  });
  readonly householdChosen = computed(() => {
    this.version();
    return this.form.controls.householdId.value !== null;
  });
  readonly seasonChosen = computed(() => {
    this.version();
    return this.form.controls.seasonId.value !== null;
  });
  private readonly _announcement = signal('');
  /** Câu đọc lên (vùng `aria-live`): "Đã xoá vườn vì đổi mùa vụ". */
  readonly announcement = this._announcement.asReadonly();

  constructor() {
    super();
    const c = this.form.controls;
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    c.householdId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (c.householdId.dirty) this.clearPlot('nongNghiep.saleRequests.form.field.household');
    });
    c.seasonId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (c.seasonId.dirty) this.clearPlot('nongNghiep.saleRequests.form.field.season');
      this.loadSeason(id);
    });
  }

  /** Mở hộp: nạp mùa vụ Trong mùa vụ và (nhân viên) nông hộ Hoạt động; tài khoản liên kết điền sẵn hộ của mình, chỉ đọc. */
  openCreate(hooks: { readonly saved: () => void }): void {
    const empty = [] as readonly LookupItem[];
    this.lookups
      .items('seasons', { status: 'IN_SEASON' })
      .pipe(catchError(() => of(empty)))
      .subscribe((items) => this.seasons.set(items));
    if (!this.scope.scoped()) {
      this.lookups
        .items('households', { isActive: 'true' })
        .pipe(catchError(() => of(empty)))
        .subscribe((items) => this.households.set(items));
    }
    this.openDialog(null, hooks);
  }

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      householdId: text(c.householdId),
      seasonId: text(c.seasonId),
      plotId: text(c.plotId),
      quantity: text(c.quantity),
      note: text(c.note),
    };
  });

  // ---- RecordFormStore ----

  /** Thêm: nông hộ liên kết để trống `householdId` (máy chủ ghi hộ của tài khoản); sau khi tạo đọc lại để biết mã cho toast. */
  protected override insert(): Observable<unknown> {
    const v = this.form.getRawValue();
    return this.service
      .create({
        seasonId: v.seasonId ?? '',
        householdId: this.scope.scoped() ? null : v.householdId,
        plotId: v.plotId ?? '',
        quantity: parseDecimal(v.quantity) ?? 0,
        expectedHarvestDate: v.expectedHarvestDate,
        note: v.note.trim() === '' ? null : v.note.trim(),
      })
      .pipe(
        switchMap((created) =>
          this.service.get(created.id).pipe(
            map((fresh) => {
              this.lastCode = fresh.code;
              return created;
            }),
            catchError(() => {
              this.lastCode = '';
              return of(created);
            }),
          ),
        ),
      );
  }

  protected override replace(): Observable<unknown> {
    return throwError(
      () => new Error('Phiếu yêu cầu bán hàng đã gửi không sửa được (YCBH-AC-01.11).'),
    );
  }

  protected populate(): void {
    this.form.reset({
      householdId: null,
      seasonId: null,
      plotId: null,
      quantity: '',
      expectedHarvestDate: null,
      note: '',
    });
    const scope = this.scope.scope();
    if (scope !== null) {
      this.form.controls.householdId.setValue(scope.householdId);
      this.form.controls.householdId.disable({ emitEvent: false });
    } else {
      this.form.controls.householdId.enable({ emitEvent: false });
    }
    this.seasonInfo.set(NO_SEASON);
    this._announcement.set('');
    this.form.markAsPristine();
    this.version.update((n) => n + 1);
  }

  protected savedMessage(): string {
    return this.lastCode === ''
      ? this.t('nongNghiep.saleRequests.toast.createdPlain')
      : this.t('nongNghiep.saleRequests.toast.created', { code: this.lastCode });
  }

  // ---- nội bộ ----

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  /** Đổi nông hộ hay mùa vụ: Vườn không còn hợp thì xoá và đọc lên (K7). */
  private clearPlot(parentKey: string): void {
    const plot = this.form.controls.plotId;
    if (plot.value === null) return;
    plot.setValue(null);
    this._announcement.set(
      this.t('nongNghiep.chung.chon.daXoaCon', {
        truongCon: this.t('nongNghiep.saleRequests.form.field.plot').toLowerCase(),
        truongCha: this.t(parentKey).toLowerCase(),
      }),
    );
  }

  private loadSeason(seasonId: string | null): void {
    this.seasonInfo.set(NO_SEASON);
    if (seasonId === null) return;
    this.seasonsService
      .get(seasonId)
      .pipe(catchError(() => of(null)))
      .subscribe((s) => {
        if (this.form.controls.seasonId.value !== seasonId) return;
        this.seasonInfo.set(
          s === null
            ? NO_SEASON
            : {
                groupName: s.productionGroupName,
                productName: s.mainProductName ?? '',
                plots: s.plots,
              },
        );
      });
  }
}
