import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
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
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { PlotPickerDialogComponent } from '../../../shared/components/plot-picker-dialog/plot-picker-dialog.component';
import { todayIso } from '../../../shared/models/date-text';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { SEASON_STATUS_TAGS } from '../../../shared/models/status-tags';
import { PlotPickerStore } from '../../../shared/state/plot-picker.store';
import { SeasonGeneralFieldsComponent } from '../../components/season-general-fields/season-general-fields.component';
import { SeasonLaunchDialogComponent } from '../../components/season-launch-dialog/season-launch-dialog.component';
import { SeasonPlotsSectionComponent } from '../../components/season-plots-section/season-plots-section.component';
import { SeasonTimeFieldsComponent } from '../../components/season-time-fields/season-time-fields.component';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { SEASON_FIELD_ID, SeasonFormStore } from '../../state/season-form.store';
import { SeasonLaunchStore } from '../../state/season-launch.store';

const ROUTE = nongNghiepRoute('seasons');

/**
 * Trang Thêm / Sửa mùa vụ — `Design/Screens/55-nong-nghiep-mua-vu.md`, mục *Form Thêm / Sửa mùa vụ*. Một trang cho cả hai (`new`
 * và `:id/edit`): `ObjectPage` thanh neo, bốn phần (Thông tin chung, Quy trình và tiêu chuẩn, Thời gian mùa vụ, Nông hộ và vườn —
 * phần cuối chỉ vẽ khi có quyền Gán vườn); thanh chân dính đáy [Huỷ] · [Khởi chạy mùa vụ…] · [Lưu]. Lưu xong đi tới CHI TIẾT (để
 * khởi chạy tiếp). Mùa vụ Trong mùa vụ: ba ô sửa được; mùa vụ đã đóng: chuyển về chi tiết kèm lời "chỉ xem". [Khởi chạy mùa vụ…]
 * kiểm form như [Lưu], rồi mở hộp; lưu thật chỉ khi người dùng xác nhận trong hộp (một lệnh máy chủ trọn hoặc không gì).
 */
@Component({
  selector: 'app-season-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreIcon,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    CoreTooltip,
    PlotPickerDialogComponent,
    SeasonGeneralFieldsComponent,
    SeasonLaunchDialogComponent,
    SeasonPlotsSectionComponent,
    SeasonTimeFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SeasonFormStore, SeasonLaunchStore, PlotPickerStore],
  templateUrl: './season-form.page.html',
  styleUrl: './season-form.page.scss',
})
export class SeasonFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(SeasonFormStore);
  protected readonly launch = inject(SeasonLaunchStore);
  protected readonly picker = inject(PlotPickerStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = SEASON_STATUS_TAGS;

  /** Về chỗ đã mở form: chi tiết (Sửa) hay danh sách (Thêm) — cả hai giữ truy vấn. */
  protected readonly backLink = computed(() => (this.id !== null ? [ROUTE, this.id] : [ROUTE]));

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.seasons.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    {
      label: this.store.isEdit()
        ? (this.store.editing()?.name ?? (this.translate.instant(this.store.titleKey()) as string))
        : (this.translate.instant(this.store.titleKey()) as string),
    },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly status = computed(() => this.store.editing()?.status ?? 'created');
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô đầu của form một lần, khi form đã sẵn sàng.
    let focused = false;
    effect(() => {
      if (!this.ready() || focused || this.store.closed()) return;
      focused = true;
      afterNextRender(
        () => {
          focusFieldOnOpen(
            this.id === null ? SEASON_FIELD_ID.productionGroupId : SEASON_FIELD_ID.name,
          );
        },
        { injector: this.injector },
      );
    });
    // Mùa vụ đã đóng (Hoàn thành, Đã huỷ): chuyển về chi tiết kèm lời "chỉ xem" (spec màn 55).
    effect(() => {
      if (this.store.closed() && this.id !== null) {
        void this.router.navigate([ROUTE, this.id], {
          replaceUrl: true,
          queryParamsHandling: 'preserve',
          state: { closedNotice: true },
        });
      }
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected save(): void {
    this.store.save((saved) => this.toDetail(saved.id !== '' ? saved.id : this.id));
  }

  /** [Khởi chạy mùa vụ…]: kiểm form như [Lưu]; hợp lệ thì mở hộp (chưa lưu gì — lưu và khởi chạy khi xác nhận). */
  protected openLaunch(): void {
    if (!this.store.validate()) return;
    this.launch.ask({
      name: this.store.form.controls.name.value.trim(),
      previewId: null,
      localBlockers: this.store.launchBlockers(todayIso()),
      run: () => this.store.saveAndLaunch(),
      done: (outcome) => {
        if (outcome === undefined) {
          this.store.reload();
          return;
        }
        this.store.markSaved();
        this.toDetail(outcome.id);
      },
    });
  }

  /** [Huỷ]: chưa đổi gì thì về ngay; đã đổi thì hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08). */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave();
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.form.markAsPristine();
    this.leave();
  }

  private toDetail(id: string | null): void {
    void this.router.navigate(id === null ? [ROUTE] : [ROUTE, id], {
      queryParamsHandling: 'preserve',
    });
  }

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }
}
