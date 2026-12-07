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
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard, CoreStat } from '../../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../shared/components/page-header/public-api';
import { CoreSkeleton } from '../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import {
  CONTROL_ASSESSMENT_STATUS_TAGS,
  CONTROL_PLAN_STATUS_TAGS,
  CONTROL_RESULT_TAGS,
} from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { AssessmentGroupScoresComponent } from '../../components/assessment-group-scores/assessment-group-scores.component';
import { AssessmentQuestionComponent } from '../../components/assessment-question/assessment-question.component';
import { ASSESSMENT_ERROR, visibleGroupScores } from '../../models/control-assessment.model';
import { AssessmentFormStore } from '../../state/assessment-form.store';

const PLANS_ROUTE = nongNghiepRoute('control-plans');

/**
 * Phiếu đánh giá của một nông hộ — `Design/Screens/76-…`, mục *Phiếu đánh giá của một nông hộ* (màn đề xuất, nguồn không có):
 * `ObjectPage` thanh neo, mỗi nhóm câu hỏi một phần, cuối là Nhận xét chung và (phiếu đã hoàn thành) khối Kết quả. Thanh chân
 * [Quay lại] · [Lưu nháp] · [Hoàn thành…] chỉ có khi làm được phiếu; phiếu chỉ đọc không có chân. [Hoàn thành…] thiếu câu thì
 * không mở hộp mà liệt kê câu thiếu (mỗi mục đưa focus tới câu); đủ thì hộp xác nhận mức `warning`. Kế hoạch Hủy: `Alert`
 * `warning` đầu trang. Khối Kết quả có bảng *Điểm theo nhóm* (Nhóm · Trọng số · Tỷ lệ đạt) chỉ khi bộ tính theo nhóm; tỷ lệ
 * `null` (nhóm không còn câu chấm) hiện "—".
 */
@Component({
  selector: 'app-assessment-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    AssessmentGroupScoresComponent,
    AssessmentQuestionComponent,
    ConfirmActionDialogComponent,
    CoreActionBar,
    CoreAlert,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CoreFormField,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreSkeleton,
    CoreStat,
    CoreTag,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AssessmentFormStore, ConfirmActionStore],
  templateUrl: './assessment-form.page.html',
})
export class AssessmentFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(AssessmentFormStore);
  protected readonly confirm = inject(ConfirmActionStore);

  protected readonly planId = this.route.snapshot.paramMap.get('planId') ?? '';
  protected readonly planRoute = [PLANS_ROUTE, this.planId];
  protected readonly planTags = CONTROL_PLAN_STATUS_TAGS;
  protected readonly statusTags = CONTROL_ASSESSMENT_STATUS_TAGS;
  protected readonly resultTags = CONTROL_RESULT_TAGS;
  protected readonly visibleGroupScores = visibleGroupScores;
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const a = this.store.assessment();
    return [
      {
        label: this.translate.instant('nongNghiep.controlPlans.title') as string,
        link: PLANS_ROUTE,
      },
      { label: a?.controlPlanName ?? '', link: this.planRoute.join('/') },
      { label: a?.householdName ?? '' },
    ];
  });
  /** Mô tả của đầu trang: tên nông hộ · nhóm sản xuất. */
  protected readonly subtitle = computed(() => {
    const a = this.store.assessment();
    return a === null ? null : [a.householdName, a.groupName].filter((p) => !!p).join(' · ');
  });
  /** Biểu mẫu chỉ vẽ khi đã có phiếu và (nếu phải bắt đầu) lệnh bắt đầu đã xong. */
  protected readonly showForm = computed(
    () => this.store.assessment() !== null && !this.store.startFailed() && !this.store.failed(),
  );
  protected readonly savedText = computed(() => {
    const at = this.store.savedAt();
    return at === null
      ? ''
      : (this.translate.instant('nongNghiep.controlAssessments.form.savedAt', {
          time: at.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        }) as string);
  });
  protected readonly rows = [0, 1, 2] as const;

  constructor() {
    this.store.init(this.route.snapshot.paramMap.get('id') ?? '');
    // Thiếu câu: đưa focus về Alert liệt kê.
    effect(() => {
      if (this.store.focusTick() === 0) return;
      untracked(() =>
        afterNextRender(
          () =>
            this.formEl()?.nativeElement.querySelector<HTMLElement>('#assessment-missing')?.focus(),
          { injector: this.injector },
        ),
      );
    });
    const hasUnsavedChanges = (): boolean => this.store.form.dirty;
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  /** [Hoàn thành…]: thiếu câu → liệt kê, không mở hộp; đủ → hộp xác nhận mức `warning` (C6). */
  protected askComplete(): void {
    if (!this.store.checkComplete()) return;
    this.confirm.ask({
      severity: 'warning',
      title: this.t('nongNghiep.controlAssessments.complete.title'),
      message: this.t('nongNghiep.controlAssessments.complete.message'),
      confirmLabel: this.t('nongNghiep.controlAssessments.complete.confirm'),
      run: () => this.store.completeRequest(),
      success: this.t('nongNghiep.controlAssessments.toast.completed'),
      done: () => this.store.afterComplete(),
      notFoundCode: ASSESSMENT_ERROR.notFound,
      handleFailure: (err) => this.store.handleFailure(err),
    });
  }

  /** Đưa focus vào câu từ một mục của danh sách thiếu; nhóm chứa câu tự cuộn tới. */
  protected focusQuestion(questionId: string): void {
    const el = this.formEl()?.nativeElement.querySelector<HTMLElement>(
      `[data-question="${questionId}"]`,
    );
    el?.scrollIntoView({ block: 'center' });
    el?.focus();
  }

  protected back(): void {
    void this.router.navigate(this.planRoute, { queryParamsHandling: 'preserve' });
  }

  private t(key: string): string {
    return this.translate.instant(key) as string;
  }
}
