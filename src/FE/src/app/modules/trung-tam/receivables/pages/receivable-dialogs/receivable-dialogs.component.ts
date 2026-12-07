import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { ReceivableCancelPaymentDialogComponent } from '../../components/receivable-cancel-payment-dialog/receivable-cancel-payment-dialog.component';
import { ReceivableCreateDialogComponent } from '../../components/receivable-create-dialog/receivable-create-dialog.component';
import { ReceivableEditDialogComponent } from '../../components/receivable-edit-dialog/receivable-edit-dialog.component';
import { ReceivableMarkPaidDialogComponent } from '../../components/receivable-mark-paid-dialog/receivable-mark-paid-dialog.component';
import { ReceivablePaymentDialogComponent } from '../../components/receivable-payment-dialog/receivable-payment-dialog.component';
import { ReceivableCreateStore } from '../../state/receivable-create.store';
import { ReceivableDeleteStore } from '../../state/receivable-delete.store';
import { ReceivableEditStore } from '../../state/receivable-edit.store';
import { ReceivablePaymentStore } from '../../state/receivable-payment.store';
import { ReceivableReasonStore } from '../../state/receivable-reason.store';

/**
 * Sáu hộp thoại của Học phí (Screens/42, mục *Sáu hộp thoại*), dùng chung cho danh sách và trang chi tiết: mỗi hộp mở từ
 * cả hai nơi và sau khi xong, màn mở hộp tải lại dữ liệu của nó. Là component THÔNG MINH (inject store) nên nằm cạnh trang
 * chứ không ở `components/` (F33): trang cấp năm store ở `providers` rồi gọi `open…` của store; component này chỉ nối store
 * với năm hộp dumb và hộp xác nhận xoá — không giữ trạng thái nào.
 */
@Component({
  selector: 'app-receivable-dialogs',
  imports: [
    TranslatePipe,
    CoreDialogConfirm,
    ReceivableCancelPaymentDialogComponent,
    ReceivableCreateDialogComponent,
    ReceivableEditDialogComponent,
    ReceivableMarkPaidDialogComponent,
    ReceivablePaymentDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './receivable-dialogs.component.html',
})
export class ReceivableDialogsComponent {
  protected readonly create = inject(ReceivableCreateStore);
  protected readonly payment = inject(ReceivablePaymentStore);
  protected readonly edit = inject(ReceivableEditStore);
  protected readonly reason = inject(ReceivableReasonStore);
  protected readonly del = inject(ReceivableDeleteStore);
}
