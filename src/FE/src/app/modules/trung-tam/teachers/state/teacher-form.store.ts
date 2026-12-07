import { Injectable, computed, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';
import { TEACHER_PERMISSION } from '../models/teacher-permissions';
import type { SubjectOption, TeacherForm, TeacherFormErrors } from '../models/teacher-form.model';
import { TEACHER_ERROR, type Teacher, type TeacherSubject } from '../models/teacher.model';
import { TeacherSubjectOptionsService } from '../services/teacher-subject-options.service';
import { TeachersService } from '../services/teachers.service';
import { buildTeacherForm, teacherErrorText } from './teacher-form-group';
import { toCreatePayload, toUpdatePayload } from './teacher-payload';

/** Việc trang làm sau khi hộp ghi xong hoặc đóng sau một bản ghi đã cũ. */
export interface TeacherFormHooks {
  /** Thêm xong: danh sách về trang 1 (K3 — thêm thì về trang 1). */
  readonly created: () => void;
  /** Sửa xong: danh sách tải lại, GIỮ trang đang xem. */
  readonly updated: () => void;
  /** Hộp đóng sau 409 hay 404: dữ liệu đã đổi dưới chân người dùng — danh sách tải lại (K5). */
  readonly stale: () => void;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/**
 * Mã gốc hiện dưới ô "Môn dạy": một môn trong payload đã bị xoá giữa lúc mở hộp và lúc bấm Lưu. Card không khai nó ở
 * `fieldErrors` nên FE tự gắn vào ô theo mã (cùng khuôn mã trùng tên của màn Môn học).
 */
const MA_GOC_VAO_O: BangMaGocVaoO<TeacherForm> = { [TEACHER_ERROR.subjectNotFound]: 'subjectIds' };

/**
 * Hộp Thêm / Sửa giáo viên (Screens/40, K3): trạng thái và luồng ghi ở đây, `TeacherFormDialogComponent` chỉ nhận giá trị.
 * Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 *
 * Nguồn của ô "Môn dạy" là danh mục Môn học, nạp mỗi lần mở hộp và CHỈ khi người dùng có khoá đọc môn học; thiếu khoá
 * thì ô không có lựa chọn nào (*Cần chốt* 2). Môn sẵn có của giáo viên đang sửa luôn nằm trong lựa chọn, để chữ của
 * chúng không biến thành `id` dù danh mục không nạp được.
 */
@Injectable()
export class TeacherFormStore {
  private readonly service = inject(TeachersService);
  private readonly lookup = inject(TeacherSubjectOptionsService);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);

  readonly form = buildTeacherForm(inject(NonNullableFormBuilder));

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _editing = signal<Teacher | null>(null);
  /** Giáo viên đang sửa (hay đang xem, khi `viewing`); `null` khi Thêm. */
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

  private readonly _catalog = signal<readonly TeacherSubject[]>([]);
  private readonly _optionsLoading = signal(false);
  /** Danh mục môn đang nạp — `Combobox` hiện `loading`; các ô khác vẫn dùng được, [Lưu] không bị khoá (spec màn). */
  readonly optionsLoading = this._optionsLoading.asReadonly();
  /** Lựa chọn của ô "Môn dạy": danh mục, cộng các môn của giáo viên đang sửa mà danh mục không có. */
  readonly subjectOptions = computed<readonly SubjectOption[]>(() => {
    const catalog = this._catalog();
    const known = new Set(catalog.map((s) => s.id));
    const own = (this._editing()?.subjects ?? []).filter((s) => !known.has(s.id));
    return [...catalog, ...own].map((s) => ({ key: s.id, label: s.name }));
  });

  private hooks: TeacherFormHooks | null = null;

  /** Khoá dịch của tiêu đề hộp. */
  titleKey(): string {
    if (this._viewing()) return 'trungTam.teachers.detail.title';
    return this._editing()
      ? 'trungTam.teachers.form.titleEdit'
      : 'trungTam.teachers.form.titleCreate';
  }

  /** Câu lỗi dưới từng ô — LÚC NÀO hiện do `teacherErrorText` quyết (fe-ui-conventions.md §6.5). */
  errors(): TeacherFormErrors {
    const text = (c: AbstractControl): string | null =>
      teacherErrorText(c, this._submitted(), this.translate);
    const c = this.form.controls;
    return {
      fullName: text(c.fullName),
      phone: text(c.phone),
      subjectIds: text(c.subjectIds),
      note: text(c.note),
    };
  }

  openCreate(hooks: TeacherFormHooks): void {
    this.begin(null, hooks);
  }

  openEdit(teacher: Teacher, hooks: TeacherFormHooks): void {
    this.begin(teacher, hooks);
  }

  /**
   * Mở hộp ở chế độ xem với bản ghi đã tải (K9). Chưa dựng form và chưa nạp danh mục môn — tên môn đến cùng bản ghi
   * (`GV-AC-02.4`). [Sửa…] mới gọi `startEdit`, dùng chính bản ghi này, không gọi lại endpoint đọc.
   */
  openView(teacher: Teacher, hooks: TeacherFormHooks): void {
    this.hooks = hooks;
    this._editing.set(teacher);
    this._viewing.set(true);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  /** [Sửa…] ở chân chế độ xem: cùng hộp đổi thành form Sửa, các ô điền từ bản ghi đang xem (K9, `CH-AC-02.5`). */
  startEdit(): void {
    const teacher = this._editing();
    if (!this._viewing() || !teacher || !this.hooks) return;
    this.begin(teacher, this.hooks);
  }

  private begin(teacher: Teacher | null, hooks: TeacherFormHooks): void {
    this.hooks = hooks;
    this._viewing.set(false);
    this._editing.set(teacher);
    this.form.reset({
      fullName: teacher?.fullName ?? '',
      phone: teacher?.phone ?? '',
      status: teacher?.status ?? 'active',
      subjectIds: teacher ? teacher.subjects.map((s) => s.id) : [],
      note: teacher?.note ?? '',
    });
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this._confirmDiscard.set(false);
    this._open.set(true);
    this.loadCatalog();
  }

  /** Nạp danh mục môn cho ô "Môn dạy"; thiếu khoá đọc môn học hay nạp hỏng thì ô không có lựa chọn nào. */
  private loadCatalog(): void {
    this._catalog.set([]);
    if (!this.auth.coQuyen(TEACHER_PERMISSION.subjectsRead)) {
      this._optionsLoading.set(false);
      return;
    }
    this._optionsLoading.set(true);
    this.lookup
      .list()
      .pipe(finalize(() => this._optionsLoading.set(false)))
      .subscribe({
        next: (items) => this._catalog.set(items),
        error: () => this._catalog.set([]),
      });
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
    const value = this.form.getRawValue();
    this._saving.set(true);
    if (editing) {
      this.run(this.service.update(editing.id, toUpdatePayload(value, editing.version)), () => {
        this.toast.thanhCong(this.say('trungTam.teachers.toast.updated', value.fullName));
        this.hooks?.updated();
      });
    } else {
      this.run(this.service.create(toCreatePayload(value)), () => {
        this.toast.thanhCong(this.say('trungTam.teachers.toast.created', value.fullName));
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
   * xuống ô; môn không còn gắn vào ô "Môn dạy" theo mã; 409, 404 không có ô nên về câu của mã gốc ở khu lỗi chung và làm
   * bản ghi cũ (K5).
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT || code === TEACHER_ERROR.notFound) this._stale.set(true);
    if (code === TEACHER_ERROR.subjectNotFound) this.loadCatalog();
    this._error.set(applyFormFailure(this.form, err, this.translate, MA_GOC_VAO_O));
  }
}
