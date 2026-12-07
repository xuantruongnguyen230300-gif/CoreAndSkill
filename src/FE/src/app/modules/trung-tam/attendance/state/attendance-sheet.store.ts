import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subscription, finalize, map, merge } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiChoMan } from '../../../../core/http/dich-loi';
import { injectCoreLocale } from '../../../../core/config/core-i18n';
import { ToastService } from '../../../../core/toast/toast.service';
import { coreTodayIso } from '../../../../shared/components/calendar/public-api';
import {
  CORE_DEFAULT_PAGE_SIZE,
  type CorePageSize,
  type CorePageState,
} from '../../../../shared/components/pagination/public-api';
import { fieldErrorsText } from '../../../../shared/forms/field-errors-text';
import { displayDate } from '../../../../shared/pipes/format/format-date';
import { ATTENDANCE_PERMISSION } from '../models/attendance-permissions';
import {
  ATTENDANCE_ERROR,
  CONCURRENCY_CONFLICT,
  type AttendanceSheet,
  type AttendanceStatus,
} from '../models/attendance.model';
import { AttendanceService } from '../services/attendance.service';
import { AttendanceClassOptionsStore } from './attendance-class-options.store';
import {
  type AttendanceEdits,
  clampPage,
  countStatuses,
  countUnmarked,
  currentStatus,
  pageOf,
  payloadRows,
  scheduleText,
  searchRows,
  sortRowsByStudent,
  withStatus,
} from './attendance-grid';

/** Lớp và ngày đang được hiện — đủ cả hai và ngày hợp lệ mới tải được. */
export interface AttendanceSelection {
  readonly classId: string;
  readonly date: string;
}

/** Một hàng của lưới, đã kèm trạng thái ĐANG HIỆN và tên nhóm của `Segmented` (tính một lần mỗi trang, không pipe trong hàng). */
export interface AttendanceGridRow {
  readonly enrollmentId: string;
  readonly studentName: string;
  readonly birthDate: string | null;
  readonly status: AttendanceStatus;
  readonly groupLabel: string;
}

/** Chế độ của ô Điểm danh — bảng *Ba chế độ* của spec màn. */
export type AttendanceView = 'none' | 'create' | 'edit' | 'readonly' | 'noSession';

/** Vì sao thân lưới rỗng — ba ca khác câu chữ, không gộp (spec màn, mục *Trạng thái*). */
export type AttendanceEmptyKind = 'noClass' | 'noEnrollment' | 'noSession' | 'noResults';

const SORT_BY = 'student';
const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Trạng thái màn Điểm danh (`Design/Screens/42…`, mục *Điểm danh*): lớp, ngày, bảng điểm danh, lựa chọn đang sửa, tìm, sắp
 * xếp, trang. Cấp ở `providers` của trang (ADR-0049). Danh sách học sinh không phân trang theo nghiệp vụ, nên tìm, sắp xếp
 * và cắt trang làm tại chỗ; lựa chọn giữ theo khoá ghi danh nên đổi trang hay sắp xếp không làm mất thay đổi chưa lưu.
 *
 * Đổi Lớp hay Ngày khi `dirty` thì KHÔNG đổi: hai ô trả về giá trị cũ, `confirmDiscard` bật hỏi "ở lại hay bỏ" và việc đổi
 * chờ trong `pending`. Một lần Lưu gửi cả buổi; sau khi lưu gọi lại GET để có `sessionId` và `version` mới.
 */
@Injectable()
export class AttendanceSheetStore {
  private readonly service = inject(AttendanceService);
  private readonly auth = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly locale = injectCoreLocale();
  readonly classes = inject(AttendanceClassOptionsStore);

  /** Đổi khi bản dịch về hay đổi ngôn ngữ — mốc để tên nhóm của từng hàng tính lại (dịch MỘT lần mỗi trang, không pipe trong hàng). */
  private readonly translationTick = toSignal(
    this.translate.stream('trungTam.attendance.row.groupLabel'),
  );

  /** Hôm nay — `max` của ô Ngày; không điểm danh ngày tương lai (DD-BR-03). */
  readonly today = coreTodayIso();
  readonly classControl = new FormControl<string | null>(null);
  readonly dateControl = new FormControl<string | null>(this.today);
  /** Đổi mỗi lần ô Ngày đổi giá trị hay trạng thái — để câu lỗi dưới ô tính lại. */
  private readonly dateTick = toSignal(
    merge(this.dateControl.valueChanges, this.dateControl.statusChanges).pipe(map(() => ({}))),
    { initialValue: {} },
  );

  private readonly _applied = signal<AttendanceSelection | null>(null);
  /** Lớp và ngày đang hiện trên lưới; `null` khi chưa chọn đủ hay ngày không hợp lệ. */
  readonly applied = this._applied.asReadonly();
  private readonly _sheet = signal<AttendanceSheet | null>(null);
  readonly sheet = this._sheet.asReadonly();
  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  private readonly _loadFailed = signal(false);
  readonly loadFailed = this._loadFailed.asReadonly();
  private readonly _edits = signal<AttendanceEdits>(new Map());
  readonly edits = this._edits.asReadonly();
  private readonly _saving = signal(false);
  readonly saving = this._saving.asReadonly();
  private readonly _rosterChanged = signal(false);
  /** Máy chủ từ chối vì danh sách học sinh đã đổi: `Alert` kèm nút "Tải lại". */
  readonly rosterChanged = this._rosterChanged.asReadonly();
  private readonly _dateServerError = signal<string | null>(null);

  private readonly _searchText = signal('');
  readonly searchText = this._searchText.asReadonly();
  private readonly _page = signal(1);
  private readonly _pageSize = signal<CorePageSize>(CORE_DEFAULT_PAGE_SIZE);
  readonly pageSize = this._pageSize.asReadonly();
  private readonly _sortBy = signal<string | null>(SORT_BY);
  /** Cột sắp xếp đang chỉ ra trên tiêu đề: `student` (mặc định, tăng) hoặc `null` khi người dùng bỏ sắp xếp — thứ tự về tăng. */
  readonly sortBy = this._sortBy.asReadonly();
  private readonly _sortDescending = signal(false);
  readonly sortDescending = this._sortDescending.asReadonly();

  private readonly _confirmDiscard = signal(false);
  /** Hộp hỏi bỏ thay đổi chưa lưu khi đổi Lớp hay Ngày. */
  readonly confirmDiscard = this._confirmDiscard.asReadonly();
  private pending: { classId: string | null; date: string | null } | null = null;
  /** Giá trị hai ô đã được chấp nhận lần cuối — chỗ trả về khi người dùng chọn ở lại. */
  private readonly committed = signal<{ classId: string | null; date: string | null }>({
    classId: null,
    date: this.today,
  });
  private loadSub: Subscription | null = null;

  readonly canCreate = computed(() => this.auth.coQuyen(ATTENDANCE_PERMISSION.create));
  readonly canUpdate = computed(() => this.auth.coQuyen(ATTENDANCE_PERMISSION.update));

  readonly view = computed<AttendanceView>(() => {
    const sheet = this._sheet();
    if (sheet === null) return 'none';
    if (sheet.sessionId === null) return this.canCreate() ? 'create' : 'noSession';
    return this.canUpdate() ? 'edit' : 'readonly';
  });
  /** Ô Điểm danh là `Segmented` (buổi mới có quyền Thêm, buổi đã lưu có quyền Sửa); ngược lại là `core-tag` chỉ đọc. */
  /** Buổi đã có trên máy chủ ('Đã điểm danh') hay còn là buổi mới. */
  readonly sessionSaved = computed(() => (this._sheet()?.sessionId ?? null) !== null);
  readonly editable = computed(() => this.view() === 'create' || this.view() === 'edit');
  readonly dirty = computed(() => this._edits().size > 0);
  /** Học sinh của buổi đã lưu chưa có dòng điểm danh — lưu lần nữa để có dòng cho họ. */
  private readonly unmarked = computed(() => countUnmarked(this._sheet()?.rows ?? []));
  /** Khoá lý do của nút Lưu khi đang vô hiệu; `null` khi bấm được. Buổi mới luôn bấm được (cả lớp có mặt cũng là một buổi). */
  readonly saveDisabledReason = computed<string | null>(() => {
    if (this._rosterChanged()) return 'trungTam.attendance.action.saveDisabledRoster';
    if (this.view() === 'edit' && !this.dirty() && this.unmarked() === 0) {
      return 'trungTam.attendance.action.saveDisabled';
    }
    return null;
  });

  private readonly allRows = computed(() => this._sheet()?.rows ?? []);
  private readonly filtered = computed(() => searchRows(this.allRows(), this._searchText()));
  /** Số dòng sau khi tìm — `totalCount` của lưới. */
  readonly totalCount = computed(() => this.filtered().length);
  readonly page = computed(() => clampPage(this.totalCount(), this._page(), this._pageSize()));

  /** Số đếm trên cả danh sách, tính cả thay đổi chưa lưu. */
  readonly counts = computed(() => countStatuses(this.allRows(), this._edits()));
  /** Dải tóm tắt chỉ vẽ khi đã tải được danh sách có dòng và người xem thấy danh sách. */
  readonly showSummary = computed(
    () => this.allRows().length > 0 && this.view() !== 'noSession' && !this._loadFailed(),
  );

  readonly emptyKind = computed<AttendanceEmptyKind | null>(() => {
    if (this._applied() === null) return 'noClass';
    if (this._sheet() === null) return null;
    if (this.view() === 'noSession') return 'noSession';
    if (this.allRows().length === 0) return 'noEnrollment';
    return this.filtered().length === 0 ? 'noResults' : null;
  });

  readonly gridState = computed<
    'loading-first' | 'loading' | 'ready' | 'empty' | 'empty-filtered' | 'error'
  >(() => {
    if (this._applied() === null) return 'empty';
    if (this._loadFailed()) return 'error';
    if (this._sheet() === null) return 'loading-first';
    const kind = this.emptyKind();
    if (kind === 'noResults') return 'empty-filtered';
    if (kind !== null) return 'empty';
    return this._loading() ? 'loading' : 'ready';
  });

  /** Các hàng của trang đang xem. */
  readonly gridRows = computed<readonly AttendanceGridRow[]>(() => {
    this.translationTick();
    const edits = this._edits();
    const sorted = sortRowsByStudent(this.filtered(), this._sortDescending());
    return pageOf(sorted, this.page(), this._pageSize()).map((r) => ({
      enrollmentId: r.enrollmentId,
      studentName: r.studentName,
      birthDate: r.birthDate,
      status: currentStatus(r, edits),
      groupLabel: this.translate.instant('trungTam.attendance.row.groupLabel', {
        name: r.studentName,
      }) as string,
    }));
  });

  /** Gợi ý lịch học của lớp đang chọn dưới ô Ngày (DD-BR-03: chỉ gợi ý, không chặn); `undefined` khi chưa chọn lớp. */
  readonly scheduleHint = computed<string | undefined>(() => {
    const cls = this.classes.find(this.committed().classId);
    if (cls === null) return undefined;
    const text = scheduleText(cls.schedules, this.locale);
    return text === ''
      ? (this.translate.instant('trungTam.attendance.field.noScheduleHint') as string)
      : (this.translate.instant('trungTam.attendance.field.scheduleHint', {
          schedule: text,
        }) as string);
  });

  /** Câu lỗi dưới ô Ngày: ngày tương lai gõ tay, chữ không đọc được thành ngày, hay lỗi `SessionDate` của máy chủ. */
  readonly dateError = computed<string | null>(() => {
    this.dateTick();
    const server = this._dateServerError();
    const control = this.dateControl;
    const errors = control.errors;
    if (errors === null || (!control.touched && !control.dirty)) return server;
    if ('coreDateMax' in errors) {
      return this.translate.instant('trungTam.attendance.validation.futureDate') as string;
    }
    const parse: unknown = errors['coreDateParse'];
    if (typeof parse === 'object' && parse !== null) {
      return this.translate.instant('loi.CORE.CLIENT.VALIDATION_DATEINVALID', parse) as string;
    }
    return server;
  });

  constructor() {
    this.classControl.valueChanges.subscribe(() => this.onSelectionInput());
    this.dateControl.valueChanges.subscribe(() => {
      this._dateServerError.set(null);
      this.onSelectionInput();
    });
  }

  /**
   * Mở màn: nạp danh sách lớp; liên kết mang sẵn lớp thì tải ngay. Ngày của liên kết vắng, sai dạng hay ở tương lai (DD-BR-03)
   * thì dùng hôm nay.
   */
  init(classId: string | null, date: string | null): void {
    this.classes.load();
    const validDate = date !== null && DATE_ISO.test(date) && date <= this.today ? date : null;
    if (classId === null || classId === '') return;
    const day = validDate ?? this.today;
    const accepted = { classId, date: day };
    this.committed.set(accepted);
    this.classControl.setValue(classId, { emitEvent: false });
    this.dateControl.setValue(accepted.date, { emitEvent: false });
    this.apply(accepted);
  }

  // ---- đổi Lớp, Ngày ----

  private onSelectionInput(): void {
    const raw = { classId: this.classControl.value, date: this.dateControl.value };
    const next = this.selectionOf(raw);
    if (this.sameSelection(next, this._applied())) {
      this.committed.set(raw);
      return;
    }
    if (this.dirty()) {
      this.pending = raw;
      this.restoreControls();
      this._confirmDiscard.set(true);
      return;
    }
    this.committed.set(raw);
    this.apply(next);
  }

  private selectionOf(raw: {
    classId: string | null;
    date: string | null;
  }): AttendanceSelection | null {
    const hopLe = this.dateControl.errors === null && raw.date !== null && raw.date !== '';
    return raw.classId !== null && raw.classId !== '' && hopLe
      ? { classId: raw.classId, date: raw.date as string }
      : null;
  }

  private sameSelection(a: AttendanceSelection | null, b: AttendanceSelection | null): boolean {
    return a === b || (a !== null && b !== null && a.classId === b.classId && a.date === b.date);
  }

  private restoreControls(): void {
    const { classId, date } = this.committed();
    this.classControl.setValue(classId, { emitEvent: false });
    this.dateControl.setValue(date, { emitEvent: false });
  }

  /** Hộp hỏi: "Rời khỏi" — bỏ thay đổi và làm việc đổi đang chờ. */
  discardChanges(): void {
    const pending = this.pending;
    this.pending = null;
    this._confirmDiscard.set(false);
    this._edits.set(new Map());
    if (pending === null) return;
    this.committed.set(pending);
    this.classControl.setValue(pending.classId, { emitEvent: false });
    this.dateControl.setValue(pending.date, { emitEvent: false });
    this.apply(this.selectionOf(pending));
  }

  /** Hộp hỏi: "Ở lại" — hai ô đã trả về giá trị cũ, chỉ cần đóng hộp. */
  keepEditing(): void {
    this.pending = null;
    this._confirmDiscard.set(false);
  }

  private apply(selection: AttendanceSelection | null): void {
    this._applied.set(selection);
    this._sheet.set(null);
    this._edits.set(new Map());
    this._page.set(1);
    this._searchText.set('');
    this.load();
  }

  // ---- tải bảng ----

  private load(): void {
    this.loadSub?.unsubscribe();
    this.loadSub = null;
    this._rosterChanged.set(false);
    this._loadFailed.set(false);
    const selection = this._applied();
    if (selection === null) {
      this._loading.set(false);
      return;
    }
    this._loading.set(true);
    this.loadSub = this.service
      .sheet(selection.classId, selection.date)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (sheet) => {
          this._edits.set(new Map());
          this._sheet.set(sheet);
        },
        error: () => this._loadFailed.set(true),
      });
  }

  /** Tải lại buổi hiện tại (Thử lại, "Tải lại" của Alert, sau 409): bỏ thay đổi đang sửa, giữ lớp, ngày, trang. */
  reload(): void {
    this.load();
  }

  // ---- thao tác trên lưới ----

  setStatus(enrollmentId: string, status: AttendanceStatus): void {
    if (!this.editable() || this._saving() || this._loading()) return;
    const row = this.allRows().find((r) => r.enrollmentId === enrollmentId);
    if (row === undefined) return;
    this._edits.set(withStatus(this._edits(), row, status));
  }

  setSearch(text: string): void {
    this._searchText.set(text);
    this._page.set(1);
  }

  /** Cột Học sinh là cột sắp xếp duy nhất: tăng → giảm → bỏ (về tăng, thứ tự mặc định). */
  setSort(sortBy: string | null, descending: boolean): void {
    this._sortBy.set(sortBy);
    this._sortDescending.set(sortBy === SORT_BY && descending);
  }

  setPaging(state: CorePageState): void {
    this._page.set(state.page);
    this._pageSize.set(state.pageSize);
  }

  // ---- lưu ----

  /** [Lưu điểm danh]: buổi mới thì tạo, buổi đã có thì cập nhật buổi đó — không bao giờ tạo buổi thứ hai (DD-BR-02). */
  save(): void {
    const sheet = this._sheet();
    const selection = this._applied();
    if (sheet === null || selection === null || !this.editable() || this._saving()) return;
    if (this.saveDisabledReason() !== null) return;
    this._saving.set(true);
    this.classControl.disable({ emitEvent: false });
    this.dateControl.disable({ emitEvent: false });
    this._dateServerError.set(null);
    const rows = payloadRows(sheet.rows, this._edits());
    const created = sheet.sessionId === null;
    const call: Observable<unknown> =
      sheet.sessionId === null
        ? this.service.create({
            classId: selection.classId,
            sessionDate: selection.date,
            note: sheet.note,
            rows,
          })
        : this.service.update(sheet.sessionId, {
            note: sheet.note,
            rows,
            version: sheet.version ?? '',
          });
    call
      .pipe(
        finalize(() => {
          this._saving.set(false);
          this.classControl.enable({ emitEvent: false });
          this.dateControl.enable({ emitEvent: false });
        }),
      )
      .subscribe({
        next: () => this.saved(sheet, created),
        error: (err: unknown) => this.fail(err),
      });
  }

  private saved(sheet: AttendanceSheet, created: boolean): void {
    const key = created ? 'trungTam.attendance.toast.created' : 'trungTam.attendance.toast.updated';
    this.toast.thanhCong(
      this.translate.instant(key, {
        className: sheet.className,
        date: displayDate(sheet.sessionDate, { locale: this.locale }),
      }) as string,
    );
    // `version` do cơ sở dữ liệu sinh lúc commit: lấy lại buổi để có `sessionId`, `version` và dải tóm tắt "Đã điểm danh".
    this.load();
  }

  /**
   * 409 (người khác lưu trước, hay buổi của (lớp, ngày) đã có): toast cảnh báo rồi tải lại buổi, bỏ thay đổi dở — không đè
   * im lặng. Danh sách học sinh đã đổi: `Alert` kèm "Tải lại", thay đổi dở còn nguyên tới khi tải lại. Lỗi `SessionDate`: dưới
   * ô Ngày. Còn lại: toast lỗi theo câu của mã; lớp lỗi xuyên suốt đã có hộp của interceptor.
   */
  private fail(err: unknown): void {
    if (!(err instanceof ApiFailureError)) {
      this.toast.loi(cauLoiKhongPhaiApi(this.translate));
      return;
    }
    const code = err.body?.error.code;
    if (code === CONCURRENCY_CONFLICT) {
      const message = dichLoiChoMan(this.translate, err);
      if (message !== null) this.toast.canhBao(message);
      this.load();
      return;
    }
    if (code === ATTENDANCE_ERROR.rosterChanged) {
      this._rosterChanged.set(true);
      return;
    }
    const dateErrors = Object.entries(err.body?.error.fieldErrors ?? {}).find(
      ([key]) => key.toLowerCase() === 'sessiondate',
    );
    if (dateErrors !== undefined && dateErrors[1].length > 0) {
      this._dateServerError.set(
        this.translate.instant(
          `loi.${dateErrors[1][0].code}`,
          dateErrors[1][0].messageParams ?? {},
        ) as string,
      );
      return;
    }
    const message = fieldErrorsText(this.translate, err);
    if (message !== null) this.toast.loi(message);
  }
}
