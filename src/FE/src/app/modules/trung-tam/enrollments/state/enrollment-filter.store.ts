import { Injectable, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../../../core/auth/auth.service';
import { ListStateStore } from '../../../../core/list/list-state.store';
import { chipGoDuoc, type ChipLoc } from '../../../../shared/components/list-view/chip-loc';
import { FilterState } from '../../../../shared/components/list-view/filter-state';
import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import { ENROLLMENT_PERMISSION } from '../models/enrollment-permissions';
import { ENROLLMENT_FILTER, type Enrollment } from '../models/enrollment.model';
import { EnrollmentOptionsService } from '../services/enrollment-options.service';
import { EnrollmentClassOptionsStore } from './enrollment-class-options.store';
import { StudentSearch } from './student-search';

/** Tiêu chí của panel lọc — khoá là tên trên URL và trên dây (card Ghi danh). `''` là "không lọc". */
export interface EnrollmentFilters {
  readonly classId: string;
  readonly studentId: string;
}

const NO_FILTER: EnrollmentFilters = { classId: '', studentId: '' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mã trên URL: chỉ nhận dạng uuid, giá trị lạ bị bỏ (fe-architecture.md §2.8 luật 2) — khỏi gửi lên máy chủ để nhận 400. */
function readId(raw: string | undefined): string {
  return raw !== undefined && UUID.test(raw) ? raw : '';
}

/**
 * Bộ lọc của danh sách ghi danh (Screens/41, màn Ghi danh): hai tiêu chí là một Lớp và một Học sinh — mỗi tiêu chí một
 * `core-combobox`. `FilterState` nối vào `ListStateStore` bằng `source`, `commit` (fe-architecture.md §2.8 luật 12). Cấp
 * ở `providers` của trang, cùng `ListStateStore` — chết cùng màn.
 *
 * Chip cần TÊN, URL chỉ mang mã: tên lớp lấy từ danh mục lớp, tên học sinh từ lúc chọn ở panel hoặc từ dòng đã tải
 * (mọi dòng lọc theo học sinh đều mang tên). Chưa biết tên thì chip chỉ nêu tên tiêu chí. Liên kết từ chi tiết lớp mang
 * sẵn `classId` nên `init()` nạp danh mục lớp ngay khi mở màn.
 */
@Injectable()
export class EnrollmentFilterStore {
  private readonly list = inject<ListStateStore<Enrollment>>(ListStateStore);
  private readonly translate = inject(TranslateService);
  private readonly classes = inject(EnrollmentClassOptionsStore);

  readonly filters = new FilterState<EnrollmentFilters>(NO_FILTER, {
    source: () => {
      const f = this.list.query().filters;
      return {
        classId: readId(f[ENROLLMENT_FILTER.classId]),
        studentId: readId(f[ENROLLMENT_FILTER.studentId]),
      };
    },
    commit: (v) =>
      this.list.setFilters({
        [ENROLLMENT_FILTER.classId]: v.classId,
        [ENROLLMENT_FILTER.studentId]: v.studentId,
      }),
  });

  private readonly auth = inject(AuthService);
  private readonly options = inject(EnrollmentOptionsService);
  /** Tìm mọi học sinh (kể cả đã nghỉ) trên máy chủ cho ô "Học sinh" của panel. */
  readonly students = new StudentSearch(
    (text) => this.options.allStudents(text),
    this.translate,
    inject(FORMAT_DEFAULTS),
  );

  /** Tên học sinh đã chọn ở panel, theo mã — nhớ để chip còn tên sau khi áp. */
  private readonly studentNames = signal<ReadonlyMap<string, string>>(new Map());

  /** Số điều kiện trên nút "Bộ lọc" — không đếm từ khoá ô tìm (spec màn). */
  readonly activeCount = this.filters.activeCount;
  /** Ô "Học sinh" của panel cần khoá đọc danh sách học sinh: thiếu thì ô không vẽ (không gửi lời gọi để khỏi nhận 403). */
  readonly canSearchStudents = computed(() =>
    this.auth.coQuyen(ENROLLMENT_PERMISSION.studentsRead),
  );
  readonly classOptions = this.classes.options;
  readonly classesLoading = this.classes.loading;

  /** Chip của từ khoá, của lớp và của học sinh đang áp — mỗi tiêu chí một chip gỡ được. */
  readonly chips = computed<ChipLoc[]>(() => {
    const t = (key: string): string => this.translate.instant(key) as string;
    const chips: ChipLoc[] = [];
    const searchText = this.list.query().searchText;
    if (searchText) {
      chips.push({
        key: 'searchText',
        label: t('trungTam.enrollments.search.label'),
        value: searchText,
      });
    }
    const { classId, studentId } = this.filters.applied();
    if (classId) {
      chips.push({
        key: ENROLLMENT_FILTER.classId,
        label: t('trungTam.enrollments.filter.class'),
        value: this.classes.options().find((o) => o.key === classId)?.label ?? null,
      });
    }
    if (studentId) {
      chips.push({
        key: ENROLLMENT_FILTER.studentId,
        label: t('trungTam.enrollments.filter.student'),
        value: this.studentName(studentId),
      });
    }
    return chips;
  });

  /** Dạng của `core-filter-chips`. */
  readonly removableChips = computed(() => chipGoDuoc(this.chips()));

  /** Mở màn: liên kết đã mang lớp thì nạp danh mục lớp để chip có tên. */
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

  /** Chọn hay xoá lớp ở bản nháp. */
  chooseClass(id: string | null): void {
    this.filters.set('classId', id ?? '');
  }

  /** Chọn hay xoá học sinh ở bản nháp; nhớ tên để chip đọc. */
  chooseStudent(id: string | null): void {
    this.filters.set('studentId', id ?? '');
    const name = this.students.labelOf(id);
    if (id && name) {
      this.studentNames.update((m) => new Map(m).set(id, name));
    }
  }

  /** "Xoá hết" của panel: bản nháp về trống và áp ngay; không đụng từ khoá. */
  clearPanel(): void {
    this.filters.resetDraft();
    this.filters.clearAll();
  }

  /** Gỡ một chip: từ khoá đi qua `applyQuery`; lớp hay học sinh thì gỡ qua `FilterState`. */
  removeChip(key: string): void {
    if (key === 'searchText') {
      this.list.applyQuery({ searchText: '' });
    } else if (key === ENROLLMENT_FILTER.classId || key === ENROLLMENT_FILTER.studentId) {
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
