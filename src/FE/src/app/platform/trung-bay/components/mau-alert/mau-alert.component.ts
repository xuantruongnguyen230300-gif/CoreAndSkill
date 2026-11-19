import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreAlert, type CoreAlertTone } from '../../../../shared/components/alert/public-api';
import { CoreLiveRegion } from '../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một tông của `core-alert` và chữ mẫu — chữ nói được tông, màu không phải kênh duy nhất (Alert.md). */
interface TongMau {
  readonly tone: CoreAlertTone;
  readonly chu: string;
}

/** Design/Components/Alert.md — `core-alert`. */
@Component({
  selector: 'app-mau-alert',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreLiveRegion,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-alert.component.html',
})
export class MauAlertComponent {
  protected readonly tong: readonly TongMau[] = [
    { tone: 'info', chu: 'Lưu ý: dữ liệu đã được sắp xếp lại theo tên.' },
    { tone: 'success', chu: 'Đã lưu thay đổi.' },
    { tone: 'warning', chu: 'Chưa hoàn tất: 4 chức danh đang được dùng nên chưa xoá.' },
    { tone: 'danger', chu: 'Lỗi: không lưu được thay đổi. Hãy thử lại.' },
  ];
  /** Alert không tự gỡ mình: trạng thái "còn hiện không" thuộc nơi dùng — ở đây là mẫu đóng được. */
  protected readonly conHien = signal(true);

  private readonly injector = inject(Injector);
  private readonly nutHienLai = viewChild<ElementRef<HTMLElement>>('nutHienLai');

  /** Nút đóng của alert biến mất cùng alert: focus sang nút "Hiện lại" vừa hiện, không rơi về `body` (Alert.md). */
  protected dong(): void {
    this.conHien.set(false);
    afterNextRender(() => this.nutHienLai()?.nativeElement.focus(), { injector: this.injector });
  }

  protected datLai(): void {
    this.conHien.set(true);
  }
}
