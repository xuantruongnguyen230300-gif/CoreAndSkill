import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import type {
  EnrollmentForm,
  EnrollmentFormErrors,
  EnrollmentOption,
} from '../models/enrollment-form.model';
import { ENROLLMENT_ERROR, type Enrollment } from '../models/enrollment.model';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';
import { EnrollmentsService } from '../services/enrollments.service';
import { EnrollmentClassOptionsStore } from './enrollment-class-options.store';
import { buildEnrollmentForm, enrollmentErrorText } from './enrollment-form-group';
import { overlapControl, withOverlapParams } from './enrollment-overlap';
import { toCreatePayload, toUpdatePayload } from './enrollment-payload';
import { StudentSearch } from './student-search';

/** Việc trang làm sau khi hộp ghi xong hoặc đóng sau một bản ghi đã cũ. */
export interface EnrollmentFormHooks {
  /** Ghi danh xong: danh sách về trang 1 (K3 — thêm thì về trang 1). */
  readonly created: () => void;
  /** Sửa xong: danh sách tải lại, GIỮ trang đang xem. */
  readonly updated: () => void;
  /** Hộp đóng sau 409 hay 404: dữ liệu đã đổi dưới chân người dùng — danh sách tải lại (K5). */
  readonly stale: () => void;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/**
 * Mã gốc hiện dưới ô, chung cho Ghi danh mới và Sửa — spec màn Ghi danh, bảng *Câu chữ*: học sinh không Đang học ở ô Học
 * sinh (GD-TB-03). Hai mã "không tìm thấy" của học sinh và lớp cũng về ô của chúng: người dùng chọn lại.
 */
const MA_GOC_CHUNG = {
  [ENROLLMENT_ERROR.studentNotFound]: 'studentId',
  [ENROLLMENT_ERROR.studentNotStudying]: 'studentId',
  [ENROLLMENT_ERROR.classNotFound]: 'classId',
  [ENROLLMENT_ERROR.endDateBeforeStart]: 'endDate',
} as const;

/**
 * Ghi danh mới (card §3): thêm ghi danh trùng ở ô Lớp (GD-TB-01), ngày vào chồng ghi danh khác ở ô Ngày vào (GD-TB-04).
 * `DUPLICATE_OPEN` chỉ có ở lệnh này — `PUT` không trả nó (card §4).
 */
const MA_GOC_KHI_TAO: BangMaGocVaoO<EnrollmentForm> = {
  ...MA_GOC_CHUNG,
  [ENROLLMENT_ERROR.duplicateOpen]: 'classId',
  [ENROLLMENT_ERROR.startDateOverlap]: 'startDate',
};

/** Sửa (card §4): `START_DATE_OVERLAP` về ô ngày vừa sửa — `overlapControl` chọn Ngày vào hay Ngày ra. */
function maGocKhiSua(oChong: 'startDate' | 'endDate'): BangMaGocVaoO<EnrollmentForm> {
  return { ...MA_GOC_CHUNG, [ENROLLMENT_ERROR.startDateOverlap]: oChong };
}

/**
 * Hộp Ghi danh / Sửa ghi danh (Screens/41, K3): trạng thái và luồng ghi ở đây, `EnrollmentFormDialogComponent` chỉ nhận
 * giá trị. Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 *
 * Khi Sửa, Học sinh và Lớp chỉ đọc (đổi lớp là đóng ghi danh cũ rồi mở ghi danh mới — GD-BR-05): mục của chúng được đặt
 * sẵn vào hai ô chọn để chữ không biến thành mã. Ô Học sinh tìm trên máy chủ (`StudentSearch`), ô Lớp lọc tại chỗ.
 */
@Injectable()
export class EnrollmentFormStore {
  private readonly service = inject(EnrollmentsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly classes = inject(EnrollmentClassOptionsStore);
  private readonly format = inject(FORMAT_DEFAULTS);

  readonly form = buildEnrollmentForm(inject(NonNullableFormBuilder));
  /** Ngày vào đang nhập — `min` của ô Ngày ra đọc tín hiệu này. */
  readonly startDate = toSignal(this.form.controls.startDate.valueChanges, { initialValue: null });
  /** Tìm học sinh Đang học trên máy chủ cho ô Học sinh (GD-BR-03). */
  private readonly options = inject(EnrollmentOptionsService);
  readonly students = new StudentSearch(
    (text) => this.options.students(text),
    this.translate,
    this.format,
  );

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _editing = signal<Enrollment | null>(null);
  /** Ghi danh đang sửa; `null` khi Ghi danh mới. */
  readonly editing = this._editing.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm Lưu mà form không hợp lệ — hộp đưa focus về ô sai đầu tiên (fe-ui-conventions.md §6.2). */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu cho khu lỗi chung đầu thân hộp: lỗi không gắn được vào ô nào (409, 404, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản ghi đã cũ (409, 404): gửi lại vô ích, nên [Lưu] vô hiệu; người dùng đọc rồi đóng. */
  readonly stale = this._stale.asReadonly();
  private readonly _confirmDiscard = signal(false);
  /** `Dialog` chỉ phát `dismissAttempted` khi `dirty`; nó KHÔNG tự đóng — hộp hỏi "ở lại hay bỏ" (CH-TB-08). */
  readonly confirmDiscard = this._confirmDiscard.asReadonly();

  /** Lựa chọn của ô Lớp: mọi lớp chưa xoá (Q-31) kèm lớp của chính ghi danh đang sửa nếu nó chưa có trong danh sách. */
  readonly classOptions = computed<readonly EnrollmentOption[]>(() => {
    const own = this._editing();
    const list = this.classes.options();
    return own && !list.some((o) => o.key === own.classId)
      ? [...list, { key: own.classId, label: own.className }]
      : list;
  });
  /** Ô Lớp đang nạp danh mục — `Combobox` hiện `loading`, các ô khác dùng được. */
  readonly classesLoading = this.classes.loading;

  private hooks: EnrollmentFormHooks | null = null;

  /** Khoá dịch của tiêu đề hộp. */
  titleKey(): string {
    return this._editing()
      ? 'trungTam.enrollments.form.titleEdit'
      : 'trungTam.enrollments.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `enrollmentErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): EnrollmentFormErrors {
    const text = (c: AbstractControl): string | null =>
      enrollmentErrorText(c, this._submitted(), this.translate);
    const c = this.form.controls;
    return {
      studentId: text(c.studentId),
      classId: text(c.classId),
      startDate: text(c.startDate),
      endDate: text(c.endDate),
      note: text(c.note),
    };
  }

  openCreate(hooks: EnrollmentFormHooks): void {
    this.begin(null, hooks);
  }

  openEdit(enrollment: Enrollment, hooks: EnrollmentFormHooks): void {
    this.begin(enrollment, hooks);
  }

  private begin(enrollment: Enrollment | null, hooks: EnrollmentFormHooks): void {
    this.hooks = hooks;
    this._editing.set(enrollment);
    this.form.reset({
      studentId: enrollment?.studentId ?? null,
      classId: enrollment?.classId ?? null,
      // Ghi danh mới: Ngày vào mặc định hôm nay (spec hộp Ghi danh).
      startDate: enrollment?.startDate ?? coreTodayIso(),
      endDate: enrollment?.endDate ?? null,
      note: enrollment?.note ?? '',
    });
    this.students.reset();
    if (enrollment) {
      this.students.seed({ key: enrollment.studentId, label: enrollment.studentName });
    }
    this.classes.ensureLoaded();
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** Đóng hộp; bản ghi đã cũ thì báo trang tải lại danh sách (K5). Bị chặn khi đang lưu. */
  close(): void {
    if (this._saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
    if (this._stale()) {
      this._stale.set(false);
      this.hooks?.stale();
    }
  }

  /** Nút [Huỷ]: đang lưu thì không gì xảy ra; bản ghi đã cũ hay form chưa đổi thì đóng; còn lại hỏi (CH-TB-08). */
  cancel(): void {
    if (this._saving()) return;
    if (this._stale() || !this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  /** `Esc` khi form đã đổi — cùng luật với [Huỷ]. */
  onDismissAttempted(): void {
    this.cancel();
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.close();
  }

  /** [Lưu] / Enter: không hợp lệ thì không gửi; Sửa mà không đổi gì thì đóng như [Huỷ], không gọi lệnh. */
  save(): void {
    if (this._saving() || this._stale()) return;
    this._submitted.set(true);
    this._error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return;
    }
    const editing = this._editing();
    if (editing && !this.form.dirty) {
      this.close();
      return;
    }
    const value = this.form.getRawValue();
    this._saving.set(true);
    if (editing) {
      this.run(this.service.update(editing.id, toUpdatePayload(value, editing.version)), () => {
        this.toast.thanhCong(
          this.translate.instant('trungTam.enrollments.toast.updated', {
            student: editing.studentName,
          }) as string,
        );
        this.hooks?.updated();
      });
    } else {
      const student = this.students.labelOf(value.studentId);
      const className = this.classOptions().find((o) => o.key === value.classId)?.label ?? '';
      this.run(this.service.create(toCreatePayload(value)), () => {
        this.toast.thanhCong(
          this.translate.instant('trungTam.enrollments.toast.created', {
            student,
            class: className,
          }) as string,
        );
        this.hooks?.created();
      });
    }
  }

  private run(call: Observable<unknown>, done: () => void): void {
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: () => {
        this._open.set(false);
        done();
      },
      error: (err: unknown) => this.fail(err),
    });
  }

  /**
   * Mọi `ApiFailureError` đi qua `applyFormFailure`, không lọc theo danh sách mã (fe-ui-conventions.md §6.2): lỗi theo ô
   * xuống ô; mã gốc của bảng mã → ô xuống ô của nó; 409, 404 không có ô nên về câu của mã gốc ở khu lỗi chung.
   * Hai mã đó làm bản ghi cũ (K5).
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT || code === ENROLLMENT_ERROR.notFound) this._stale.set(true);
    const editing = this._editing();
    const value = this.form.getRawValue();
    // Câu GD-TB-04 nêu ngày của ghi danh kia theo dạng hiển thị: dựng tham số trước khi dịch.
    const readable = withOverlapParams(err, value.startDate, this.format);
    const table = editing ? maGocKhiSua(overlapControl(editing, value)) : MA_GOC_KHI_TAO;
    this._error.set(applyFormFailure(this.form, readable, this.translate, table));
  }
}
