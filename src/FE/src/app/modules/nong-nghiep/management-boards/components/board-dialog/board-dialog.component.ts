import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { PRODUCTION_MAX } from '../../../shared/models/production-numbers';
import { BoardDialogStore } from '../../state/board-dialog.store';

/**
 * Hộp Thêm / Sửa thành viên ban quản lý — `Design/Screens/49-nong-nghiep-nhom-san-xuat.md`, mục *Tab Ban quản lý*: `Dialog`
 * cỡ `md`, ba ô một cột — Nông hộ (khi Sửa chỉ đọc), Loại vai trò, Vai trò. Component dumb về nghiệp vụ: đọc `BoardDialogStore`
 * do nơi dùng cấp ở `providers` (tab Ban quản lý, danh sách nông hộ), không gọi máy chủ.
 */
@Component({
  selector: 'app-board-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCombobox,
    CoreDialogConfirm,
    CoreDialogHost,
    CoreFormField,
    CoreGrid,
    CoreInput,
    CoreLiveRegion,
    CoreSpan,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './board-dialog.component.html',
})
export class BoardDialogComponent {
  readonly store = input.required<BoardDialogStore>();
  protected readonly max = PRODUCTION_MAX;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên.
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
