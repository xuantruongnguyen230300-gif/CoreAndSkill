import { computed, inject, signal } from '@angular/core';
import type { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { type BangMaGocVaoO, applyFormFailure } from '../../../../shared/forms/apply-form-failure';

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/** Lần tải bản ghi hỏng: `message` là `null` với lớp lỗi xuyên suốt — interceptor đã hiện câu đó kèm `traceId`. */
export interface RecordLoadError {
  readonly message: string | null;
}

/** Kết quả một lần lưu để nơi dùng quyết điều hướng. `id` rỗng khi máy chủ không trả id của bản vừa thêm. */
export interface RecordSaved {
  readonly id: string;
  readonly created: boolean;
}

/**
 * Gốc của store form Thêm / Sửa một bản ghi (K4, K3): đọc bản ghi khi Sửa, phân biệt "không tìm thấy" với "tải hỏng",
 * lưu một lần một lệnh, đưa lỗi theo ô vào form (`applyFormFailure`), 409 làm bản ghi cũ. Lớp con khai form, cách đọc, ghi,
 * điền giá trị. Cấp ở `providers` của trang hay hộp (ADR-0049); store là chủ ghi DUY NHẤT của các tín hiệu dưới.
 */
export abstract class RecordFormStore<M extends { readonly id: string; readonly version: string }> {
  protected readonly translate = inject(TranslateService);
  protected readonly toast = inject(ToastService);

  abstract readonly form: FormGroup;
  /** Mã lỗi "không tìm thấy" của tài nguyên (`NONGNGHIEP.<TN>.NOT_FOUND`). */
  protected abstract readonly notFoundCode: string;
  protected abstract fetch(id: string): Observable<M>;
  protected abstract insert(): Observable<unknown>;
  protected abstract replace(record: M): Observable<unknown>;
  /** Điền form từ bản ghi (Sửa) hay đặt lại về trống (Thêm). */
  protected abstract populate(record: M | null): void;
  /** Câu toast sau khi lưu xong, đã dịch. */
  protected abstract savedMessage(created: boolean): string;
  /** Mã gốc của envelope mà màn đặt dưới một ô (mã trùng `CH-TB-12`) — card không khai `fieldErrors` cho nó. */
  protected rootCodeToField(): BangMaGocVaoO {
    return {};
  }

  private readonly _id = signal<string | null>(null);
  private readonly _editing = signal<M | null>(null);
  /** Đang Sửa: form mở theo `id` (kể cả khi bản ghi chưa tải xong) hay hộp mở sẵn với bản ghi trong tay. */
  readonly isEdit = computed(() => this._id() !== null || this._editing() !== null);
  /** Bản ghi đang sửa sau khi tải; `null` khi Thêm hay chưa tải xong. */
  readonly editing = this._editing.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<RecordLoadError | null>(null);
  readonly loadError = this._loadError.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  protected readonly _submitted = signal(false);
  readonly submitted = this._submitted.asReadonly();
  private readonly _failedSubmits = signal(0);
  /** Tăng mỗi lần bấm Lưu mà form không hợp lệ — trang đưa focus về ô sai đầu tiên (fe-ui-conventions.md §6.2). */
  readonly failedSubmits = this._failedSubmits.asReadonly();
  private readonly _error = signal<string | null>(null);
  /** Câu cho khu lỗi chung: lỗi không gắn được vào ô nào (409, mất kết nối). */
  readonly error = this._error.asReadonly();
  private readonly _stale = signal(false);
  /** Bản ghi đã cũ (409): gửi lại vô ích, nên [Lưu] vô hiệu; người dùng bấm Tải lại. */
  readonly stale = this._stale.asReadonly();

  /** `unsavedChangesGuard` hỏi "còn thay đổi chưa lưu" qua đây. */
  hasUnsavedChanges(): boolean {
    return this.form.dirty && !this._notFound();
  }

  /** Mở form: `id` `null` là Thêm. */
  init(id: string | null): void {
    this._id.set(id);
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
    this.fetch(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (m) => this.begin(m),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === this.notFoundCode) {
            this._notFound.set(true);
          } else {
            this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
          }
        },
      });
  }

  /** Mở hộp ở chế độ Sửa với bản ghi đã có trong tay (hộp không cần đọc lại), hay Thêm khi `null`. */
  protected begin(record: M | null): void {
    this.populate(record);
    this._editing.set(record);
    this._submitted.set(false);
    this._error.set(null);
    this._stale.set(false);
    this.form.markAsPristine();
  }

  /**
   * [Lưu] / Enter: không hợp lệ thì không gửi; Sửa mà không đổi gì thì coi như xong, không gọi lệnh. Thành công thì `done`
   * báo nơi dùng điều hướng; form về `pristine` trước đó để `unsavedChangesGuard` không hỏi lại.
   */
  save(done: (saved: RecordSaved) => void): void {
    if (this._saving() || this._loading() || this._stale()) return;
    this._error.set(null);
    if (!this.validate()) return;
    const editing = this._editing();
    if (editing && !this.form.dirty) {
      done({ id: editing.id, created: false });
      return;
    }
    this._saving.set(true);
    const call = editing ? this.replace(editing) : this.insert();
    call.pipe(finalize(() => this._saving.set(false))).subscribe({
      next: (result) => {
        const created = editing === null;
        this.toast.thanhCong(this.savedMessage(created));
        this.form.markAsPristine();
        done({ id: editing?.id ?? createdId(result), created });
      },
      error: (err: unknown) => this.fail(err),
    });
  }

  /**
   * Kiểm form như [Lưu] mà KHÔNG gửi: đánh dấu đã bấm, hiện mọi lỗi dưới ô, tăng `failedSubmits` để trang đưa focus về ô sai đầu
   * tiên. Dùng khi một việc khác cần form hợp lệ trước (Khởi chạy mùa vụ từ form).
   */
  validate(): boolean {
    this._submitted.set(true);
    this.form.updateValueAndValidity();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this._failedSubmits.update((n) => n + 1);
      return false;
    }
    return true;
  }

  /** Lớp con có điều kiện hợp lệ riêng (bảng dòng): tăng cờ để trang đưa focus về ô sai đầu tiên. */
  protected bumpFailedSubmits(): void {
    this._failedSubmits.update((n) => n + 1);
  }

  /** Lỗi của lần lưu; lớp con chặn mã trạng thái đã đổi (409, trạng thái) trước khi trao lại đây. */
  protected fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this._error.set(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONFLICT) this._stale.set(true);
    if (code === this.notFoundCode) this._notFound.set(true);
    this._error.set(applyFormFailure(this.form, err, this.translate, this.rootCodeToField()));
  }
}

function createdId(result: unknown): string {
  const id = (result as { id?: unknown } | null)?.id;
  return typeof id === 'string' ? id : '';
}
