import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import type { Observable } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { CoreActionBar } from '../../../../../shared/components/action-bar/public-api';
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
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { AttachmentLinksComponent } from '../../../shared/components/attachment-links/attachment-links.component';
import { ConfirmActionDialogComponent } from '../../../shared/components/confirm-action-dialog/confirm-action-dialog.component';
import { dateText } from '../../../shared/models/date-text';
import { nongNghiepPermission, nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { DocumentFilesService } from '../../../shared/services/document-files.service';
import { type StatusTag, STOCKTAKE_STATUS_TAGS } from '../../../shared/models/status-tags';
import { STOCKTAKE_SCREEN } from '../../models/stocktake-screen.model';
import { ConfirmActionStore } from '../../../shared/state/confirm-action.store';
import { RecordDetailStore } from '../../../shared/state/record-detail.store';
import { unitLabel } from '../../../shared/state/summary-text';
import { StockPostDialogComponent } from '../../../shared/stock/components/stock-post-dialog.component';
import { StockPostStore } from '../../../shared/stock/state/stock-post.store';
import { gradePath } from '../../../shared/stock/services/stock-lookup.service';
import { STOCKTAKE_ERROR, type Stocktake, type StocktakeLine } from '../../models/stocktake.model';
import { StocktakesService } from '../../services/stocktakes.service';


/** Chi tiết một đợt kiểm kê. Cấp ở `providers` của trang (ADR-0049). */
@Injectable()
export class StocktakeDetailStore extends RecordDetailStore<Stocktake> {
  private readonly service = inject(StocktakesService);
  protected readonly screen = inject(STOCKTAKE_SCREEN);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  protected readonly notFoundCode = STOCKTAKE_ERROR.notFound;

  protected fetch(id: string): Observable<Stocktake> {
    return this.service.get(id);
  }
}

/**
 * Trang xem đợt kiểm kê — `Design/Screens/64-…` mục 4 và khuôn CT3: `Descriptions` + bảng dòng chỉ đọc (cột chênh lệch, lý do) + khối
 * *Chứng từ sinh ra* (phiếu xuất, nhập kiểm kê do hệ thống sinh) + thông tin hệ thống. Thanh chân CHỈ khi đợt Đang kiểm kê:
 * [Xoá] · [Sửa…] · [Cân bằng…] (primary, quyền Ghi sổ); đợt Đã cân bằng không thanh chân (`VTKK-AC-02.5`).
 */
@Component({
  selector: 'app-stocktake-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    ConfirmActionDialogComponent,
    StockPostDialogComponent,
    CoreActionBar,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTable,
    CoreTableScroll,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
    AttachmentLinksComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StocktakeDetailStore, ConfirmActionStore, StockPostStore],
  templateUrl: './stocktake-detail.page.html',
})
export class StocktakeDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly service = inject(StocktakesService);
  private readonly files = inject(DocumentFilesService);
  protected readonly screen = inject(STOCKTAKE_SCREEN);
  protected readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  protected readonly detail = inject(StocktakeDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly post = inject(StockPostStore);

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = nongNghiepRoute(this.screen.resource);
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  protected readonly produce = this.screen.itemKind === 'produce';

  /** Bấm tên tệp: tải về máy qua `HttpClient` (thẻ `document-attachments.md` §6), không mở thẳng URL API. */
  protected download(id: string): void {
    this.files.download(id);
  }

  protected statusTag(status: 'counting' | 'balanced'): StatusTag {
    return { tone: STOCKTAKE_STATUS_TAGS[status].tone, labelKey: this.k(`status.${status}`) };
  }

  /** Đường dẫn đầy đủ của phân loại: "Loại 1 › Hạng A". */
  protected grade(line: StocktakeLine): string {
    return line.gradeName ? gradePath(line.gradeParentName, line.gradeName) : '';
  }

  private readonly can = (action: 'update' | 'delete' | 'post'): boolean =>
    this.auth.coQuyen(nongNghiepPermission(this.screen.resource, action));
  private readonly counting = computed(() => this.detail.item()?.status === 'counting');
  protected readonly canDelete = computed(() => this.counting() && this.can('delete'));
  protected readonly canEdit = computed(() => this.counting() && this.can('update'));
  protected readonly canBalance = computed(() => this.counting() && this.can('post'));
  protected readonly hasFooter = computed(
    () => this.canDelete() || this.canEdit() || this.canBalance(),
  );

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const d = this.detail.item();
    return d
      ? [
          {
            label: this.translate.instant(this.k('title')) as string,
            link: this.listRoute,
            queryParamsHandling: 'preserve',
          },
          { label: d.docNo },
        ]
      : [];
  });

  private readonly header = viewChild.required(CorePageHeader);
  protected readonly reload = (): void => this.detail.retry();

  constructor() {
    this.detail.load(this.id);
    afterNextRender(() => this.header().focusTitle());
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  protected unit(code: string): string {
    return unitLabel(this.translate, code);
  }

  /** Chữ chênh lệch có dấu: "Thừa 5" / "Thiếu 3". */
  protected diffText(line: StocktakeLine): string {
    if (line.difference === 0) return '';
    return this.translate.instant(
      line.difference > 0
        ? this.k('form.diff.over')
        : this.k('form.diff.under'),
      { n: Math.abs(line.difference) },
    ) as string;
  }

  protected generatedLink(docType: string, id: string): readonly string[] {
    return [nongNghiepRoute(docType === 'RECEIPT' ? 'material-receipts' : 'material-issues'), id];
  }

  protected openDelete(d: Stocktake): void {
    const t = (key: string): string =>
      this.translate.instant(key, { soPhieu: d.docNo, docNo: d.docNo }) as string;
    this.confirm.ask({
      severity: 'danger',
      title: t('nongNghiep.chung.chungTu.xoa.tieuDe'),
      message: t('nongNghiep.chung.chungTu.xoa.moTa'),
      confirmLabel: t('nongNghiep.chung.hanhDong.xoa'),
      run: () => this.service.delete(d.id),
      success: t('nongNghiep.chung.chungTu.toast.daXoa'),
      done: () => void this.router.navigate([this.listRoute], { queryParamsHandling: 'preserve' }),
      blocked: {
        code: STOCKTAKE_ERROR.alreadyBalanced,
        message: t('nongNghiep.chung.chungTu.loi.daKhoa'),
      },
      notFoundCode: STOCKTAKE_ERROR.notFound,
    });
  }

  /** [Cân bằng…]: hộp nêu hậu quả; xong thì tải lại trang ở trạng thái Đã cân bằng (VTKK-AC-02.1). */
  protected openBalance(d: Stocktake): void {
    const under = d.lines.filter((l) => l.actualQuantity < l.bookQuantity).length;
    const over = d.lines.filter((l) => l.actualQuantity > l.bookQuantity).length;
    const params = { kho: d.warehouseName, under, over, docNo: d.docNo };
    const t = (key: string, p: object = params): string => this.translate.instant(key, p) as string;
    this.post.ask({
      title: t(this.k('balance.title')),
      message: t(this.k('balance.message')),
      confirmLabel: t(this.k('balance.confirm')),
      blockedTitle: t(this.k('balance.blocked')),
      blockedCodes: [
        STOCKTAKE_ERROR.staleBook,
        STOCKTAKE_ERROR.alreadyBalanced,
        STOCKTAKE_ERROR.reasonRequired,
      ],
      run: () => this.service.balance(d.id, d.docNo),
      success: () => t(this.k('toast.balanced')),
      done: () => this.detail.retry(),
      afterBlocked: () => this.detail.retry(),
    });
  }
}
