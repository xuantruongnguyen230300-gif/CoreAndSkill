import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, finalize, forkJoin, map, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { ClassFormErrors, ClassOption } from '../models/class-form.model';
import { CLASS_PERMISSION } from '../models/class-permissions';
import { CLASS_ERROR, type ClassLookup, type StudyClass } from '../models/class.model';
import { ClassOptionsService } from '../services/class-options.service';
import { ClassesService } from '../services/classes.service';
import { withDottedIndexKeys } from './class-failure';
import type { ClassLoadError } from './class-detail.store';
import { buildClassFormMessages } from './class-form-messages';
import { buildClassForm, buildScheduleRow, classErrorText } from './class-form-group';
import { toCreatePayload, toUpdatePayload } from './class-payload';

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

const EMPTY: readonly ClassLookup[] = [];

/** Kết quả một lần lưu để trang quyết điều hướng: về danh sách (thêm) hay về nơi đã mở form (sửa). */
export interface ClassSaved {
  readonly id: string;
  readonly created: boolean;
}

/**
 * Trang Thêm / Sửa lớp (Screens/41, mục *Thêm / Sửa lớp học*): trạng thái và luồng ghi ở đây, trang và
 * `ClassScheduleEditorComponent` chỉ nhận giá trị. Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Store là chủ
 * ghi DUY NHẤT của các tín hiệu dưới.
 *
 * Hai ô chọn (Môn, Giáo viên Đang dạy) nạp mỗi lần mở trang; mục hiện tại của lớp đang sửa luôn nằm trong lựa chọn
 * để chữ của nó không biến thành `id` — giáo viên đã nghỉ vẫn có, kèm chú thích (LH-AC-01.9). Học phí ban đầu chỉ có khi
 * Thêm (LH-BR-07): khi Sửa ô bị vô hiệu nên không tính vào kiểm tra và không vào thân PUT.
 */
@Injectable()
export class ClassFormStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly service = inject(ClassesService);
  private readonly lookup = inject(ClassOptionsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  readonly form = buildClassForm(this.fb);
  /** Ngày bắt đầu và học phí đang nhập — hướng dẫn dưới ô học phí và `min` của ngày kết thúc đọc hai tín hiệu này. */
  readonly startDate = toSignal(this.form.controls.startDate.valueChanges, { initialValue: null });
  readonly feeText = toSignal(this.form.controls.initialFee.valueChanges, { initialValue: '' });

  private readonly _id = signal<string | null>(null);
  /** Đang Sửa (kể cả khi bản ghi chưa tải xong). */
  readonly isEdit = computed(() => this._id() !== null);
  private readonly _editing = signal<StudyClass | null>(null);
  /** Lớp đang sửa sau khi tải; `null` khi Thêm hay chưa tải xong. */
  readonly editing = this._editing.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  /** Lớp không còn (đã xoá) — thân trang là `EmptyState` `record-not-found`, không thanh chân. */
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<ClassLoadError | null>(null);
  /** Lần tải bản ghi hỏng (không phải "không tìm thấy") — `Alert` kèm nút Thử lại. */
  readonly loadError = this._loadError.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm Lưu mà form không hợp lệ — trang đưa focus về ô sai đầu tiên (fe-ui-conventions.md §6.2). */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu cho khu lỗi chung đầu trang: lỗi không gắn được vào ô nào (409, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản ghi đã cũ (409): gửi lại vô ích, nên [Lưu] vô hiệu; người dùng bấm Tải lại. */
  readonly stale = this._stale.asReadonly();

  private readonly _subjects = signal(EMPTY);
  private readonly _teachers = signal(EMPTY);
  private readonly _optionsLoading = signal(false);
  /** Hai danh mục đang nạp — `Combobox` hiện `loading`; các ô khác vẫn dùng được, [Lưu] không bị khoá. */
  readonly optionsLoading = this._optionsLoading.asReadonly();

  readonly subjectOptions = computed<readonly ClassOption[]>(() => {
    const own = this._editing();
    const list = this.withOwn(
      this._subjects(),
      own && { id: own.subjectId, name: own.subjectName },
    );
    return list.map((s) => ({ key: s.id, label: s.name }));
  });
  readonly teacherOptions = computed<readonly ClassOption[]>(() => {
    const own = this._editing();
    const catalog = this._teachers();
    const ownTeacher = own?.teacherId ? { id: own.teacherId, name: own.teacherName ?? '' } : null;
    const known = new Set(catalog.map((t) => t.id));
    const list = catalog.map((t): ClassOption => ({ key: t.id, label: t.name }));
    // Giáo viên hiện tại đã nghỉ thì không nằm trong danh sách Đang dạy: thêm lại, kèm chú thích (LH-AC-01.9).
    if (ownTeacher && !known.has(ownTeacher.id)) {
      const note = own?.teacherInactive
        ? this.translate.instant('trungTam.classes.form.teacherInactive')
        : undefined;
      list.push({
        key: ownTeacher.id,
        label: ownTeacher.name,
        ...(note ? { description: note as string } : {}),
      });
    }
    return list;
  });

  private withOwn(
    catalog: readonly ClassLookup[],
    own: ClassLookup | null | undefined,
  ): ClassLookup[] {
    return own && !catalog.some((c) => c.id === own.id) ? [...catalog, own] : [...catalog];
  }

  /** Khoá dịch của tiêu đề trang và của đường dẫn. */
  titleKey(): string {
    return this.isEdit() ? 'trungTam.classes.form.titleEdit' : 'trungTam.classes.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `classErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): ClassFormErrors {
    const text = (c: AbstractControl): string | null =>
      classErrorText(c, this._submitted(), this.translate);
    const c = this.form.controls;
    return {
      name: text(c.name),
      subjectId: text(c.subjectId),
      teacherId: text(c.teacherId),
      startDate: text(c.startDate),
      endDate: text(c.endDate),
      note: text(c.note),
      initialFee: text(c.initialFee),
      schedules: c.schedules.controls.map((r) => ({
        dayOfWeek: text(r.controls.dayOfWeek),
        startTime: text(r.controls.startTime),
        endTime: text(r.controls.endTime),
      })),
    };
  }

  /** Tin của nút thông báo ở thanh chân: mỗi ô đang hiện lỗi một tin (chỉ khi còn lỗi). */
  messages(): CoreMessage[] {
    return buildClassFormMessages(
      this.errors(),
      (key, params) => this.translate.instant(key, params) as string,
    );
  }

  /** `unsavedChangesGuard` hỏi "còn thay đổi chưa lưu" qua đây. Lưu xong thì form về `pristine` nên rời trang không bị hỏi. */
  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this._notFound();
  }

  /** Mở trang: `id` `null` là Thêm. Ba danh mục nạp song song với bản ghi (nếu Sửa). */
  init(id: string | null): void {
    this._id.set(id);
    this.loadOptions();
    if (id === null) this.begin(null);
    else this.loadRecord(id);
  }

  /** Nút Tải lại / Thử lại: đọc lại bản ghi, bỏ phần đang sửa dở. */
  reload(): void {
    const id = this._id();
    if (id !== null) this.loadRecord(id);
  }

  private loadRecord(id: string): void {
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(false);
    this._stale.set(false);
    this._error.set(null);
    this.service
      .get(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (c) => this.begin(c),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === CLASS_ERROR.notFound) {
            this._notFound.set(true);
          } else {
            this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
          }
        },
      });
  }

  /** Điền form từ bản ghi (Sửa) hay đặt lại về trống (Thêm). Dòng lịch dựng lại theo bản ghi. */
  private begin(c: StudyClass | null): void {
    const f = this.form.controls;
    f.schedules.clear();
    this.form.reset({
      name: c?.name ?? '',
      subjectId: c?.subjectId ?? null,
      teacherId: c?.teacherId ?? null,
      startDate: c?.startDate ?? null,
      endDate: c?.endDate ?? null,
      note: c?.note ?? '',
      initialFee: '',
    });
    for (const line of c?.schedules ?? []) f.schedules.push(buildScheduleRow(this.fb, line));
    // Học phí ban đầu chỉ có khi Thêm: khi Sửa ô bị vô hiệu — không tính vào kiểm tra, không vào thân PUT (LH-BR-07).
    if (c) f.initialFee.disable({ emitEvent: false });
    else f.initialFee.enable({ emitEvent: false });
    this._editing.set(c);
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this.form.markAsPristine();
  }

  private loadOptions(): void {
    this._optionsLoading.set(true);
    const safe = (o: Observable<readonly ClassLookup[]>): Observable<readonly ClassLookup[]> =>
      o.pipe(catchError(() => of(EMPTY)));
    forkJoin({
      // Thiếu khoá đọc danh mục thì ô không có lựa chọn và không gửi lời gọi (tránh 403 mở hộp lỗi chung).
      subjects: this.auth.coQuyen(CLASS_PERMISSION.subjectsRead)
        ? safe(this.lookup.subjects())
        : of(EMPTY),
      teachers: this.auth.coQuyen(CLASS_PERMISSION.teachersRead)
        ? safe(this.lookup.teachers())
        : of(EMPTY),
    })
      .pipe(finalize(() => this._optionsLoading.set(false)))
      .subscribe((r) => {
        this._subjects.set(r.subjects);
        this._teachers.set(r.teachers);
      });
  }

  /** Thêm một dòng lịch trống ở cuối; trả số dòng mới (đếm từ 0) để trang đưa focus vào ô "Thứ" của nó. */
  addRow(): number {
    const rows = this.form.controls.schedules;
    rows.push(buildScheduleRow(this.fb));
    // `FormArray.push` không tự đánh dấu `dirty` — thêm dòng là một thay đổi chưa lưu.
    this.form.markAsDirty();
    return rows.length - 1;
  }

  removeRow(index: number): void {
    this.form.controls.schedules.removeAt(index);
    this.form.markAsDirty();
  }

  /**
   * [Lưu] / Enter: không hợp lệ thì không gửi; Sửa mà không đổi gì thì coi như xong, không gọi lệnh. Thành công thì
   * `done` báo trang điều hướng; form về `pristine` trước đó để `unsavedChangesGuard` không hỏi lại.
   */
  save(done: (saved: ClassSaved) => void): void {
    if (this._saving() || this._loading() || this._stale()) return;
    this._submitted.set(true);
    this._error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    const editing = this._editing();
    if (editing && !this.form.dirty) {
      done({ id: editing.id, created: false });
      return;
    }
    const value = this.form.getRawValue();
    const name = value.name.trim();
    this._saving.set(true);
    const call: Observable<ClassSaved> = editing
      ? this.service
          .update(editing.id, toUpdatePayload(value, editing.version))
          .pipe(map((): ClassSaved => ({ id: editing.id, created: false })))
      : this.service
          .create(toCreatePayload(value))
          .pipe(map((r): ClassSaved => ({ id: r.id, created: true })));
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: (saved) => {
        this.toast.thanhCong(
          this.translate.instant(
            saved.created ? 'trungTam.classes.toast.created' : 'trungTam.classes.toast.updated',
            { name },
          ) as string,
        );
        this.form.markAsPristine();
        done(saved);
      },
      error: (err: unknown) => this.fail(err),
    });
  }

  /**
   * Mọi `ApiFailureError` đi qua `applyFormFailure`, không lọc theo danh sách mã (fe-ui-conventions.md §6.2): lỗi theo ô
   * xuống ô (dòng lịch theo chỉ số); 409 không có ô nên về câu của mã gốc ở khu lỗi chung và làm bản ghi cũ; 404 thì lớp
   * đã bị xoá — thân trang thành `record-not-found`.
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT) this._stale.set(true);
    if (code === CLASS_ERROR.notFound) this._notFound.set(true);
    this._error.set(applyFormFailure(this.form, withDottedIndexKeys(err), this.translate));
  }
}
