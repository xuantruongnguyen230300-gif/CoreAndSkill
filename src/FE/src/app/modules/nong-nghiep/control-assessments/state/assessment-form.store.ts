import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, finalize } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { nongNghiepPermission } from '../../shared/models/nong-nghiep-resources';
import { withIndexedFieldKeys } from '../../shared/state/indexed-field-errors';
import {
  ASSESSMENT_ERROR,
  ASSESSMENT_NOTE_MAX,
  type Assessment,
  type AssessmentQuestion,
} from '../models/control-assessment.model';
import { toAssessmentPayload } from '../services/control-assessments.mapper';
import { ControlAssessmentsService } from '../services/control-assessments.service';

/** Điều khiển của MỘT câu trên form; khoá của nhóm `answers` là `questionId` (lỗi `Answers[<id>]` của máy chủ về đúng nhóm). */
export type AnswerGroup = FormGroup<{
  notApplicable: FormControl<boolean>;
  selected: FormControl<number[]>;
  text: FormControl<string>;
  number: FormControl<number | null>;
}>;

/** Câu còn thiếu khi Hoàn thành: số câu (`1.2`) và `id` để đưa focus tới. */
export interface MissingAnswer {
  readonly questionId: string;
  readonly number: string;
}

/**
 * Phiếu đánh giá của một nông hộ (spec màn 76, mục *Phiếu đánh giá của một nông hộ*; `control-assessments.md`). Vào phiếu: người
 * phụ trách có quyền Thực hiện mở phiếu `Chưa làm` thì màn gửi lệnh `start` rồi vẽ biểu mẫu — lệnh hỏng thì KHÔNG vẽ biểu mẫu
 * (`startFailed`), phiếu giữ `Chưa làm`, kèm Thử lại (`DG-AC-02.1c`); người chỉ xem (không là người phụ trách, hay thiếu quyền,
 * hay kế hoạch Hủy) mở phiếu ở chế độ chỉ đọc và KHÔNG gọi lệnh bắt đầu (`DG-AC-02.1b`). Câu chưa chọn là "chưa trả lời" (không
 * đáp án mặc định); câu có `Không áp dụng` thì khoá câu trả lời. Lưu nháp không đòi đủ câu; Hoàn thành đòi mọi câu đã trả lời hay
 * `Không áp dụng` — thiếu thì không gửi, liệt kê câu thiếu (`missing`). Đáp án đúng không hiện lúc làm; phiếu hoàn thành hiện kết
 * quả và dấu đúng/sai từng câu. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class AssessmentFormStore {
  private readonly service = inject(ControlAssessmentsService);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.group({
    note: this.fb.control('', [Validators.maxLength(ASSESSMENT_NOTE_MAX)]),
    answers: new FormGroup<Record<string, AbstractControl>>({}),
  });
  readonly noteMax = ASSESSMENT_NOTE_MAX;

  private readonly _assessment = signal<Assessment | null>(null);
  readonly assessment = this._assessment.asReadonly();
  private readonly _loading = signal(true);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<string | null>(null);
  /** Câu lỗi tải (`null` khi không có hay khi lớp lỗi xuyên suốt đã có hộp); dùng cùng cờ `failed`. */
  readonly loadError = this._loadError.asReadonly();
  private readonly _failed = signal(false);
  readonly failed = this._failed.asReadonly();
  private readonly _startFailed = signal(false);
  readonly startFailed = this._startFailed.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _savedAt = signal<Date | null>(null);
  readonly savedAt = this._savedAt.asReadonly();
  private readonly _missing = signal<readonly MissingAnswer[]>([]);
  readonly missing = this._missing.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private readonly _tick = signal(0);
  private readonly _focusTick = signal(0);
  /** Tăng khi bấm Hoàn thành mà thiếu câu: trang đưa focus về `Alert` liệt kê. */
  readonly focusTick = this._focusTick.asReadonly();
  private id = '';

  readonly canPerform = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('control-assessments', 'perform')),
  );
  readonly planOpen = computed(() => {
    const s = this._assessment()?.controlPlanStatus;
    return s === 'pending' || s === 'inProgress';
  });
  /** Chỉ đọc: đã hoàn thành, kế hoạch không còn mở, hay người xem không làm được phiếu này. */
  readonly readonly = computed(() => {
    const a = this._assessment();
    return (
      !a || a.status === 'completed' || !this.planOpen() || !a.isAssessor || !this.canPerform()
    );
  });
  readonly planCancelled = computed(() => this._assessment()?.controlPlanStatus === 'cancelled');
  /** Số câu ("1.2") theo thứ tự nhóm → câu, để tên truy cập và danh sách câu thiếu. */
  readonly numbers = computed(() => {
    const map = new Map<string, string>();
    this._assessment()?.groups.forEach((g, gi) =>
      g.questions.forEach((q, qi) => map.set(q.questionId, `${gi + 1}.${qi + 1}`)),
    );
    return map;
  });
  readonly total = computed(() => this.numbers().size);
  readonly answered = computed(() => {
    this._tick();
    return (this._assessment()?.groups ?? [])
      .flatMap((g) => g.questions)
      .filter((q) => this.isAnswered(q.questionId, q.type)).length;
  });

  constructor() {
    this.form.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this._tick.update((n) => n + 1));
  }

  /** Mở phiếu `id`: đọc, rồi (nếu đủ điều kiện) bắt đầu phiếu `Chưa làm`. */
  init(id: string): void {
    this.id = id;
    this.load();
  }

  load(): void {
    this._loading.set(true);
    this._failed.set(false);
    this._notFound.set(false);
    this._startFailed.set(false);
    this._error.set(null);
    this.service.get(this.id).subscribe({
      next: (a) => this.opened(a),
      error: (e: unknown) => this.loadFailed(e),
    });
  }

  /** Thử lại lệnh bắt đầu sau khi hỏng (`DG-AC-02.1c`). */
  retryStart(): void {
    this._startFailed.set(false);
    this._loading.set(true);
    this.start();
  }

  /** [Lưu nháp] (`DG-AC-02.6`): lưu mọi câu đã trả lời, giữ `Đang làm`, ở lại trang. */
  saveDraft(): void {
    if (this._saving() || this.readonly() || this.form.controls.note.invalid) return;
    this.run(this.service.saveDraft(this.id, this.payload()), () => {
      this.form.markAsPristine();
      this._savedAt.set(new Date());
      this.toast.thanhCong(
        this.translate.instant('nongNghiep.controlAssessments.toast.saved') as string,
      );
    });
  }

  /**
   * Kiểm trước khi hỏi xác nhận Hoàn thành (`DG-AC-02.7`, `DG-TB-01`): thiếu câu thì KHÔNG mở hộp mà liệt kê câu thiếu; `true` khi
   * đủ để hỏi.
   */
  checkComplete(): boolean {
    if (this.readonly() || this.form.controls.note.invalid) return false;
    const missing = (this._assessment()?.groups ?? [])
      .flatMap((g) => g.questions)
      .filter((q) => !this.isAnswered(q.questionId, q.type))
      .map((q) => ({ questionId: q.questionId, number: this.numbers().get(q.questionId) ?? '' }));
    this._missing.set(missing);
    if (missing.length > 0) this._focusTick.update((n) => n + 1);
    return missing.length === 0;
  }

  /** Lệnh Hoàn thành cho hộp xác nhận: lưu rồi hoàn thành trong một giao dịch. */
  completeRequest(): Observable<void> {
    return this.service.complete(this.id, this.payload());
  }

  /** Sau Hoàn thành: đọc lại để lấy điểm, kết quả, dấu đúng/sai. */
  afterComplete(): void {
    this.form.markAsPristine();
    this.load();
  }

  /** Lỗi `Answers[<id>]` của máy chủ → dòng lỗi dưới câu và danh sách câu thiếu; ô khác → khu lỗi chung. */
  handleFailure(err: unknown): boolean {
    const indexed = withIndexedFieldKeys(err);
    if (!(indexed instanceof ApiFailureError)) return false;
    const fe = indexed.body?.error.fieldErrors ?? {};
    const missingIds = Object.entries(fe)
      .filter(
        ([k, codes]) =>
          k.startsWith('Answers.') && codes.some((c) => c.code === ASSESSMENT_ERROR.answerRequired),
      )
      .map(([k]) => k.slice('Answers.'.length));
    if (missingIds.length === 0) return false;
    this._missing.set(
      missingIds.map((questionId) => ({
        questionId,
        number: this.numbers().get(questionId) ?? '',
      })),
    );
    this._focusTick.update((n) => n + 1);
    return true;
  }

  /** Câu `questionId` có trong danh sách thiếu (để vẽ lỗi dưới câu). */
  isMissing(questionId: string): boolean {
    return this._missing().some((m) => m.questionId === questionId);
  }

  group(questionId: string): AnswerGroup | null {
    return (this.form.controls.answers.controls[questionId] as AnswerGroup | undefined) ?? null;
  }

  // ---- phụ trợ ----
  private opened(a: Assessment): void {
    this._assessment.set(a);
    this.rebuild(a);
    if (a.status === 'notStarted' && !this.readonly()) this.start();
    else this._loading.set(false);
  }

  private start(): void {
    this.service.start(this.id).subscribe({
      next: () =>
        this.service.get(this.id).subscribe({
          next: (a) => {
            this._assessment.set(a);
            this.rebuild(a);
            this._loading.set(false);
          },
          error: (e: unknown) => this.loadFailed(e),
        }),
      error: () => {
        // `DG-AC-02.1c`: lệnh bắt đầu hỏng thì KHÔNG vẽ biểu mẫu, phiếu giữ Chưa làm.
        this._loading.set(false);
        this._startFailed.set(true);
      },
    });
  }

  private loadFailed(e: unknown): void {
    this._loading.set(false);
    if (e instanceof ApiFailureError && e.body?.error.code === ASSESSMENT_ERROR.notFound) {
      this._notFound.set(true);
      return;
    }
    this._failed.set(true);
    this._loadError.set(dichLoiBatKy(this.translate, e));
  }

  private rebuild(a: Assessment): void {
    const answers = this.form.controls.answers;
    for (const key of Object.keys(answers.controls)) answers.removeControl(key);
    for (const q of a.groups.flatMap((g) => g.questions))
      answers.addControl(q.questionId, this.answerGroup(q));
    this.form.controls.note.setValue(a.note, { emitEvent: false });
    this.form.markAsPristine();
    this._missing.set([]);
    this._tick.update((n) => n + 1);
  }

  private answerGroup(q: AssessmentQuestion): AnswerGroup {
    return this.fb.group({
      notApplicable: this.fb.control(q.notApplicable),
      selected: this.fb.control<number[]>([...q.selected]),
      text: this.fb.control(q.text),
      number: this.fb.control<number | null>(q.number),
    });
  }

  private isAnswered(questionId: string, type: AssessmentQuestion['type']): boolean {
    const v = this.group(questionId)?.getRawValue();
    if (!v) return true;
    if (v.notApplicable) return true;
    if (type === 'scale') return v.number !== null;
    if (type === 'freeText') return v.text.trim() !== '';
    return v.selected.length > 0;
  }

  private payload(): ReturnType<typeof toAssessmentPayload> {
    const types = new Map(
      (this._assessment()?.groups ?? [])
        .flatMap((g) => g.questions)
        .map((q) => [q.questionId, q.type] as const),
    );
    const answers = Object.entries(this.form.controls.answers.controls).map(([questionId, g]) => {
      const v = (g as AnswerGroup).getRawValue();
      return { questionId, type: types.get(questionId) ?? 'single', ...v };
    });
    return toAssessmentPayload(this.form.controls.note.value, answers);
  }

  private run(call: Observable<void>, ok: () => void): void {
    this._saving.set(true);
    this._error.set(null);
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: ok,
      error: (err: unknown) => {
        if (this.handleFailure(err)) return;
        if (err instanceof ApiFailureError) {
          this._error.set(applyFormFailure(this.form, err as ApiFailureError, this.translate));
        } else {
          this._error.set(dichLoiBatKy(this.translate, err));
        }
      },
    });
  }
}
