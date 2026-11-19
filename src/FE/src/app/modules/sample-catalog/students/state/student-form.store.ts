import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FIELD_LABEL_KEY, STUDENT_FIELDS } from '../models/student-fields';
import {
  STUDENT_CLASSES,
  STUDENT_ERROR,
  type InactiveStatus,
  type Student,
  type StudentInput,
} from '../models/student.model';
import { StudentsService } from '../services/students.service';
import { buildStudentForm } from './student-form-group';
import { studentErrorText } from './student-validators';

/** Ô có câu lỗi, theo thứ tự trên trang — thứ tự của danh sách thông báo ở thanh chân. */
const FIELDS_WITH_ERRORS = [
  'code',
  'name',
  'birthDate',
  'gender',
  'className',
  'status',
  'enrollmentDate',
  'phone',
  'email',
  'address',
  'note',
] as const;
export type StudentFormField = (typeof FIELDS_WITH_ERRORS)[number];

/** `id` của phần tử của từng ô — đích của nhãn và của tin nhắn ở thanh chân (`coreFocusMessageTarget`). */
export const studentFieldId = (field: StudentFormField): string => `student-form-${field}`;

/** Kết quả của một lần Lưu thành công (TB-01, TB-02, TB-19). */
export interface StudentSaveOutcome {
  readonly kind: 'created' | 'updated' | 'unchanged';
  readonly student: Student;
}

/**
 * Trạng thái và quy trình của trang Thêm/Sửa học sinh (spec màn M-02): form có kiểu, luật kiểm của business-rules.md §5,
 * tải bản ghi để Sửa, Lưu, gắn lỗi của service vào ô, danh sách tin nhắn của thanh chân. Không biết router, toast:
 * trang lo việc điều hướng và báo qua `StudentSaveOutcome`. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class StudentFormStore {
  private readonly service = inject(StudentsService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = buildStudentForm(STUDENT_FIELDS);

  private readonly _editing = signal<Student | null>(null);
  /** Học sinh đang sửa; `null` khi Thêm hoặc chưa tải xong. */
  readonly editing = this._editing.asReadonly();
  private readonly _mode = signal<'create' | 'edit'>('create');
  readonly mode = this._mode.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần Lưu không hợp lệ — trang đưa focus về ô lỗi đầu (`focusOSaiKhiGuiSai`). */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  /** Câu của lỗi service không thuộc ô nào (`applyFormFailure`) — một tin không đích ở thanh chân. */
  private readonly _generalError = signal<string | null>(null);

  /** Giá trị lúc mở form — so để biết còn thay đổi chưa lưu, và Sửa không đổi gì (TB-19). */
  private snapshot = '';
  /** Đã lưu, hay người dùng đã đồng ý bỏ thay đổi: rời trang không hỏi nữa. */
  private settled = false;

  /** Nhịp đổi của form — control không phải signal; `computed` dưới đọc nhịp này để tính lại. */
  private readonly tick = signal(0);

  /** Khối của lớp đang chọn, chỉ hiện (BR-06). */
  readonly grade = computed(() => {
    this.tick();
    const name = this.form.controls.className.value;
    return STUDENT_CLASSES.find((c) => c.name === name)?.grade ?? null;
  });

  /** Nhóm *Đã nghỉ / Bảo lưu* chỉ hiện khi tắt công tắc (BR-07, AC-08.15). */
  readonly showStatus = computed(() => {
    this.tick();
    return !this.form.controls.studying.value;
  });

  /** Câu lỗi dưới từng ô — hiện khi ô đã chạm hoặc đã bấm Lưu. */
  readonly errors = computed<Readonly<Record<StudentFormField, string | null>>>(() => {
    this.tick();
    const submitted = this._submitted();
    const c = this.form.controls;
    const pick = (f: StudentFormField): string | null =>
      studentErrorText(c[f], submitted, this.translate);
    return Object.fromEntries(FIELDS_WITH_ERRORS.map((f) => [f, pick(f)])) as Record<
      StudentFormField,
      string | null
    >;
  });

  /** Tin nhắn của thanh chân: chỉ sau khi đã bấm Lưu, mỗi ô lỗi một tin, bấm tin là tới ô. */
  readonly messages = computed<readonly CoreMessage[]>(() => {
    if (!this._submitted()) return [];
    const errors = this.errors();
    const list: CoreMessage[] = FIELDS_WITH_ERRORS.flatMap((f) => {
      const title = errors[f];
      if (title === null) return [];
      const description = this.translate.instant(FIELD_LABEL_KEY[f]) as string;
      return [{ id: f, type: 'error' as const, title, description, target: studentFieldId(f) }];
    });
    const general = this._generalError();
    return general ? [...list, { id: 'general', type: 'error', title: general }] : list;
  });

  constructor() {
    this.form.events.pipe(takeUntilDestroyed()).subscribe(() => this.tick.update((n) => n + 1));
    const c = this.form.controls;
    // Bật lại công tắc: nhóm trạng thái ẩn và giá trị bị bỏ (AC-08.15).
    c.studying.valueChanges.pipe(takeUntilDestroyed()).subscribe((studying) => {
      if (studying) {
        c.status.reset(null);
        c.status.disable();
      } else {
        c.status.enable();
      }
    });
    // Ngày nhập học so với ngày sinh (BR-11): đổi ngày sinh thì kiểm lại ô kia.
    c.birthDate.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => c.enrollmentDate.updateValueAndValidity());
    this.snapshot = this.serialize();
  }

  /** Mở form Sửa: tải bản ghi rồi điền sẵn; không có thì trang hiện "không tìm thấy" (TB-16). */
  load(id: string): void {
    this._mode.set('edit');
    this._loading.set(true);
    this.service
      .get(id)
      .pipe(
        finalize(() => this._loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (s) => this.fill(s),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === STUDENT_ERROR.notFound) {
            this._notFound.set(true);
          }
        },
      });
  }

  /** Còn thay đổi chưa lưu — đăng ký với `UnsavedChangesService`, và quyết Huỷ có hỏi TB-17 không. */
  hasChanges(): boolean {
    return !this.settled && !this._loading() && this.serialize() !== this.snapshot;
  }

  /** Người dùng đã đồng ý bỏ thay đổi (TB-17): rời trang không hỏi lần hai. */
  discard(): void {
    this.settled = true;
  }

  /**
   * Lưu (AC-08.2 … 08.22, AC-09.*). Không hợp lệ: không gọi service, mọi ô hiện lỗi, `failedSubmits` tăng. Sửa mà không
   * đổi gì: không gọi service (TB-19). Bấm lặp khi đang lưu bị bỏ qua (AC-08.21).
   */
  save(onSaved: (outcome: StudentSaveOutcome) => void): void {
    if (this._saving() || this._loading()) return;
    this._submitted.set(true);
    this._generalError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    const editing = this._editing();
    if (editing && this.serialize() === this.snapshot) {
      this.settled = true;
      onSaved({ kind: 'unchanged', student: editing });
      return;
    }
    const input = this.toInput();
    this._saving.set(true);
    (editing ? this.service.update(editing.id, input) : this.service.create(input))
      .pipe(
        finalize(() => this._saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (student) => {
          this.settled = true;
          onSaved({ kind: editing ? 'updated' : 'created', student });
        },
        error: (err: unknown) => {
          if (!(err instanceof ApiFailureError)) return;
          // Mã trùng xuống ô Mã qua `fieldErrors` (AC-08.5); mã không thuộc ô nào thành tin ở thanh chân.
          this._generalError.set(applyFormFailure(this.form, err, this.translate));
          this._failedSubmits.update((n) => n + 1);
        },
      });
  }

  private fill(s: Student): void {
    this._editing.set(s);
    const studying = s.status === 'studying';
    this.form.reset({
      code: s.code,
      name: s.name,
      birthDate: s.birthDate,
      gender: s.gender,
      className: s.className,
      studying,
      status: null,
      enrollmentDate: s.enrollmentDate,
      phone: s.phone,
      email: s.email ?? '',
      address: s.address ?? '',
      consent: s.consent,
      note: s.note ?? '',
    });
    if (!studying) this.form.controls.status.setValue(s.status as InactiveStatus);
    this.snapshot = this.serialize();
  }

  private toInput(): StudentInput {
    const v = this.form.getRawValue();
    return {
      code: v.code,
      name: v.name,
      birthDate: v.birthDate ?? '',
      gender: v.gender ?? 'male',
      className: v.className ?? '',
      status: v.studying ? 'studying' : (v.status ?? 'left'),
      phone: v.phone,
      email: v.email,
      address: v.address,
      enrollmentDate: v.enrollmentDate ?? '',
      consent: v.consent,
      note: v.note,
    };
  }

  private serialize(): string {
    return JSON.stringify(this.form.getRawValue());
  }
}
