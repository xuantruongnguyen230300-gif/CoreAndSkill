import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import type { Observable } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { BangMaGocVaoO } from '../../../../shared/forms/apply-form-failure';
import { cauMaCon } from '../../../../shared/forms/field-errors-text';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { withIndexedFieldKeys } from '../../shared/state/indexed-field-errors';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  type ControlType,
  type GroupOption,
  QUESTION_SET_ERROR,
  QUESTION_SET_MAX,
  type QuestionLevel,
  type QuestionOption,
  type QuestionSet,
  type ScoringMethod,
} from '../models/question-set.model';
import { toQuestionSetPayload } from '../services/question-sets.mapper';
import { QuestionSetsService } from '../services/question-sets.service';

/** Một câu trong nút của cây trên form. */
export interface ItemNode {
  readonly questionId: string;
  readonly code: string;
  readonly content: string;
  readonly type: QuestionOption['type'];
  readonly scorable: boolean;
  readonly level: QuestionLevel;
}

/** Một nhóm trong cây trên form; `weight` giữ chữ người nhập (số nguyên 0–100 khi cách tính là theo nhóm). */
export interface GroupNode {
  readonly groupId: string;
  readonly code: string;
  readonly name: string;
  readonly weight: string;
  readonly expanded: boolean;
  readonly items: readonly ItemNode[];
}

/** Một chỗ sai của cây: câu đã dịch, và nhóm / câu cần đưa focus tới (chỉ số trong cây). */
export interface StructureIssue {
  readonly text: string;
  readonly group?: number;
  readonly item?: number;
}

const THRESHOLD_RULE = 'nongNghiep.questionSets.error.threshold';
const isInt = (text: string): boolean => /^\d+$/.test(text.trim());
const inRange = (text: string): boolean => isInt(text) && Number(text) >= 0 && Number(text) <= 100;

/**
 * Trang Thêm / Sửa bộ câu hỏi (spec màn 75, mục *Form Thêm / Sửa bộ câu hỏi*): ô thông tin chung và cây hai cấp nhóm → câu.
 * Nhóm, câu chọn từ ngân hàng qua hộp chọn (`addGroups`, `addQuestions`) — chỉ đưa vào form, KHÔNG gọi máy chủ; lưu cùng
 * [Lưu bộ câu hỏi]. Thứ tự đổi bằng nút lên/xuống (không kéo thả, không phím cho kéo thả). Kiểm sớm ở FE: ô bắt buộc, ngưỡng
 * 0–100, bộ ≥ 1 nhóm, mỗi nhóm ≥ 1 câu, tổng trọng số nhóm = 100 khi tính theo nhóm; MÁY CHỦ vẫn là nơi quyết (kể cả "≥ 1 câu
 * chấm được"). Lỗi cấu trúc có chỉ số của máy chủ vào `serverIssues` (hộp `Alert` đầu khối cấu trúc). Bộ đã khoá (`BCH-BR-06`)
 * chỉ sửa Tên, Ghi chú, Hoạt động; cây chỉ đọc. Ô *Mức độ* của câu chỉ hiện khi tính theo mức độ, giá trị đã chọn được giữ khi
 * đổi cách tính.
 */
@Injectable()
export class QuestionSetFormStore extends RecordFormStore<QuestionSet> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(QuestionSetsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = QUESTION_SET_ERROR.notFound;
  private readonly version = signal(0);

  readonly form = this.fb.group({
    code: this.fb.control('', [textRequired, Validators.maxLength(QUESTION_SET_MAX.code)]),
    name: this.fb.control('', [textRequired, Validators.maxLength(QUESTION_SET_MAX.name)]),
    controlType: this.fb.control<ControlType | ''>('', [Validators.required]),
    passThreshold: this.fb.control('', [
      textRequired,
      (c: AbstractControl) =>
        inRange(String(c.value ?? '')) || String(c.value ?? '').trim() === ''
          ? null
          : { nnRule: { messageKey: THRESHOLD_RULE } },
    ]),
    scoringMethod: this.fb.control<ScoringMethod | ''>('', [Validators.required]),
    note: this.fb.control('', [Validators.maxLength(QUESTION_SET_MAX.note)]),
    isActive: this.fb.control(true),
  });
  readonly max = QUESTION_SET_MAX;

  private readonly _groups = signal<readonly GroupNode[]>([]);
  readonly groups = this._groups.asReadonly();
  private readonly _issues = signal<readonly StructureIssue[]>([]);
  /** Chỗ sai cây tìm thấy ở FE lúc bấm Lưu. */
  readonly issues = this._issues.asReadonly();
  private readonly _serverIssues = signal<readonly string[]>([]);
  /** Câu lỗi cấu trúc máy chủ trả (đã dịch, mỗi chỗ một dòng). */
  readonly serverIssues = this._serverIssues.asReadonly();
  private readonly _announcement = signal('');
  readonly announcement = this._announcement.asReadonly();
  private readonly _suggesting = signal(false);
  readonly suggesting = this._suggesting.asReadonly();
  private readonly _pendingRemove = signal<number | null>(null);
  /** Chỉ số nhóm đang chờ xác nhận gỡ (nhóm đã có câu); `null` khi không có hộp. */
  readonly pendingRemove = this._pendingRemove.asReadonly();

  readonly method = computed<ScoringMethod | ''>(() => {
    this.version();
    return this.form.controls.scoringMethod.value;
  });
  readonly locked = computed(() => this.editing()?.locked === true);
  readonly titleKey = computed(() =>
    this.isEdit()
      ? 'nongNghiep.questionSets.form.titleEdit'
      : 'nongNghiep.questionSets.form.titleNew',
  );
  readonly groupCount = computed(() => this._groups().length);
  readonly questionCount = computed(() => this._groups().reduce((n, g) => n + g.items.length, 0));
  /** Tổng trọng số các nhóm (chữ không hợp lệ tính 0) — dòng "Tổng trọng số: n%". */
  readonly weightTotal = computed(() =>
    this._groups().reduce((n, g) => n + (inRange(g.weight) ? Number(g.weight) : 0), 0),
  );
  readonly pickedGroupIds = computed(() => new Set(this._groups().map((g) => g.groupId)));
  readonly pickedQuestionIds = computed(
    () => new Set(this._groups().flatMap((g) => g.items.map((i) => i.questionId))),
  );

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      code: text(c.code),
      name: text(c.name),
      controlType: text(c.controlType),
      passThreshold: text(c.passThreshold),
      scoringMethod: text(c.scoringMethod),
      note: text(c.note),
    };
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
  }

  // ---- thao tác trên cây ----
  /** Thêm nhóm đã chọn ở hộp, THEO THỨ TỰ CHỌN; nhóm mới mở sẵn. Nhóm đã có trong bộ bị bỏ (một lần một bộ). */
  addGroups(picked: readonly GroupOption[]): void {
    if (this.locked()) return;
    const have = this.pickedGroupIds();
    const fresh = picked.filter((g) => !have.has(g.id));
    if (fresh.length === 0) return;
    this._groups.update((gs) => [
      ...gs,
      ...fresh.map((g): GroupNode => ({
        groupId: g.id,
        code: g.code,
        name: g.name,
        weight: '',
        expanded: true,
        items: [],
      })),
    ]);
    this.touched(this.announce('announceAdded', { count: fresh.length, loai: this.word('group') }));
  }

  /** Thêm câu đã chọn vào nhóm `groupIndex`; câu đã có ở nhóm nào của bộ bị bỏ. Mức độ mặc định Thứ yếu. */
  addQuestions(groupIndex: number, picked: readonly QuestionOption[]): void {
    if (this.locked() || groupIndex < 0 || groupIndex >= this._groups().length) return;
    const have = this.pickedQuestionIds();
    const fresh = picked.filter((q) => !have.has(q.id));
    if (fresh.length === 0) return;
    this.patchGroup(groupIndex, (g) => ({
      ...g,
      expanded: true,
      items: [
        ...g.items,
        ...fresh.map((q): ItemNode => ({
          questionId: q.id,
          code: q.code,
          content: q.content,
          type: q.type,
          scorable: q.scorable,
          level: 'secondary',
        })),
      ],
    }));
    this.touched(
      this.announce('announceAdded', { count: fresh.length, loai: this.word('question') }),
    );
  }

  /** Gỡ nhóm: nhóm rỗng gỡ ngay; nhóm đã có câu chờ hộp xác nhận (`confirmRemoveGroup`). */
  requestRemoveGroup(index: number): void {
    if (this.locked()) return;
    if (this._groups()[index]?.items.length) this._pendingRemove.set(index);
    else this.removeGroup(index);
  }

  confirmRemoveGroup(): void {
    const index = this._pendingRemove();
    this._pendingRemove.set(null);
    if (index !== null) this.removeGroup(index);
  }

  cancelRemoveGroup(): void {
    this._pendingRemove.set(null);
  }

  removeQuestion(groupIndex: number, itemIndex: number): void {
    if (this.locked()) return;
    this.patchGroup(groupIndex, (g) => ({
      ...g,
      items: g.items.filter((_, i) => i !== itemIndex),
    }));
    this.touched(
      this.announce('announceRemoved', {
        loai: this.word('question'),
        n: `${groupIndex + 1}.${itemIndex + 1}`,
      }),
    );
  }

  /** Đưa nhóm lên (`-1`) hay xuống (`+1`), đổi chỗ với nhóm liền kề. */
  moveGroup(index: number, delta: -1 | 1): void {
    if (this.locked()) return;
    const to = index + delta;
    if (to < 0 || to >= this._groups().length) return;
    this._groups.update((gs) => swap(gs, index, to));
    this.touched(this.announce('announceMoved', { name: this._groups()[to].name, n: to + 1 }));
  }

  moveQuestion(groupIndex: number, itemIndex: number, delta: -1 | 1): void {
    if (this.locked()) return;
    const to = itemIndex + delta;
    const items = this._groups()[groupIndex]?.items ?? [];
    if (to < 0 || to >= items.length) return;
    this.patchGroup(groupIndex, (g) => ({ ...g, items: swap(g.items, itemIndex, to) }));
    this.touched(this.announce('announceMoved', { name: items[itemIndex].code, n: to + 1 }));
  }

  toggleGroup(index: number): void {
    this.patchGroup(index, (g) => ({ ...g, expanded: !g.expanded }));
  }

  setWeight(index: number, text: string): void {
    if (this.locked()) return;
    this.patchGroup(index, (g) => ({ ...g, weight: text }));
    this.touched('');
  }

  setLevel(groupIndex: number, itemIndex: number, level: QuestionLevel): void {
    if (this.locked()) return;
    this.patchGroup(groupIndex, (g) => ({
      ...g,
      items: g.items.map((it, i) => (i === itemIndex ? { ...it, level } : it)),
    }));
    this.touched('');
  }

  /** "Đặt mã tự động" (`BCH-AC-02.11`): xin một mã chưa dùng, điền vào ô, sửa được. Lỗi thì toast của interceptor/màn. */
  suggestCode(): void {
    if (this._suggesting() || this.locked()) return;
    this._suggesting.set(true);
    this.service.suggestCode().subscribe({
      next: (code) => {
        this._suggesting.set(false);
        this.form.controls.code.setValue(code);
        this.form.controls.code.markAsDirty();
      },
      error: () => {
        this._suggesting.set(false);
        this.toast.canhBao(
          this.translate.instant('nongNghiep.questionSets.form.autoCodeFailed') as string,
        );
      },
    });
  }

  // ---- RecordFormStore ----
  /** Kiểm form và cây; cây sai thì không gửi và trang đưa focus về `Alert` cấu trúc. */
  override validate(): boolean {
    const formOk = super.validate();
    const structureOk = this.checkStructure();
    if (formOk && !structureOk) this.bumpFailedSubmits();
    return formOk && structureOk;
  }

  protected fetch(id: string): Observable<QuestionSet> {
    return this.service.get(id);
  }

  protected insert(): Observable<unknown> {
    return this.service.create(toQuestionSetPayload(this.value()));
  }

  protected replace(record: QuestionSet): Observable<unknown> {
    return this.service.update(record.id, toQuestionSetPayload(this.value(record.version)));
  }

  protected populate(record: QuestionSet | null): void {
    this.form.reset(
      {
        code: record?.code ?? '',
        name: record?.name ?? '',
        controlType: record?.controlType ?? '',
        passThreshold: record ? String(record.passThreshold) : '',
        scoringMethod: record?.scoringMethod ?? '',
        note: record?.note ?? '',
        isActive: record ? record.status === 'active' : true,
      },
      { emitEvent: false },
    );
    // Mở trang Sửa: chỉ nhóm đầu mở (spec màn 75, *Thu/mở*).
    this._groups.set(
      (record?.groups ?? []).map((g, i): GroupNode => ({
        groupId: g.groupId,
        code: g.code,
        name: g.name,
        weight: g.weight === null ? '' : String(g.weight),
        expanded: i === 0,
        items: g.items.map((it) => ({ ...it })),
      })),
    );
    this._issues.set([]);
    this._serverIssues.set([]);
    this._pendingRemove.set(null);
    this.version.update((v) => v + 1);
  }

  protected savedMessage(created: boolean): string {
    return this.translate.instant(
      created ? 'nongNghiep.questionSets.toast.created' : 'nongNghiep.questionSets.toast.updated',
      { name: this.form.controls.name.value.trim() },
    ) as string;
  }

  /** Mã trùng gắn vào ô Mã (`CH-TB-12`). */
  protected override rootCodeToField(): BangMaGocVaoO {
    return { [QUESTION_SET_ERROR.codeTaken]: 'code' };
  }

  /**
   * Lỗi cấu trúc có chỉ số (`Groups`, `Groups[i].…`) thành các dòng của `Alert` cấu trúc; phần còn lại (ô thường) đi đường
   * chung của `RecordFormStore` về từng ô.
   */
  protected override fail(err: unknown): void {
    const indexed = withIndexedFieldKeys(err);
    if (!(indexed instanceof ApiFailureError) || !indexed.body?.error.fieldErrors) {
      super.fail(indexed);
      return;
    }
    const entries = Object.entries(indexed.body.error.fieldErrors);
    const isStructure = ([key]: [string, unknown]): boolean =>
      key === 'Groups' || key.startsWith('Groups.');
    const structure = entries.filter(isStructure);
    if (structure.length === 0) {
      super.fail(indexed);
      return;
    }
    this._serverIssues.set(
      structure.flatMap(([, codes]) => codes.map((c) => cauMaCon(this.translate, c))),
    );
    const rest = entries.filter((e) => !isStructure(e));
    if (rest.length > 0) {
      super.fail(
        new ApiFailureError(
          {
            ...indexed.body,
            error: { ...indexed.body.error, fieldErrors: Object.fromEntries(rest) },
          },
          indexed.status,
        ),
      );
    }
  }

  // ---- phụ trợ ----
  private value(version?: string): Parameters<typeof toQuestionSetPayload>[0] {
    const v = this.form.getRawValue();
    return {
      code: v.code,
      name: v.name,
      controlType: v.controlType as ControlType,
      passThreshold: Number(v.passThreshold.trim()),
      scoringMethod: v.scoringMethod as ScoringMethod,
      note: v.note,
      isActive: v.isActive,
      groups: this._groups().map((g) => ({
        groupId: g.groupId,
        weight: inRange(g.weight) ? Number(g.weight) : null,
        items: g.items.map((i) => ({ questionId: i.questionId, level: i.level })),
      })),
      ...(version === undefined ? {} : { version }),
    };
  }

  private removeGroup(index: number): void {
    const g = this._groups()[index];
    if (!g) return;
    this._groups.update((gs) => gs.filter((_, i) => i !== index));
    this.touched(this.announce('announceRemoved', { loai: this.word('group'), n: index + 1 }));
  }

  private patchGroup(index: number, fn: (g: GroupNode) => GroupNode): void {
    this._groups.update((gs) => gs.map((g, i) => (i === index ? fn(g) : g)));
  }

  /** Cây đổi: form "đã sửa" để rời trang thì hỏi, lỗi cấu trúc cũ của máy chủ không còn đúng. */
  private touched(announcement: string): void {
    this.form.markAsDirty();
    this._serverIssues.set([]);
    this._issues.set([]);
    if (announcement) this._announcement.set(announcement);
  }

  private announce(key: string, params: object): string {
    return this.translate.instant(`nongNghiep.questionSets.form.${key}`, params) as string;
  }

  private word(kind: 'group' | 'question'): string {
    return this.translate.instant(`nongNghiep.questionSets.form.word.${kind}`) as string;
  }

  /** Luật cấu trúc kiểm sớm (`BCH-TB-01`): ≥ 1 nhóm, mỗi nhóm ≥ 1 câu, tổng trọng số nhóm = 100 khi tính theo nhóm. */
  private checkStructure(): boolean {
    const t = (key: string, p?: object): string =>
      this.translate.instant(`nongNghiep.questionSets.error.${key}`, p) as string;
    const issues: StructureIssue[] = [];
    const groups = this._groups();
    if (groups.length === 0) issues.push({ text: t('noGroup') });
    groups.forEach((g, i) => {
      if (g.items.length === 0) issues.push({ text: t('emptyGroup', { n: i + 1 }), group: i });
    });
    if (this.form.controls.scoringMethod.value === 'byGroup' && groups.length > 0) {
      const bad = groups.findIndex((g) => !inRange(g.weight));
      if (bad >= 0 || this.weightTotal() !== 100) {
        issues.push({ text: t('weightSum'), group: bad >= 0 ? bad : 0 });
      }
    }
    this._issues.set(issues);
    return issues.length === 0;
  }
}

function swap<T>(xs: readonly T[], a: number, b: number): readonly T[] {
  const out = [...xs];
  [out[a], out[b]] = [out[b], out[a]];
  return out;
}
