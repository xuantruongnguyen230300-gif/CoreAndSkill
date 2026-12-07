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

import { injectCoreLocale } from '../../../../../core/config/core-i18n';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCombobox } from '../../../../../shared/components/combobox/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreGrid,
  CoreSpan,
  type CoreResponsiveSpan,
} from '../../../../../shared/components/layout/public-api';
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
import { datFocusLucMo } from '../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { displayMoney } from '../../../../../shared/pipes/format/format-number';
import { ClassScheduleEditorComponent } from '../../components/class-schedule-editor/class-schedule-editor.component';
import { CLASS_FIELD_ID } from '../../models/class-form.model';
import { CLASS_ROUTE, type ClassFormOrigin } from '../../models/class-routes';
import { CLASS_MAX } from '../../models/class.model';
import { monthLabel } from '../../state/class-fee-lookup';
import { ClassFormStore } from '../../state/class-form.store';

/**
 * Trang Thêm / Sửa lớp — `Design/Screens/41-trung-tam-lop-hoc-ghi-danh.md`, mục *Thêm / Sửa lớp học*. Một trang cho cả hai
 * (`new` và `:id/edit`): khác ở tiêu đề, giá trị ban đầu và phần *Học phí* (chỉ có khi Thêm, LH-BR-07). `ObjectPage` thanh
 * neo, ba phần; thanh chân dính đáy giữ nút thông báo của form, [Huỷ] và [Lưu]. Rời trang khi còn thay đổi chưa lưu:
 * `unsavedChangesGuard` hỏi (`unsaved-changes.service`), riêng [Huỷ] hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08).
 */
@Component({
  selector: 'app-class-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreLiveRegion,
    CoreBusyIndicator,
    CoreButton,
    CoreCombobox,
    CoreDatePicker,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreSpan,
    CoreTooltip,
    ClassScheduleEditorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ClassFormStore],
  templateUrl: './class-form.page.html',
  styleUrl: './class-form.page.scss',
})
export class ClassFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly locale = injectCoreLocale();
  protected readonly store = inject(ClassFormStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  /** Nơi đã mở form Sửa — đọc từ `state` của điều hướng, còn sau khi tải lại trang (`history.state`). */
  private readonly origin: ClassFormOrigin =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        from?: string;
      } | null
    )?.from === 'detail'
      ? 'detail'
      : 'list';

  protected readonly classesRoute = CLASS_ROUTE;
  protected readonly ids = CLASS_FIELD_ID;
  protected readonly max = CLASS_MAX;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  /** Về chỗ đã mở form: chi tiết lớp (Sửa từ chi tiết), còn lại là danh sách — cả hai giữ truy vấn của danh sách. */
  protected readonly backLink = computed(() =>
    this.id !== null && this.origin === 'detail' ? [CLASS_ROUTE, this.id] : [CLASS_ROUTE],
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    { label: this.translate.instant('menu.trung-tam-training') as string },
    {
      label: this.translate.instant('trungTam.classes.title') as string,
      link: CLASS_ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant(this.store.titleKey()) as string },
  ]);

  /** Lần tải bản ghi đầu (chỉ Sửa): lớp phủ bận tự chờ 1000 ms. */
  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );

  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    // Bấm Lưu không hợp lệ: không gửi, focus về ô sai đầu tiên.
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô "Tên lớp" một lần, khi form đã sẵn sàng (Sửa: sau khi bản ghi về).
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => {
          const el = document.getElementById(CLASS_FIELD_ID.name);
          if (el) datFocusLucMo(el);
        },
        { injector: this.injector },
      );
    });
    // Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` hỏi (câu `chung.roiTrang.*`).
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  /** Dòng hướng dẫn dưới ô học phí: tháng áp dụng (từ Ngày bắt đầu) và số tiền đang nhập nếu hợp lệ (LH-AC-01.1, LH-BR-05). */
  protected feeHint(): string {
    const parts: string[] = [];
    const month = monthLabel(this.store.startDate());
    if (month) {
      parts.push(
        this.translate.instant('trungTam.classes.form.initialFeeHint', { month }) as string,
      );
    }
    const text = (this.store.feeText() ?? '').trim();
    if (/^\d+$/.test(text)) {
      parts.push(
        this.translate.instant('trungTam.classes.fee.amountPreview', {
          amount: displayMoney(Number(text), { locale: this.locale }),
        }) as string,
      );
    }
    return parts.join(' ');
  }

  protected save(): void {
    // Lưu xong (Thêm hay Sửa) về chỗ đã mở form; toast do store hiện.
    this.store.save(() => this.leave());
  }

  /** [Huỷ]: chưa đổi gì thì về ngay; đã đổi thì hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08). */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave();
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    // Bỏ thay đổi: form về `pristine` để `unsavedChangesGuard` không hỏi lần hai.
    this.store.form.markAsPristine();
    this.leave();
  }

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }
}
