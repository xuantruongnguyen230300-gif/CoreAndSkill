import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CoreFill } from '../../../../shared/components/layout/public-api';
import { CoreGrid, type CoreGridColumns, type CoreGridMinItem } from '../../../../shared/components/layout/public-api';
import { CoreInline, type CoreInlineJustify } from '../../../../shared/components/layout/public-api';
import { CoreSpan } from '../../../../shared/components/layout/public-api';
import { CoreStack, type CoreGap, type CoreStackAlign } from '../../../../shared/components/layout/public-api';
import { TrungBayHangComponent } from '../trung-bay-hang/trung-bay-hang.component';
import { TrungBayMauComponent } from '../trung-bay-mau/trung-bay-mau.component';
import { TrungBayMucComponent } from '../trung-bay-muc/trung-bay-muc.component';

/**
 * Design/Components/Layout.md — `core-stack`, `core-inline`, `core-grid`, `[coreSpan]`, `[coreFill]`. Thành phần
 * trình bày thuần: mỗi ô mẫu là một khối đồng màu để thấy khe, trục và số cột. Không tương tác.
 */
@Component({
  selector: 'app-mau-layout',
  imports: [
    CoreFill,
    CoreGrid,
    CoreInline,
    CoreSpan,
    CoreStack,
    TrungBayHangComponent,
    TrungBayMauComponent,
    TrungBayMucComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mau-layout.component.html',
  styleUrl: './mau-layout.component.scss',
})
export class MauLayoutComponent {
  protected readonly khe: readonly CoreGap[] = ['none', 'xs', 'sm', 'md', 'lg', 'xl'];
  protected readonly canhStack: readonly CoreStackAlign[] = ['stretch', 'start', 'center', 'end'];
  protected readonly canhNgang: readonly CoreInlineJustify[] = ['start', 'center', 'end', 'between'];
  protected readonly cot: readonly CoreGridColumns[] = [2, 3, 4, 6];
  protected readonly coToiThieu: readonly CoreGridMinItem[] = ['sm', 'md', 'lg'];
  protected readonly sauO = [1, 2, 3, 4, 5, 6];
}
