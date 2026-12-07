import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreBadge } from '../../../../shared/components/tag/public-api';
import { CoreTag, type CoreTone } from '../../../../shared/components/tag/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/** Một tông của `core-tag` và chữ mẫu của nó — chữ mẫu nói đúng nghĩa của tông (Tag.md, bảng *Tông*). */
interface TongMau {
  readonly tone: CoreTone;
  readonly chu: string;
}

/** Design/Components/Tag.md — `core-tag` và `core-badge`. */
@Component({
  selector: 'app-mau-tag',
  imports: [
    CoreBadge,
    CoreTag,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-tag.component.html',
  styleUrl: './mau-tag.component.scss',
})
export class MauTagComponent {
  protected readonly tong: readonly TongMau[] = [
    { tone: 'none', chu: 'Ngưng hoạt động' },
    { tone: 'info', chu: 'Đang xét duyệt' },
    { tone: 'success', chu: 'Đã duyệt' },
    { tone: 'warning', chu: 'Đã khoá' },
    { tone: 'danger', chu: 'Từ chối' },
  ];
  /** Tông nhấn và sáu tông phân loại — không mang nghĩa trạng thái, không icon mặc định (Tag.md, ADR-0165). */
  protected readonly tongPhanLoai: readonly TongMau[] = [
    { tone: 'accent', chu: 'Mới' },
    { tone: 'cat-1', chu: 'Nhóm A' },
    { tone: 'cat-2', chu: 'Nhóm B' },
    { tone: 'cat-3', chu: 'Nhóm C' },
    { tone: 'cat-4', chu: 'Nhóm D' },
    { tone: 'cat-5', chu: 'Nhóm E' },
    { tone: 'cat-6', chu: 'Nhóm F' },
  ];
}
