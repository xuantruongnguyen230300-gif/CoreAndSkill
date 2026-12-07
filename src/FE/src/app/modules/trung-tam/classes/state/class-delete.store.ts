import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { CLASS_ERROR } from '../models/class.model';
import { ClassesService } from '../services/classes.service';

/** Việc nơi dùng làm sau khi xoá xong hay khi bản ghi đã biến mất dưới chân người dùng. */
export interface ClassDeleteHooks {
  /** Xoá xong: danh sách tải lại giữ trang; trang chi tiết về danh sách. */
  readonly deleted: () => void;
  /** 404 khi xoá: dòng đã mất — đóng hộp thì nơi dùng tải lại (K5). */
  readonly stale: () => void;
}

/** Lớp cần xoá — chỉ cần `id` để gọi lệnh và `name` để nêu trong câu. */
export interface ClassDeleteTarget {
  readonly id: string;
  readonly name: string;
}

/**
 * Xoá lớp (K4 của Screens/40, dùng chung cho danh sách và chi tiết): hộp xác nhận mức `danger`; lớp đã có ghi danh thì máy
 * chủ từ chối 422 `TRUNGTAM.CLASS.IN_USE` (LH-BR-08) và hộp thông báo `warning` nêu số lượt ghi danh (CH-TB-06). Cấp ở
 * `providers` của trang (ADR-0049).
 */
@Injectable()
export class ClassDeleteStore {
  private readonly service = inject(ClassesService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  private readonly _target = signal<ClassDeleteTarget | null>(null);
  /** Lớp đang chờ xác nhận xoá; `null` là hộp đóng. */
  readonly target = this._target.asReadonly();
  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();
  private readonly _error = signal<string | null>(null);
  readonly error = this._error.asReadonly();
  private stale = false;

  ask(target: ClassDeleteTarget): void {
    this._error.set(null);
    this.stale = false;
    this._target.set(target);
  }

  cancel(hooks: ClassDeleteHooks): void {
    if (this._busy()) return;
    this._target.set(null);
    if (this.stale) {
      this.stale = false;
      hooks.stale();
    }
  }

  confirm(hooks: ClassDeleteHooks): void {
    const target = this._target();
    if (!target || this._busy()) return;
    this._busy.set(true);
    this._error.set(null);
    this.service
      .delete(target.id)
      .pipe(finalize(() => this._busy.set(false)))
      .subscribe({
        next: () => {
          this._target.set(null);
          this.toast.thanhCong(
            this.translate.instant('trungTam.classes.toast.deleted', {
              name: target.name,
            }) as string,
          );
          hooks.deleted();
        },
        error: (err: unknown) => this.fail(target, err),
      });
  }

  private fail(target: ClassDeleteTarget, err: unknown): void {
    const code = err instanceof ApiFailureError ? err.body?.error.code : undefined;
    if (err instanceof ApiFailureError && code === CLASS_ERROR.inUse) {
      this._target.set(null);
      this.notifyInUse(target, err);
      return;
    }
    if (code === CLASS_ERROR.notFound) this.stale = true;
    this._error.set(dichLoiBatKy(this.translate, err, (l) => fieldErrorsText(this.translate, l)));
  }

  /**
   * Hộp thông báo `warning` (CH-TB-06, LH-BR-08): câu nêu tên, dòng nơi dùng (bỏ dòng có số 0), câu gợi ý. Tham số của câu do
   * `messageParams` của mã lỗi cấp (`Name`, `EnrollmentCount`).
   */
  private notifyInUse(target: ClassDeleteTarget, err: ApiFailureError): void {
    const params = err.body?.error.messageParams;
    const t = (key: string, p?: object): string => this.translate.instant(key, p) as string;
    const count = Number(params?.['EnrollmentCount'] ?? 0);
    const lines = [t('trungTam.classes.inUse.message', { name: params?.['Name'] ?? target.name })];
    if (count > 0) lines.push(t('trungTam.classes.inUse.byEnrollments', { count }));
    lines.push(t('trungTam.classes.inUse.hint'));
    this.dialogs
      .notify({
        title: t('trungTam.classes.inUse.title'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }
}
