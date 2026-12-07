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

import { AuthService } from '../../../../../../core/auth/auth.service';
import { UnsavedChangesService } from '../../../../../../core/unsaved-changes/unsaved-changes.service';
import { CoreActionBar } from '../../../../../../shared/components/action-bar/public-api';
import { CoreAlert, CoreLiveRegion } from '../../../../../../shared/components/alert/public-api';
import { CoreBusyIndicator } from '../../../../../../shared/components/busy-indicator/public-api';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import { CoreDialogConfirm } from '../../../../../../shared/components/dialog-host/dialog-confirm.component';
import { CoreEmptyState } from '../../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../../shared/components/icon/public-api';
import {
  CoreObjectPage,
  CoreObjectPageSection,
} from '../../../../../../shared/components/object-page/public-api';
import {
  type CoreBreadcrumbItem,
  CorePageHeader,
} from '../../../../../../shared/components/page-header/public-api';
import { coreDeferredLoading } from '../../../../../../shared/components/skeleton/public-api';
import { CoreTag } from '../../../../../../shared/components/tag/public-api';
import { CoreTooltip } from '../../../../../../shared/components/tooltip/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../../shared/forms/focus-o-sai-dau-tien';
import { AttachmentLinksComponent } from '../../../components/attachment-links/attachment-links.component';
import { FileAttachmentsComponent } from '../../../components/file-attachments/file-attachments.component';
import { nongNghiepPermission, nongNghiepRoute } from '../../../models/nong-nghiep-resources';
import { DocumentFilesService } from '../../../services/document-files.service';
import { StockDocLinesComponent } from '../../components/stock-doc-lines.component';
import { StockDocHeaderComponent } from '../../components/stock-doc-header.component';
import { StockPostDialogComponent } from '../../components/stock-post-dialog.component';
import { STOCK_DOC_SCREEN } from '../../models/stock-doc-screen.model';
import { STOCK_FIELD_ID, StockDocFormStore } from '../../state/stock-doc-form.store';
import { StockPostStore } from '../../state/stock-post.store';
import { stockStatusTag } from '../../state/stock-tags';

/**
 * Trang Thêm / Sửa chứng từ kho — khuôn `Design/Screens/61-…` CT2, CT5, CT6, bảng CT12; dùng cho phiếu nhập, xuất, điều chuyển. Một
 * trang cho cả hai (`new`, `:id/edit`): `ObjectPage` thanh neo, hai phần (Thông tin chung, Danh sách hàng) và thanh chân
 * [Huỷ] · [Ghi sổ…] (chỉ khi có quyền Ghi sổ) · [Lưu]. Số phiếu "Tự sinh khi lưu" (CT5). Lưu xong đi tới trang xem, kèm toast nói rõ
 * tồn chưa đổi. [Ghi sổ…] kiểm form như [Lưu] rồi mở hộp xác nhận; Lưu rồi Ghi sổ tuần tự, chỉ báo xong khi cả hai xong.
 * Phiếu không còn sửa được chuyển về trang xem (CT2). Khối Tệp đính kèm nằm giữa hai phần (khuôn CT2): tải lên lúc bấm Lưu theo thẻ
 * `document-attachments.md` §2 — điều chuyển nông sản không có khối này.
 */
@Component({
  selector: 'app-stock-doc-form',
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
    AttachmentLinksComponent,
    FileAttachmentsComponent,
    StockDocHeaderComponent,
    StockDocLinesComponent,
    StockPostDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StockDocFormStore, StockPostStore],
  templateUrl: './stock-doc-form.page.html',
  styleUrl: './stock-doc-form.page.scss',
})
export class StockDocFormPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly auth = inject(AuthService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly files = inject(DocumentFilesService);
  protected readonly screen = inject(STOCK_DOC_SCREEN);
  protected readonly store = inject(StockDocFormStore);
  protected readonly post = inject(StockPostStore);

  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly listRoute = nongNghiepRoute(this.screen.resource);
  protected readonly ids = STOCK_FIELD_ID;
  /** Điều chuyển nông sản chưa đủ điều kiện lập (NS7): không [Điều chuyển…], và mở `/new` thì về danh sách kèm dải. */
  protected readonly transferBlocked = computed(
    () =>
      this.screen.itemKind === 'produce' &&
      this.screen.kind === 'transfer' &&
      this.store.availability()?.available === false,
  );
  protected readonly canPost = computed(
    () =>
      !this.transferBlocked() &&
      this.auth.coQuyen(
        nongNghiepPermission(this.screen.resource, this.screen.postPermission ?? 'post'),
      ),
  );
  protected readonly backLink = computed(() =>
    this.id !== null ? [this.listRoute, this.id] : [this.listRoute],
  );
  protected readonly statusTag = stockStatusTag('draft', this.screen.postedLabelKey);
  protected readonly quaNguongTai = coreDeferredLoading(this.store.loading);
  protected readonly ready = computed(
    () => !this.store.loading() && !this.store.notFound() && this.store.loadError() === null,
  );
  protected readonly confirmDiscard = signal(false);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const own = this.store.editing();
    return [
      {
        label: this.t(`nongNghiep.${this.screen.i18n}.title`),
        link: this.listRoute,
        queryParamsHandling: 'preserve',
      },
      { label: own ? own.docNo : this.t('nongNghiep.chung.chungTu.themMoi') },
    ];
  });

  constructor() {
    this.store.init(this.id);
    focusOSaiKhiGuiSai(this.store.failedSubmits, () => this.formEl()?.nativeElement);
    let focused = false;
    effect(() => {
      if (!this.ready() || focused) return;
      focused = true;
      afterNextRender(() => document.getElementById(STOCK_FIELD_ID.docDate)?.focus(), {
        injector: this.injector,
      });
    });
    effect(() => {
      if (this.transferBlocked() && this.id === null) {
        void this.router.navigate([this.listRoute], {
          replaceUrl: true,
          queryParamsHandling: 'preserve',
        });
      }
    });
    // Phiếu đã ghi sổ hay hệ thống sinh: về trang xem kèm lời "chỉ xem" (CT2).
    effect(() => {
      if (this.store.notEditable() && this.id !== null) {
        void this.router.navigate([this.listRoute, this.id], {
          replaceUrl: true,
          queryParamsHandling: 'preserve',
          state: { lockedNotice: true },
        });
      }
    });
    const hasUnsavedChanges = (): boolean => this.store.hasUnsavedChanges();
    this.unsavedChanges.dangKy(hasUnsavedChanges);
    this.destroyRef.onDestroy(() => this.unsavedChanges.huyDangKy(hasUnsavedChanges));
  }

  /** Tải một tệp đã có ở máy chủ về máy (chỉ ở bản chỉ xem, ví dụ tồn đầu kỳ do kết chuyển sinh). */
  protected download(id: string): void {
    this.files.download(id);
  }

  protected save(): void {
    this.store.save((saved) => this.toDetail(saved.id !== '' ? saved.id : this.id));
  }

  /** [Ghi sổ…]: kiểm form như [Lưu]; hợp lệ thì hỏi, rồi Lưu và Ghi sổ tuần tự (CT6). */
  protected openPost(): void {
    if (!this.store.validate()) return;
    const docNo = this.store.editing()?.docNo ?? '';
    const count = this.store.lines.length;
    const params = { soPhieu: docNo, docNo, soDong: count, count };
    const t = (key: string, p: object = params): string => this.translate.instant(key, p) as string;
    this.post.ask({
      title: docNo !== '' ? t(this.screen.post.title) : t(`${this.screen.post.title}New`),
      message: t(this.screen.post.message),
      confirmLabel: t(this.screen.post.confirm),
      blockedTitle: docNo !== '' ? t('nongNghiep.chung.chungTu.ghiSo.biChan') : t('nongNghiep.chung.chungTu.ghiSo.biChanMoi'),
      run: () => this.store.saveAndPost(),
      success: (r) =>
        t(this.screen.post.toast, {
          soPhieu: r.docNo,
          docNo: r.docNo,
          soDong: r.lineCount,
          count: r.lineCount,
        }),
      done: (r) => this.toDetail(r.id),
      handleFailure: (err) => this.store.handleSaveFailure(err),
      afterBlocked: () => this.toDetail(this.store.savedId ?? this.id),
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
    void this.router.navigate(id === null ? [this.listRoute] : [this.listRoute, id], {
      queryParamsHandling: 'preserve',
    });
  }

  private leave(): void {
    void this.router.navigate(this.backLink(), { queryParamsHandling: 'preserve' });
  }

  private t(key: string): string {
    return this.translate.instant(key) as string;
  }
}
