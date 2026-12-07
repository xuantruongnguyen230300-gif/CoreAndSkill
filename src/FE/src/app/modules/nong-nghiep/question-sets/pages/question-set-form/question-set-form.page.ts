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
import { type Observable, catchError, of } from 'rxjs';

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
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import type { CoreValueHelpColumn } from '../../../../../shared/components/value-help/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import { PickDialogComponent } from '../../../shared/components/pick-dialog/pick-dialog.component';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { focusFieldOnOpen } from '../../../shared/state/focus-field';
import { SetGeneralFieldsComponent } from '../../components/set-general-fields/set-general-fields.component';
import { SetStructureComponent } from '../../components/set-structure/set-structure.component';
import type { GroupOption, QuestionOption } from '../../models/question-set.model';
import { QuestionSetsService } from '../../services/question-sets.service';
import { QuestionSetFormStore } from '../../state/question-set-form.store';

const ROUTE = nongNghiepRoute('question-sets');
type PickMode = 'none' | 'group' | 'question';

/**
 * Trang Thêm / Sửa bộ câu hỏi — `Design/Screens/75-…`, mục *Form Thêm / Sửa bộ câu hỏi*: `ObjectPage` thanh neo, hai phần
 * (Thông tin chung, Danh sách câu hỏi); thanh chân dính đáy [Huỷ] · [Lưu bộ câu hỏi] (KHÔNG [Lưu và tạo mới] — nguồn không
 * có). Một trang cho `new` và `:id/edit`. Hộp chọn nhóm / câu đọc ngân hàng qua endpoint của bộ (`BCH-BR-09`), chỉ liệt kê
 * nhóm chưa có trong bộ và câu chưa có ở nhóm nào; [Thêm] chỉ đưa vào form, lưu cùng [Lưu]. Bộ đã khoá: `Alert` `warning`
 * đầu trang, cây chỉ đọc. Rời trang khi còn thay đổi: `unsavedChangesGuard` (CH-TB-08).
 */
@Component({
  selector: 'app-question-set-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    PickDialogComponent,
    SetGeneralFieldsComponent,
    SetStructureComponent,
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
    CoreTooltip,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [QuestionSetFormStore],
  templateUrl: './question-set-form.page.html',
})
export class QuestionSetFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly service = inject(QuestionSetsService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly store = inject(QuestionSetFormStore);

  /** `null` khi Thêm (tuyến `new`); `:id` khi Sửa. */
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = ROUTE;
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => [
    {
      label: this.translate.instant('nongNghiep.questionSets.title') as string,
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
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  // ---- hộp chọn nhóm / câu ----
  protected readonly pickMode = signal<PickMode>('none');
  private readonly pickGroupIndex = signal(0);
  private readonly allGroups = signal<readonly GroupOption[]>([]);
  private readonly allQuestions = signal<readonly QuestionOption[]>([]);
  protected readonly pickLoading = signal(false);
  protected readonly allGroupsEmpty = computed(() => this.allGroups().length === 0);
  protected readonly pickFailed = signal(false);
  protected readonly groupItems = computed(() => {
    const have = this.store.pickedGroupIds();
    return this.allGroups().filter((g) => !have.has(g.id));
  });
  protected readonly questionItems = computed(() => {
    const have = this.store.pickedQuestionIds();
    return this.allQuestions().filter((q) => !have.has(q.id));
  });
  protected readonly groupKey = (g: GroupOption): string => g.id;
  protected readonly groupLabel = (g: GroupOption): string => g.name;
  protected readonly questionKey = (q: QuestionOption): string => q.id;
  protected readonly questionLabel = (q: QuestionOption): string => q.code;
  protected readonly groupColumns = computed<readonly CoreValueHelpColumn<GroupOption>[]>(() => [
    {
      id: 'code',
      header: this.t('nongNghiep.questionSets.col.code'),
      value: (g) => g.code,
      rowHeader: true,
    },
    { id: 'name', header: this.t('nongNghiep.questionGroups.column.name'), value: (g) => g.name },
    {
      id: 'description',
      header: this.t('nongNghiep.questionGroups.column.description'),
      value: (g) => g.description,
    },
  ]);
  protected readonly questionColumns = computed<readonly CoreValueHelpColumn<QuestionOption>[]>(
    () => [
      {
        id: 'code',
        header: this.t('nongNghiep.questions.col.code'),
        value: (q) => q.code,
        rowHeader: true,
      },
      {
        id: 'content',
        header: this.t('nongNghiep.questions.col.content'),
        value: (q) => q.content,
      },
      {
        id: 'type',
        header: this.t('nongNghiep.questions.col.type'),
        value: (q) => this.t(`nongNghiep.questions.type.${q.type}`),
      },
    ],
  );

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    // Mở trang: focus vào ô đầu một lần, khi form đã sẵn sàng (Sửa: sau khi bản ghi về).
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(
        () => focusFieldOnOpen(this.store.locked() ? 'set-form-name' : 'set-form-code'),
        { injector: this.injector },
      );
    });
    // Lưu bị chặn vì cấu trúc sai: focus về `Alert` cấu trúc (lỗi ở ô thì `focusOSaiKhiGuiSai` lo).
    effect(() => {
      if (this.store.issues().length === 0) return;
      afterNextRender(
        () =>
          this.formEl()?.nativeElement.querySelector<HTMLElement>('#set-structure-issues')?.focus(),
        { injector: this.injector },
      );
    });
    // Rời trang khi còn ô chưa lưu → `unsavedChangesGuard` hỏi (câu `chung.roiTrang.*`).
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  protected openPickGroups(): void {
    this.pickMode.set('group');
    this.load();
  }

  protected openPickQuestions(groupIndex: number): void {
    this.pickGroupIndex.set(groupIndex);
    this.pickMode.set('question');
    this.load();
  }

  protected closePick(): void {
    this.pickMode.set('none');
  }

  protected onGroupsPicked(picked: readonly GroupOption[]): void {
    this.store.addGroups(picked);
    this.pickMode.set('none');
  }

  protected onQuestionsPicked(picked: readonly QuestionOption[]): void {
    this.store.addQuestions(this.pickGroupIndex(), picked);
    this.pickMode.set('none');
  }

  /** Tải ngân hàng khi mở hộp (một lần cho mỗi loại, thử lại được khi hỏng). */
  protected load(): void {
    const mode = this.pickMode();
    if (mode === 'none') return;
    const have = mode === 'group' ? this.allGroups().length > 0 : this.allQuestions().length > 0;
    if (have) return;
    this.pickLoading.set(true);
    this.pickFailed.set(false);
    const done = (): void => this.pickLoading.set(false);
    if (mode === 'group') {
      this.service
        .groupOptions()
        .pipe(catchError(() => this.failedWith([] as readonly GroupOption[])))
        .subscribe((xs) => {
          this.allGroups.set(xs);
          done();
        });
    } else {
      this.service
        .questionOptions()
        .pipe(catchError(() => this.failedWith([] as readonly QuestionOption[])))
        .subscribe((xs) => {
          this.allQuestions.set(xs);
          done();
        });
    }
  }

  protected save(): void {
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
    this.store.form.markAsPristine();
    this.leave();
  }

  private leave(): void {
    void this.router.navigate([ROUTE], { queryParamsHandling: 'preserve' });
  }

  /** Tải hộp chọn hỏng: bật cờ lỗi và trả danh sách rỗng. */
  private failedWith<T>(empty: T): Observable<T> {
    this.pickFailed.set(true);
    return of(empty);
  }

  private t(key: string): string {
    return this.translate.instant(key) as string;
  }
}
