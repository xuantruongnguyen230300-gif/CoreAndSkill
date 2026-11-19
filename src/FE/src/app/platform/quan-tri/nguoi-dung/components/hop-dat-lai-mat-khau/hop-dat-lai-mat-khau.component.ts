import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreInput } from '../../../../../shared/components/form-field/public-api';
import { DatLaiMatKhauForm } from '../../models/nguoi-dung-hop.model';
import { CoreTempPasswordField } from '../../../../../shared/components/temp-password-field/temp-password-field.component';
import { BannerLoiHopComponent } from '../banner-loi-hop/banner-loi-hop.component';

/**
 * Hộp thoại "Đặt lại mật khẩu" (chi-tiet-nguoi-dung.page). Component dumb (ADR-0049 điều 4): chỉ
 * nhận GIÁ TRỊ qua `input()`, phát `output()` cho mọi hành động.
 */
@Component({
  selector: 'app-hop-dat-lai-mat-khau',
  standalone: true,
  imports: [
    CoreTempPasswordField,
    ReactiveFormsModule,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogHost,
    CoreInput,
    BannerLoiHopComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hop-dat-lai-mat-khau.component.html',
  styleUrl: './hop-dat-lai-mat-khau.component.scss',
})
export class HopDatLaiMatKhauComponent {
  readonly hienThi = input.required<boolean>();
  readonly tenDangNhap = input.required<string>();
  readonly form = input.required<DatLaiMatKhauForm>();
  /** Câu lỗi của ô mật khẩu tạm, đã tính sẵn — `null` = không có lỗi để hiện. */
  readonly loiMatKhau = input.required<string | null>();
  readonly xungDot = input.required<boolean>();
  readonly loiChung = input.required<string | null>();
  readonly dangGui = input.required<boolean>();
  /** Tăng mỗi lần bấm gửi mà form không hợp lệ — hộp đưa focus về ô sai. */
  readonly lanGuiSai = input.required<number>();

  readonly submitted = output<void>();
  readonly closed = output<void>();
  readonly dismissAttempted = output<void>();
  readonly thuLai = output<void>();

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    // Bấm gửi khi form không hợp lệ → focus về ô sai (09-forms-validation.md §5).
    focusOSaiKhiGuiSai(this.lanGuiSai, () => this.formEl()?.nativeElement);
  }
}
