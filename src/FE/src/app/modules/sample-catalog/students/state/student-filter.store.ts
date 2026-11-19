import { Injectable, computed, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../core/list/list-state.store';
import { type ChipLoc, chipGoDuoc } from '../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import {
  GENDER_LABEL_KEY,
  STATUS_LABEL_KEY,
  STUDENT_CLASSES,
  STUDENT_GRADES,
  STUDENT_STATUSES,
  type Gender,
  type StudentFilterKey,
  type StudentStatus,
} from '../models/student.model';

/** Bốn tiêu chí của panel lọc (BR-17) — khoá là tên trên URL. `[]` và `''` là "không lọc". */
export interface StudentFilters {
  readonly className: readonly string[];
  readonly grade: readonly string[];
  readonly status: readonly string[];
  readonly gender: string;
}

const NO_FILTER: StudentFilters = { className: [], grade: [], status: [], gender: '' };

const ALLOWED: Readonly<Record<Exclude<StudentFilterKey, 'gender'>, readonly string[]>> = {
  className: STUDENT_CLASSES.map((c) => c.name),
  grade: STUDENT_GRADES.map(String),
  status: STUDENT_STATUSES,
};
const GENDERS: readonly string[] = ['male', 'female'];

/** Danh sách giá trị trên URL: nối bằng dấu phẩy; giá trị ngoài tập hợp lệ bị bỏ (fe-architecture.md §2.8 luật 2). */
function readList(raw: string | undefined, allowed: readonly string[]): string[] {
  return (raw ?? '').split(',').filter((v) => allowed.includes(v));
}

/**
 * Bộ lọc của danh sách học sinh (spec màn, *Sơ đồ bố cục* M-01): `FilterState` nối vào `ListStateStore` bằng `source`,
 * `commit` (fe-architecture.md §2.8 luật 12), chip điều kiện và phạm vi chọn của lưới. Cấp ở `providers` của trang,
 * cùng `ListStateStore` — chết cùng màn.
 */
@Injectable()
export class StudentFilterStore {
  private readonly list = inject<ListStateStore<unknown>>(ListStateStore);
  private readonly translate = inject(TranslateService);

  readonly filters = new FilterState<StudentFilters>(NO_FILTER, {
    source: () => {
      const f = this.list.query().filters;
      return {
        className: readList(f['className'], ALLOWED.className),
        grade: readList(f['grade'], ALLOWED.grade),
        status: readList(f['status'], ALLOWED.status),
        gender: GENDERS.includes(f['gender'] ?? '') ? (f['gender'] ?? '') : '',
      };
    },
    commit: (v) =>
      this.list.setFilters({
        className: v.className.join(','),
        grade: v.grade.join(','),
        status: v.status.join(','),
        gender: v.gender,
      }),
  });

  /** Số điều kiện trên nút "Bộ lọc" — không đếm từ khoá ô tìm (spec màn). */
  readonly activeCount = this.filters.activeCount;

  /**
   * Phạm vi chọn của lưới: đổi tìm hay lọc thì `DataGrid` bỏ chọn (BR-20, AC-06.6); đổi trang, sắp xếp thì không.
   */
  readonly selectionScope = computed(() => {
    const q = this.list.query();
    return JSON.stringify([q.searchText ?? '', q.filters]);
  });

  /** Chip của từ khoá và của từng tiêu chí đang áp — mỗi tiêu chí một chip gỡ được (AC-03.8). */
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const applied = this.filters.applied();
    const searchText = this.list.query().searchText;
    const chips: ChipLoc[] = [];
    if (searchText) {
      chips.push({
        key: 'searchText',
        label: t('sampleCatalog.students.search.label'),
        value: searchText,
      });
    }
    const add = (key: StudentFilterKey, labelKey: string, values: readonly string[]): void => {
      if (values.length > 0) chips.push({ key, label: t(labelKey), value: values.join(', ') });
    };
    add('className', 'sampleCatalog.students.filter.class', applied.className);
    add('grade', 'sampleCatalog.students.filter.grade', applied.grade);
    add(
      'status',
      'sampleCatalog.students.filter.status',
      applied.status.map((s) => t(STATUS_LABEL_KEY[s as StudentStatus])),
    );
    if (applied.gender) {
      add('gender', 'sampleCatalog.students.filter.gender', [
        t(GENDER_LABEL_KEY[applied.gender as Gender]),
      ]);
    }
    return chips;
  });

  /** Dạng của `core-filter-chips`. */
  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp. */
  open(): void {
    this.filters.edit();
  }

  /** Bật, tắt một giá trị của tiêu chí nhiều lựa chọn ở bản nháp (nhóm ô tick). */
  toggle(key: 'grade' | 'status', value: string, on: boolean): void {
    this.filters.toggle(key, value, on);
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery` (một lần ghi URL), tiêu chí đi qua `FilterState`. */
  removeChip(key: string): void {
    if (key === 'searchText') this.list.applyQuery({ searchText: '' });
    else if (Object.hasOwn(NO_FILTER, key)) this.filters.clear(key as StudentFilterKey);
  }

  /** "Xoá tìm kiếm và bộ lọc" (TB-21), "Xoá bộ lọc" của chip: một lần ghi URL, một lần tải (§2.8 luật 11). */
  clearAll(): void {
    this.list.applyQuery({ searchText: '', filters: {} });
  }
}
