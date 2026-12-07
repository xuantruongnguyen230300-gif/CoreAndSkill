import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../../core/http/api-result.model';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ConfirmRequest } from '../../shared/state/confirm-action.store';
import { dateText } from '../../shared/models/date-text';
import { DIARY_ERROR, type DiseaseDiary } from '../models/disease-diary.model';
import { DiseaseDiariesService } from '../services/disease-diaries.service';

/** Nhật ký cần hỏi: `id` để gọi lệnh, `recordedDate` để nêu trong câu. */
export type DiaryTarget = Pick<DiseaseDiary, 'id' | 'recordedDate'>;

/**
 * Yêu cầu cấp phát vật tư từ một nhật ký (spec màn 58, mục *Hộp xem nhật ký và yêu cầu cấp phát vật tư*; C6): hộp xác nhận mức
 * `ask`. Ở bản này lệnh CHỈ ghi trạng thái Chờ phê duyệt và người, lúc yêu cầu (card `disease-diaries.md` §5, `P2-Q27`) — chưa
 * có phiếu yêu cầu cấp phát (Pha 3), nên KHÔNG chuyển tới màn phiếu. Đã có yêu cầu chờ duyệt (hai tab, hai người):
 * `INVALID_REQUISITION_STATUS` → hộp thông báo `warning`, danh sách tải lại.
 */
@Injectable({ providedIn: 'root' })
export class DiseaseDiaryActions {
  private readonly service = inject(DiseaseDiariesService);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.diseaseDiaries.${key}`, params) as string;
  }

  requestRequisition(target: DiaryTarget, done: () => void): ConfirmRequest {
    const date = dateText(target.recordedDate);
    return {
      severity: 'ask',
      title: this.t('requisition.confirmTitle', { date }),
      message: this.t('requisition.confirmMessage'),
      confirmLabel: this.t('requisition.confirmAction'),
      run: () => this.service.requestRequisition(target.id),
      success: this.t('toast.requisitionRequested'),
      done,
      notFoundCode: DIARY_ERROR.notFound,
      handleFailure: (err) => this.handleFailure(err, done),
    };
  }

  /** `true` khi đã xử lý — hộp đóng. */
  private handleFailure(err: unknown, done: () => void): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    if (code === DIARY_ERROR.invalidRequisitionStatus) {
      this.dialogs
        .notify({
          title: this.t('requisition.pendingTitle'),
          message: this.t('requisition.pendingMessage'),
          tone: 'warning',
          closeLabel: this.translate.instant('nongNghiep.chung.daHieu') as string,
        })
        .subscribe();
      done();
      return true;
    }
    if (code === DIARY_ERROR.conflict) {
      this.toast.canhBao(this.translate.instant('nongNghiep.chung.xungDot.thongBao') as string);
      done();
      return true;
    }
    return false;
  }
}
