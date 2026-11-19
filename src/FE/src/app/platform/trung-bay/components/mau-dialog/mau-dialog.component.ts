import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../../../shared/components/dialog-host/dialog.component';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type {
  DialogSeverity,
  DialogSize,
  DialogTone,
} from '../../../../shared/components/dialog-host/dialog.types';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../shared/components/form-field/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Thời gian hai mẫu "đang xử lý" tự đóng: hộp khoá đóng khi đang ghi nên phải có đường ra. */
const THOI_GIAN_DANG_XU_LY_MS = 2500;

/** Một mức của hộp xác nhận và ba khoá chữ của nó. */
interface XacNhanMau {
  readonly muc: DialogSeverity;
  readonly tieuDe: string;
  readonly moTa: string;
  readonly nut: string;
}

/** Hai khoá chữ của một tone hộp thông báo. */
interface ThongBaoMau {
  readonly tieuDe: string;
  readonly moTa: string;
}

const THONG_BAO: Readonly<Record<DialogTone, ThongBaoMau>> = {
  info: {
    tieuDe: 'Thông tin',
    moTa: 'Dữ liệu đã được đồng bộ lúc 08:00 sáng nay.',
  },
  success: {
    tieuDe: 'Đã hoàn tất',
    moTa: 'Hồ sơ đã được gửi tới người duyệt.',
  },
  warning: {
    tieuDe: 'Cần lưu ý',
    moTa: 'Phiên làm việc sẽ hết hạn trong năm phút nữa.',
  },
  danger: {
    tieuDe: 'Không thực hiện được',
    moTa: 'Máy chủ từ chối yêu cầu. Hãy thử lại sau.',
  },
};

/**
 * Design/Components/Dialog.md — `core-dialog`, `core-dialog-confirm`, `DialogService`. Hộp mở bằng nút thật;
 * hai mẫu `loading` tự đóng sau một lúc vì chúng chặn Escape và nút Huỷ (bấm nền không bao giờ đóng hộp) — đúng như spec.
 */
@Component({
  selector: 'app-mau-dialog',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDialogHost,
    CoreDialogConfirm,
    CoreFormField,
    CoreInput,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-dialog.component.html',
})
export class MauDialogComponent {
  private readonly dialog = inject(DialogService);
  private hen: ReturnType<typeof setTimeout> | undefined;

  protected readonly kichCo: readonly DialogSize[] = ['sm', 'md', 'lg'];
  protected readonly tone: readonly DialogTone[] = ['info', 'success', 'warning', 'danger'];
  protected readonly xacNhan: readonly XacNhanMau[] = [
    {
      muc: 'ask',
      tieuDe: 'Gửi duyệt hồ sơ này?',
      moTa: 'Sau khi gửi, bạn không sửa được cho tới khi người duyệt trả lại.',
      nut: 'Gửi duyệt',
    },
    {
      muc: 'warning',
      tieuDe: 'Khoá tài khoản Nguyễn Văn An?',
      moTa: 'Người này không đăng nhập được cho tới khi bạn mở khoá lại.',
      nut: 'Khoá tài khoản',
    },
    {
      muc: 'danger',
      tieuDe: 'Xoá vai trò Kế toán?',
      moTa: 'Vai trò bị xoá vĩnh viễn và không lấy lại được.',
      nut: 'Xoá vai trò',
    },
  ];
  /** Mẫu đang mở; mỗi hộp đọc `dang() === <tên>`. */
  protected readonly dang = signal<string | null>(null);
  protected readonly hoiRoi = signal(false);
  protected readonly ketQua = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.hen));
  }

  protected mo(ten: string): void {
    clearTimeout(this.hen);
    this.dang.set(ten);
    if (ten === 'loading' || ten === 'xacNhan-loading') {
      this.hen = setTimeout(() => this.dong(), THOI_GIAN_DANG_XU_LY_MS);
    }
  }

  protected dong(): void {
    clearTimeout(this.hen);
    this.dang.set(null);
    this.hoiRoi.set(false);
  }

  protected thongBao(tone: DialogTone, kemChiTiet = false): void {
    const mau = THONG_BAO[tone];
    this.dialog
      .notify({
        title: mau.tieuDe,
        message: mau.moTa,
        tone,
        ...(kemChiTiet
          ? {
              details: 'Mã yêu cầu: 7f3a-91c2',
              detailsLabel: 'Chi tiết kỹ thuật',
            }
          : {}),
      })
      .subscribe();
  }

  protected hoiBaCach(): void {
    this.dialog
      .confirm({
        title: 'Lưu thay đổi trước khi đóng?',
        message: 'Bạn có thay đổi chưa lưu.',
        confirmLabel: 'Lưu',
        alternateLabel: 'Không lưu',
        cancelLabel: 'Huỷ',
      })
      .subscribe((kq) => this.ketQua.set(kq));
  }
}
