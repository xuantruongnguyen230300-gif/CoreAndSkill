import { DestroyRef, Injectable, Injector, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { TimeoutError, finalize } from 'rxjs';

import { BEN_HIEN_LOI } from '../../../../core/hien-loi/ben-hien-loi';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { luuTepXuat } from '../../../../core/http/tai-tep';
import { ToastService } from '../../../../core/toast/toast.service';
import { CatalogApiService } from '../catalog/services/catalog-api.service';
import type { CatalogExportQuery } from '../catalog/models/catalog-screen.model';
import type { NongNghiepResource } from '../models/nong-nghiep-resources';

/**
 * Việc bấm Xuất của danh sách Tổ chức sản xuất (nông hộ): gọi `GET <tài-nguyên>/export` theo truy vấn đang xem, lưu tệp,
 * báo bằng toast. Một lần chỉ chạy một request (`busy` đi vào `toolbarBusy`). Lỗi máy chủ đã hiện ở hộp lỗi của
 * interceptor; hết hạn chờ là lỗi phía màn. Cấp ở `providers` của component danh sách.
 */
@Injectable()
export class ExportStore {
  private readonly api = inject(CatalogApiService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();

  /** Đang bận hay `rows === 0` thì không làm gì (nút Xuất vô hiệu khi 0 dòng). */
  run(
    resource: NongNghiepResource,
    query: CatalogExportQuery,
    rows: number,
    successKey: string,
  ): void {
    if (this._busy() || rows === 0) return;
    this._busy.set(true);
    this.api
      .export(resource, query)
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
