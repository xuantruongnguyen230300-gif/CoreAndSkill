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

import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCheckbox } from '../../../../../shared/components/checkbox/public-api';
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
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import {
  type CatalogReturnFocus,
  catalogReturnFocusState,
} from '../../../shared/catalog/state/catalog-return-focus';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { QuestionOptionsComponent } from '../../components/question-options/question-options.component';
import { QuestionPreviewComponent } from '../../components/question-preview/question-preview.component';
import { QUESTION_TYPES, type QuestionType } from '../../models/question.model';
import { QuestionFormStore } from '../../state/question-form.store';

const ROUTE = nongNghiepRoute('questions');

/**
 * Trang Thêm / Sửa câu hỏi — `Design/Screens/74-…`, mục *Trang thêm / sửa câu hỏi (…) và hộp xem*:
 * `ObjectPage` thanh neo, hai phần (Thông tin chung, Danh sách đáp án kèm xem trước); thanh chân
 * dính đáy [Xem trước] (ghost) · [Huỷ] · [Lưu và tạo mới] (chỉ Thêm) · [Lưu]. Một trang cho `new` và `:id/edit`. Lưu xong về danh
 * sách giữ truy vấn, focus vào dòng vừa lưu; Huỷ về danh sách, focus về nút đã mở trang; [Lưu và tạo mới] ở lại, làm trắng form
 * và đưa focus về ô Mã. Câu đã khoá: chữ phụ dưới ô Nội dung (không `Alert`).
 */
@Component({
  selector: 'app-question-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    QuestionOptionsComponent,
    QuestionPreviewComponent,
    CoreActionBar,
    CoreAlert,
    CoreBusyIndicator,
    CoreButton,
    CoreCheckbox,
    CoreDialogConfirm,
    CoreEmptyState,
    CoreFormField,
    CoreGrid,
    CoreIcon,
    CoreInput,
    CoreLiveRegion,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreSpan,
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [QuestionFormStore],
  templateUrl: './question-form.page.html',
})
export class QuestionFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(QuestionFormStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly types = QUESTION_TYPES;
  /** Hai cột theo bề rộng vùng chứa của chính lưới, một cột khi hẹp (Layout.md). */
  protected readonly half: CoreResponsiveSpan = { base: 'full', sm: 6 };

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    { label: this.translate.instant('menu.nong-nghiep-internal-control') as string },
    {
      label: this.translate.instant('nongNghiep.questions.title') as string,
      link: ROUTE,
      queryParamsHandling: 'preserve',
    },
    { label: this.translate.instant(this.store.titleKey()) as string },
  ]);

  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && !this.store.loadError(),
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô đầu một lần, khi form đã sẵn sàng (Sửa: sau khi bản ghi về).
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => focusFieldOnOpen(this.store.locked() ? 'question-form-guide' : 'question-form-code'),
        {
          injector: this.injector,
        },
      );
    });
    // Thêm / xoá đáp án: focus vào ô chữ của dòng được chỉ (thêm → dòng mới; xoá → dòng kế).
    effect(() => {
      const f = this.store.focusRow();
      if (f === null) return;
      untracked(() =>
        afterNextRender(
          () =>
            this.formEl()
              ?.nativeElement.querySelector<HTMLElement>(`[data-option="${f.index}"]`)
              ?.focus(),
          { injector: this.injector },
        ),
      );
    });
    // Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` hỏi (câu `chung.roiTrang.*`).
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  /** `<select>` Loại: loại chưa áp được (đang chờ xác nhận bỏ đáp án) thì ô về giá trị cũ. */
  protected onType(event: Event): void {
    const select = event.target as HTMLSelectElement;
    if (!this.store.requestType(select.value as QuestionType)) select.value = this.store.kind();
  }

  protected cancelType(): void {
    this.store.cancelType();
  }

  /** [Lưu] về danh sách, focus vào dòng vừa lưu; [Lưu và tạo mới] ở lại, làm trắng form và focus ô Mã. */
  protected save(andNew: boolean): void {
    this.store.save((saved) => {
      if (!andNew) {
        const id = saved.id !== '' ? saved.id : this.id;
        this.leave(id !== null ? { kind: 'row', id } : null);
        return;
      }
      this.store.init(null);
      afterNextRender(() => focusFieldOnOpen('question-form-code'), { injector: this.injector });
    });
  }

  /**
   * [Huỷ]: chưa đổi gì thì về ngay; đã đổi thì hỏi bằng hộp `chung.roiBieuMau.*` (CH-TB-08). Về danh sách thì focus về nút đã mở
   * trang: Thêm của thanh công cụ, hay Sửa của dòng.
   */
  protected cancel(): void {
    if (this.store.saving()) return;
    if (this.store.hasUnsavedChanges()) this.confirmDiscard.set(true);
    else this.leave(this.openerFocus());
  }

  protected discard(): void {
    this.confirmDiscard.set(false);
    this.store.form.markAsPristine();
    this.leave(this.openerFocus());
  }

  private openerFocus(): CatalogReturnFocus {
    return this.id === null ? { kind: 'add' } : { kind: 'edit', id: this.id };
  }

  private leave(focus: CatalogReturnFocus | null): void {
    void this.router.navigate([ROUTE], {
      queryParamsHandling: 'preserve',
      ...(focus !== null ? { state: catalogReturnFocusState(focus) } : {}),
    });
  }
}
