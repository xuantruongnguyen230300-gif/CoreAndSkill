import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import {
  type Observable,
  Subject,
  catchError,
  debounceTime,
  map,
  of,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { QuestionSetsService } from '../../question-sets/services/question-sets.service';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { withIndexedFieldKeys } from '../../shared/state/indexed-field-errors';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  CONTROL_PLAN_ERROR,
  CONTROL_PLAN_MAX,
  type ControlPlan,
  type HouseholdOption,
  type PlanAssessor,
  type PlanFrequency,
  type StaffOption,
} from '../models/control-plan.model';
import { toControlPlanPayload } from '../services/control-plans.mapper';
import { ControlPlansService } from '../services/control-plans.service';

/** Một nông hộ trong bảng tại chỗ của form (danh sách chưa lưu); `plannedDate` là `yyyy-MM-dd` hay `null`. */
export interface PlanHouseholdRow {
  readonly householdId: string;
  readonly code: string;
  readonly name: string;
  readonly groupName: string | null;
  readonly phone: string | null;
  readonly address: string;
  readonly plannedDate: string | null;
}

const RULE = {
  endBefore: 'nongNghiep.controlPlans.error.endBeforeStart',
  outOfRange: 'nongNghiep.controlPlans.error.dateOutOfRange',
} as const;
const STAFF_DEBOUNCE_MS = 250;

/**
 * Trang Tạo / Sửa kế hoạch kiểm soát (spec màn 76, mục *Form Tạo / Sửa kế hoạch*): thông tin chung và bảng nông hộ TẠI CHỖ (danh
 * sách nằm trong form chưa lưu, phân trang ở trình duyệt). Chỉ trạng thái Mới sửa mọi ô; Chờ đánh giá và Đang đánh giá chỉ sửa
 * Ghi chú và Người phụ trách (`KS-AC-04.3`, giả định). [Lưu nháp] không đòi nông hộ (`KS-AC-02.7`); [Chốt kế hoạch…] từ form là
 * "lưu rồi chốt" trong cùng thao tác sau hộp xác nhận (`saveThenLock`) — lưu hỏng thì không chốt; chốt hỏng sau khi đã lưu thì
 * form chuyển sang Sửa bản vừa lưu (tải lại để có `version` mới), KHÔNG tạo bản trùng. Ô *Nhân viên phụ trách* tìm trên máy chủ
 * qua `staff-options` (tối đa 20 dòng); tên người đã chọn giữ ở `staffKnown` nên không mất khi kết quả tìm đổi.
 */
@Injectable()
export class ControlPlanFormStore extends RecordFormStore<ControlPlan> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(ControlPlansService);
  private readonly sets = inject(QuestionSetsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = CONTROL_PLAN_ERROR.notFound;
  private readonly version = signal(0);
  /** Khai TRƯỚC `form`: bộ kiểm ngày kết thúc đọc ngày bắt đầu ngay lúc dựng control. */
  private readonly start = signal<string | null>(null);

  readonly form = this.fb.group({
    name: this.fb.control('', [textRequired, Validators.maxLength(CONTROL_PLAN_MAX.name)]),
    questionSetId: this.fb.control('', [Validators.required]),
    frequency: this.fb.control<PlanFrequency | ''>('', [Validators.required]),
    assessorUserIds: this.fb.control<string[]>([], [Validators.required]),
    startDate: this.fb.control<string | null>(null, [Validators.required]),
    endDate: this.fb.control<string | null>(null, [
      Validators.required,
      (c: AbstractControl) => {
        const start = this.start();
        const end = c.value as string | null;
        return start && end && end < start ? { nnRule: { messageKey: RULE.endBefore } } : null;
      },
    ]),
    note: this.fb.control('', [Validators.maxLength(CONTROL_PLAN_MAX.note)]),
  });
  readonly max = CONTROL_PLAN_MAX;

  private readonly _households = signal<readonly PlanHouseholdRow[]>([]);
  readonly households = this._households.asReadonly();
  private readonly _staffResults = signal<readonly StaffOption[]>([]);
  private readonly staffKnown = signal<ReadonlyMap<string, StaffOption>>(new Map());
  private readonly _staffLoading = signal(false);
  readonly staffLoading = this._staffLoading.asReadonly();
  private readonly _sets = signal<readonly CoreComboboxOption[]>([]);
  private readonly _setsLoading = signal(false);
  readonly setsLoading = this._setsLoading.asReadonly();
  private readonly staffQuery$ = new Subject<string>();

  /** Tên của mọi ô khoá khi `Chờ đánh giá`/`Đang đánh giá`: chỉ Ghi chú, Người phụ trách còn sửa được. */
  readonly fullEdit = computed(() => {
    const s = this.editing()?.status;
    return s === undefined || s === 'new';
  });
  readonly status = computed(() => this.editing()?.status ?? 'new');
  readonly titleKey = computed(() =>
    this.isEdit()
      ? 'nongNghiep.controlPlans.form.titleEdit'
      : 'nongNghiep.controlPlans.form.titleNew',
  );
  readonly questionSetOptions = this._sets.asReadonly();
  readonly staffOptions = computed<CoreComboboxOption[]>(() => {
    const merged = new Map(this.staffKnown());
    for (const s of this._staffResults()) merged.set(s.userId, s);
    return [...merged.values()].map((s) => ({
      key: s.userId,
      label: s.fullName || s.userName,
      description: s.userName,
    }));
  });
  /** Ngày thực hiện dự kiến nằm ngoài khoảng của kế hoạch → chỉ số dòng sai (không tự xoá, chặn Lưu nháp). */
  readonly outOfRange = computed(() => {
    this.version();
    const { startDate, endDate } = this.form.controls;
    const [from, to] = [startDate.value, endDate.value];
    if (!from || !to) return new Set<string>();
    return new Set(
      this._households()
        .filter((h) => h.plannedDate !== null && (h.plannedDate < from || h.plannedDate > to))
        .map((h) => h.householdId),
    );
  });
  readonly pickedHouseholdIds = computed(
    () => new Set(this._households().map((h) => h.householdId)),
  );
  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      name: text(c.name),
      questionSetId: text(c.questionSetId),
      frequency: text(c.frequency),
      assessorUserIds: text(c.assessorUserIds),
      startDate: text(c.startDate),
      endDate: text(c.endDate),
      note: text(c.note),
    };
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    this.form.controls.startDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        this.start.set(v);
        this.form.controls.endDate.updateValueAndValidity();
      });
    // Tìm người phụ trách trên máy chủ: gõ xong 250 ms mới hỏi; kết quả cũ bị thay (không ghi đè kết quả mới).
    this.staffQuery$
      .pipe(
        debounceTime(STAFF_DEBOUNCE_MS),
        tap(() => this._staffLoading.set(true)),
        switchMap((q) =>
          this.service.staffOptions(q).pipe(catchError(() => of([] as readonly StaffOption[]))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((rows) => {
        this._staffResults.set(rows);
        this._staffLoading.set(false);
      });
  }

  /** Mở form: nạp bộ câu hỏi Hoạt động và 20 người đầu cho ô chọn. */
  override init(id: string | null): void {
    super.init(id);
    this.loadSets();
    this.searchStaff('');
  }

  /** Ô *Nhân viên phụ trách* gõ chữ → hỏi máy chủ (bỏ nhịp gõ); ô trống hỏi 20 người đầu. */
  searchStaff(query: string): void {
    this.staffQuery$.next(query);
  }

  // ---- bảng nông hộ ----
  addHouseholds(picked: readonly HouseholdOption[]): void {
    if (!this.fullEdit()) return;
    const have = this.pickedHouseholdIds();
    const fresh = picked.filter((h) => !have.has(h.id));
    if (fresh.length === 0) return;
    this._households.update((hs) => [
      ...hs,
      ...fresh.map((h): PlanHouseholdRow => ({
        householdId: h.id,
        code: h.code,
        name: h.name,
        groupName: h.groupName,
        phone: h.phone,
        address: h.address,
        plannedDate: null,
      })),
    ]);
    this.form.markAsDirty();
  }

  removeHousehold(householdId: string): void {
    if (!this.fullEdit()) return;
    this._households.update((hs) => hs.filter((h) => h.householdId !== householdId));
    this.form.markAsDirty();
  }

  setPlannedDate(householdId: string, date: string | null): void {
    if (!this.fullEdit()) return;
    this._households.update((hs) =>
      hs.map((h) => (h.householdId === householdId ? { ...h, plannedDate: date } : h)),
    );
    this.form.markAsDirty();
    this.version.update((v) => v + 1);
  }

  /** Điều kiện chặn Chốt, đã dịch (spec màn 76, *kiểm tra dữ liệu*): cần ≥ 1 nông hộ. Bộ ngừng hoạt động do máy chủ kiểm. */
  lockBlockers(): readonly string[] {
    const t = (key: string): string =>
      this.translate.instant(`nongNghiep.controlPlans.lock.${key}`) as string;
    return this._households().length === 0 ? [t('noHousehold')] : [];
  }

  /** Kiểm form như [Lưu nháp] và ngày dự kiến nằm trong khoảng; ngày lệch chặn lưu. */
  override validate(): boolean {
    const formOk = super.validate();
    const rangeOk = this.outOfRange().size === 0;
    if (formOk && !rangeOk) this.bumpFailedSubmits();
    return formOk && rangeOk;
  }

  /**
   * "Lưu rồi chốt": lưu (nếu còn thay đổi), đọc lại bản vừa lưu để lấy `version` mới, rồi chốt. Chốt hỏng sau khi đã lưu: form
   * chuyển sang Sửa bản vừa lưu rồi ném lỗi chốt cho nơi gọi.
   */
  saveThenLock(): Observable<unknown> {
    const editing = this.editing();
    const saved$: Observable<string> =
      editing && !this.form.dirty
        ? of(editing.id)
        : editing
          ? this.replace(editing).pipe(map(() => editing.id))
          : this.insert().pipe(map((r) => (r as { id?: string } | null)?.id ?? ''));
    return saved$.pipe(
      switchMap((id) => this.service.get(id)),
      switchMap((plan) =>
        this.service.lock(plan.id, plan.version).pipe(
          catchError((err: unknown) => {
            this.begin(plan);
            return throwError(() => err);
          }),
        ),
      ),
    );
  }

  // ---- RecordFormStore ----
  protected fetch(id: string): Observable<ControlPlan> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toControlPlanPayload(this.value()));
  }

  protected replace(record: ControlPlan): Observable<unknown> {
    return this.service.update(record.id, toControlPlanPayload(this.value(record.version)));
  }

  protected populate(record: ControlPlan | null): void {
    this.form.reset(
      {
        name: record?.name ?? '',
        questionSetId: record?.questionSetId ?? '',
        frequency: record?.frequency ?? '',
        assessorUserIds: record?.assessors.map((a) => a.userId) ?? [],
        startDate: record?.startDate ?? null,
        endDate: record?.endDate ?? null,
        note: record?.note ?? '',
      },
      { emitEvent: false },
    );
    this.start.set(record?.startDate ?? null);
    this.form.controls.endDate.updateValueAndValidity({ emitEvent: false });
    this._households.set(
      (record?.households ?? []).map((h) => ({
        householdId: h.householdId,
        code: h.code,
        name: h.name,
        groupName: h.groupName,
        phone: h.phone,
        address: h.address,
        plannedDate: h.plannedDate,
      })),
    );
    this.rememberStaff(record?.assessors ?? []);
    if (record) this.ensureSetOption(record);
    this.version.update((v) => v + 1);
  }

  protected savedMessage(): string {
    return this.translate.instant('nongNghiep.controlPlans.toast.saved', {
      name: this.form.controls.name.value.trim(),
    }) as string;
  }

  /** Lỗi có chỉ số (`Households[i]…`, ngày dự kiến) vào khu lỗi chung; ô thường về đúng ô. */
  protected override fail(err: unknown): void {
    super.fail(withIndexedFieldKeys(err));
  }

  // ---- phụ trợ ----
  private value(version?: string): Parameters<typeof toControlPlanPayload>[0] {
    const v = this.form.getRawValue();
    return {
      name: v.name,
      questionSetId: v.questionSetId,
      frequency: (v.frequency || 'periodic') as PlanFrequency,
      startDate: v.startDate ?? '',
      endDate: v.endDate ?? '',
      note: v.note,
      assessorUserIds: v.assessorUserIds,
      households: this._households().map((h) => ({
        householdId: h.householdId,
        plannedDate: h.plannedDate,
      })),
      ...(version === undefined ? {} : { version }),
    };
  }

  /** Người đã chọn của bản ghi đang sửa: tên lấy từ chính bản ghi (người đó có thể đã bị khoá nên không còn trong 20 dòng tìm). */
  private rememberStaff(assessors: readonly PlanAssessor[]): void {
    this.staffKnown.update((m) => new Map([...m, ...assessors.map((a) => [a.userId, a] as const)]));
  }

  private loadSets(): void {
    this._setsLoading.set(true);
    this.sets
      .list({ page: 1, pageSize: 100, sortBy: 'code', filters: { isActive: 'true' } })
      .pipe(catchError(() => of(null)))
      .subscribe((page) => {
        this._setsLoading.set(false);
        const fresh = (page?.items ?? []).map((s): CoreComboboxOption => ({
          key: s.id,
          label: s.name,
          description: s.code,
        }));
        this._sets.update((cur) => [
          ...fresh,
          ...cur.filter((o) => !fresh.some((f) => f.key === o.key)),
        ]);
      });
  }

  /** Bản ghi trỏ tới bộ đã ngừng hoạt động: vẫn hiện giá trị cũ kèm chữ "Ngừng hoạt động" (`KS-AC-04.4` chặn lúc chốt). */
  private ensureSetOption(record: ControlPlan): void {
    if (this._sets().some((o) => o.key === record.questionSetId)) return;
    this._sets.update((cur) => [
      ...cur,
      {
        key: record.questionSetId,
        label: record.questionSetName,
        description: record.questionSetCode,
      },
    ]);
  }
}
