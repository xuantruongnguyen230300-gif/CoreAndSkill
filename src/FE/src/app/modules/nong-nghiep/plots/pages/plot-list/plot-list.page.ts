import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { PlotListComponent } from '../../components/plot-list/plot-list.component';

/**
 * Màn Vườn ở menu *Vận hành sản xuất* — `Design/Screens/50-nong-nghiep-nong-ho-vuon.md`, mục *Danh sách vườn*. Tiêu đề, mô tả
 * rồi lưới dùng chung `PlotListComponent` (cũng là tab *Vườn* của chi tiết nhóm). Chi tiết vườn là hộp xem, không có tuyến.
 */
@Component({
  selector: 'app-plot-list-page',
  imports: [TranslatePipe, CorePageHeader, PlotListComponent],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-page-header
      [title]="'nongNghiep.plots.title' | translate"
      [description]="'nongNghiep.plots.description' | translate"
    />
    <app-plot-list />
  `,
  styleUrl: './plot-list.page.scss',
})
export class PlotListPage {}
