import { Location } from '@angular/common';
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
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ToastService } from '../../../../../core/toast/toast.service';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
import {
  CoreCombobox,
  type CoreComboboxOption,
} from '../../../../../shared/components/combobox/public-api';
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
import { CoreRadio, CoreRadioGroup } from '../../../../../shared/components/radio-group/public-api';
import { CoreSwitch } from '../../../../../shared/components/switch/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { datFocusLucMo } from '../../../../../shared/forms/focus-luc-mo';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { FIELD_LABEL_KEY } from '../../models/student-fields';
import { GENDER_LABEL_KEY, STATUS_LABEL_KEY, STUDENT_CLASSES } from '../../models/student.model';
import { NOTE_MAX } from '../../state/student-validators';
import {
  type StudentSaveOutcome,
  StudentFormStore,
  studentFieldId,
} from '../../state/student-form.store';

/** Câu toast của từng kết quả Lưu — TB-01, TB-02, TB-19. */
const SAVED_TOAST = {
  created: 'sampleCatalog.students.form.created',
  updated: 'sampleCatalog.students.form.updated',
  unchanged: 'sampleCatalog.students.form.noChanges',
} as const;

/**
 * Thêm, Sửa học sinh — `Design/Screens/30-sample-catalog-students.md` M-02: trang riêng, `ObjectPage` neo ba phần, thanh
 * chân `ActionBar` (Huỷ, Lưu). Lưu xong về chỗ đã mở form — danh sách giữ truy vấn, hay chi tiết (AC-08.22, AC-09.10).
 * Rời trang khi còn thay đổi: `unsavedChangesGuard` hỏi bằng hộp chung; nút Huỷ hỏi TB-17 (spec màn *Cần chốt* 1).
 */
@Component({
  selector: 'app-student-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreBusyIndicator,
    CoreButton,
    CoreCheckbox,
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
    CoreRadio,
    CoreRadioGroup,
    CoreSpan,
    CoreSwitch,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StudentFormStore],
  templateUrl: './student-form.page.html',
  styleUrl: './student-form.page.scss',
})
export class StudentFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  protected readonly store = inject(StudentFormStore);
  protected readonly form = this.store.form;

  private readonly id = this.route.snapshot.paramMap.get('id');
  /** Mở từ "Sửa…" của chi tiết thì quay lại chi tiết; còn lại về danh sách (spec màn M-02, *Sau khi lưu*). */
  private readonly fromDetail =
    (inject(Location).getState() as { returnTo?: string } | null)?.returnTo === 'detail';

  protected readonly label = FIELD_LABEL_KEY;
  /** Lưới hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (spec màn M-02, Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };
  protected readonly noteMax = NOTE_MAX;
  protected readonly classOptions: readonly CoreComboboxOption[] = STUDENT_CLASSES.map((c) => ({
    key: c.name,
    label: c.name,
  }));
  protected readonly genders = [
    { value: 'male', labelKey: GENDER_LABEL_KEY.male },
    { value: 'female', labelKey: GENDER_LABEL_KEY.female },
  ] as const;
  protected readonly inactiveStatuses = [
    { value: 'left', labelKey: STATUS_LABEL_KEY.left },
    { value: 'onHold', labelKey: STATUS_LABEL_KEY.onHold },
  ] as const;

  /** Hộp hỏi bỏ thay đổi của nút Huỷ (TB-17). */
  protected readonly discardOpen = signal(false);

  /** Danh sách, chi tiết — tính từ tuyến gốc của feature, không viết cứng đường dẫn của khu. */
  private readonly listUrl = this.router.serializeUrl(
    this.router.createUrlTree(['.'], { relativeTo: this.route.parent }),
  );
  protected readonly backUrl =
    this.fromDetail && this.id ? `${this.listUrl}/${this.id}` : this.listUrl;

  protected readonly title = computed(() => {
    const s = this.store.editing();
    if (this.store.mode() === 'create') return 'sampleCatalog.students.form.titleCreate';
    return s ? 'sampleCatalog.students.form.titleEdit' : 'sampleCatalog.students.title';
  });
  protected readonly titleParams = computed(() => ({ code: this.store.editing()?.code ?? '' }));

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    { label: this.translate.instant('menu.sample-catalog') as string },
    {
      label: this.translate.instant('sampleCatalog.students.title') as string,
      link: this.listUrl,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant(this.title(), this.titleParams()) as string },
  ]);

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    if (this.id) this.store.load(this.id);
    // Lưu không hợp lệ: focus về ô lỗi đầu (AC-08.4, 09.8).
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Rời trang khi còn thay đổi: guard chung hỏi (F30) — không tự vẽ hộp cho đường rời khác nút Huỷ.
    const unsaved = inject(UnsavedChangesService);
    const hasChanges = (): boolean => this.store.hasChanges();
    unsaved.dangKy(hasChanges);
    inject(DestroyRef).onDestroy(() => unsaved.huyDangKy(hasChanges));
    // Focus lúc mở: ô sửa được đầu tiên — Mã khi Thêm, Họ tên khi Sửa (sau khi có dữ liệu).
    effect(() => {
      if (this.store.loading() || this.store.notFound()) return;
      const field = this.store.mode() === 'create' ? 'code' : 'name';
      untracked(() =>
        afterNextRender(
          () => {
            const el = document.getElementById(studentFieldId(field));
            if (el) datFocusLucMo(el);
          },
          { injector: this.injector },
        ),
      );
    });
  }

  protected save(): void {
    this.store.save((outcome) => this.afterSave(outcome));
  }

  /** Huỷ: chưa đổi gì thì về ngay; đã đổi thì hỏi TB-17 — [Ở lại] rồi [Bỏ thay đổi]. */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasChanges()) this.discardOpen.set(true);
    else this.goBack();
  }

  protected confirmDiscard(): void {
    this.store.discard();
    this.discardOpen.set(false);
    this.goBack();
  }

  private afterSave(outcome: StudentSaveOutcome): void {
    const message = this.translate.instant(SAVED_TOAST[outcome.kind], {
      name: outcome.student.name,
    }) as string;
    if (outcome.kind === 'unchanged') this.toast.thongTin(message);
    else this.toast.thanhCong(message);
    this.goBack();
  }

  /** Về danh sách hay chi tiết, giữ truy vấn của danh sách (tìm, lọc, sắp xếp, trang — AC-08.22, AC-11.10). */
  private goBack(): void {
    void this.router.navigate([this.backUrl], { queryParamsHandling: 'preserve' });
  }
}
