import { Injectable, computed, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../core/list/list-state.store';
import { chipGoDuoc, type ChipLoc } from '../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import { STATUS_LABEL_KEY, STUDENT_STATUSES, type StudentStatus } from '../models/student.model';

/** Tiêu chí của panel lọc — khoá là tên trên URL và trên dây (`status`, card Học sinh). `[]` là "không lọc". */
export interface StudentFilters {
  readonly status: readonly string[];
}

const NO_FILTER: StudentFilters = { status: [] };

/** Danh sách giá trị trên URL: nối bằng dấu phẩy; giá trị ngoài ba trạng thái bị bỏ (fe-architecture.md §2.8 luật 2). */
function readStatuses(raw: string | undefined): string[] {
  return (raw ?? '').split(',').filter((v) => (STUDENT_STATUSES as readonly string[]).includes(v));
}

/**
 * Bộ lọc của danh sách học sinh (Screens/40, màn Học sinh): `FilterState` nối vào `ListStateStore` bằng `source`, `commit`
 * (fe-architecture.md §2.8 luật 12), chip điều kiện (từ khoá và từng trạng thái). Cấp ở `providers` của trang, cùng
 * `ListStateStore` — chết cùng màn. Không chế độ xem (K1), nên không có `listViewTargets`.
 */
@Injectable()
export class StudentFilterStore {
  private readonly list = inject<ListStateStore<unknown>>(ListStateStore);
  private readonly translate = inject(TranslateService);

  readonly filters = new FilterState<StudentFilters>(NO_FILTER, {
    source: () => ({ status: readStatuses(this.list.query().filters['status']) }),
    commit: (v) => this.list.setFilters({ status: v.status.join(',') }),
  });

  /** Số điều kiện trên nút "Bộ lọc" — không đếm từ khoá ô tìm (spec màn). */
  readonly activeCount = this.filters.activeCount;

  /** Chip của từ khoá và của từng trạng thái đang áp — mỗi giá trị một chip gỡ được. */
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const chips: ChipLoc[] = [];
    const searchText = this.list.query().searchText;
    if (searchText) {
      chips.push({
        key: 'searchText',
        label: t('trungTam.students.search.label'),
        value: searchText,
      });
    }
    for (const s of this.filters.applied().status) {
      chips.push({
        key: `status:${s}`,
        label: t('trungTam.students.filter.status'),
        value: t(STATUS_LABEL_KEY[s as StudentStatus]),
      });
    }
    return chips;
  });

  /** Dạng của `core-filter-chips`. */
  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  open(): void {
    this.filters.edit();
  }

  /** Bật, tắt một trạng thái ở bản nháp (nhóm ô tick). */
  toggle(value: string, on: boolean): void {
    this.filters.toggle('status', value, on);
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery`; một trạng thái thì áp lại tập còn lại qua `FilterState`. */
  removeChip(key: string): void {
    if (key === 'searchText') {
      this.list.applyQuery({ searchText: '' });
    } else if (key.startsWith('status:')) {
      const rest = this.filters.applied().status.filter((s) => s !== key.slice('status:'.length));
      this.list.setFilters({ status: rest.join(',') });
    }
  }

  /** "Xoá tìm kiếm và bộ lọc" (CH-TB-10), "Xoá bộ lọc" của chip: một lần ghi URL, một lần tải (§2.8 luật 11). */
  clearAll(): void {
    this.list.applyQuery({ searchText: '', filters: {} });
  }
}
