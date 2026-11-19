import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { CoreAvatar } from '../../../../../shared/components/avatar/public-api';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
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
import { StudentActionDialogComponent } from '../../components/student-action-dialog/student-action-dialog.component';
import { StudentInfoComponent } from '../../components/student-info/student-info.component';
import { StudentStatusTagComponent } from '../../components/student-status-tag/student-status-tag.component';
import { STUDENT_PERMISSION } from '../../models/student-permissions';
import { COLUMN_LABEL_KEY, STUDENT_ERROR, type Student } from '../../models/student.model';
import { StudentsService } from '../../services/students.service';
import { StudentActionsStore } from '../../state/student-actions.store';

/**
 * Chi tiết học sinh — `Design/Screens/30-sample-catalog-students.md` M-03: `PageHeader` (quay lại, đường dẫn, họ tên,
 * nhãn trạng thái, hành động), `ObjectPage` MỘT phần — *Thông tin* (`Descriptions`), nên không tab. Hành động: Xoá
 * (`danger`) đứng trước *Sửa…*; mỗi nút chỉ vẽ khi có `sample-catalog.students.delete` / `.update` (ADR-0159 quyết định 7).
 */
@Component({
  selector: 'app-student-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAvatar,
    CoreBusyIndicator,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTooltip,
    StudentActionDialogComponent,
    StudentInfoComponent,
    StudentStatusTagComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StudentActionsStore],
  templateUrl: './student-detail.page.html',
  styleUrl: './student-detail.page.scss',
})
export class StudentDetailPage {
  private readonly service = inject(StudentsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly actions = inject(StudentActionsStore);
  private readonly auth = inject(AuthService);

  protected readonly coUpdate = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.update));
  protected readonly coDelete = computed(() => this.auth.coQuyen(STUDENT_PERMISSION.delete));

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly label = COLUMN_LABEL_KEY;
  protected readonly student = signal<Student | null>(null);
  protected readonly loading = signal(true);
  /** Học sinh không có (đã xoá, dữ liệu mẫu nạp lại, địa chỉ sai) — TB-16, không bao giờ trang trắng (AC-11.8). */
  protected readonly notFound = signal(false);
  /** Lần tải đầu: lớp phủ bận chờ 1000 ms rồi mới hiện (BusyIndicator.md); tải lại sau thao tác giữ dữ liệu cũ. */
  protected readonly firstLoad = computed(() => this.loading() && !this.student());
  protected readonly slowFirstLoad = coreDeferredLoading(this.firstLoad);

  /** "Danh mục" (không liên kết) › "Học sinh" (về danh sách, giữ truy vấn) › họ tên. */
  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const s = this.student();
    if (!s || this.notFound()) return [];
    return [
      { label: this.translate.instant('menu.sample-catalog') as string },
      {
        label: this.translate.instant('sampleCatalog.students.title') as string,
        link: '..',
        queryParamsHandling: 'preserve',
      },
      { label: s.name },
    ];
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.load();
    // Focus lúc mở trang: tiêu đề (spec màn M-03, như màn chi tiết của Core).
    afterNextRender(() => this.header().focusTitle());
  }

  /** Xoá ở đầu trang: mở hộp xác nhận một dòng (TB-05). */
  protected askDelete(): void {
    const s = this.student();
    if (s) this.actions.ask(s);
  }

  /** Xoá xong về danh sách giữ truy vấn (AC-10.5). */
  protected confirmDelete(): void {
    this.actions.confirm(() => {
      void this.router.navigate(['..'], {
        relativeTo: this.route,
        queryParamsHandling: 'preserve',
      });
    });
  }

  /** Sửa… mở form, nhớ nơi mở để lưu xong quay lại đây (AC-09.10). */
  protected edit(): void {
    void this.router.navigate(['edit'], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
      state: { returnTo: 'detail' },
    });
  }

  private load(): void {
    this.loading.set(true);
    this.service
      .get(this.id)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (student) => this.student.set(student),
        error: (err: unknown) => {
          if (err instanceof ApiFailureError && err.body?.error.code === STUDENT_ERROR.notFound) {
            this.notFound.set(true);
          }
        },
      });
  }
}
