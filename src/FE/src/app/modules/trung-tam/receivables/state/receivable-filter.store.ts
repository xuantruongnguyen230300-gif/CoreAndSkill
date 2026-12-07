import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../core/list/list-state.store';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import { chipGoDuoc, type ChipLoc } from '../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import { StudentSearch } from '../../enrollments/state/student-search';
import { monthLabel } from '../../classes/state/class-fee-lookup';
import {
  DEBT_STATUSES,
  RECEIVABLE_FILTER,
  RECEIVABLE_STATUSES,
  STATUS_LABEL_KEY,
  type Receivable,
  type ReceivableStatus,
} from '../models/receivable.model';
import { ReceivableOptionsService } from '../services/receivable-options.service';
import { ReceivableClassOptionsStore } from './receivable-class-options.store';
import { firstOfMonth, monthOptions } from './receivable-month';

/** Tiêu chí của panel lọc — khoá là tên trên URL và trên dây (card danh sách khoản). `''` và `[]` là "không lọc". */
export interface ReceivableFilters {
  readonly month: string;
  readonly classId: string;
  readonly studentId: string;
  readonly status: readonly string[];
}

const NO_FILTER: ReceivableFilters = { month: '', classId: '', studentId: '', status: [] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mã trên URL: chỉ nhận dạng uuid, giá trị lạ bị bỏ (fe-architecture.md §2.8 luật 2) — khỏi gửi lên máy chủ để nhận 400. */
function readId(raw: string | undefined): string {
  return raw !== undefined && UUID.test(raw) ? raw : '';
}

/** Danh sách trạng thái trên URL: nối bằng dấu phẩy; giá trị ngoài ba trạng thái bị bỏ. */
function readStatuses(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .filter((v) => (RECEIVABLE_STATUSES as readonly string[]).includes(v));
}

/**
 * Bộ lọc của danh sách khoản phải thu (Screens/42, màn Học phí): bốn tiêu chí — Tháng, Lớp, Học sinh, Trạng thái.
 * `FilterState` nối vào `ListStateStore` bằng `source`, `commit` (fe-architecture.md §2.8 luật 12). Tháng là ngày đầu tháng
 * trên URL; liên kết từ Báo cáo mang `month` là một ngày bất kỳ của tháng — đọc vào thì chuẩn về ngày đầu tháng. Chip cần
 * TÊN, URL chỉ mang mã: tên lớp lấy từ danh mục lớp, tên học sinh từ lúc chọn ở panel hoặc từ dòng đã tải. Cấp ở
 * `providers` của trang, cùng `ListStateStore` — chết cùng màn.
 */
@Injectable()
export class ReceivableFilterStore {
  private readonly list = inject<ListStateStore<Receivable>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  private readonly classes = inject(ReceivableClassOptionsStore);
  private readonly options = inject(ReceivableOptionsService);

  readonly filters = new FilterState<ReceivableFilters>(NO_FILTER, {
    source: () => {
      const f = this.list.query().filters;
      return {
        month: firstOfMonth(f[RECEIVABLE_FILTER.month]),
        classId: readId(f[RECEIVABLE_FILTER.classId]),
        studentId: readId(f[RECEIVABLE_FILTER.studentId]),
        status: readStatuses(f[RECEIVABLE_FILTER.status]),
      };
    },
    commit: (v) =>
      this.list.setFilters({
        [RECEIVABLE_FILTER.month]: v.month,
        [RECEIVABLE_FILTER.classId]: v.classId,
        [RECEIVABLE_FILTER.studentId]: v.studentId,
        [RECEIVABLE_FILTER.status]: v.status.join(','),
      }),
  });

  /** Tìm mọi học sinh (kể cả đã nghỉ) trên máy chủ cho ô "Học sinh" của panel. */
  readonly students = new StudentSearch(
    (text) => this.options.students(text),
    this.translate,
    inject(FORMAT_DEFAULTS),
  );

  /** Tên học sinh đã chọn ở panel, theo mã — nhớ để chip còn tên sau khi áp. */
  private readonly studentNames = signal<ReadonlyMap<string, string>>(new Map());

  /** Số điều kiện trên nút "Bộ lọc" — không đếm từ khoá ô tìm (spec màn). */
  readonly activeCount = this.filters.activeCount;
  readonly classOptions = this.classes.options;
  readonly classesLoading = this.classes.loading;

  /** Dải tháng của ô Tháng: tháng kế tiếp ở đầu; tháng đang lọc ngoài dải vẫn có mặt. */
  readonly months = computed(() => monthOptions(coreTodayIso(), this.filters.applied().month));

  /** Trạng thái đang áp đúng bằng Chưa đóng cộng Đóng một phần — ca "Không có khoản nợ" (HP-AC-04.4). */
  readonly isDebtOnly = computed(() => {
    const status = this.filters.applied().status;
    return status.length === DEBT_STATUSES.length && DEBT_STATUSES.every((s) => status.includes(s));
  });

  /** Chip của từ khoá, tháng, lớp, học sinh và từng trạng thái đang áp — mỗi giá trị một chip gỡ được. */
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const chips: ChipLoc[] = [];
    const searchText = this.list.query().searchText;
    if (searchText) {
      chips.push({
        key: 'searchText',
        label: t('trungTam.receivables.search.label'),
        value: searchText,
      });
    }
    const { month, classId, studentId, status } = this.filters.applied();
    if (month) {
      chips.push({
        key: RECEIVABLE_FILTER.month,
        label: t('trungTam.receivables.filter.month'),
        value: monthLabel(month),
      });
    }
    if (classId) {
      chips.push({
        key: RECEIVABLE_FILTER.classId,
        label: t('trungTam.receivables.filter.class'),
        value: this.classes.options().find((o) => o.key === classId)?.label ?? null,
      });
    }
    if (studentId) {
      chips.push({
        key: RECEIVABLE_FILTER.studentId,
        label: t('trungTam.receivables.filter.student'),
        value: this.studentName(studentId),
      });
    }
    for (const s of status) {
      chips.push({
        key: `status:${s}`,
        label: t('trungTam.receivables.filter.status'),
        value: t(STATUS_LABEL_KEY[s as ReceivableStatus]),
      });
    }
    return chips;
  });

  /** Dạng của `core-filter-chips`. */
  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  /** Mở màn: liên kết đã mang lớp hay học sinh thì nạp danh mục lớp để chip có tên. */
  init(): void {
    if (this.filters.applied().classId) this.classes.ensureLoaded();
  }

  /** Panel vừa mở: bản nháp bắt đầu từ điều kiện đang áp; danh mục lớp nạp nếu chưa; ô học sinh nhận sẵn mục đang áp. */
  open(): void {
    this.filters.edit();
    this.classes.ensureLoaded();
    this.students.reset();
    const id = this.filters.applied().studentId;
    const name = id ? this.studentName(id) : null;
    if (id && name) this.students.seed({ key: id, label: name });
  }

  /** Chọn "Tất cả tháng" (`''`) hay một tháng ở bản nháp. */
  chooseMonth(month: string): void {
    this.filters.set('month', firstOfMonth(month));
  }

  chooseClass(id: string | null): void {
    this.filters.set('classId', id ?? '');
  }

  /** Chọn hay xoá học sinh ở bản nháp; nhớ tên để chip đọc. */
  chooseStudent(id: string | null): void {
    this.filters.set('studentId', id ?? '');
    const name = this.students.labelOf(id);
    if (id && name) this.studentNames.update((m) => new Map(m).set(id, name));
  }

  /** Bật, tắt một trạng thái ở bản nháp (nhóm ô tick). */
  toggleStatus(value: string, on: boolean): void {
    this.filters.toggle('status', value, on);
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery`; một trạng thái thì áp lại tập còn lại; tiêu chí khác gỡ qua `FilterState`. */
  removeChip(key: string): void {
    if (key === 'searchText') {
      this.list.applyQuery({ searchText: '' });
    } else if (key.startsWith('status:')) {
      const rest = this.filters.applied().status.filter((s) => s !== key.slice('status:'.length));
      this.list.setFilters({ [RECEIVABLE_FILTER.status]: rest.join(',') });
    } else if (
      key === RECEIVABLE_FILTER.month ||
      key === RECEIVABLE_FILTER.classId ||
      key === RECEIVABLE_FILTER.studentId
    ) {
      this.filters.clear(key);
    }
  }

  /** "Xoá tìm kiếm và bộ lọc" (CH-TB-10), "Xoá bộ lọc" của chip: một lần ghi URL, một lần tải (§2.8 luật 11). */
  clearAll(): void {
    this.list.applyQuery({ searchText: '', filters: {} });
  }

  private studentName(id: string): string | null {
    return (
      this.studentNames().get(id) ??
      this.list.rows().find((r) => r.studentId === id)?.studentName ??
      null
    );
  }
}
