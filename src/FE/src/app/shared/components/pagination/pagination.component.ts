import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { displayNumber } from '../../pipes/format/format-number';
import { FORMAT_DEFAULTS } from '../../pipes/format/format-pipes';
import { CoreIcon } from '../icon/public-api';
import {
  CORE_DEFAULT_PAGE_SIZE,
  CORE_PAGE_SIZES,
  type CorePageSize,
  corePageCount,
  pageItems,
} from './page-items';

/** Một sự kiện gộp mỗi thao tác — chủ danh sách nghe sự kiện này, không nghe `pageChange` lẫn `pageSizeChange`. */
export interface CorePageState {
  readonly page: number;
  readonly pageSize: CorePageSize;
}

/** Một ô của dãy số: khoá theo dõi ổn định — số trang, hay vị trí của khoảng lược. */
interface OSo {
  readonly key: string;
  readonly page: number | null;
}

let nextId = 0;

/**
 * Design/Components/Pagination.md — thanh phân trang số phía máy chủ (ADR-0145 quyết định 3, 4). HTML thuần: `<nav>`,
 * `<button>`, `<select>` gốc. Component **dumb**: không gọi API, không đọc hay ghi URL, không tự lùi trang khi
 * `totalCount` giảm. Nút biên dùng `aria-disabled` (không `disabled` gốc) để focus không rơi về `<body>`; dòng
 * *a–b / N* không mang `aria-live` — vùng đọc to là của `DataGrid`.
 */
@Component({
  selector: 'core-pagination',
  imports: [TranslatePipe, CoreIcon],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-busy]': 'busy() || null',
    '[attr.data-disabled]': 'disabled() || null',
  },
})
export class CorePagination {
  private readonly dinhDang = inject(FORMAT_DEFAULTS);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  /** Tổng bản ghi SAU lọc. Số trang FE tự tính — không có `totalPages`. */
  readonly totalCount = input.required<number>();
  /** Trang hiện hành, đếm từ 1. */
  readonly page = model(1);
  /** Cỡ trang: 20, 50, 100. Giá trị ngoài ba cỡ do nơi giữ nguồn đưa về 20 trước (ADR-0145 quyết định 5). */
  readonly pageSize = model<CorePageSize>(CORE_DEFAULT_PAGE_SIZE);
  /** Tên vùng `nav`, đã dịch; `null` thì khoá `chung.phanTrang.nhan`. */
  readonly label = input<string | null>(null);
  /** Đang tải trang: khoá cả thanh, `aria-busy`, giữ chỉ số trang. */
  readonly busy = input(false, { transform: booleanAttribute });
  /** Như `busy`, không `aria-busy`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Một sự kiện mỗi thao tác. Đổi cỡ trang phát kèm `page = 1`. */
  readonly pageStateChange = output<CorePageState>();

  protected readonly sizes = CORE_PAGE_SIZES;
  protected readonly id = `core-pagination-${nextId++}`;

  protected readonly count = computed(() => corePageCount(this.totalCount(), this.pageSize()));
  /** Trang để vẽ — kẹp trong 1…số trang; không ghi ngược vào `page` (lùi trang là việc của store). */
  /** Số chữ số của tổng số trang: mọi nút số trang cùng một bề rộng theo nó — đổi trang không làm thanh xô. */
  protected readonly digits = computed(() => String(this.count()).length);
  protected readonly current = computed(() => Math.min(Math.max(1, this.page()), this.count()));
  protected readonly locked = computed(() => this.busy() || this.disabled());
  protected readonly empty = computed(() => !(this.totalCount() > 0));
  protected readonly atStart = computed(() => this.locked() || this.empty() || this.current() <= 1);
  protected readonly atEnd = computed(
    () => this.locked() || this.empty() || this.current() >= this.count(),
  );

  protected readonly cells = computed<readonly OSo[]>(() =>
    pageItems(this.current(), this.count()).map((x, i) =>
      x === '…' ? { key: i < 3 ? 'gap-start' : 'gap-end', page: null } : { key: `p${x}`, page: x },
    ),
  );

  /** Tham số của dòng *a–b / N*, số theo locale của ứng dụng. */
  protected readonly range = computed(() => {
    const tong = this.totalCount();
    const tu = (this.current() - 1) * this.pageSize() + 1;
    const den = Math.min(this.current() * this.pageSize(), tong);
    const so = (n: number): string => displayNumber(n, this.dinhDang);
    return { tu: so(tu), den: so(den), tong: so(tong) };
  });

  protected go(target: number, key: string): void {
    if (this.locked() || this.empty()) return;
    const dich = Math.min(Math.max(1, Math.floor(target)), this.count());
    if (dich === this.page()) return;
    this.page.set(dich);
    this.pageStateChange.emit({ page: dich, pageSize: this.pageSize() });
    this.giuFocus(key === 'page' ? `p${dich}` : key);
  }

  protected changeSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const co = Number(select.value) as CorePageSize;
    if (this.locked() || !CORE_PAGE_SIZES.includes(co)) {
      select.value = String(this.pageSize());
      return;
    }
    if (co === this.pageSize()) return;
    this.pageSize.set(co);
    this.page.set(1);
    this.pageStateChange.emit({ page: 1, pageSize: co });
  }

  /** `Enter` trong ô *Tới trang*: kẹp trong 1…số trang rồi đi. */
  protected jump(event: Event): void {
    event.preventDefault();
    const o = event.target as HTMLInputElement;
    const so = o.valueAsNumber;
    if (!Number.isFinite(so)) return;
    o.value = '';
    this.go(so, 'jump');
  }

  /** Mất focus thì xoá chữ — gợi ý (`placeholder`) là trang hiện hành. */
  protected clearJump(event: Event): void {
    (event.target as HTMLInputElement).value = '';
  }

  /**
   * Focus ở lại nút vừa bấm. Nút số trang theo dõi theo số trang nên thường giữ nguyên phần tử; khi dãy dịch chỗ
   * làm phần tử bị gắn lại và focus rơi về `<body>`, đặt lại vào đúng nút theo khoá.
   */
  private giuFocus(key: string): void {
    afterNextRender(
      () => {
        // Focus còn ở đâu đó (trong thanh hay người dùng đã đi nơi khác) thì không giành lại.
        const dangCo = this.doc.activeElement;
        if (dangCo && dangCo !== this.doc.body) return;
        this.host.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus();
      },
      { injector: this.injector },
    );
  }
}
