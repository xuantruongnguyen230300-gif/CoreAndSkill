import { signal } from '@angular/core';
import { EMPTY, type Observable } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { RecordFormStore } from './record-form.store';

/** Việc nơi dùng làm sau khi hộp ghi xong: tải lại danh sách (hay chi tiết). */
export interface DialogHooks {
  readonly saved: () => void;
}

/** Hộp chỉ Thêm không có bản ghi để sửa: `RecordFormStore` vẫn cần hình dạng `id`, `version`. */
export interface DialogRecord {
  readonly id: string;
  readonly version: string;
}

const CONFLICT = 'CORE.CONCURRENCY.CONFLICT';

/**
 * Gốc của store HỘP form Pha 2 (K3): mở/đóng, hỏi bỏ thay đổi khi hộp đã sửa, [Lưu] gọi lệnh rồi đóng và báo nơi dùng tải
 * lại. Thêm vào `RecordFormStore` hai việc của hộp: (1) bản ghi mở sẵn trong tay nên không có lệnh đọc (`fetch` rỗng);
 * (2) mã *trạng thái đã đổi* (`stateCodes`, cộng 409) thì toast cảnh báo, hộp đóng, nơi dùng tải lại — spec màn 52, C9 — thay
 * vì giữ hộp với câu lỗi. Lớp con khai form, lệnh Thêm/Sửa, cách điền, và mở hộp bằng `openDialog`.
 */
export abstract class RecordDialogStore<
  M extends { readonly id: string; readonly version: string } = DialogRecord,
> extends RecordFormStore<M> {
  /** Mã gốc của envelope nghĩa là "trạng thái đã đổi dưới chân" (`INVALID_STATUS`, …). */
  protected abstract readonly stateCodes: readonly string[];

  private readonly _open = signal(false);
  readonly open = this._open.asReadonly();
  private readonly _confirmDiscard = signal(false);
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  protected hooks: DialogHooks | null = null;

  /** Mở hộp với bản ghi đã có trong tay (Sửa) hay trống (Thêm, `null`). Lớp con gọi sau khi chuẩn bị nguồn ô chọn. */
  protected openDialog(record: M | null, hooks: DialogHooks): void {
    this.hooks = hooks;
    this.begin(record);
    this._confirmDiscard.set(false);
    this._open.set(true);
  }

  close(): void {
    if (this.saving()) return;
    this._open.set(false);
    this._confirmDiscard.set(false);
  }

  /** Nút [Huỷ], Esc, bấm đóng: hộp đã sửa thì hỏi bỏ thay đổi (CH-TB-08). */
  cancel(): void {
    if (this.saving()) return;
    if (!this.form.dirty) this.close();
    else this._confirmDiscard.set(true);
  }

  keepEditing(): void {
    this._confirmDiscard.set(false);
  }

  discard(): void {
    this._confirmDiscard.set(false);
    this.form.markAsPristine();
    this.close();
  }

  /** [Lưu] / Enter. */
  submit(): void {
    this.save(() => {
      this._open.set(false);
      this.hooks?.saved();
    });
  }

  /** Đóng hộp ngay (không hỏi) rồi tải lại nơi dùng — dùng khi trạng thái đổi dưới chân. */
  protected closeAndReload(): void {
    this._open.set(false);
    this._confirmDiscard.set(false);
    this.form.markAsPristine();
    this.hooks?.saved();
  }

  protected override fail(err: unknown): void {
    if (err instanceof ApiFailureError) {
      const code = err.body?.error.code;
      if (code !== undefined && (code === CONFLICT || this.stateCodes.includes(code))) {
        this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
        this.closeAndReload();
        return;
      }
    }
    super.fail(err);
  }

  protected fetch(): Observable<M> {
    return EMPTY;
  }
}
