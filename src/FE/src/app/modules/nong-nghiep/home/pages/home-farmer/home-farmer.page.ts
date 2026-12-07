import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  output,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../../core/auth/auth.service';
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { CoreAlert } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreCard } from '../../../../../shared/components/card/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreInline } from '../../../../../shared/components/layout/public-api';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { FORMAT_DEFAULTS } from '../../../../../shared/pipes/format/format-pipes';
import {
  nongNghiepPermission,
  nongNghiepRoute,
} from '../../../shared/models/nong-nghiep-resources';
import { HomeAssessBlockComponent } from '../../components/home-assess-block/home-assess-block.component';
import { HomeStatCardsComponent } from '../../components/home-stat-cards/home-stat-cards.component';
import { HomeTodoBlockComponent } from '../../components/home-todo-block/home-todo-block.component';
import { HomeFarmerStore } from '../../state/home-farmer.store';
import { type HomeStatContext, buildFarmerStats } from '../../state/home-stats';

const PROFILE_ROUTE = nongNghiepRoute('households');
const DIARY_ROUTE = nongNghiepRoute('disease-diaries');
const SPAN_STAT = { base: 12, sm: 6, lg: 3 } as const;

/**
 * Trang của tài khoản Nông hộ — `Design/Screens/79-nong-nghiep-trang-chu-nong-nghiep.md`, mục *Trang chủ của tài khoản Nông
 * hộ*: các thẻ số của đúng hộ mình, bảng *Việc cần làm của tôi*, lối tắt, và *Kết quả kiểm tra gần nhất* khi vai trò có quyền Xem
 * kết quả đánh giá. KHÔNG biểu đồ. Một lời đọc `home/farmer` (`HomeFarmerStore`); khối thiếu quyền Xem nguồn là `null` nên
 * không được vẽ; không khối nào vẽ được thì trang chào của Core. Hồ sơ không đọc được thì `EmptyState` lỗi thay cả trang (không
 * biết hộ nào thì không vẽ số của hộ). Phiên không còn liên kết hộ nào (`data: null`) thì phát `unlinked` — nơi chọn trang đổi
 * sang dashboard của đơn vị (CH-BR-13: gỡ liên kết không khoá vai trò).
 */
@Component({
  selector: 'app-nong-nghiep-home-farmer',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreCard,
    CoreEmptyState,
    CoreIcon,
    CoreInline,
    CorePageHeader,
    HomeAssessBlockComponent,
    HomeStatCardsComponent,
    HomeTodoBlockComponent,
    TrangChuPage,
  ],
  providers: [HomeFarmerStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-farmer.page.html',
  styleUrl: './home-farmer.page.scss',
})
export class HomeFarmerPage {
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly defaults = inject(FORMAT_DEFAULTS);
  protected readonly store = inject(HomeFarmerStore);

  /** Phiên không còn liên kết nông hộ nào: nơi chọn trang dựng dashboard của đơn vị. */
  readonly unlinked = output<void>();

  protected readonly spanStat = SPAN_STAT;
  protected readonly profileRoute = PROFILE_ROUTE;
  protected readonly diaryRoute = DIARY_ROUTE;

  private readonly banDich = toSignal(this.translate.stream('nongNghiep.trangChu.title'));

  private readonly ctx = computed<HomeStatContext>(() => {
    this.banDich();
    return {
      t: (key, params) => this.translate.instant(key, params) as string,
      defaults: this.defaults,
    };
  });

  protected readonly home = computed(() =>
    this.store.view() === 'ready' ? this.store.data() : null,
  );
  protected readonly stats = computed(() => {
    const f = this.home();
    return f === null ? [] : buildFarmerStats(f, this.ctx());
  });
  protected readonly todo = computed(() => this.home()?.todoList ?? null);
  /** `null` là trường hợp thường: vai trò *Nông hộ* gợi ý không có quyền Xem kết quả đánh giá (TC-AC-03.4). */
  protected readonly assessments = computed(() => this.home()?.recentAssessments ?? null);

  /** Lối tắt chỉ vẽ khi người xem có quyền Xem tài nguyên đích; không cái nào có quyền thì không vẽ cả khối. */
  protected readonly canProfile = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('households', 'read')),
  );
  protected readonly canDiary = computed(() =>
    this.auth.coQuyen(nongNghiepPermission('disease-diaries', 'read')),
  );

  /** Mô tả đầu trang: tên nông hộ · nhóm sản xuất (hay "Chưa thuộc nhóm nào" khi đã bị loại khỏi nhóm — TC-AC-03.5). */
  protected readonly description = computed(() => {
    const f = this.home();
    if (f === null) return null;
    this.banDich();
    const scope = this.translate.instant('nongNghiep.trangChu.farmer.scope', {
      household: f.household.name,
    }) as string;
    const group =
      f.household.productionGroupName ??
      (this.translate.instant('nongNghiep.trangChu.farmer.noGroup') as string);
    return `${scope} · ${group}`;
  });

  protected readonly nothingToShow = computed(
    () =>
      this.home() !== null &&
      this.stats().length === 0 &&
      this.todo() === null &&
      this.assessments() === null &&
      !this.canProfile() &&
      !this.canDiary(),
  );

  constructor() {
    this.store.load();
    effect(() => {
      if (this.store.view() === 'ready' && this.store.data() === null) {
        untracked(() => this.unlinked.emit());
      }
    });
  }
}
