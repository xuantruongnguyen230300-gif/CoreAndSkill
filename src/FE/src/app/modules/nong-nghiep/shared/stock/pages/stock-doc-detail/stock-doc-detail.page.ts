import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { type Observable, catchError, of } from 'rxjs';

import { AuthService } from '../../../../../../core/auth/auth.service';
import { CoreActionBar } from '../../../../../../shared/components/action-bar/public-api';
import { CoreAlert } from '../../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../../shared/components/descriptions/public-api';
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
import {
  DisplayDatePipe,
  DisplayTextPipe,
} from '../../../../../../shared/pipes/format/format-pipes';
import { AttachmentLinksComponent } from '../../../components/attachment-links/attachment-links.component';
import { ConfirmActionDialogComponent } from '../../../components/confirm-action-dialog/confirm-action-dialog.component';
import type { LookupItem } from '../../../models/lookup.model';
import type { TransferAvailability } from '../../models/stock.model';
import { nongNghiepPermission, nongNghiepRoute } from '../../../models/nong-nghiep-resources';
import { attachmentRuleOf } from '../../../models/document-attachment.model';
import { DocumentFilesService } from '../../../services/document-files.service';
import { LookupOptionsService } from '../../../services/lookup-options.service';
import { ConfirmActionStore } from '../../../state/confirm-action.store';
import { ReasonDialogStore } from '../../../state/reason-dialog.store';
import { ReasonDialogComponent } from '../../../components/reason-dialog/reason-dialog.component';
import { RecordDetailStore } from '../../../state/record-detail.store';
import { StockDocLinesViewComponent } from '../../components/stock-doc-lines-view.component';
import { StockPostDialogComponent } from '../../components/stock-post-dialog.component';
import {
  STOCK_ERROR,
  STOCK_CONFIG_OFF,
  type StockConfig,
  type StockDocument,
} from '../../models/stock.model';
import { STOCK_DOC_SCREEN, sourceRoute } from '../../models/stock-doc-screen.model';
import { StockDocumentService } from '../../services/stock-document.service';
import { StockLookupService } from '../../services/stock-lookup.service';
import { StockPostStore } from '../../state/stock-post.store';
import { StockReceiveStore } from '../../state/stock-receive.store';
import { stockStatusTag } from '../../state/stock-tags';

/** Chi tiết một chứng từ kho (khuôn `61-…` CT3). Cấp ở `providers` của trang (ADR-0049). */
@Injectable()
export class StockDocDetailStore extends RecordDetailStore<StockDocument> {
  private readonly service = inject(StockDocumentService);
  protected readonly notFoundCode = STOCK_ERROR.docNotFound;

  protected fetch(id: string): Observable<StockDocument> {
    return this.service.get(id);
  }
}

/**
 * Trang xem chứng từ kho — `Design/Screens/61-…` CT3, CT7, CT8: `ObjectPage` thanh neo, chỉ đọc (`Descriptions`, bảng dòng chỉ đọc,
 * thông tin hệ thống). Thanh chân CHỈ khi phiếu Khởi tạo do người dùng lập: [Xoá] · [Sửa…] · [Ghi sổ…] (primary), mỗi nút cần cả
 * quyền lẫn đúng trạng thái. Phiếu Đã ghi sổ hay hệ thống sinh không có thanh chân; dải `info` nêu lý do khoá và liên kết sang
 * chứng từ gốc. Phiếu điều chuyển đã thực hiện có khối "Chứng từ sinh ra" (hai liên kết).
 */
@Component({
  selector: 'app-stock-doc-detail',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreActionBar,
    CoreAlert,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreEmptyState,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTag,
    DisplayDatePipe,
    DisplayTextPipe,
    AttachmentLinksComponent,
    ConfirmActionDialogComponent,
    ReasonDialogComponent,
    StockDocLinesViewComponent,
    StockPostDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StockDocDetailStore, ConfirmActionStore, StockPostStore, ReasonDialogStore, StockReceiveStore],
  templateUrl: './stock-doc-detail.page.html',
})
export class StockDocDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly service = inject(StockDocumentService);
  private readonly lookup = inject(StockLookupService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly files = inject(DocumentFilesService);
  protected readonly screen = inject(STOCK_DOC_SCREEN);
  protected readonly detail = inject(StockDocDetailStore);
  protected readonly confirm = inject(ConfirmActionStore);
  protected readonly post = inject(StockPostStore);
  protected readonly receive = inject(StockReceiveStore);
  protected readonly produce = this.screen.itemKind === 'produce';
  /** Loại phiếu có tệp đính kèm (thẻ `document-attachments.md` §1 — mọi loại phiếu kho, gồm điều chuyển nông sản). */
  protected readonly hasAttachments = attachmentRuleOf(this.screen.resource) !== null;
  protected readonly stockKind = this.screen.itemKind ?? 'material';

  protected readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  protected readonly listRoute = nongNghiepRoute(this.screen.resource);
  protected readonly quaNguongTai = coreDeferredLoading(this.detail.firstLoad);
  /** Form Sửa chuyển về đây khi phiếu không còn sửa được: nêu lý do khoá (CT2). */
  protected readonly lockedNotice =
    (
      (this.router.getCurrentNavigation()?.extras.state ?? history.state) as {
        lockedNotice?: boolean;
      } | null
    )?.lockedNotice === true;

  protected readonly config = signal<StockConfig>(STOCK_CONFIG_OFF);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  protected readonly seasonName = computed(() => {
    const list = this.seasons();
    return (id: string | null): string => (id ? (list.find((s) => s.id === id)?.name ?? '') : '');
  });

  private readonly can = (action: 'update' | 'delete' | 'post'): boolean =>
    this.auth.coQuyen(
      nongNghiepPermission(
        this.screen.resource,
        action === 'post' ? (this.screen.postPermission ?? 'post') : action,
      ),
    );
  /** Phiếu Khởi tạo do người dùng lập: có thanh chân (CT3). */
  protected readonly editable = computed(() => {
    const d = this.detail.item();
    return d !== null && d.status === 'draft' && !d.isSystemGenerated;
  });
  protected readonly canDelete = computed(() => this.editable() && this.can('delete'));
  protected readonly canEdit = computed(() => this.editable() && this.can('update'));
  protected readonly canPost = computed(
    () => this.editable() && this.can('post') && this.availability()?.available !== false,
  );
  /** Duyệt, Từ chối nhận: quyền `receive-approve` VÀ người phụ trách kho nhận (cờ của máy chủ) VÀ phiếu Chờ duyệt kho nhận (NS6). */
  protected readonly canApprove = computed(() => {
    const d = this.detail.item();
    return (
      this.screen.receiveApproval === true &&
      d !== null &&
      d.status === 'pendingReceipt' &&
      d.isReceiveResponsible &&
      this.auth.coQuyen(nongNghiepPermission(this.screen.resource, 'receive-approve'))
    );
  });
  /** Điều chuyển nông sản: [Điều chuyển…] chỉ khi đủ điều kiện lập (NS7). */
  protected readonly availability = signal<TransferAvailability | null>(null);
  protected readonly hasFooter = computed(
    () => this.canDelete() || this.canEdit() || this.canPost() || this.canApprove(),
  );

  /** Phiếu nhập điều chuyển sinh kèm (điều chuyển nông sản): trạng thái nhận hàng và liên kết đi duyệt (spec màn 72). */
  protected readonly receiptDoc = computed(
    () => this.detail.item()?.generatedDocuments.find((g) => g.docType === 'RECEIPT') ?? null,
  );
  protected readonly receiveStatus = computed(() => {
    const d = this.detail.item();
    const r = this.receiptDoc();
    if (!this.produce || this.screen.kind !== 'transfer' || d?.status !== 'posted' || r === null) {
      return null;
    }
    const key = (s: string): string => `nongNghiep.${this.screen.i18n}.view.${s}`;
    if (r.status === 'PENDING_RECEIPT') {
      return { tone: 'warning' as const, labelKey: key('inTransit'), noteKey: key('notCounted') };
    }
    if (r.status === 'REJECTED') {
      return { tone: 'danger' as const, labelKey: key('returned'), noteKey: null };
    }
    return { tone: 'success' as const, labelKey: key('received'), noteKey: null };
  });
  protected readonly canGoApprove = computed(
    () =>
      this.receiveStatus()?.tone === 'warning' &&
      this.auth.coQuyen(nongNghiepPermission('produce-receipts', 'receive-approve')),
  );
  /** Phiếu nhập bị từ chối: liên kết tới phiếu nhập hoàn hàng (chứng từ ngược). */
  protected readonly reverseDoc = computed(() => {
    const d = this.detail.item();
    return d?.status === 'rejected'
      ? (d.generatedDocuments.find((g) => g.docType === 'RECEIPT') ?? null)
      : null;
  });

  protected readonly statusTag = computed(() =>
    stockStatusTag(this.detail.item()?.status ?? 'draft', this.screen.postedLabelKey),
  );
  protected readonly typeLabelKey = computed(() => {
    const d = this.detail.item();
    return this.screen.businessTypes.find((t) => t.wire === d?.businessType)?.labelKey ?? null;
  });
  protected readonly sourceLink = computed(() => {
    const d = this.detail.item();
    return d !== null && (d.isSystemGenerated || d.originType === 'PURCHASE_ORDER')
      ? sourceRoute(d, this.stockKind)
      : null;
  });
  protected readonly sourceName = computed(() => {
    const d = this.detail.item();
    if (d === null) return '';
    if (d.sourceDocNo) return d.sourceDocNo;
    const key = `nongNghiep.chung.chungTu.nguon.${d.originType ?? ''}`;
    const text = this.translate.instant(key) as string;
    return text === key ? '' : text;
  });

  protected generatedTitleKey(): string {
    const kind = this.screen.kind;
    if (kind === 'transfer') return `nongNghiep.${this.screen.i18n}.detail.generated`;
    if (kind === 'opening') return `nongNghiep.${this.screen.i18n}.detail.generated`;
    return 'nongNghiep.chung.chungTu.section.sinhRa';
  }

  protected readonly breadcrumb = computed<CoreBreadcrumbItem[]>(() => {
    const d = this.detail.item();
    return d
      ? [
          {
            label: this.translate.instant(`nongNghiep.${this.screen.i18n}.title`) as string,
            link: this.listRoute,
            queryParamsHandling: 'preserve',
          },
          { label: d.docNo },
        ]
      : [];
  });

  private readonly header = viewChild.required(CorePageHeader);

  constructor() {
    this.detail.load(this.id);
    if (this.produce && this.screen.kind === 'transfer') {
      this.lookup
        .transferAvailability()
        .pipe(catchError(() => of(null)))
        .subscribe((a) => this.availability.set(a));
    }
    this.lookup
      .config(this.stockKind)
      .pipe(catchError(() => of(STOCK_CONFIG_OFF)))
      .subscribe((c) => {
        this.config.set(c);
        if (c.trackBySeason) {
          this.lookups
            .items('seasons')
            .pipe(catchError(() => of([] as readonly LookupItem[])))
            .subscribe((s) => this.seasons.set(s));
        }
      });
    afterNextRender(() => this.header().focusTitle());
  }

  /** Liên kết tới chứng từ sinh kèm (điều chuyển → phiếu xuất, phiếu nhập). */
  protected generatedLink(docType: string, id: string): readonly string[] {
    const p = this.produce ? 'produce' : 'material';
    return [nongNghiepRoute(docType === 'RECEIPT' ? `${p}-receipts` : `${p}-issues`) , id];
  }

  /** Bấm tên tệp: tải về máy qua `HttpClient` (thẻ §6), không mở thẳng URL API. */
  protected download(id: string): void {
    this.files.download(id);
  }

  protected approve(d: StockDocument): void {
    this.receive.approve(d, this.reload);
  }

  protected rejectDoc(d: StockDocument): void {
    this.receive.reject(d, this.reload);
  }

  protected sourceParty(d: StockDocument): string | null {
    return d.sourceParty === null
      ? null
      : `nongNghiep.${this.screen.i18n}.source.${d.sourceParty === 'AGENT' ? 'agent' : d.sourceParty === 'LINKED_HOUSEHOLD' ? 'household' : 'supplier'}`;
  }

  protected openDelete(d: StockDocument): void {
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
        code: STOCK_ERROR.alreadyPosted,
        message: this.translate.instant('nongNghiep.chung.chungTu.loi.daKhoa') as string,
      },
      notFoundCode: STOCK_ERROR.docNotFound,
    });
  }

  /** [Ghi sổ…] / [Điều chuyển…]: hộp nêu hậu quả cụ thể; xong thì tải lại trang ở trạng thái đã ghi sổ. */
  protected openPost(d: StockDocument): void {
    const params = { soPhieu: d.docNo, docNo: d.docNo, soDong: d.lineCount, count: d.lineCount };
    const t = (key: string, p: object = params): string => this.translate.instant(key, p) as string;
    this.post.ask({
      title: t(this.screen.post.title),
      message: t(this.screen.post.message),
      confirmLabel: t(this.screen.post.confirm),
      blockedTitle: t('nongNghiep.chung.chungTu.ghiSo.biChan'),
      run: () => this.service.post(d.id),
      success: (r) =>
        t(this.screen.post.toast, {
          soPhieu: r.docNo,
          docNo: r.docNo,
          soDong: r.lineCount,
          count: r.lineCount,
        }),
      done: () => this.detail.retry(),
      afterBlocked: () => this.detail.retry(),
    });
  }

  protected readonly reload = (): void => this.detail.retry();
}
