import { DestroyRef, Injectable, Injector, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { TimeoutError, finalize } from 'rxjs';

import { BEN_HIEN_LOI } from '../../../../core/hien-loi/ben-hien-loi';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { luuTepXuat } from '../../../../core/http/tai-tep';
import { ToastService } from '../../../../core/toast/toast.service';
import { TrungTamExportService, type ExportQuery } from '../services/trung-tam-export.service';

/**
 * Việc bấm Xuất của một màn danh sách: gọi endpoint xuất theo truy vấn đang xem, lưu tệp, báo thành công bằng toast. Một lần
 * chỉ chạy một request (`busy` cũng đi vào `toolbarBusy` để nút ở trạng thái bận). Lỗi của máy chủ đã hiện ở hộp thông báo lỗi
 * của interceptor (request xuất không mang `MAN_TU_HIEN_LOI`); hết hạn chờ là lỗi phía màn — hộp thông báo lỗi cùng câu
 * với lỗi không phải API. Cấp ở `providers` của trang — chết cùng màn.
 */
@Injectable()
export class ListExportStore {
  private readonly service = inject(TrungTamExportService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();

  /** `duongDan` như `/trung-tam/students`; `successKey` là khoá dịch của toast. Đang bận hay `rows === 0` thì không làm gì. */
  run(duongDan: string, query: ExportQuery, successKey: string, rows: number): void {
    if (this._busy() || rows === 0) return;
    this._busy.set(true);
    this.service
      .export(duongDan, query)
      .pipe(
        finalize(() => this._busy.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          luuTepXuat(res);
          this.toast.thanhCong(this.translate.instant(successKey) as string);
        },
        error: (loi: unknown) => {
          if (loi instanceof TimeoutError) {
            this.injector
              .get(BEN_HIEN_LOI)
              .hien({ cau: cauLoiKhongPhaiApi(this.translate), ma: null, traceId: null });
          }
        },
      });
  }
}
