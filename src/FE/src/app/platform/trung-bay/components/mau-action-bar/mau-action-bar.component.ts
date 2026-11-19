import { ChangeDetectionStrategy, Component, type Signal, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreActionBar } from '../../../../shared/components/action-bar/public-api';
import type { CoreMessage, CoreMessageType } from '../../../../shared/components/action-bar/public-api';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreFormField } from '../../../../shared/components/form-field/public-api';
import { CoreInput } from '../../../../shared/components/form-field/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một biến thể: loại nặng nhất quyết định màu và số trên nút thông báo. */
interface BienTheMau {
  readonly loai: CoreMessageType;
  readonly tin: Signal<readonly CoreMessage[]>;
}

/**
 * Design/Components/ActionBar.md — `core-action-bar`. Thanh dính đáy vùng cuộn; mỗi mẫu đặt một thanh trong
 * khung của nó. Nút thông báo mở danh sách (popover); bấm một tin thì focus tới trường mang `target`.
 */
@Component({
  selector: 'app-mau-action-bar',
  imports: [
    TranslatePipe,
    CoreActionBar,
    CoreButton,
    CoreFormField,
    CoreInput,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-action-bar.component.html',
})
export class MauActionBarComponent {
  protected readonly dangMo = signal(false);
  protected readonly daChon = signal<string | null>(null);

  private readonly loiTen = computed<CoreMessage>(() => ({
    id: 'loi-ten',
    type: 'error',
    title: 'Họ và tên',
    description: 'Nhập họ và tên.',
    target: '#tb-ab-ten',
  }));
  private readonly loiEmail = computed<CoreMessage>(() => ({
    id: 'loi-email',
    type: 'error',
    title: 'Email',
    description: 'Email không đúng định dạng.',
  }));
  private readonly canhBao = computed<CoreMessage>(() => ({
    id: 'canh-bao',
    type: 'warning',
    title: 'Phòng ban',
    description: 'Phòng ban này sắp ngừng hoạt động.',
  }));
  private readonly thongTin = computed<CoreMessage>(() => ({
    id: 'thong-tin',
    type: 'info',
    title: 'Mã nhân viên',
    description: 'Mã được hệ thống tự cấp sau khi lưu.',
  }));
  private readonly thanhCong = computed<CoreMessage>(() => ({
    id: 'thanh-cong',
    type: 'success',
    title: 'Địa chỉ',
    description: 'Địa chỉ hợp lệ.',
  }));

  /** Có đủ bốn loại: nút mang màu và số của loại nặng nhất (lỗi). */
  protected readonly tinHonHop = computed<readonly CoreMessage[]>(() => [
    this.loiTen(),
    this.loiEmail(),
    this.canhBao(),
    this.thongTin(),
    this.thanhCong(),
  ]);

  protected readonly bienThe: readonly BienTheMau[] = [
    { loai: 'error', tin: computed(() => [this.loiTen(), this.loiEmail()]) },
    { loai: 'warning', tin: computed(() => [this.canhBao()]) },
    { loai: 'info', tin: computed(() => [this.thongTin()]) },
    { loai: 'success', tin: computed(() => [this.thanhCong()]) },
  ];
}
