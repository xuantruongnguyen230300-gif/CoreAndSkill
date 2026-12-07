import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreCard } from '../../../../../shared/components/card/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import type { CoreIconName } from '../../../../../shared/components/icon/public-api';
import { CoreGrid, CoreSpan } from '../../../../../shared/components/layout/public-api';
import {
  CoreTimeline,
  CoreTimelineItem,
} from '../../../../../shared/components/timeline/public-api';
import { DisplayDatePipe, DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import { standardLabelKey } from '../../../shared/models/production-standards';
import type { Season, SeasonStatus } from '../../models/season.model';

/** Liên kết của thẻ *Liên quan* — chỉ những mục người xem có quyền Xem tài nguyên đích và đã có đích (kế hoạch chỉ có sau khi khởi chạy). */
export interface SeasonRelatedLinks {
  readonly productionPlan: readonly string[] | null;
  readonly costPlan: readonly string[] | null;
}

const HISTORY_ICON: Readonly<Record<SeasonStatus, CoreIconName>> = {
  created: 'add',
  running: 'media-play',
  completed: 'status-completed',
  cancelled: 'sys-cancel',
};
/** Khoá dịch của từng mục lịch sử (spec màn 55: `history.created · .launched · .completed · .cancelled`). */
const HISTORY_KEY: Readonly<Record<SeasonStatus, string>> = {
  created: 'created',
  running: 'launched',
  completed: 'completed',
  cancelled: 'cancelled',
};

/**
 * Tab *Tổng quan* của chi tiết mùa vụ (spec màn 55): năm thẻ — Thông tin chung, Quy trình và tiêu chuẩn, Thời gian mùa vụ, Lịch
 * sử trạng thái, Liên quan — cộng nhóm *Thông tin hệ thống*. Component dumb: nhận mùa vụ và các liên kết đã quyết theo quyền;
 * không gọi máy chủ. Nhãn dùng lại `form.field.*` (không khoá nhãn thứ hai).
 */
@Component({
  selector: 'app-season-overview',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreCard,
    CoreDescription,
    CoreDescriptions,
    CoreGrid,
    CoreSpan,
    CoreTimeline,
    CoreTimelineItem,
    DisplayDatePipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-overview.component.html',
  styleUrl: './season-overview.component.scss',
})
export class SeasonOverviewComponent {
  readonly season = input.required<Season>();
  /** Liên kết tới màn hình quy trình (chỉ khi có quyền Xem quy trình). */
  readonly processLink = input<readonly string[] | null>(null);
  readonly related = input.required<SeasonRelatedLinks>();

  private readonly translate = inject(TranslateService);

  protected readonly hasRelated = computed(() => {
    const r = this.related();
    return r.productionPlan !== null || r.costPlan !== null;
  });

  protected standardKey(code: string): string {
    return standardLabelKey(code);
  }

  protected date(iso: string | null): string {
    return dateText(iso);
  }

  protected harvestText(s: Season): string {
    return `${dateText(s.harvestFrom)} – ${dateText(s.harvestTo)}`;
  }

  protected processVersionText(s: Season): string {
    return this.translate.instant(
      s.status === 'created'
        ? 'nongNghiep.seasons.detail.processVersionPending'
        : 'nongNghiep.seasons.detail.processVersion',
      { version: s.processVersionNo },
    ) as string;
  }

  protected historyIcon(status: SeasonStatus): CoreIconName {
    return HISTORY_ICON[status];
  }

  protected historyTitle(status: SeasonStatus, reason: string | null): string {
    return this.translate.instant(`nongNghiep.seasons.detail.history.${HISTORY_KEY[status]}`, {
      reason: reason ?? '',
    }) as string;
  }
}
