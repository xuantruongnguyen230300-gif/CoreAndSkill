import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { dichLoiBatKy } from '../../../../core/http/dich-loi';
import type { MenuNode } from '../../../../core/menu/menu.model';
import { MenuStore } from '../../../../core/menu/menu.store';
import { CoreButton } from '../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../shared/components/icon/public-api';
import { type CoreIconName, toMenuIconName } from '../../../../shared/components/icon/public-api';
import { CoreGrid } from '../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../shared/components/page-header/public-api';

/** Mã mục menu của chính trang chủ — lối tắt về chỗ đang đứng là vô nghĩa (Screens/04, sơ đồ bố cục). */
const MA_MUC_TRANG_CHU = 'trang-chu';

/** Một lối tắt: nhãn là KHOÁ dịch (`labelKey` của máy chủ), dịch ở template. */
interface LoiTat {
  readonly id: string;
  readonly nhan: string;
  readonly icon: CoreIconName | null;
  readonly route: string;
}

/** Một nhóm menu có ít nhất một lối tắt: một `Card` mang tiêu đề là nhãn của mục cha. */
interface NhomLoiTat {
  readonly id: string;
  readonly tieuDe: string;
  readonly muc: readonly LoiTat[];
}

/** Trạng thái của cả khối lối tắt — đi theo trạng thái menu của khung (Screens/04 §Trạng thái). */
type TrangThaiLoiTat = 'loading' | 'error' | 'rong' | 'san-sang';

/**
 * Design/Screens/04-trang-chu.md, fe-architecture.md §2.3 — "Core chỉ cấp trang chào tối giản: tên đơn vị, lời chào,
 * lối tắt tới các màn người dùng có quyền; không gọi endpoint riêng, chỉ dùng lại thông tin phiên và menu."
 * Lối tắt dựng từ cây menu trong `MenuStore` — cùng store `core-sidenav` đọc, nên hai vùng đổi trạng thái cùng lúc.
 * Dự án thay bằng bảng tổng hợp của mình qua seam `CORE_HOME` (§2.5, ADR-0057): route trang chủ
 * (`trang-chu.routes.ts`) chỉ nạp trang này khi dự án KHÔNG khai `provideCoreHome`.
 */
@Component({
  selector: 'app-trang-chu',
  standalone: true,
  imports: [
    TranslatePipe,
    RouterLink,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CoreGrid,
    CoreIcon,
    CorePageHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trang-chu.page.html',
  styleUrl: './trang-chu.page.scss',
})
export class TrangChuPage {
  protected readonly auth = inject(AuthService);
  private readonly menu = inject(MenuStore);
  private readonly translate = inject(TranslateService);
  private readonly routes = inject(CORE_ROUTES);

  /** Mục dùng làm lối tắt: có `route`, và không trỏ về chính trang chủ. */
  private readonly laLoiTat = (muc: MenuNode): muc is MenuNode & { readonly route: string } =>
    muc.route !== null && muc.code !== MA_MUC_TRANG_CHU && muc.route !== this.routes.sauDangNhap;

  private sangLoiTat(muc: MenuNode & { readonly route: string }): LoiTat {
    return { id: muc.id, nhan: muc.labelKey, icon: toMenuIconName(muc.icon), route: muc.route };
  }

  /** Mục gốc có route mà không có con nào có route (không là nhóm) — gom vào một `Card` không tiêu đề. Thứ tự là thứ tự máy chủ trả. */
  protected readonly loiTatGoc = computed<readonly LoiTat[]>(() =>
    this.menu
      .items()
      .filter((muc) => !muc.children.some(this.laLoiTat))
      .filter(this.laLoiTat)
      .map((muc) => this.sangLoiTat(muc)),
  );

  /** Mục cha có ít nhất một con có route; mục cha không còn con nào có route thì không vẽ `Card`. */
  protected readonly nhomLoiTat = computed<readonly NhomLoiTat[]>(() =>
    this.menu
      .items()
      .filter((muc) => muc.children.some(this.laLoiTat))
      .map((cha) => ({
        id: cha.id,
        tieuDe: cha.labelKey,
        muc: cha.children.filter(this.laLoiTat).map((con) => this.sangLoiTat(con)),
      }))
      .filter((nhom) => nhom.muc.length > 0),
  );

  protected readonly trangThai = computed<TrangThaiLoiTat>(() => {
    switch (this.menu.state()) {
      case 'loading':
        return 'loading';
      case 'error':
        return 'error';
      case 'empty':
        return 'rong';
      default:
        return this.loiTatGoc().length + this.nhomLoiTat().length === 0 ? 'rong' : 'san-sang';
    }
  });

  /** Câu theo mã của lần tải menu hỏng; `null` với lớp lỗi xuyên suốt — interceptor đã hiện hộp lỗi kèm `traceId`. */
  protected readonly moTaLoi = computed<string | null>(() =>
    this.menu.state() === 'error' ? dichLoiBatKy(this.translate, this.menu.loi()) : null,
  );

  /** Gọi lại ĐÚNG request menu của khung — `core-sidenav` và khối này cùng về `loading`. */
  protected thuLai(): void {
    const id = this.auth.nguoiDung()?.id;
    if (id) {
      this.menu.thuLai(id);
    }
  }
}
