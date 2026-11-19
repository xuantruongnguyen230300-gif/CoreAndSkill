import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import type { ApiFailure } from '../http/api-result.model';
import { ToastService } from '../toast/toast.service';
import { BEN_HIEN_LOI, type LoiCanHien } from './ben-hien-loi';
import { kenhHienLoi } from './kenh-hien-loi';

/**
 * Cổng hiện lỗi của MỘT thao tác mà màn không tự hiện tại chỗ — `errorInterceptor` và các màn tự hiện lỗi thao tác (request
 * mang `MAN_TU_HIEN_LOI` mà lỗi không có chỗ tại chỗ) cùng gọi `hien`. Nó chọn kênh bằng `kenhHienLoi`: lớp lỗi xuyên suốt
 * và mất kết nối vào hộp thông báo lỗi, lỗi thường vào toast `loi`, xung đột và siết tần suất vào toast `canhBao`. Câu đã
 * dịch ở nơi gọi (`dichLoi`); `traceId` — nếu có — đi vào dòng chi tiết của toast, hay vùng chi tiết của hộp.
 */
@Injectable({ providedIn: 'root' })
export class HienLoiThaoTac {
  private readonly ben = inject(BEN_HIEN_LOI);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  hien(cau: string, status: number, body: ApiFailure | null): void {
    const kenh = kenhHienLoi(status, body);
    const traceId = body?.traceId || null;
    if (kenh === 'hop') {
      const loi: LoiCanHien = { cau, ma: body?.error.code ?? null, traceId };
      this.ben.hien(loi);
      return;
    }
    const tuyChon =
      traceId === null
        ? {}
        : { details: this.translate.instant('chung.thongBao.maTheoDoi', { traceId }) as string };
    if (kenh === 'toast-canh-bao') {
      this.toast.canhBao(cau, tuyChon);
    } else {
      this.toast.loi(cau, tuyChon);
    }
  }
}
