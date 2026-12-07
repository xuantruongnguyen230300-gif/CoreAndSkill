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
import { Observable, Subject, catchError, finalize, of, switchMap, tap, throwError } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { dateText } from '../../shared/models/date-text';
import type { LookupItem } from '../../shared/models/lookup.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { decimalRule, ruleErrorText } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordDialogStore } from '../../shared/state/record-dialog.store';
import { parseDecimal } from '../../shared/models/production-numbers';
import { unitLabel } from '../../shared/state/summary-text';
import { withRowKeys } from '../../shared/catalog/state/catalog-failure';
import {
  STOCK_ITEM_TYPES,
  STOCK_QUANTITY_PLACES,
  type StockItemChoice,
  splitItemKey,
} from '../../shared/stock/models/stock.model';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import type { RequisitionPayload } from '../models/requisition.dto';
import { type DiaryRef, REQUISITION_ERROR } from '../models/requisition.model';
import { RequisitionsService } from '../services/requisitions.service';

interface LineControls {
  itemKey: FormControl<string | null>;
  quantity: FormControl<string>;
}
export type RequisitionLineGroup = FormGroup<LineControls>;

const NO_LINES = 'nongNghiep.chung.chungTu.loi.khongCoDong';
const rule = (messageKey: string) => ({ nnRule: { messageKey } });

/**
 * Hộp Thêm phiếu yêu cầu cấp phát (spec màn 65): Nông hộ (cán bộ chọn; tài khoản liên kết chỉ đọc hộ mình), khối dòng K5 — mỗi mặt
 * hàng MỘT dòng, ô đã chọn ở dòng khác bị loại khỏi danh sách; mỗi dòng Nguyên vật liệu, Số lượng (> 0) và Đơn vị tính chỉ đọc (đơn
 * vị gốc — card `material-requisitions.md`). `?diary=` điền sẵn nông hộ và gắn nhật ký dịch bệnh. Gửi xong chỉ xem, không sửa
 * (`VTCP-AC-01.9`). Hộp chỉ Thêm — dựng trên `RecordDialogStore`.
 */
@Injectable()
export class RequisitionFormStore extends RecordDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(RequisitionsService);
  private readonly lookup = inject(StockLookupService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = REQUISITION_ERROR.notFound;
  protected readonly stateCodes: readonly string[] = [];

  readonly form = this.fb.group({
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    lines: this.fb.array<RequisitionLineGroup>([], [this.minLines()]),
  });
  readonly lines: FormArray<RequisitionLineGroup> = this.form.controls.lines;

  private readonly version = signal(0);
  /** Kết quả lượt tìm mặt hàng mới nhất (máy chủ); `knownItems` giữ mọi mặt hàng từng thấy để mục đã chọn không mất tên. */
  private readonly _items = signal<readonly StockItemChoice[]>([]);
  private readonly knownItems = signal<ReadonlyMap<string, StockItemChoice>>(new Map());
  private readonly _itemsLoading = signal(false);
  readonly itemsLoading = this._itemsLoading.asReadonly();
  private readonly itemQuery$ = new Subject<string>();
  private readonly _households = signal<readonly LookupItem[]>([]);
  private readonly _diary = signal<DiaryRef | null>(null);
  readonly diary = this._diary.asReadonly();
  private readonly _diaryLoading = signal(false);
  readonly diaryLoading = this._diaryLoading.asReadonly();
  private readonly _diaryError = signal<string | null>(null);
  readonly diaryError = this._diaryError.asReadonly();
  private diaryId: string | null = null;
  private lastDocNo = '';
  readonly scoped = this.scope.scoped;
  readonly scopeName = computed(() => this.scope.scope()?.householdName ?? '');

  readonly householdOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this._households(),
      activeOnly: true,
      withCode: true,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    }),
  );

  private readonly itemIndex = computed(
    () => new Map([...this.knownItems(), ...this._items().map((i) => [i.key, i] as const)]),
  );

  /**
   * Ô Nguyên vật liệu của dòng `index` (tìm trên máy chủ): kết quả lượt tìm mới nhất của bốn danh mục, chỉ mặt hàng Hoạt động, bỏ
   * mục đã chọn ở dòng khác (`VTCP-BR-05`); mục đang chọn của chính dòng luôn có mặt dù không nằm trong kết quả.
   */
  itemOptions(index: number): CoreComboboxOption[] {
    this.version();
    const taken = new Set(
      this.lines.controls.filter((_, i) => i !== index).map((g) => g.controls.itemKey.value),
    );
    const own = this.lines.controls[index]?.controls.itemKey.value ?? null;
    const choices = this._items().filter((i) => i.active && !taken.has(i.key));
    const ownChoice = own === null ? undefined : this.itemIndex().get(own);
    if (ownChoice && !choices.some((i) => i.key === ownChoice.key)) choices.push(ownChoice);
    return choices.map((i) => ({ key: i.key, label: i.name, description: i.code }));
  }

  /** Ô Nguyên vật liệu gõ chữ (hay vừa mở) → hỏi lại bốn danh mục theo chữ đó; ô chọn đã chờ 250 ms sau lần gõ. */
  searchItems(text: string): void {
    this.itemQuery$.next(text);
  }

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    this.itemQuery$
      .pipe(
        tap(() => this._itemsLoading.set(true)),
        switchMap((text) =>
          this.lookup
            .items('material', { searchText: text })
            .pipe(catchError(() => of([] as readonly StockItemChoice[]))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this._items.set(items);
        this.knownItems.update((m) => new Map([...m, ...items.map((i) => [i.key, i] as const)]));
        this._itemsLoading.set(false);
      });
  }

  private minLines(): ValidatorFn {
    return (c) => ((c as FormArray).length === 0 ? rule(NO_LINES) : null);
  }

  /** Mở hộp; `diaryId` có khi mở từ màn Nhật ký (`?diary=`, `NKDB-AC-04.1`). */
  openCreate(hooks: { readonly saved: () => void }, diaryId: string | null): void {
    this.searchItems('');
    if (!this.scope.scoped()) {
      this.lookups
        .items('households', { isActive: 'true' })
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((h) => this._households.set(h));
    }
    this.diaryId = diaryId;
    this.openDialog(null, hooks);
    if (diaryId !== null) this.loadDiary(diaryId);
  }

  retryDiary(): void {
    if (this.diaryId !== null) this.loadDiary(this.diaryId);
  }

  private loadDiary(id: string): void {
    this._diaryLoading.set(true);
    this._diaryError.set(null);
    this.service
      .diary(id)
      .pipe(finalize(() => this._diaryLoading.set(false)))
      .subscribe({
        next: (d) => {
          this._diary.set(d);
          this.form.controls.householdId.setValue(d.householdId);
          this.form.controls.householdId.markAsPristine();
        },
        error: (err: unknown) => this._diaryError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  /** Thêm một dòng trống. */
  addLine(): RequisitionLineGroup {
    const group: RequisitionLineGroup = this.fb.group({
      itemKey: this.fb.control<string | null>(null, [Validators.required]),
      quantity: this.fb.control('', [
        decimalRule({
          messageKey: 'nongNghiep.chung.chungTu.loi.soLuong',
          required: true,
          min: 0,
          exclusiveMin: true,
          maxPlaces: STOCK_QUANTITY_PLACES,
        }),
      ]),
    });
    this.lines.push(group);
    this.form.markAsDirty();
    return group;
  }

  removeLine(index: number): void {
    this.lines.removeAt(index);
    this.form.markAsDirty();
  }

  /** Đơn vị tính chỉ đọc: đơn vị gốc của mặt hàng đã chọn. */
  unitOf(group: RequisitionLineGroup): string {
    this.version();
    const key = group.controls.itemKey.value;
    const unit = key ? (this.itemIndex().get(key)?.unit ?? '') : '';
    return unit === '' ? '' : unitLabel(this.translate, unit);
  }

  readonly diaryNotice = computed(() => {
    const d = this._diary();
    return d === null
      ? null
      : this.t('nongNghiep.materialRequisitions.form.diaryNotice', {
          date: dateText(d.recordedDate),
          plot: d.plotName,
          season: d.seasonName,
        });
  });

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const text = (c: AbstractControl): string | null => ruleErrorText(c, submitted, this.translate);
    return {
      householdId: text(this.form.controls.householdId),
      lines:
        this.lines.errors !== null && (this.lines.touched || submitted) ? text(this.lines) : null,
    };
  });

  lineError(group: RequisitionLineGroup, name: keyof LineControls): string | null {
    this.version();
    return ruleErrorText(group.controls[name], this.submitted(), this.translate);
  }

  // ---- RecordFormStore ----
  protected override insert(): Observable<unknown> {
    const v = this.form.getRawValue();
    const payload: RequisitionPayload = {
      householdId: this.scope.scoped() ? null : v.householdId,
      ...(this.diaryId !== null ? { diseaseDiaryId: this.diaryId } : {}),
      lines: v.lines.map((l) => {
        const { type, id } = splitItemKey(l.itemKey ?? '|');
        return { itemType: type, itemId: id, quantity: parseDecimal(l.quantity) ?? 0 };
      }),
    };
    return this.service.create(payload).pipe(tap((r) => (this.lastDocNo = r.docNo)));
  }

  protected override replace(): Observable<unknown> {
    return throwError(() => new Error('Phiếu yêu cầu đã gửi không sửa được (VTCP-AC-01.9).'));
  }

  protected populate(): void {
    this.lines.clear({ emitEvent: false });
    this.form.reset({ householdId: null });
    const scope = this.scope.scope();
    if (scope !== null) {
      this.form.controls.householdId.setValue(scope.householdId);
      this.form.controls.householdId.disable({ emitEvent: false });
    } else {
      this.form.controls.householdId.enable({ emitEvent: false });
    }
    this.addLine();
    this._diary.set(null);
    this._diaryError.set(null);
    this.form.markAsPristine();
    this.version.update((n) => n + 1);
  }

  protected savedMessage(): string {
    return this.t('nongNghiep.materialRequisitions.toast.created', { docNo: this.lastDocNo });
  }

  protected override fail(err: unknown): void {
    if (err instanceof ApiFailureError) {
      const mapped = withRowKeys(err);
      const fields = mapped.body?.error.fieldErrors;
      if (fields && mapped.body) {
        const renamed: Record<string, (typeof fields)[string]> = {};
        for (const [k, list] of Object.entries(fields)) {
          const key = k.replace(/\.ItemId$/, '.ItemKey');
          renamed[key] = [...(renamed[key] ?? []), ...list];
        }
        super.fail(
          new ApiFailureError(
            { ...mapped.body, error: { ...mapped.body.error, fieldErrors: renamed } },
            err.status,
          ),
        );
        return;
      }
    }
    super.fail(err);
  }

  readonly itemTypes = STOCK_ITEM_TYPES;

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }
}
