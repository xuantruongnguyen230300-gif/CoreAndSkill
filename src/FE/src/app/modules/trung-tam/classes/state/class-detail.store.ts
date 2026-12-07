import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import { CLASS_ERROR, type StudyClass } from '../models/class.model';
import { ClassesService } from '../services/classes.service';

/** Lần tải hỏng: `message` là `null` với lớp lỗi xuyên suốt — interceptor đã hiện câu đó kèm `traceId`, khối lỗi chỉ còn tiêu đề và Thử lại. */
export interface ClassLoadError {
  readonly message: string | null;
}

/**
 * Chi tiết một lớp (Screens/41, mục *Chi tiết lớp học*): đọc bản ghi, phân biệt "không tìm thấy" (thân trang là
 * `EmptyState` `record-not-found`) với "tải hỏng" (khối lỗi kèm Thử lại). Lần tải đầu mới tính là "đang tải" cho lớp phủ bận:
 * tải lại khi đã có dữ liệu giữ dữ liệu cũ. Cấp ở `providers` của trang (ADR-0049).
 */
@Injectable()
export class ClassDetailStore {
  private readonly service = inject(ClassesService);
  private readonly translate = inject(TranslateService);

  private readonly _item = signal<StudyClass | null>(null);
  readonly item = this._item.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _notFound = signal(false);
  readonly notFound = this._notFound.asReadonly();
  private readonly _loadError = signal<ClassLoadError | null>(null);
  /** Lần tải hỏng không phải "không tìm thấy"; `null` là không lỗi. */
  readonly loadError = this._loadError.asReadonly();
  /** Lần tải đầu chưa xong — lớp phủ bận chờ quá một giây rồi mới hiện. */
  readonly firstLoad = computed(() => this._loading() && this._item() === null);

  private id = '';

  load(id: string): void {
    this.id = id;
    this._loading.set(true);
    this._loadError.set(null);
    this._notFound.set(false);
    this.service
      .get(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (c) => this._item.set(c),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === CLASS_ERROR.notFound) {
            this._item.set(null);
            this._notFound.set(true);
          } else {
            this._loadError.set({ message: dichLoiBatKy(this.translate, err) });
          }
        },
      });
  }

  /** Nút Thử lại. */
  retry(): void {
    this.load(this.id);
  }
}
