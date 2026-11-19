import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreViewManager } from '../../../../shared/components/view-manager/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';
import { TrangXemMau, type LocXemMau } from './trang-xem-mau';
import type { CoreViewData } from '../../../../shared/components/view-manager/public-api';

/** Hai chế độ xem người dùng đã lưu, một cái đặt làm mặc định — dữ liệu mẫu, tên là tên người dùng đặt. */
const DA_LUU: CoreViewData<LocXemMau> = {
  views: [
    {
      id: 'ke-toan',
      name: 'Kế toán đang hoạt động',
      state: {
        query: 'kế toán',
        filters: { trangThai: 'active' },
        sort: { active: 'ma', direction: 'asc' },
      },
    },
    {
      id: 'moi-vao',
      name: 'Mới vào làm',
      state: {
        query: '',
        filters: { trangThai: 'all' },
        sort: { active: 'ma', direction: 'desc' },
      },
    },
  ],
  defaultId: 'ke-toan',
};

/**
 * Design/Components/ViewManager.md — `core-view-manager`. Ba trang mẫu thu nhỏ, mỗi trang một `ViewSet` trên
 * `MemoryViewStore` (không gọi API): chế độ xem đang khớp, đã sửa so với bản lưu, và có chế độ xem lưu sẵn. Menu mở
 * bằng nút thật; "Lưu" khoá khi chế độ xem là chuẩn hay chưa sửa gì.
 */
@Component({
  selector: 'app-mau-view-manager',
  imports: [
    CoreViewManager,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-view-manager.component.html',
})
export class MauViewManagerComponent {
  protected readonly khop = new TrangXemMau();
  protected readonly daSua = new TrangXemMau();
  protected readonly daLuu = new TrangXemMau(DA_LUU);

  constructor() {
    // Lệch khỏi trạng thái đã lưu của chế độ xem chuẩn: nút hiện "Đã sửa" bằng chữ.
    this.daSua.query.set('an');
  }
}
