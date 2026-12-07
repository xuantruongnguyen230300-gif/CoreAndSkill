import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoi } from '../../../../../core/http/dich-loi';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { ReasonDialogStore } from '../../state/reason-dialog.store';
import { STOCK_ERROR, type StockDocument } from '../models/stock.model';
import { StockDocumentService } from '../services/stock-document.service';
import { StockPostStore } from './stock-post.store';

/** Mã lỗi "bị chặn" của Duyệt, Từ chối: hộp thông báo `warning` rồi tải lại (NS8). */
const RECEIVE_BLOCKED: readonly string[] = [
  STOCK_ERROR.alreadyPosted,
  STOCK_ERROR.receiveNotPending,
  STOCK_ERROR.receiveNotAssigned,
];

/**
 * Duyệt, Từ chối nhận hàng của kho nhận (spec màn 70 NS6, màn 71; card `produce-receipts.md` §9, §10). Dùng chung ở danh sách và
 * trang xem phiếu nhập nông sản: Duyệt là hộp xác nhận `ask` của `StockPostStore` (ghi sổ cả phiếu, không duyệt một phần), Từ chối là
 * hộp nhập lý do của `ReasonDialogStore`. Nơi dùng cấp cả hai store ở `providers` và vẽ hai hộp; `done` tải lại nơi dùng.
 */
@Injectable()
export class StockReceiveStore {
  private readonly translate = inject(TranslateService);
  private readonly service = inject(StockDocumentService);
  private readonly dialogs = inject(DialogService);
  readonly post = inject(StockPostStore);
  readonly reason = inject(ReasonDialogStore);

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  private params(d: StockDocument): object {
    return { soPhieu: d.docNo, kho: d.warehouseName ?? '', soDong: d.lineCount, docNo: d.docNo };
  }

  approve(d: StockDocument, done: () => void): void {
    const p = this.params(d);
    this.post.ask({
      severity: 'warning',
      title: this.t('nongNghiep.chung.nongSan.duyet.tieuDe', p),
      message: this.t('nongNghiep.chung.nongSan.duyet.moTa', p),
      confirmLabel: this.t('nongNghiep.chung.nongSan.duyet.xacNhan'),
      blockedTitle: this.t('nongNghiep.chung.nongSan.duyet.biChan', p),
      blockedCodes: RECEIVE_BLOCKED,
      run: () => this.service.approve(d.id),
      success: () => this.t('nongNghiep.chung.nongSan.toast.daDuyet', p),
      done,
      afterBlocked: done,
    });
  }

  reject(d: StockDocument, done: () => void): void {
    const p = this.params(d);
    this.reason.ask({
      title: this.t('nongNghiep.chung.nongSan.tuChoi.tieuDe', p),
      message: this.t('nongNghiep.chung.nongSan.tuChoi.moTa', p),
      label: this.t('nongNghiep.chung.nongSan.tuChoi.lyDo'),
      confirmLabel: this.t('nongNghiep.chung.nongSan.tuChoi.xacNhan'),
      closeLabel: this.t('chung.dong'),
      run: (reason) => this.service.reject(d.id, reason),
      success: this.t('nongNghiep.chung.nongSan.toast.daTuChoi', p),
      done,
      notFoundCode: STOCK_ERROR.docNotFound,
      handleFailure: (err) => {
        if (!(err instanceof ApiFailureError)) return false;
        const code = err.body?.error.code ?? '';
        if (!RECEIVE_BLOCKED.includes(code)) return false;
        this.dialogs
          .notify({
            title: this.t('nongNghiep.chung.nongSan.duyet.biChan', p),
            message: dichLoi(this.translate, err.body, err.status),
            tone: 'warning',
          })
          .subscribe();
        return true;
      },
    });
  }
}
