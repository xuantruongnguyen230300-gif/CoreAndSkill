import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ToastService } from '../../../../core/toast/toast.service';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Toast.md — `ToastService`. Toast hiện ở vùng `core-toast` duy nhất của khung ứng dụng (`app.html`);
 * trang chỉ gọi service bằng nút thật. Mọi toast tự tắt; rê chuột hay focus vào toast thì đồng hồ dừng, bấm vào thân
 * toast hay `Esc` khi focus trong toast thì tắt ngay — thử bằng chuột, bàn phím, trang không giả lập.
 */
@Component({
  selector: 'app-mau-toast',
  imports: [CoreButton, TrungBayHangComponent, TrungBayMauComponent, TrungBayMucComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-toast.component.html',
})
export class MauToastComponent {
  private readonly toast = inject(ToastService);

  protected thanhCong(): void {
    this.toast.thanhCong('Đã lưu hồ sơ', { details: 'Thay đổi đã được áp dụng.' });
  }

  protected thongTin(): void {
    this.toast.thongTin('Dữ liệu đã được đồng bộ');
  }

  protected canhBao(): void {
    this.toast.canhBao('Đã thêm 12 dòng · 3 dòng lỗi', {
      details: 'Bỏ qua các cột không nhận ra: Ghi chú.',
      action: { id: 'tai-dong-loi', label: 'Tải dòng lỗi' },
    });
  }

  protected loi(): void {
    this.toast.loi('Không lưu được hồ sơ', {
      details: 'Máy chủ không phản hồi. Thử lại sau ít phút.',
    });
  }

  protected bonToast(): void {
    this.thanhCong();
    this.thongTin();
    this.canhBao();
    this.loi();
  }

  protected xoaHet(): void {
    this.toast.clear();
  }
}
