import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { injectCoreLocale } from '../../../../../core/config/core-i18n';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../shared/components/skeleton/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { ClassFeeSectionComponent } from '../../components/class-fee-section/class-fee-section.component';
import { ClassFeeDialogComponent } from '../../components/class-fee-dialog/class-fee-dialog.component';
import { CLASS_PERMISSION } from '../../models/class-permissions';
import {
  CLASS_ROUTE,
  ENROLLMENTS_CLASS_FILTER,
  ENROLLMENTS_ROUTE,
} from '../../models/class-routes';
import type { ScheduleLine } from '../../models/class.model';
import { ClassDeleteHooks, ClassDeleteStore } from '../../state/class-delete.store';
import { ClassDetailStore } from '../../state/class-detail.store';
import { ClassFeeDialogStore } from '../../state/class-fee-dialog.store';
import { ClassFeeStore } from '../../state/class-fee.store';
import { timeRangeText } from '../../state/class-schedule-text';

/**
 * Chi tiết lớp học — `Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md`, mục *Chi tiết lớp học*. `ObjectPage` thanh neo,
 * bốn phần: Thông tin, Lịch học, Học phí (tra cứu theo tháng, các mức đã đặt, nút "Đặt mức học phí…"), Học sinh (liên kết
 * sang Ghi danh đã lọc theo lớp, chỉ khi có quyền xem ghi danh). Chỉ đọc — Sửa mở trang form, Xoá qua hộp xác nhận, đặt mức
 * học phí qua hộp riêng (LH-BR-07). Khoá cổng của tuyến: `trung-tam.classes.read`.
 */
@Component({
  selector: 'app-class-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    DisplayDatePipe,
    DisplayTextPipe,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTooltip,
    ClassFeeDialogComponent,
    ClassFeeSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClassDetailStore, ClassFeeStore, ClassFeeDialogStore, ClassDeleteStore],
  templateUrl: './class-detail.page.html',
  styleUrl: './class-detail.page.scss',
})
export class ClassDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly locale = injectCoreLocale();
  protected readonly detail = inject(ClassDetailStore);
  protected readonly fee = inject(ClassFeeStore);
  protected readonly feeDialog = inject(ClassFeeDialogStore);
  protected readonly del = inject(ClassDeleteStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly classesRoute = CLASS_ROUTE;
  protected readonly enrollmentsRoute = ENROLLMENTS_ROUTE;
  protected readonly enrollmentsFilter = ENROLLMENTS_CLASS_FILTER;
  protected readonly editState = { from: 'detail' };

  protected readonly canUpdate = computed(() => this.auth.coQuyen(CLASS_PERMISSION.update));
  protected readonly canDelete = computed(() => this.auth.coQuyen(CLASS_PERMISSION.delete));
  protected readonly canSetFee = computed(() => this.auth.coQuyen(CLASS_PERMISSION.setFee));
  protected readonly canSeeEnrollments = computed(() =>
    this.auth.coQuyen(CLASS_PERMISSION.enrollmentsRead),
  );

  /** Lần tải đầu: lớp phủ bận tự chờ 1000 ms; tải lại khi đã có dữ liệu giữ dữ liệu cũ, không vào ca này. */
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);

  /** "Đào tạo" › "Lớp học" (về danh sách, giữ truy vấn) › tên lớp. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const c = this.detail.item();
    return c
      ? [
          { label: this.translate.instant('menu.trung-tam-training') as string },
          {
            label: this.translate.instant('trungTam.classes.title') as string,
            link: CLASS_ROUTE,
            queryParamsHandling: 'preserve',
          },
          { label: c.name },
        ]
      : [];
  });

  private readonly header = viewChild.required(CorePageHeader);

  /** Xoá xong về danh sách đúng truy vấn cũ; lớp đã mất dưới chân thì cũng về danh sách (K5). */
  protected readonly deleteHooks: ClassDeleteHooks = {
    deleted: () => this.toList(),
    stale: () => this.toList(),
  };

  constructor() {
    this.detail.load(this.id);
    // Lần đọc lớp đầu xong: nạp các mức học phí (cần ngày bắt đầu để dựng danh sách năm).
    let feeLoaded = false;
    effect(() => {
      const c = this.detail.item();
      if (c && !feeLoaded) {
        feeLoaded = true;
        this.fee.init(c.id, c.startDate);
      }
    });
    // Mở trang: focus vào tiêu đề trang. `focusTitle` giữ yêu cầu tới khi tiêu đề thật render.
    afterNextRender(() => this.header().focusTitle());
  }

  /** Tên thứ đã dịch. */
  protected dayName(day: number): string {
    return this.translate.instant(`trungTam.classes.day.${day}`) as string;
  }

  /** "18:00 – 19:30" của một dòng lịch. */
  protected timeRange(line: ScheduleLine): string {
    return timeRangeText(line, this.locale);
  }

  protected openFeeDialog(): void {
    this.feeDialog.openFor(this.id, this.fee.month(), this.fee.year(), {
      saved: () => this.fee.reload(),
    });
  }

  protected askDelete(): void {
    const c = this.detail.item();
    if (c) this.del.ask({ id: c.id, name: c.name });
  }

  private toList(): void {
    void this.router.navigate([CLASS_ROUTE], { queryParamsHandling: 'preserve' });
  }
}
