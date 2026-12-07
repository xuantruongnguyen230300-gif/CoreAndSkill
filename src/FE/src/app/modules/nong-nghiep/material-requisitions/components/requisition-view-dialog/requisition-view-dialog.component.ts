import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import {
  CoreDescription,
  CoreDescriptions,
} from '../../../../../shared/components/descriptions/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import {
  DisplayDatePipe,
  DisplayNumberPipe,
  DisplayTextPipe,
} from '../../../../../shared/pipes/format/format-pipes';
import { dateText } from '../../../shared/models/date-text';
import { nongNghiepRoute } from '../../../shared/models/nong-nghiep-resources';
import { MATERIAL_REQUISITION_STATUS_TAGS } from '../../../shared/models/status-tags';
import { unitLabel } from '../../../shared/state/summary-text';
import type { Requisition } from '../../models/requisition.model';

/**
 * Hộp xem, Phê duyệt và Từ chối (spec màn 65, mục *Hộp xem*): `Dialog` `lg`, `Descriptions` hai cột (số phiếu, nông hộ — không vẽ cho
 * tài khoản liên kết, ngày, trạng thái, nhật ký liên kết, người và ngày xử lý, lý do từ chối, phiếu xuất cấp phát), bảng dòng, thông tin hệ
 * thống; chân [Đóng] · [Từ chối…] · [Phê duyệt…] — hai nút sau CHỈ khi có quyền Phê duyệt VÀ phiếu Chờ phê duyệt. Component dumb.
 */
@Component({
  selector: 'app-requisition-view-dialog',
  imports: [
    RouterLink,
    TranslatePipe,
    CoreButton,
    CoreDescription,
    CoreDescriptions,
    CoreDialogHost,
    CoreIcon,
    CoreTable,
    CoreTableScroll,
    CoreTag,
    DisplayDatePipe,
    DisplayNumberPipe,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './requisition-view-dialog.component.html',
  styles: `
    :host {
      display: contents;
    }
    .requisition-view__group {
      margin-block-start: var(--core-space-gap-lg);
    }
    .requisition-view__title {
      margin: 0 0 var(--core-space-gap-md);
      font: var(--core-typography-heading-sm-weight) var(--core-typography-heading-sm-size) /
        var(--core-typography-leading) var(--core-font-family-sans);
      color: var(--core-color-text-strong);
    }
  `,
})
export class RequisitionViewDialogComponent {
  readonly record = input<Requisition | null>(null);
  /** Có quyền Phê duyệt (nút chỉ hiện khi phiếu còn Chờ phê duyệt). */
  readonly canApprove = input(false);
  /** Tài khoản liên kết nông hộ: không vẽ dòng Nông hộ. */
  readonly scoped = input(false);
  /** Người xem có quyền Xem phiếu xuất / nhật ký thì mới có liên kết. */
  readonly canViewIssue = input(false);
  readonly canViewDiary = input(false);
  readonly closed = output<void>();
  readonly approveRequested = output<void>();
  readonly rejectRequested = output<void>();

  private readonly translate = inject(TranslateService);
  protected readonly tag = computed(
    () => MATERIAL_REQUISITION_STATUS_TAGS[this.record()?.status ?? 'pending'],
  );
  protected readonly pending = computed(() => this.record()?.status === 'pending');
  protected readonly issueLink = computed(() => {
    const r = this.record();
    return r?.issueDocumentId ? [nongNghiepRoute('material-issues'), r.issueDocumentId] : null;
  });
  protected readonly diaryLink = computed(() => {
    const r = this.record();
    return r?.diseaseDiaryId ? [nongNghiepRoute('disease-diaries'), r.diseaseDiaryId] : null;
  });
  protected readonly title = computed(
    () =>
      this.translate.instant('nongNghiep.materialRequisitions.detail.title', {
        docNo: this.record()?.docNo ?? '',
      }) as string,
  );

  protected date(iso: string | null): string {
    return dateText(iso?.slice(0, 10) ?? null);
  }

  protected unit(code: string): string {
    return unitLabel(this.translate, code);
  }
}
