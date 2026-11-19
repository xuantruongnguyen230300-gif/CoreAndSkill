import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import type { CoreBreadcrumbItem } from '../../../../shared/components/page-header/public-api';
import { CorePageHeader } from '../../../../shared/components/page-header/public-api';
import { CoreTab } from '../../../../shared/components/tabs/public-api';
import { CoreTabs } from '../../../../shared/components/tabs/public-api';
import { CoreTag } from '../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../shared/components/tooltip/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/PageHeader.md — `core-page-header`. Mọi mẫu dùng `headingLevel=2` vì trang trưng bày đã có
 * `h1`. `placement="topbar"` chỉ có nghĩa trong khung ứng dụng — trang này không dựng thanh trên riêng.
 */
@Component({
  selector: 'app-mau-page-header',
  imports: [
    RouterLink,
    CoreButton,
    CoreIcon,
    CorePageHeader,
    CoreTab,
    CoreTabs,
    CoreTag,
    CoreTooltip,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-page-header.component.html',
})
export class MauPageHeaderComponent {
  protected readonly phan = signal<string | undefined>('thongTin');
  protected readonly daBam = signal<string | null>(null);

  protected readonly duongDan = computed<CoreBreadcrumbItem[]>(() => [
    { label: 'Quản trị', link: '/trung-bay' },
    { label: 'Người dùng', link: '/trung-bay' },
    { label: 'Nguyễn Văn An' },
  ]);

  /** Đường dẫn dài hơn chỗ: các mục đầu gom vào ô chọn "Thêm" (sap.m.Breadcrumbs), mục cha và mục hiện tại ở lại. */
  protected readonly duongDanDai = computed<CoreBreadcrumbItem[]>(() => [
    { label: 'Thiết lập hệ thống', link: '/trung-bay' },
    { label: 'Quản trị người dùng và phân quyền', link: '/trung-bay' },
    { label: 'Danh sách tài khoản của đơn vị', link: '/trung-bay' },
    { label: 'Phòng Quản trị Nguồn nhân lực và Phát triển Tổ chức', link: '/trung-bay' },
    { label: 'Nguyễn Văn An', link: '/trung-bay' },
    { label: 'Lịch sử đăng nhập' },
  ]);

  /** Không có router: mục "navigable" vẽ nút trông như liên kết và phát `navigate`. */
  protected readonly duongDanNut = computed<CoreBreadcrumbItem[]>(() => [
    { label: 'Quản trị', navigable: true },
    { label: 'Người dùng', navigable: true },
    { label: 'Nguyễn Văn An' },
  ]);
}
