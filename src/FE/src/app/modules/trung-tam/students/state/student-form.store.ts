import { Injectable, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subscription, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import type { StudentForm, StudentFormErrors } from '../models/student-form.model';
import { STUDENT_ERROR, type OpenEnrollment, type Student } from '../models/student.model';
import { StudentsService } from '../services/students.service';
import { buildStudentForm, studentErrorText } from './student-form-group';
import { toCreatePayload, toUpdatePayload } from './student-payload';

/** Việc trang làm sau khi hộp ghi xong hoặc đóng sau một bản ghi đã cũ. */
export interface StudentFormHooks {
  /** Thêm xong: danh sách về trang 1 (K3 — thêm thì về trang 1). */
  readonly created: () => void;
  /** Sửa xong: danh sách tải lại, GIỮ trang đang xem. */
  readonly updated: () => void;
  /** Hộp đóng sau 409 hay 404: dữ liệu đã đổi dưới chân người dùng — danh sách tải lại (K5). */
  readonly stale: () => void;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/** Mã gốc hiện dưới ô Ngày ra của khối đóng ghi danh (spec màn Học sinh, GD-TB-02): máy chủ không lưu gì, kể cả hồ sơ. */
const MA_GOC_VAO_O: BangMaGocVaoO<StudentForm> = {
  [STUDENT_ERROR.enrollmentEndBeforeStart]: 'exitDate',
};

/** Trạng thái mà chuyển sang thì ghi danh đang mở phải được hỏi đóng hay giữ (HS-BR-04). */
const LEAVING_STATUSES: readonly string[] = ['on_hold', 'left'];

/** Khối "ghi danh đang mở" có hiện không, và người dùng đã chọn đóng chưa — giá trị cho hộp vẽ. */
interface CloseBlockState {
  readonly show: boolean;
  readonly closing: boolean;
}

/**
 * Hộp Thêm / Sửa học sinh (Screens/40, K3): trạng thái và luồng ghi ở đây, `StudentFormDialogComponent` chỉ nhận giá trị.
 * Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 *
 * Khối "ghi danh đang mở" (HS-BR-04, HS-TB-01): lúc mở Sửa, store đọc các ghi danh chưa có ngày ra của học sinh. Khối
 * hiện khi Trạng thái đang chọn là Bảo lưu hay Nghỉ VÀ còn ghi danh mở; lúc đó `closeChoice` (bắt buộc, không chọn sẵn)
 * và — nếu chọn đóng — `exitDate` được bật; khối ẩn thì hai control bị vô hiệu và về trống, nên không tính vào kiểm
 * tra lẫn thân PUT. Lần đọc ghi danh hỏng không chặn việc sửa hồ sơ: câu lỗi hiện ở khu lỗi chung và khối không hiện
 * (như chọn "Giữ nguyên").
 */
@Injectable()
export class StudentFormStore {
  private readonly service = inject(StudentsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  readonly form = buildStudentForm(inject(NonNullableFormBuilder));

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _editing = signal<Student | null>(null);
  /** Học sinh đang sửa (hay đang xem, khi `viewing`); `null` khi Thêm. */
  readonly editing = this._editing.asReadonly();
  private readonly _viewing = signal(false);
  /** Hộp đang ở chế độ xem chi tiết chỉ đọc (K9): thân `Descriptions`, chưa có form nào. */
  readonly viewing = this._viewing.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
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

  private readonly _openEnrollments = signal<readonly OpenEnrollment[]>([]);
  /** Ghi danh chưa có ngày ra của học sinh đang sửa. */
  readonly openEnrollments = this._openEnrollments.asReadonly();
  private readonly _closeBlock = signal<CloseBlockState>({ show: false, closing: false });
  readonly closeBlock = this._closeBlock.asReadonly();
  /** Tên các lớp còn ghi danh mở, nối bằng dấu phẩy — vào câu của khối (HS-TB-01). */
  readonly classNames = computed(() =>
    this._openEnrollments()
      .map((e) => e.className)
      .join(', '),
  );
  /** Ngày vào muộn nhất của các ghi danh đang mở — `min` của ô Ngày ra (GD-BR-01); `null` khi không có ghi danh mở. */
  readonly exitMin = computed(() =>
    this._openEnrollments().reduce<string | null>(
      (max, e) => (max === null || e.startDate > max ? e.startDate : max),
      null,
    ),
  );

  private hooks: StudentFormHooks | null = null;
  private loadSub: Subscription | null = null;

  constructor() {
    // Đổi Trạng thái hay câu trả lời thì khối hiện, ẩn, bật, tắt theo.
    this.form.controls.status.valueChanges.subscribe(() => this.syncCloseBlock());
    this.form.controls.closeChoice.valueChanges.subscribe(() => this.syncCloseBlock());
  }

  /** Khoá dịch của tiêu đề hộp. */
  titleKey(): string {
    if (this._viewing()) return 'trungTam.students.detail.title';
    return this._editing()
      ? 'trungTam.students.form.titleEdit'
      : 'trungTam.students.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `fieldErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): StudentFormErrors {
    const text = (c: AbstractControl): string | null =>
      studentErrorText(c, this._submitted(), this.translate);
    const c = this.form.controls;
    return {
      fullName: text(c.fullName),
      birthDate: text(c.birthDate),
      schoolClass: text(c.schoolClass),
      parentName: text(c.parentName),
      parentPhone: text(c.parentPhone),
      note: text(c.note),
      closeChoice: text(c.closeChoice),
      exitDate: text(c.exitDate),
    };
  }

  openCreate(hooks: StudentFormHooks): void {
    this.begin(null, hooks);
  }

  openEdit(student: Student, hooks: StudentFormHooks): void {
    this.begin(student, hooks);
  }

  /**
   * Mở hộp ở chế độ xem với bản ghi đã tải (K9). Chưa dựng form: [Sửa…] mới gọi `startEdit`, dùng chính bản ghi này —
   * không gọi lại endpoint đọc.
   */
  openView(student: Student, hooks: StudentFormHooks): void {
    this.hooks = hooks;
    this.loadSub?.unsubscribe();
    this._editing.set(student);
    this._viewing.set(true);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** [Sửa…] ở chân chế độ xem: cùng hộp đổi thành form Sửa, các ô điền từ bản ghi đang xem (K9, `CH-AC-02.5`). */
  startEdit(): void {
    const student = this._editing();
    if (!this._viewing() || !student || !this.hooks) return;
    this.begin(student, this.hooks);
  }

  private begin(student: Student | null, hooks: StudentFormHooks): void {
    this.hooks = hooks;
    this.loadSub?.unsubscribe();
    this._viewing.set(false);
    this._openEnrollments.set([]);
    this._editing.set(student);
    this.form.reset({
      fullName: student?.fullName ?? '',
      birthDate: student?.birthDate ?? null,
      schoolClass: student?.schoolClass ?? '',
      status: student?.status ?? 'studying',
      parentName: student?.parentName ?? '',
      parentPhone: student?.parentPhone ?? '',
      note: student?.note ?? '',
      closeChoice: null,
      exitDate: null,
    });
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this.syncCloseBlock();
    this._open.set(true);
    if (student) this.loadOpenEnrollments(student);
  }

  /** Đọc ghi danh đang mở của học sinh đang sửa; bản đọc của lần mở trước bị huỷ (đóng rồi mở học sinh khác). */
  private loadOpenEnrollments(student: Student): void {
    this.loadSub = this.service.openEnrollments(student.id).subscribe({
      next: (list) => {
        this._openEnrollments.set(list);
        // Mặc định hôm nay, nhưng không trước ngày vào muộn nhất (GD-BR-01) — người dùng vẫn sửa được.
        const min = this.exitMin();
        const today = coreTodayIso();
        this.form.controls.exitDate.setValue(min !== null && min > today ? min : today, {
          emitEvent: false,
        });
        this.syncCloseBlock();
      },
      error: (err: unknown) => this._error.set(dichLoiBatKy(this.translate, err)),
    });
  }

  /**
   * Khối hiện khi đang Sửa, Trạng thái là Bảo lưu hay Nghỉ và còn ghi danh mở. Hiện thì `closeChoice` được bật và
   * `exitDate` được bật khi chọn "đóng"; ẩn thì câu trả lời bị bỏ (chọn lại Đang học là bỏ giá trị đã chọn) và hai
   * control bị vô hiệu — không vào kiểm tra, không vào thân PUT.
   */
  private syncCloseBlock(): void {
    const c = this.form.controls;
    const show =
      this._editing() !== null &&
      LEAVING_STATUSES.includes(c.status.value) &&
      this._openEnrollments().length > 0;
    if (show) {
      c.closeChoice.enable({ emitEvent: false });
    } else {
      if (c.closeChoice.value !== null) c.closeChoice.reset(null, { emitEvent: false });
      c.closeChoice.disable({ emitEvent: false });
    }
    const closing = show && c.closeChoice.value === 'close';
    if (closing) c.exitDate.enable({ emitEvent: false });
    else c.exitDate.disable({ emitEvent: false });
    this._closeBlock.set({ show, closing });
  }

  /** Đóng hộp; bản ghi đã cũ thì báo trang tải lại danh sách (K5). Bị chặn khi đang lưu. */
  close(): void {
    if (this._saving()) return;
    this.loadSub?.unsubscribe();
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
    // Chế độ xem không có gì để mất: [Đóng] đóng ngay, không hỏi (K9, `CH-AC-02.8`).
    if (this._viewing() || this._stale() || !this.form.dirty) this.close();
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
        this.toast.thanhCong(this.say('trungTam.students.toast.updated', value.fullName));
        this.hooks?.updated();
      });
    } else {
      this.run(this.service.create(toCreatePayload(value)), () => {
        this.toast.thanhCong(this.say('trungTam.students.toast.created', value.fullName));
        this.hooks?.created();
      });
    }
  }

  private say(key: string, name: string): string {
    return this.translate.instant(key, { name: name.trim() }) as string;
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
   * xuống ô; 409, 404 không có ô nên về câu của mã gốc ở khu lỗi chung. Hai mã đó làm bản ghi cũ (K5).
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT || code === STUDENT_ERROR.notFound) this._stale.set(true);
    this._error.set(applyFormFailure(this.form, err, this.translate, MA_GOC_VAO_O));
  }
}
