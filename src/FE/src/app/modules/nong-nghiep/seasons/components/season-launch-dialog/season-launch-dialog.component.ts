import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreSkeleton } from '../../../../../shared/components/skeleton/public-api';
import { dateText } from '../../../shared/models/date-text';
import type { LaunchBlocker } from '../../models/season.model';
import type { SeasonLaunchStore } from '../../state/season-launch.store';

/**
 * Hộp Khởi chạy mùa vụ (spec màn 55, mục *Hộp Khởi chạy, Hoàn thành, Huỷ*): `Dialog` `md`, bốn dòng nêu RÕ sẽ sinh gì (số lấy từ
 * lời đọc xem trước; mùa vụ chưa lưu thì bỏ số), cảnh báo vật tư thiếu đơn giá, lưu ý không hoàn tác; hoặc "Chưa thể khởi chạy"
 * liệt kê từng điều còn thiếu. Component dumb: đọc `SeasonLaunchStore` qua `input()`. Hộp không đổi cỡ khi số về (mỗi dòng giữ chỗ).
 */
@Component({
  selector: 'app-season-launch-dialog',
  imports: [
    TranslatePipe,
    CoreAlert,
    CoreButton,
    CoreDialogHost,
    CoreIcon,
    CoreLiveRegion,
    CoreSkeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-launch-dialog.component.html',
  styleUrl: './season-launch-dialog.component.scss',
})
export class SeasonLaunchDialogComponent {
  readonly store = input.required<SeasonLaunchStore>();
  private readonly translate = inject(TranslateService);

  private t(key: string, params?: object): string {
    return this.translate.instant(`nongNghiep.seasons.launch.${key}`, params) as string;
  }

  protected title(): string {
    const s = this.store();
    return s.phase() === 'blocked'
      ? this.t('blockedTitle')
      : this.t('title', { name: s.request()?.name ?? '' });
  }

  /** Bốn dòng "hệ thống sẽ": có số khi đã đọc xem trước, bỏ số khi không có (card ghi chú cho FE). */
  protected steps(): readonly string[] {
    const p = this.store().preview();
    return [
      this.t('step.status'),
      p
        ? this.t('step.process', { process: p.processName, version: p.processVersionNo })
        : this.t('step.processNoNumber'),
      p
        ? this.t('step.tasks', {
            tasks: p.taskCount,
            plots: p.plotCount,
            households: p.householdCount,
          })
        : this.t('step.tasksNoNumber'),
      this.t('step.plans'),
    ];
  }

  protected blockerText(b: LaunchBlocker): string {
    const date = dateText(b.params['Deadline'] ?? b.params['EndDate']);
    return this.t(`blocked.${b.code}`, {
      date,
      plot: b.params['PlotName'] ?? '',
      season: b.params['SeasonName'] ?? '',
    });
  }
}
