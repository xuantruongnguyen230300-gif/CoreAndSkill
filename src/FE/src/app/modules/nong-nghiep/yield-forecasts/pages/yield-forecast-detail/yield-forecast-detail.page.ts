import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreCard,
  type CoreCardState,
  CoreStat,
} from '../../../../../shared/components/card/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { dateText } from '../../../shared/models/date-text';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { standardLabelKey } from '../../../shared/models/production-standards';
import { FORECAST_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { unitLabel } from '../../../shared/state/summary-text';
import { YieldEntriesComponent } from '../../components/yield-entries/yield-entries.component';
import { YieldPeriodFormDialogComponent } from '../../components/yield-period-form-dialog/yield-period-form-dialog.component';
import type { YieldPeriod } from '../../models/yield-forecast.model';
import { YieldForecastActions } from '../../state/yield-forecast-actions';
import { YieldForecastDetailStore } from '../../state/yield-forecast-detail.store';
import { YieldPeriodFormStore } from '../../state/yield-period-form.store';

const ROUTE = nongNghiepRoute('yield-forecasts');

/**
 * Chi tiết kỳ dự báo và nhập sản lượng — `Design/Screens/59-nong-nghiep-du-bao-san-luong.md`, mục *Chi tiết kỳ dự báo và nhập sản
 * lượng*. Trang đọc: `PageHeader` có đường dẫn, nhãn trạng thái và loại kỳ, hai nút Sửa… và Đóng kỳ… theo trạng thái và quyền; dải
 * ba thẻ số; thẻ *Thông tin kỳ*; bảng *Dự báo theo nông hộ* nơi nhập số. Kỳ Đã đóng: dải "chỉ xem", không nút. Mùa vụ Đã huỷ: dải
 * cảnh báo, không nhập thêm. Tài khoản liên kết nông hộ: không Sửa, không Đóng kỳ, thẻ số và bảng chỉ phần của hộ (spec màn 60).
 */
@Component({
  selector: 'app-yield-forecast-detail',
  imports: [
    ConfirmActionDialogComponent,
    RouterLink,
    TranslatePipe,
    YieldEntriesComponent,
    YieldPeriodFormDialogComponent,
    CoreAlert,
    CoreButton,
    CoreCard,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CorePageHeader,
    CoreSpan,
    CoreStat,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [YieldForecastDetailStore, ConfirmActionStore, YieldPeriodFormStore],
  templateUrl: './yield-forecast-detail.page.html',
  styleUrl: './yield-forecast-detail.page.scss',
})
export class YieldForecastDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly scope = inject(HouseholdScopeStore);
  private readonly actions = inject(YieldForecastActions);
  protected readonly detail = inject(YieldForecastDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly form = inject(YieldPeriodFormStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = FORECAST_STATUS_TAGS;
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  private readonly entries = viewChild(YieldEntriesComponent);

  protected readonly scoped = this.scope.scoped;
  private readonly has = (action: 'update' | 'report' | 'close'): boolean =>
    this.auth.coQuyen(nongNghiepPermission('yield-forecasts', action));
  protected readonly canReport = computed(() => this.has('report'));
  protected readonly canViewSeason = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('seasons', 'read')),
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('menu.nong-nghiep-yield-forecasts') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.detail.item()?.name ?? '' },
  ]);

  /** Thẻ số hiện `loading` tới khi có kỳ. */
  protected readonly cardState = computed<CoreCardState>(() =>
    this.detail.item() === null ? 'loading' : 'ready',
  );

  protected readonly canEdit = computed(() => {
    const p = this.detail.item();
    return p !== null && this.has('update') && !this.scoped() && this.editable(p);
  });
  protected readonly canClose = computed(() => {
    const p = this.detail.item();
    return p !== null && this.has('close') && !this.scoped() && this.editable(p);
  });

  constructor() {
    this.detail.load(this.id);
  }

  /** Kỳ chưa Đã đóng và mùa vụ còn Khởi tạo hay Trong mùa vụ (`DBSL-AC-04.4`…`04.8`). */
  private editable(p: YieldPeriod): boolean {
    return p.status !== 'closed' && (p.seasonStatus === 'created' || p.seasonStatus === 'running');
  }

  protected date(iso: string): string {
    return dateText(iso);
  }

  protected unit(code: string | null): string {
    return code === null || code === '' ? '' : unitLabel(this.translate, code);
  }

  protected standardKey(code: string | null): string {
    return standardLabelKey(code ?? '');
  }

  protected readonly seasonRoute = (p: YieldPeriod): string[] => [
    nongNghiepRoute('seasons'),
    p.seasonId,
  ];

  /** Tải lại kỳ (thẻ số) và bảng sau khi Sửa, Đóng kỳ. */
  protected readonly reload = (): void => {
    this.detail.retry();
    this.entries()?.reload();
  };

  protected startEdit(p: YieldPeriod): void {
    this.form.openEdit(p, { saved: this.reload });
  }

  protected startClose(p: YieldPeriod): void {
    this.confirm.ask(this.actions.close(p, this.reload));
  }
}
