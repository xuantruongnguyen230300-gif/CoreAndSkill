import { Injectable, inject, signal } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import type { SubjectFormErrors } from '../models/subject-form.model';
import { SUBJECT_ERROR, type Subject } from '../models/subject.model';
import { SubjectsService } from '../services/subjects.service';
import { buildSubjectForm, subjectErrorText } from './subject-form-group';

/** Việc trang làm sau khi hộp ghi xong hoặc đóng sau một bản ghi đã cũ. */
export interface SubjectFormHooks {
  /** Thêm xong: danh sách về trang 1 (K3 — thêm thì về trang 1). */
  readonly created: () => void;
  /** Sửa xong: danh sách tải lại, GIỮ trang đang xem. */
  readonly updated: () => void;
  /** Hộp đóng sau 409 hay 404: dữ liệu đã đổi dưới chân người dùng — danh sách tải lại (K5). */
  readonly stale: () => void;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/**
 * Hộp Thêm / Sửa môn học (Screens/40, K3): trạng thái và luồng ghi ở đây, `SubjectFormDialogComponent` chỉ nhận giá trị.
 * Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 */
@Injectable()
export class SubjectFormStore {
  private readonly service = inject(SubjectsService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  readonly form = buildSubjectForm(inject(NonNullableFormBuilder));

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _editing = signal<Subject | null>(null);
  /** Môn đang sửa (hay đang xem, khi `viewing`); `null` khi Thêm. */
  readonly editing = this._editing.asReadonly();
  private readonly _viewing = signal(false);
  /** Hộp đang ở chế độ xem chi tiết chỉ đọc (K9): thân `Descriptions`, chưa có form nào. */
  readonly viewing = this._viewing.asReadonly();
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

  private hooks: SubjectFormHooks | null = null;

  /** Khoá dịch của tiêu đề hộp. */
  titleKey(): string {
    if (this._viewing()) return 'trungTam.subjects.detail.title';
    return this._editing()
      ? 'trungTam.subjects.form.titleEdit'
      : 'trungTam.subjects.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `subjectErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): SubjectFormErrors {
    return { name: subjectErrorText(this.form.controls.name, this._submitted(), this.translate) };
  }

  openCreate(hooks: SubjectFormHooks): void {
    this.begin(null, hooks);
  }

  openEdit(subject: Subject, hooks: SubjectFormHooks): void {
    this.begin(subject, hooks);
  }

  /**
   * Mở hộp ở chế độ xem với bản ghi đã tải (K9). Chưa dựng form: [Sửa…] mới gọi `startEdit`, dùng chính bản ghi này —
   * không gọi lại endpoint đọc.
   */
  openView(subject: Subject, hooks: SubjectFormHooks): void {
    this.hooks = hooks;
    this._editing.set(subject);
    this._viewing.set(true);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** [Sửa…] ở chân chế độ xem: cùng hộp đổi thành form Sửa, ô Tên điền từ bản ghi đang xem (K9, `CH-AC-02.5`). */
  startEdit(): void {
    const subject = this._editing();
    if (!this._viewing() || !subject || !this.hooks) return;
    this.begin(subject, this.hooks);
  }

  private begin(subject: Subject | null, hooks: SubjectFormHooks): void {
    this.hooks = hooks;
    this._viewing.set(false);
    this._editing.set(subject);
    this.form.reset({ name: subject?.name ?? '' });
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
    const name = this.form.controls.name.value.trim();
    this._saving.set(true);
    if (editing) {
      this.run(this.service.update(editing.id, { name, version: editing.version }), () => {
        this.toast.thanhCong(this.say('trungTam.subjects.toast.updated', name));
        this.hooks?.updated();
      });
    } else {
      this.run(this.service.create({ name }), () => {
        this.toast.thanhCong(this.say('trungTam.subjects.toast.created', name));
        this.hooks?.created();
      });
    }
  }

  private say(key: string, name: string): string {
    return this.translate.instant(key, { name }) as string;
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
   * xuống ô (tên môn được trùng — không còn mã trùng để gắn); 409, 404 không có ô nên về câu của mã gốc ở khu lỗi chung và làm bản ghi cũ (K5).
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT || code === SUBJECT_ERROR.notFound) this._stale.set(true);
    this._error.set(applyFormFailure(this.form, err, this.translate));
  }
}
