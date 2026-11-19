import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { ToastService } from '../../../../core/toast/toast.service';
import type { Student, StudentActionRequest } from '../models/student.model';
import { StudentsService } from '../services/students.service';

/**
 * Xoá — quy trình hộp xác nhận một dòng và kết quả của lượt hàng loạt, dùng chung cho danh sách và chi tiết (spec màn:
 * "dùng đúng hộp xác nhận và câu một dòng của M-01"). Store báo kết quả bằng toast (TB-03); trang tự tải lại hay điều
 * hướng qua lời gọi lại `done`. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class StudentActionsStore {
  private readonly service = inject(StudentsService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _pending = signal<StudentActionRequest | null>(null);
  readonly pending = this._pending.asReadonly();
  private readonly _busy = signal(false);
  /** Đang xoá — nút Xoá `loading`; bấm lặp bị bỏ qua (AC-07.8). */
  readonly busy = this._busy.asReadonly();

  /** Mở hộp xác nhận một dòng (TB-05). */
  ask(student: Student): void {
    if (!this._busy()) this._pending.set({ student });
  }

  /** Huỷ, Escape: hộp đóng, không đổi gì. Bị chặn khi đang chạy. */
  cancel(): void {
    if (!this._busy()) this._pending.set(null);
  }

  /** Đồng ý ở hộp một dòng: xoá, báo kết quả, đóng hộp, rồi `done`. */
  confirm(done: (action: StudentActionRequest) => void): void {
    const action = this._pending();
    if (!action || this._busy()) return;
    this.run(this.service.deleteMany([action.student.id]), () => {
      this._pending.set(null);
      done(action);
    });
  }

  /** Xoá hàng loạt trên các dòng đã chọn — hộp xác nhận đã qua ở `Toolbar` (`confirmKey`). */
  deleteMany(ids: readonly string[], done: () => void): void {
    if (this._busy() || ids.length === 0) return;
    this.run(this.service.deleteMany(ids), done);
  }

  private run(call: Observable<readonly string[]>, done: () => void): void {
    this._busy.set(true);
    call
      .pipe(
        finalize(() => this._busy.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((deleted) => {
        const n = deleted.length;
        this.toast.thanhCong(
          this.translate.instant('sampleCatalog.students.delete.done', { n }) as string,
        );
        done();
      });
  }
}
