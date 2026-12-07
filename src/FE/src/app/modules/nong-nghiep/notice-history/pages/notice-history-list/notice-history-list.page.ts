import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../../core/list/list-state.store';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import {
  CoreDataGrid,
  CoreDataGridCell,
  type DataGridColumn,
} from '../../../../../shared/components/data-grid/public-api';
import { CoreEmptyState } from '../../../../../shared/components/empty-state/public-api';
import { CoreFilter, CoreFilterChips } from '../../../../../shared/components/filter/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import { CoreFill } from '../../../../../shared/components/layout/public-api';
import { focusKhiMoDanhSach } from '../../../../../shared/components/list-view/list-view-focus';
import { CorePageHeader } from '../../../../../shared/components/page-header/public-api';
import { CoreTag } from '../../../../../shared/components/tag/public-api';
import type { ToolbarConfig } from '../../../../../shared/components/toolbar/public-api';
import { DisplayDatePipe, FORMAT_DEFAULTS } from '../../../../../shared/pipes/format/format-pipes';
import { ListFilterPanelComponent } from '../../../shared/components/list-filter-panel/list-filter-panel.component';
import {
  type SummaryItem,
  SummaryStripComponent,
} from '../../../shared/components/summary-strip/summary-strip.component';
import { NOTICE_LOG_STATUS_TAGS } from '../../../shared/models/status-tags';
import { ListFilterState } from '../../../shared/state/list-filter.state';
import { ListSummaryStore } from '../../../shared/state/list-summary.store';
import { SUMMARY_EMPTY, summaryNumber } from '../../../shared/state/summary-text';
import type { NoticeLog, NoticeLogSummary } from '../../models/notice-log.model';
import { NoticeHistoryService } from '../../services/notice-history.service';

const k = (path: string): string => `nongNghiep.noticeHistory.${path}`;

/** Năm cột, không cột hành động (bản đầu không có dòng Thất bại để xem chi tiết — spec màn 77, *Cần chốt* 6). */
const COLUMNS: readonly DataGridColumn[] = [
  { key: 'sentAt', labelKey: k('col.sentAt'), identifier: true, sortable: true, width: '12rem' },
  {
    key: 'recipientName',
    labelKey: k('col.recipient'),
    sortable: true,
    grow: true,
    width: '16rem',
  },
  { key: 'title', labelKey: k('col.title'), width: '22rem' },
  { key: 'channel', labelKey: k('col.channel'), sortable: true, width: '10rem' },
  { key: 'status', labelKey: k('col.status'), sortable: true, width: '11rem' },
];

const FILTERS = [
  { key: 'period', labelKey: 'nongNghiep.chung.khoangNgay.nhan', kind: 'dateRange' },
  { key: 'noticeType', labelKey: k('filter.noticeType') },
  { key: 'status', labelKey: k('filter.status') },
] as const;

/**
 * Lịch sử thông báo — `Design/Screens/77-…`, mục *Lịch sử thông báo*: nhật ký CHỈ ĐỌC, mỗi lần gửi tới một người là một dòng.
 * Dải tổng ngoài, phía trên (ba thẻ Đã gửi, Thành công, Thất bại — số do máy chủ tính trên mọi dòng khớp bộ lọc THỜI GIAN,
 * không cộng từ trang); lưới lấp chiều cao còn lại; không nút Thêm, Nhập, Xuất; không cột hành động. Sắp mặc định Thời gian
 * gửi giảm dần. Bản đầu mọi dòng `IN_APP`, `SUCCESS`, loại `SYSTEM` nên thẻ Thất bại luôn `0` nhưng vẫn vẽ.
 */
@Component({
  selector: 'app-notice-history-list',
  imports: [
    ListFilterPanelComponent,
    SummaryStripComponent,
    TranslatePipe,
    CoreButton,
    CoreDataGrid,
    CoreDataGridCell,
    CoreEmptyState,
    CoreFilter,
    CoreFilterChips,
    CoreIcon,
    CorePageHeader,
    CoreTag,
    DisplayDatePipe,
  ],
  hostDirectives: [CoreFill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ListStateStore, ListSummaryStore],
  templateUrl: './notice-history-list.page.html',
})
export class NoticeHistoryListPage implements AfterViewInit {
  private readonly service = inject(NoticeHistoryService);
  private readonly store = inject<ListStateStore<NoticeLog>>(ListStateStore);
  private readonly summaryStore = inject<ListSummaryStore<NoticeLogSummary>>(ListSummaryStore);
  private readonly translate = inject(TranslateService);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly columns = COLUMNS;
  protected readonly defaultSort = 'sentAt';
  protected readonly filterPanelId = 'notice-history-filter';
  protected readonly statusTags = NOTICE_LOG_STATUS_TAGS;

  protected readonly list = this.store.connect((q) => this.service.list(q), { rowKey: 'id' });
  protected readonly rowKey = (l: NoticeLog): string => l.id;
  /** Chưa chọn cột sắp xếp thì đi theo Thời gian gửi GIẢM dần — lưới cũng hiện đúng chiều đó. */
  protected readonly sortDescending = computed(() =>
    this.list.sortBy() ? this.list.sortDescending() : true,
  );

  protected readonly summaryState = this.summaryStore.state;
  protected readonly summaryItems = computed<readonly SummaryItem[]>(() => {
    const s = this.summaryStore.value();
    const t = (key: string): string => this.translate.instant(k(`stat.${key}`)) as string;
    const n = (v: number | undefined): string =>
      v === undefined ? SUMMARY_EMPTY : summaryNumber(this.fmt, v);
    return [
      { key: 'sent', label: t('sent'), value: n(s?.sent), icon: 'paper-plane' },
      { key: 'success', label: t('success'), value: n(s?.success), icon: 'accept' },
      { key: 'failed', label: t('failed'), value: n(s?.failed), icon: 'error' },
    ];
  });

  private readonly filterOptionsMap = computed<Record<string, readonly CoreComboboxOption[]>>(
    () => {
      const t = (key: string): string => this.translate.instant(key) as string;
      return {
        noticeType: [
          { key: 'SYSTEM', label: t(k('type.system')) },
          { key: 'BUSINESS', label: t(k('type.business')) },
        ],
        status: [
          { key: 'SUCCESS', label: t(k('status.success')) },
          { key: 'FAILED', label: t(k('status.failed')) },
        ],
      };
    },
  );
  protected readonly filterOptions = this.filterOptionsMap;
  protected readonly filter = new ListFilterState(
    this.store,
    FILTERS,
    this.translate,
    k('search.label'),
    (key) => this.filterOptionsMap()[key] ?? [],
  );

  /** Không Thêm, Nhập, Xuất: chỉ ô tìm và bộ lọc (nguồn không có nút). */
  protected readonly toolbarConfig: ToolbarConfig = {
    search: { placeholderKey: k('search.label') },
    filter: true,
  };

  /** Tải lại cả lưới lẫn dải tổng (nút "Thử lại" của một trong hai). */
  protected readonly reload = (): void => {
    this.list.reload({ keepPage: true });
    this.summaryStore.reload();
  };

  constructor() {
    this.summaryStore.connect((q) => this.service.summary(q));
    // Ba thẻ theo bộ lọc đang áp (chỉ thời gian, loại, kênh dùng — service bỏ phần còn lại); đổi thì tải lại, giữ số cũ tới khi số mới về.
    effect(() => {
      const q = this.list.query();
      untracked(() => this.summaryStore.load({ searchText: q.searchText, filters: q.filters }));
    });
  }

  ngAfterViewInit(): void {
    focusKhiMoDanhSach(this.host, this.list.isDefaultQuery);
  }

  protected setFilter(e: { key: string; value: string | null }): void {
    this.filter.set(e.key, e.value);
  }

  protected setRange(e: { from: string | null; to: string | null }): void {
    this.filter.setRange(e.from, e.to);
  }
}
