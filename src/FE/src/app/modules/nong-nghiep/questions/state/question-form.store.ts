import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import type { Observable } from 'rxjs';

import type { BangMaGocVaoO } from '../../../../shared/forms/apply-form-failure';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { withIndexedFieldKeys } from '../../shared/state/indexed-field-errors';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  CHOICE_TYPES,
  QUESTION_ERROR,
  QUESTION_MAX,
  type Question,
  type QuestionType,
} from '../models/question.model';
import { toQuestionPayload } from '../services/questions.mapper';
import { QuestionsService } from '../services/questions.service';

export type OptionGroup = FormGroup<{
  text: FormControl<string>;
  isCorrect: FormControl<boolean>;
}>;

/** Khoá câu của luật đáp án (spec màn 74, bảng *Câu chữ*). */
const MSG = {
  min: 'nongNghiep.questions.error.optionsMin',
  max: 'nongNghiep.questions.error.optionsMax',
  duplicate: 'nongNghiep.questions.error.optionDuplicate',
  correctOne: 'nongNghiep.questions.error.correctOne',
  correctMin: 'nongNghiep.questions.error.correctMin',
} as const;

const norm = (text: string): string => text.trim().toLowerCase();
const isChoice = (t: QuestionType): boolean => CHOICE_TYPES.includes(t);

/**
 * Trang Thêm / Sửa câu hỏi (spec màn 74, mục *Trang thêm / sửa câu hỏi (…) và hộp xem*).
 * Luật đáp án (`CQ-AC-02.*`): loại chọn có 2–10 đáp án không trùng chữ (so không phân biệt hoa thường, hai đầu cắt — suy diễn,
 * spec *Cần chốt* 5); khi bật "đáp án đúng" thì *Chọn 1* có đúng một, *Chọn nhiều* có ít nhất một. Loại *Văn bản tự do*, *Thang
 * điểm* không có đáp án; đổi sang hai loại đó khi đã có đáp án phải qua hộp xác nhận (`pendingType`). Chuyển *Chọn nhiều* →
 * *Chọn 1* giữ đáp án đúng đầu tiên và đọc lên. Câu đã khoá (`CQ-BR-05`) chỉ sửa Hướng dẫn chấm và Hoạt động. Máy chủ vẫn là
 * nơi quyết; lỗi `Options[i].Text`, `Options` đi về ô của dòng và khối đáp án.
 */
@Injectable()
export class QuestionFormStore extends RecordFormStore<Question> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(QuestionsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = QUESTION_ERROR.notFound;
  private readonly version = signal(0);
  /** Khai TRƯỚC `form`: bộ kiểm đáp án đọc loại và cờ đáp án đúng ngay lúc dựng control. */
  private readonly type = signal<QuestionType>('single');
  private readonly hasCorrect = signal(false);

  readonly options = this.fb.array<OptionGroup>(
    [],
    [(c) => this.optionsRule(c as FormArray<OptionGroup>)],
  );
  readonly form = this.fb.group({
    code: this.fb.control('', [textRequired, Validators.maxLength(QUESTION_MAX.code)]),
    type: this.fb.control<QuestionType>('single'),
    content: this.fb.control('', [textRequired, Validators.maxLength(QUESTION_MAX.content)]),
    scoringGuide: this.fb.control('', [Validators.maxLength(QUESTION_MAX.scoringGuide)]),
    hasCorrectAnswer: this.fb.control(false),
    isActive: this.fb.control(true),
    options: this.options,
  });
  readonly max = QUESTION_MAX;

  private readonly _pendingType = signal<QuestionType | null>(null);
  /** Loại người dùng vừa chọn mà đang chờ xác nhận bỏ đáp án; `null` khi không có hộp. */
  readonly pendingType = this._pendingType.asReadonly();
  private readonly _announcement = signal('');
  /** Câu đọc lên qua `aria-live`: thêm, xoá đáp án, giữ đáp án đúng đầu tiên. */
  readonly announcement = this._announcement.asReadonly();
  private readonly _focusRow = signal<{ index: number; tick: number } | null>(null);
  /** Dòng đáp án vừa thêm/được chuyển focus tới (trang đưa focus vào ô của dòng đó). */
  readonly focusRow = this._focusRow.asReadonly();
  private readonly _preview = signal(false);
  readonly previewOpen = this._preview.asReadonly();

  readonly kind = this.type.asReadonly();
  readonly choice = computed(() => isChoice(this.type()));
  readonly correctOn = computed(() => this.choice() && this.hasCorrect());
  readonly locked = computed(() => this.editing()?.locked === true);
  readonly titleKey = computed(() =>
    this.isEdit() ? 'nongNghiep.questions.form.titleEdit' : 'nongNghiep.questions.form.titleCreate',
  );

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      code: text(c.code),
      content: text(c.content),
      scoringGuide: text(c.scoringGuide),
      options: text(c.options),
    };
  });

  /** Lỗi từng dòng đáp án: chữ trống/quá dài/lỗi máy chủ, hay trùng chữ với dòng TRƯỚC nó (`CQ-AC-02.7`). */
  readonly rowErrors = computed<readonly (string | null)[]>(() => {
    this.version();
    const submitted = this.submitted();
    const seen = new Set<string>();
    return this.options.controls.map((row) => {
      const own = ruleErrorText(row.controls.text, submitted, this.translate);
      const key = norm(row.controls.text.value);
      const duplicate = key !== '' && seen.has(key);
      seen.add(key);
      if (own) return own;
      return duplicate && (submitted || row.controls.text.touched)
        ? (this.translate.instant(MSG.duplicate) as string)
        : null;
    });
  });

  readonly previewView = computed(() => {
    this.version();
    const v = this.form.getRawValue();
    return {
      type: v.type,
      content: v.content,
      options: v.options.map((o) => o.text),
    };
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
    this.form.controls.hasCorrectAnswer.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((on) => {
        this.hasCorrect.set(on);
        if (!on)
          this.options.controls.forEach((o) =>
            o.controls.isCorrect.setValue(false, { emitEvent: false }),
          );
        this.options.updateValueAndValidity();
      });
  }

  // ---- thao tác trên form ----
  /** Người dùng chọn loại: `true` khi áp ngay; `false` khi phải hỏi trước (đã có đáp án sẽ bị bỏ). */
  requestType(next: QuestionType): boolean {
    if (this.locked() || next === this.type()) return next === this.type();
    if (
      isChoice(this.type()) &&
      !isChoice(next) &&
      this.options.controls.some((o) => o.value.text?.trim())
    ) {
      this._pendingType.set(next);
      return false;
    }
    this.applyType(next);
    return true;
  }

  confirmType(): void {
    const next = this._pendingType();
    this._pendingType.set(null);
    if (next) this.applyType(next);
  }

  cancelType(): void {
    this._pendingType.set(null);
  }

  addOption(): void {
    if (this.locked() || this.options.length >= QUESTION_MAX.optionsMax) return;
    this.options.push(this.newRow());
    this.options.markAsDirty();
    this.form.markAsDirty();
    this._focusRow.update((f) => ({ index: this.options.length - 1, tick: (f?.tick ?? 0) + 1 }));
  }

  removeOption(index: number): void {
    if (this.locked() || index < 0 || index >= this.options.length) return;
    this.options.removeAt(index);
    this.options.markAsDirty();
    this.form.markAsDirty();
    this._announcement.set(
      this.translate.instant('nongNghiep.questions.form.optionRemoved', { n: index + 1 }) as string,
    );
    const next = Math.min(index, this.options.length - 1);
    if (next >= 0) this._focusRow.update((f) => ({ index: next, tick: (f?.tick ?? 0) + 1 }));
  }

  /** Đánh dấu đáp án đúng: *Chọn 1* là nhóm radio (đúng một dòng); *Chọn nhiều* bật tắt từng dòng. */
  setCorrect(index: number, on: boolean): void {
    if (this.locked()) return;
    const single = this.type() === 'single';
    this.options.controls.forEach((row, i) => {
      if (i === index) row.controls.isCorrect.setValue(single ? true : on);
      else if (single) row.controls.isCorrect.setValue(false);
    });
    this.options.markAsDirty();
    this.form.markAsDirty();
    this.options.updateValueAndValidity();
  }

  togglePreview(): void {
    this._preview.update((v) => !v);
  }

  // ---- RecordFormStore ----
  protected fetch(id: string): Observable<Question> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toQuestionPayload(this.formValue()));
  }

  protected replace(record: Question): Observable<unknown> {
    return this.service.update(record.id, toQuestionPayload(this.formValue(record.version)));
  }

  protected populate(record: Question | null): void {
    const type = record?.type ?? 'single';
    this.type.set(type);
    this.hasCorrect.set(record?.hasCorrectAnswer ?? false);
    this.options.clear({ emitEvent: false });
    const rows =
      record?.options ??
      (isChoice(type)
        ? [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
          ]
        : []);
    for (const o of rows) this.options.push(this.newRow(o.text, o.isCorrect), { emitEvent: false });
    this.form.reset(
      {
        code: record?.code ?? '',
        type,
        content: record?.content ?? '',
        scoringGuide: record?.scoringGuide ?? '',
        hasCorrectAnswer: record?.hasCorrectAnswer ?? false,
        isActive: record ? record.status === 'active' : true,
      },
      { emitEvent: false },
    );
    this.options.updateValueAndValidity({ emitEvent: false });
    this._preview.set(false);
    this._pendingType.set(null);
    this.version.update((v) => v + 1);
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created ? 'nongNghiep.questions.toast.created' : 'nongNghiep.questions.toast.updated',
      { code: this.form.controls.code.value.trim() },
    ) as string;
  }

  /** Mã trùng gắn vào ô Mã (`CH-TB-12`). */
  protected override rootCodeToField(): BangMaGocVaoO {
    return { 'NONGNGHIEP.CATALOG.CODE_TAKEN': 'code' };
  }

  /** Lỗi có chỉ số (`Options[2].Text`) về đúng ô của dòng; lỗi luật đáp án (`Options`) về khối đáp án. */
  protected override fail(err: unknown): void {
    super.fail(withIndexedFieldKeys(err));
  }

  // ---- phụ trợ ----
  private formValue(version?: string): Parameters<typeof toQuestionPayload>[0] {
    const v = this.form.getRawValue();
    return { ...v, ...(version === undefined ? {} : { version }) };
  }

  private newRow(text = '', isCorrect = false): OptionGroup {
    return this.fb.group({
      text: this.fb.control(text, [textRequired, Validators.maxLength(QUESTION_MAX.option)]),
      isCorrect: this.fb.control(isCorrect),
    });
  }

  private applyType(next: QuestionType): void {
    const keptFirst = this.type() === 'multiple' && next === 'single' && this.correctCount() > 1;
    this.type.set(next);
    this.form.controls.type.setValue(next);
    if (!isChoice(next)) {
      this.options.clear();
      this.form.controls.hasCorrectAnswer.setValue(false);
    } else if (this.options.length === 0) {
      this.options.push(this.newRow());
      this.options.push(this.newRow());
    }
    if (keptFirst) {
      let seen = false;
      this.options.controls.forEach((row) => {
        if (row.controls.isCorrect.value && seen) row.controls.isCorrect.setValue(false);
        if (row.controls.isCorrect.value) seen = true;
      });
      this._announcement.set(
        this.translate.instant('nongNghiep.questions.form.keptFirstCorrect') as string,
      );
    }
    this.form.markAsDirty();
    this.options.updateValueAndValidity();
  }

  private correctCount(): number {
    return this.options.controls.filter((o) => o.controls.isCorrect.value).length;
  }

  /** Luật đáp án của cả khối: 2–10 dòng, không trùng, số đáp án đúng theo loại. Chỉ chạy với loại chọn. */
  private optionsRule(arr: FormArray<OptionGroup>): { nnRule: { messageKey: string } } | null {
    if (!isChoice(this.type())) return null;
    const rule = (messageKey: string): { nnRule: { messageKey: string } } => ({
      nnRule: { messageKey },
    });
    if (arr.length < QUESTION_MAX.optionsMin) return rule(MSG.min);
    if (arr.length > QUESTION_MAX.optionsMax) return rule(MSG.max);
    const keys = arr.controls.map((o) => norm(o.controls.text.value)).filter((k) => k !== '');
    if (new Set(keys).size !== keys.length) return rule(MSG.duplicate);
    if (this.hasCorrect()) {
      const n = arr.controls.filter((o) => o.controls.isCorrect.value).length;
      if (this.type() === 'single' && n !== 1) return rule(MSG.correctOne);
      if (this.type() === 'multiple' && n < 1) return rule(MSG.correctMin);
    }
    return null;
  }
}
