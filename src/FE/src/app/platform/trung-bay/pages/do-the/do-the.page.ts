import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreCard, CoreStat } from '../../../../shared/components/card/public-api';
import { CoreGrid } from '../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../shared/components/tag/public-api';
import { SO_LIEU_DO, THE_DO } from '../../models/du-lieu-do-kinh.model';

/**
 * Trang đo kính mờ ở thẻ — ADR-0171 quyết định 4. Nhiều `core-card` thường (có `title`, mang kính) và thẻ số liệu (`core-card`
 * không `title` chứa một `core-stat` — không kính, nền chuyển sắc),
 * dài hơn 2.000 px để cuộn liên tục suốt phép đo. Nằm TRONG khung ứng dụng, sau `authGuard`; chỉ có ở bản dev
 * (luật F68). Không phải màn: không có spec màn, không có nghiệp vụ, không gọi API.
 */
@Component({
  selector: 'app-do-the',
  imports: [CoreCard, CoreStat, CoreGrid, CorePageHeader, CoreTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './do-the.page.html',
  styleUrl: './do-the.page.scss',
})
export class DoThePage {
  protected readonly soLieu = SO_LIEU_DO;
  protected readonly the = THE_DO;
}
