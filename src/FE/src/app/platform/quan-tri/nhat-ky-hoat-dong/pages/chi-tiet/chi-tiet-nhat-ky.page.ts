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
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { dichLoiBatKy } from '../../../../../core/http/dich-loi';
import { CoreBusyIndicator } from '../../../../../shared/components/busy-indicator/busy-indicator.component';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreGrid } from '../../../../../shared/components/layout/public-api';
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
import { KhoiGiaTriNhatKyComponent } from '../../components/khoi-gia-tri-nhat-ky/khoi-gia-tri-nhat-ky.component';
import { TheThongTinNhatKyComponent } from '../../components/the-thong-tin-nhat-ky/the-thong-tin-nhat-ky.component';
import { sangMucGiaTri } from '../../models/gia-tri-nhat-ky';
import { TIEN_TO_THAO_TAC, nhanHoacMa } from '../../models/nhan-nhat-ky';
import type { ChiTietNhatKy } from '../../models/nhat-ky.model';
import { NhatKyService } from '../../services/nhat-ky.service';

/** Mã lỗi của chi tiết: dòng không có hay thuộc đơn vị khác — một mã cho hai ca (ADR-0161 quyết định 2). */
const MA_KHONG_TIM_THAY = 'CORE.AUDIT_LOG.NOT_FOUND';

/**
 * Design/Screens/13-nhat-ky-hoat-dong.md §Chi tiết. Guard: permissionGuard('core.audit.read'). Chỉ đọc: không hành
 * động nào, không form, không hộp thoại.
 */
@Component({
  selector: 'app-chi-tiet-nhat-ky',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    CoreBusyIndicator,
    CoreButton,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CoreObjectPage,
    CoreObjectPageSection,
    CorePageHeader,
    CoreTooltip,
    KhoiGiaTriNhatKyComponent,
    TheThongTinNhatKyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './chi-tiet-nhat-ky.page.html',
  styleUrl: './chi-tiet-nhat-ky.page.scss',
})
export class ChiTietNhatKyPage {
  private readonly service = inject(NhatKyService);
  private readonly translate = inject(TranslateService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly dangTai = signal(true);
  protected readonly khongTimThay = signal(false);
  /** Tải hỏng (lý do khác không tìm thấy): `than` là câu dịch theo mã, `null` với lớp lỗi xuyên suốt (interceptor đã hiện). */
  protected readonly loiTai = signal<{ readonly than: string | null } | null>(null);
  protected readonly chiTiet = signal<ChiTietNhatKy | null>(null);

  /** Đang tải LẦN ĐẦU — lớp phủ bận ba chấm tự chờ 1000 ms; `aria-busy` đặt ngay. */
  protected readonly dangTaiLanDau = computed(() => this.dangTai() && !this.chiTiet());
  /** Lần tải đầu quá ngưỡng 1000 ms: tiêu đề vào trạng thái `loading` và câu "Đang tải" đọc lên. */
  protected readonly quaNguongTai = coreDeferredLoading(this.dangTaiLanDau);

  /** Thân trang là `EmptyState` (không tìm thấy, lỗi tải) — không dựng `ObjectPage`. */
  protected readonly thayThan = computed(() => this.khongTimThay() || this.loiTai() !== null);

  protected readonly nhanThaoTac = computed(() => {
    const nk = this.chiTiet();
    return nk ? nhanHoacMa(this.translate, TIEN_TO_THAO_TAC, nk.actionCode) : null;
  });

  /** Tiêu đề trang: nhãn thao tác của dòng; chưa có dòng thì tiêu đề tab. */
  protected readonly tieuDe = computed(
    () =>
      (!this.thayThan() ? this.nhanThaoTac() : null) ??
      this.translate.instant('nhatKy.chiTiet.tieuDeTab'),
  );

  /** "Nhật ký hoạt động" › {nhãn thao tác}; mục đầu về danh sách cũ (tuyến cha, kèm truy vấn của danh sách). */
  protected readonly duongDan = computed<CoreBreadcrumbItem[]>(() => {
    const nhan = this.nhanThaoTac();
    return nhan && !this.thayThan()
      ? [
          {
            label: this.translate.instant('nhatKy.tieuDe'),
            link: '..',
            queryParamsHandling: 'preserve',
          },
          { label: nhan },
        ]
      : [];
  });

  protected readonly giaTriTruoc = computed(() => sangMucGiaTri(this.chiTiet()?.beforeValue));
  protected readonly giaTriSau = computed(() => sangMucGiaTri(this.chiTiet()?.afterValue));

  private readonly dauTrang = viewChild.required(CorePageHeader);

  constructor() {
    this.taiChiTiet();
    // Focus lúc mở trang: tiêu đề. `focusTitle` giữ yêu cầu tới lúc tiêu đề thật render.
    afterNextRender(() => this.dauTrang().focusTitle());
  }

  protected taiChiTiet(): void {
    this.dangTai.set(true);
    this.khongTimThay.set(false);
    this.loiTai.set(null);
    this.service
      .chiTiet(this.id)
      .pipe(
        finalize(() => this.dangTai.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (nk) => this.chiTiet.set(nk),
        error: (err: unknown) => {
          const ma = err instanceof ApiFailureError ? err.body?.error.code : undefined;
          if (ma === MA_KHONG_TIM_THAY) {
            this.khongTimThay.set(true);
            return;
          }
          this.loiTai.set({ than: dichLoiBatKy(this.translate, err) });
        },
      });
  }
}
