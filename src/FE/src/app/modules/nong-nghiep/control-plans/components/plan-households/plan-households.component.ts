import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDatePicker } from '../../../../../shared/components/date-picker/public-api';
import { CoreIcon } from '../../../../../shared/components/icon/public-api';
import {
  CORE_DEFAULT_PAGE_SIZE,
  CorePagination,
  type CorePageSize,
  type CorePageState,
} from '../../../../../shared/components/pagination/public-api';
import { CoreTable, CoreTableScroll } from '../../../../../shared/components/table/public-api';
import { CoreTooltip } from '../../../../../shared/components/tooltip/public-api';
import { DisplayTextPipe } from '../../../../../shared/pipes/format/format-pipes';
import type { ControlPlanFormStore } from '../../state/control-plan-form.store';

/**
 * Khối *Danh sách nông hộ cần kiểm tra* của form kế hoạch (spec màn 76): bảng TẠI CHỖ (`<table coreTable>` có `<caption>` ẩn) —
 * danh sách nằm trong form chưa lưu nên phân trang ở trình duyệt bằng `Pagination` (20 · 50 · 100, chỉ vẽ khi quá 20 dòng),
 * không dùng `DataGrid` (lưới phía máy chủ). Mỗi dòng: Mã · Nông hộ · Nhóm · Số điện thoại · Địa chỉ · Ngày thực hiện dự kiến
 * (chọn trong khoảng của kế hoạch; ngày lệch hiện lỗi dưới hàng, KHÔNG tự xoá) · nút gỡ (gỡ ngay, không hỏi — chưa lưu nên không
 * mất gì). Kế hoạch đã chốt: bảng chỉ đọc. Dumb: đọc `ControlPlanFormStore` qua `input()`; mở hộp chọn là việc của trang.
 */
@Component({
  selector: 'app-plan-households',
  imports: [
    TranslatePipe,
    CoreButton,
    CoreDatePicker,
    CoreIcon,
    CorePagination,
    CoreTable,
    CoreTableScroll,
    CoreTooltip,
    DisplayTextPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './plan-households.component.html',
  styleUrl: './plan-households.component.scss',
})
export class PlanHouseholdsComponent {
  readonly store = input.required<ControlPlanFormStore>();
  readonly pick = output<void>();

  protected readonly page = signal(1);
  protected readonly pageSize = signal<CorePageSize>(CORE_DEFAULT_PAGE_SIZE);
  protected readonly total = computed(() => this.store().households().length);
  protected readonly rows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.store()
      .households()
      .slice(start, start + this.pageSize());
  });
  /** Chỉ vẽ phân trang khi quá một trang (spec: chỉ khi > 20 dòng). */
  protected readonly paged = computed(() => this.total() > CORE_DEFAULT_PAGE_SIZE);
  protected readonly min = computed(() => this.store().form.controls.startDate.value);
  protected readonly max = computed(() => this.store().form.controls.endDate.value);

  constructor() {
    // Gỡ bớt dòng làm trang hiện tại vượt trang cuối: lùi về trang cuối còn dòng.
    effect(() => {
      const last = Math.max(1, Math.ceil(this.total() / this.pageSize()));
      if (this.page() > last) untracked(() => this.page.set(last));
    });
  }

  protected onPaging(state: CorePageState): void {
    this.page.set(state.page);
    this.pageSize.set(state.pageSize);
  }
}
