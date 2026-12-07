import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';

import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { AttendanceClassOption } from '../models/attendance.model';
import { AttendanceService } from '../services/attendance.service';

const VI_COLLATOR = new Intl.Collator('vi');

/**
 * Nguồn của ô Lớp (`searchMode="local"`) — `GET attendance/class-options`, chỉ đòi quyền Xem điểm danh. Cấp ở `providers`
 * của trang (ADR-0049) nên chết cùng màn. Lần nạp hỏng thì danh sách rỗng và `failed` bật: màn hiện khối lỗi cạnh ô kèm
 * nút "Thử lại" (`retry`).
 */
@Injectable()
export class AttendanceClassOptionsStore {
  private readonly service = inject(AttendanceService);

  private readonly _classes = signal<readonly AttendanceClassOption[]>([]);
  private readonly _loading = signal(false);
  private readonly _failed = signal(false);
  readonly loading = this._loading.asReadonly();
  readonly failed = this._failed.asReadonly();

  /** Lựa chọn của ô Lớp, sắp theo tên (`Intl.Collator('vi')`); mô tả là tên môn. */
  readonly options = computed<readonly CoreComboboxOption[]>(() =>
    [...this._classes()]
      .sort((a, b) => VI_COLLATOR.compare(a.name, b.name))
      .map((c) => ({ key: c.id, label: c.name, description: c.subjectName })),
  );

  /** Lớp theo mã — dòng lịch để gợi ý ngày; `null` khi chưa nạp hay không có. */
  find(id: string | null): AttendanceClassOption | null {
    return id === null ? null : (this._classes().find((c) => c.id === id) ?? null);
  }

  /** Nạp danh sách; đang nạp thì không làm gì. */
  load(): void {
    if (this._loading()) return;
    this._loading.set(true);
    this._failed.set(false);
    this.service
      .classOptions()
      .pipe(
        catchError(() => {
          this._failed.set(true);
          return of(null);
        }),
        finalize(() => this._loading.set(false)),
      )
      .subscribe((classes) => {
        if (classes !== null) this._classes.set(classes);
      });
  }

  retry(): void {
    this.load();
  }
}
