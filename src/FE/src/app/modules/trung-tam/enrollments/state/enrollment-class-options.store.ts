import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import type { EnrollmentOption } from '../models/enrollment-form.model';
import { ENROLLMENT_PERMISSION } from '../models/enrollment-permissions';
import type { ClassOption } from '../models/enrollment.model';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';

/**
 * Nguồn của ô chọn Lớp (`searchMode="local"`) cho cả hộp Ghi danh lẫn panel lọc: nạp MỘT lần cho một màn, lần mở đầu
 * tiên của hai nơi đó. Cấp ở `providers` của trang (ADR-0049) nên chết cùng màn. Thiếu khoá đọc danh mục lớp thì ô
 * không có lựa chọn và không gửi lời gọi (tránh 403 mở hộp lỗi chung); lần nạp hỏng thì danh sách rỗng và lần mở
 * sau nạp lại.
 */
@Injectable()
export class EnrollmentClassOptionsStore {
  private readonly auth = inject(AuthService);
  private readonly service = inject(EnrollmentOptionsService);

  private readonly _classes = signal<readonly ClassOption[]>([]);
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private loaded = false;

  /** Lựa chọn của ô Lớp: tên lớp kèm môn làm mô tả. */
  readonly options = computed<readonly EnrollmentOption[]>(() =>
    this._classes().map((c) => ({ key: c.id, label: c.name, description: c.subjectName })),
  );

  /** Nạp nếu chưa nạp; đang nạp hay đã nạp rồi thì không làm gì. */
  ensureLoaded(): void {
    if (this.loaded || this._loading() || !this.auth.coQuyen(ENROLLMENT_PERMISSION.classesRead)) {
      return;
    }
    this._loading.set(true);
    this.service
      .classes()
      .pipe(
        catchError(() => of(null)),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((classes) => {
        if (classes === null) return;
        this.loaded = true;
        this._classes.set(classes);
      });
  }

  /** Sau khi lớp đổi (thêm, đổi tên) ở nơi khác: lần mở kế tiếp nạp lại. */
  invalidate(): void {
    this.loaded = false;
  }
}
