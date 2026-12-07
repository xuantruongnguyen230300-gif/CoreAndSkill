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
import { catchError, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../shared/components/dialog-host/dialog-confirm.component';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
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
import type { CoreValueHelpColumn } from '../../../../../shared/components/value-help/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { PickDialogComponent } from '../../../shared/components/pick-dialog/pick-dialog.component';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { CONTROL_PLAN_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { PlanGeneralFieldsComponent } from '../../components/plan-general-fields/plan-general-fields.component';
import { PlanHouseholdsComponent } from '../../components/plan-households/plan-households.component';
import { CONTROL_PLAN_ERROR, type HouseholdOption } from '../../models/control-plan.model';
import { ControlPlansService } from '../../services/control-plans.service';
import { ControlPlanFormStore } from '../../state/control-plan-form.store';

const ROUTE = nongNghiepRoute('control-plans');

/**
 * Trang Tạo / Sửa kế hoạch — `Design/Screens/76-…`, mục *Form Tạo / Sửa kế hoạch*: `ObjectPage` thanh neo, hai phần (Thông
 * tin chung, Danh sách nông hộ cần kiểm tra); thanh chân dính đáy [Huỷ] · [Chốt kế hoạch…] (chỉ Mới, có quyền Chốt) · [Lưu nháp].
 * [Lưu nháp] lưu, giữ `Mới`, về danh sách. [Chốt kế hoạch…] kiểm form như [Lưu nháp] và điều kiện chốt, rồi hộp xác nhận mức
 * `warning`; xác nhận thì lưu RỒI chốt trong cùng thao tác. Thiếu điều kiện chốt: hộp thông báo `warning`, không toast.
 */
@Component({
  selector: 'app-control-plan-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    ConfirmActionDialogComponent,
    PickDialogComponent,
    PlanGeneralFieldsComponent,
    PlanHouseholdsComponent,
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ControlPlanFormStore, ConfirmActionStore],
  templateUrl: './control-plan-form.page.html',
})
export class ControlPlanFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly dialogs = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly service = inject(ControlPlansService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(ControlPlanFormStore);
  protected readonly confirm = inject(ConfirmActionStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly statusTags = CONTROL_PLAN_STATUS_TAGS;
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.controlPlans.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    {
      label:
        this.store.editing()?.name ?? (this.translate.instant(this.store.titleKey()) as string),
    },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && !this.store.loadError(),
  );
  protected readonly confirmDiscard = signal(false);
  /** Chốt: có quyền riêng, và chỉ kế hoạch Mới (`KS-AC-04.6`). */
  protected readonly canLock = computed(
    () =>
      this.auth.coQuyen(nongNghiepPermission('control-plans', 'lock')) &&
      this.store.status() === 'new',
  );
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  // ---- hộp chọn nông hộ ----
  protected readonly pickOpen = signal(false);
  private readonly allHouseholds = signal<readonly HouseholdOption[]>([]);
  protected readonly pickLoading = signal(false);
  protected readonly pickFailed = signal(false);
  protected readonly allHouseholdsEmpty = computed(() => this.allHouseholds().length === 0);
  protected readonly householdItems = computed(() => {
    const have = this.store.pickedHouseholdIds();
    return this.allHouseholds().filter((h) => !have.has(h.id));
  });
  protected readonly householdKey = (h: HouseholdOption): string => h.id;
  protected readonly householdLabel = (h: HouseholdOption): string => h.name;
  protected readonly householdColumns = computed<readonly CoreValueHelpColumn<HouseholdOption>[]>(
    () => [
      {
        id: 'code',
        header: this.t('nongNghiep.controlPlans.form.col.code'),
        value: (h) => h.code,
        rowHeader: true,
      },
      {
        id: 'name',
        header: this.t('nongNghiep.controlPlans.form.col.household'),
        value: (h) => h.name,
      },
      {
        id: 'group',
        header: this.t('nongNghiep.controlPlans.form.col.group'),
        value: (h) => h.groupName,
      },
      {
        id: 'address',
        header: this.t('nongNghiep.controlPlans.form.col.address'),
        value: (h) => h.address,
      },
    ],
  );

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => focusFieldOnOpen(this.store.fullEdit() ? 'plan-form-name' : 'plan-form-note'),
        { injector: this.injector },
      );
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected openPick(): void {
    this.pickOpen.set(true);
    this.loadHouseholds();
  }

  protected closePick(): void {
    this.pickOpen.set(false);
  }

  protected onPicked(picked: readonly HouseholdOption[]): void {
    this.store.addHouseholds(picked);
    this.pickOpen.set(false);
  }

  protected loadHouseholds(): void {
    if (this.allHouseholds().length > 0) return;
    this.pickLoading.set(true);
    this.pickFailed.set(false);
    this.service
      .householdOptions()
      .pipe(
        catchError(() => {
          this.pickFailed.set(true);
          return of([] as readonly HouseholdOption[]);
        }),
      )
      .subscribe((xs) => {
        this.allHouseholds.set(xs);
        this.pickLoading.set(false);
      });
  }

  /** [Lưu nháp]: lưu, giữ `Mới` (hay sửa Ghi chú, Người phụ trách), về danh sách. */
  protected saveDraft(): void {
    this.store.save(() => this.leave());
  }

  /** [Chốt kế hoạch…]: kiểm như [Lưu nháp], rồi điều kiện chốt (hộp thông báo `warning`), rồi hộp xác nhận. */
  protected askLock(): void {
    if (!this.store.validate()) return;
    const blockers = this.store.lockBlockers();
    if (blockers.length > 0) {
      this.notifyBlocked(blockers);
      return;
    }
    const name = this.store.form.controls.name.value.trim();
    this.confirm.ask({
      severity: 'warning',
      title: this.t('nongNghiep.controlPlans.lock.title', { name }),
      message: this.t('nongNghiep.controlPlans.lock.message', {
        count: this.store.households().length,
      }),
      confirmLabel: this.t('nongNghiep.controlPlans.lock.confirm'),
      run: () => this.store.saveThenLock(),
      success: this.t('nongNghiep.controlPlans.toast.locked', { name }),
      done: () => this.leave(),
      notFoundCode: CONTROL_PLAN_ERROR.notFound,
      handleFailure: (err) => this.handleLockFailure(err),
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

  /** Máy chủ báo thiếu điều kiện chốt: nông hộ, hay bộ không còn hoạt động (`KS-TB-01`) → hộp thông báo, không toast. */
  private handleLockFailure(err: unknown): boolean {
    if (!(err instanceof ApiFailureError)) return false;
    const code = err.body?.error.code;
    const setInactive = (err.body?.error.fieldErrors?.['QuestionSetId'] ?? []).some(
      (c) => c.code === CONTROL_PLAN_ERROR.questionSetInactive,
    );
    if (code !== CONTROL_PLAN_ERROR.noHousehold && !setInactive) return false;
    this.notifyBlocked([
      this.t(
        code === CONTROL_PLAN_ERROR.noHousehold
          ? 'nongNghiep.controlPlans.lock.noHousehold'
          : 'nongNghiep.controlPlans.lock.setInactive',
      ),
    ]);
    return true;
  }

  private notifyBlocked(lines: readonly string[]): void {
    this.dialogs
      .notify({
        title: this.t('nongNghiep.controlPlans.lock.blocked'),
        message: lines.join('\n'),
        tone: 'warning',
      })
      .subscribe();
  }

  private leave(): void {
    void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
  }

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }
}
