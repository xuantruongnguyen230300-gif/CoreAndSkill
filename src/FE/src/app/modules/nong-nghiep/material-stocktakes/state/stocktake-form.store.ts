import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Observable, catchError, finalize, map, of, switchMap, tap } from 'rxjs';

import { ApiFailureError, type ApiFieldError } from '../../../../core/http/api-result.model';
import { dichLoi, dichLoiBatKy } from '../../../../core/http/dich-loi';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import { cauMaCon } from '../../../../shared/forms/field-errors-text';
import { todayIso } from '../../shared/models/date-text';
import { attachmentRuleOf } from '../../shared/models/document-attachment.model';
import type { AttachedFile } from '../../shared/models/file-attachment.model';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import {
  AttachmentUploadError,
  DocumentAttachmentsStore,
} from '../../shared/state/document-attachments.store';
import { decimalPlaces, parseDecimal } from '../../shared/models/production-numbers';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { RecordFormStore } from '../../shared/state/record-form.store';
import {
  type MaterialItemType,
  STOCK_CONFIG_OFF,
  type StockConfig,
  type WarehouseChoice,
} from '../../shared/stock/models/stock.model';
import { StockLookupService } from '../../shared/stock/services/stock-lookup.service';
import {
  type BookRow,
  STOCKTAKE_ERROR,
  STOCKTAKE_MAX,
  STOCKTAKE_PAGE_FROM,
  type Stocktake,
  type StocktakeBalanceResult,
} from '../models/stocktake.model';
import {
  type StocktakeFormValue,
  type StocktakeRowValue,
  toStocktakePayload,
} from '../services/stocktakes.mapper';
import type { LookupItem } from '../../shared/models/lookup.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { STOCKTAKE_SCREEN } from '../models/stocktake-screen.model';
import { StocktakesService } from '../services/stocktakes.service';

/** `id` của các ô đầu phiếu — bấm tin ở thanh chân là tới đúng ô. */
export const STOCKTAKE_FIELD_ID = {
  warehouseId: 'stocktake-form-warehouse',
  name: 'stocktake-form-name',
  takenAt: 'stocktake-form-date',
  note: 'stocktake-form-note',
  loadBook: 'stocktake-form-load-book',
} as const;

/** `id` của ô nhập `actual` hay `reason` ở hàng thứ `index` (chỉ số trong toàn bộ dòng, không phải trong trang). */
export const stocktakeRowId = (index: number, name: 'actual' | 'reason' | 'line'): string =>
  `stocktake-row-${index}-${name}`;

/**
 * Lỗi của một dòng bảng nhập: câu dưới ô Tồn thực tế và ô Lý do; `line` là lỗi MỨC DÒNG của máy chủ — dòng không còn trong sổ sách
 * của kho (`NONGNGHIEP.STOCKTAKE.LINE_NOT_IN_BOOK` ở `Lines[n]`, spec màn 64): hiện ở ô Tồn thực tế, chỉ hết khi lấy lại sổ sách.
 */
export interface RowErrors {
  readonly actual: string | null;
  readonly reason: string | null;
  readonly line: string | null;
}

const NO_ERRORS: RowErrors = { actual: null, reason: null, line: null };

/**
 * Form Lập / Sửa đợt kiểm kê (spec màn 64 mục 4; card `material-stocktakes.md`): đầu phiếu (Kho kiểm kê, Tên đợt, Thời gian, Ghi chú)
 * và BẢNG NHẬP — dòng không do người dùng thêm mà do "Lấy dữ liệu sổ sách" đổ vào, người dùng nhập Tồn thực tế và Lý do (bắt buộc khi
 * chênh ≠ 0). Hàng trăm dòng nên dòng giữ trong một tín hiệu (không `FormGroup` mỗi dòng); lọc, tìm cục bộ chỉ ẩn dòng, KHÔNG xoá số
 * đã nhập; từ 100 dòng phân trang cục bộ, số chênh lệch và lỗi đếm toàn bộ dòng. Cân bằng = Lưu rồi `post` tuần tự (`saveAndBalance`).
 */
@Injectable()
export class StocktakeFormStore extends RecordFormStore<Stocktake> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(StocktakesService);
  readonly screen = inject(STOCKTAKE_SCREEN);
  readonly k = (path: string): string => `nongNghiep.${this.screen.i18n}.${path}`;
  /** Khối tệp đính kèm (thẻ `document-attachments.md`): tải lên lúc Lưu, `attachmentIds` trong thân. */
  readonly attachments = new DocumentAttachmentsStore(
    inject(DocumentFilesService),
    this.translate,
    attachmentRuleOf(this.screen.resource),
  );
  private readonly lookup = inject(StockLookupService);
  private readonly dialogs = inject(DialogService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = STOCKTAKE_ERROR.notFound;

  readonly form = this.fb.group({
    warehouseId: this.fb.control<string | null>(null, [Validators.required]),
    name: this.fb.control('', [textRequired, Validators.maxLength(STOCKTAKE_MAX.name)]),
    takenAt: this.fb.control<string | null>(null, [Validators.required]),
    note: this.fb.control('', [Validators.maxLength(STOCKTAKE_MAX.note)]),
  });

  private readonly version = signal(0);
  private readonly _warehouses = signal<readonly WarehouseChoice[]>([]);
  private readonly _config = signal<StockConfig>(STOCK_CONFIG_OFF);
  private readonly lookups = inject(LookupOptionsService);
  private readonly _seasons = signal<readonly LookupItem[]>([]);
  /** Kho nông sản: cột Phân loại, Số lô, Mùa vụ, Hạn theo công tắc cấu hình (spec màn 73); vật tư luôn có cột Lô, Hạn. */
  readonly produce = this.screen.itemKind === 'produce';
  readonly config = this._config.asReadonly();
  readonly showGrade = computed(() => this.produce && this._config().trackByGrade);
  readonly showLot = computed(() => !this.produce || this._config().trackByLot);
  readonly showExpiry = computed(() => !this.produce || this._config().trackExpiry);
  readonly showSeason = computed(() => this.produce && this._config().trackBySeason);
  private readonly _rows = signal<readonly StocktakeRowValue[]>([]);
  readonly rows = this._rows.asReadonly();
  private readonly _loadingBook = signal(false);
  readonly loadingBook = this._loadingBook.asReadonly();
  private readonly _bookError = signal<string | null>(null);
  readonly bookError = this._bookError.asReadonly();
  private readonly _bookLoaded = signal(false);
  private readonly _touched = signal<ReadonlySet<number>>(new Set());
  private readonly _serverErrors = signal<ReadonlyMap<number, RowErrors>>(new Map());
  readonly search = signal('');
  /** Lọc cục bộ theo Loại vật tư (VTKK-AC-01.11, spec màn 64): `null` là mọi loại. Chỉ kho vật tư. */
  readonly itemType = signal<MaterialItemType | null>(null);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(50);
  private readonly _dirtyRows = signal(false);
  private savedStocktakeId: string | null = null;
  private lastDocNo = '';
  readonly ids = STOCKTAKE_FIELD_ID;
  readonly max = STOCKTAKE_MAX;

  readonly isCounting = computed(() => (this.editing()?.status ?? 'counting') === 'counting');
  /** Đợt đã cân bằng: form Sửa chuyển về trang xem. */
  readonly notEditable = computed(() => this.editing()?.status === 'balanced');

  readonly warehouseOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    const options: CoreComboboxOption[] = this._warehouses().map((w) => ({
      key: w.id,
      label: w.name,
      description: w.code,
    }));
    if (own && !options.some((o) => o.key === own.warehouseId)) {
      options.push({
        key: own.warehouseId,
        label: own.warehouseName,
        description: own.warehouseCode,
      });
    }
    return options;
  });

  /** Kho đã chọn khoá khi Sửa và khi đã có dòng sổ sách — đổi kho phải lấy lại sổ (spec màn 64). */
  readonly warehouseLocked = computed(() => this.isEdit() || this._rows().length > 0);

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
  }

  override init(id: string | null): void {
    this.lookup
      .warehouses(this.screen.itemKind)
      .pipe(catchError(() => of([] as readonly WarehouseChoice[])))
      .subscribe((w) => this._warehouses.set(w));
    if (this.produce) {
      this.lookup
        .config('produce')
        .pipe(catchError(() => of(STOCK_CONFIG_OFF)))
        .subscribe((c) => this._config.set(c));
      this.lookups
        .items('seasons')
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((l) => this._seasons.set(l));
    }
    super.init(id);
  }

  override hasUnsavedChanges(): boolean {
    return super.hasUnsavedChanges() || this._dirtyRows();
  }

  /** Tên mùa vụ của dòng (cột Mùa vụ, kho nông sản theo dõi kho theo mùa vụ). */
  seasonName(id: string | null): string {
    return id === null ? '' : (this._seasons().find((s) => s.id === id)?.name ?? '');
  }

  titleKey(): string {
    return this.k(`form.${this.isEdit() ? 'titleEdit' : 'titleCreate'}`);
  }

  // ---- bảng nhập ----
  private num(raw: string): number | null {
    return parseDecimal(raw);
  }

  /** Chênh lệch = thực tế − sổ sách; `null` khi chưa nhập hay nhập sai. */
  diffOf(row: StocktakeRowValue): number | null {
    const actual = this.num(row.actual);
    return actual === null || actual < 0
      ? null
      : Math.round((actual - row.bookQuantity) * 1e4) / 1e4;
  }

  /** Lỗi một dòng (đã hiện hay chưa do `submitted` hay đã rời ô). */
  rowErrors(index: number): RowErrors {
    this.version();
    const server = this._serverErrors().get(index);
    const row = this._rows()[index];
    if (row === undefined) return NO_ERRORS;
    const shown = this.submitted() || this._touched().has(index);
    if (!shown && !server) return NO_ERRORS;
    const t = (key: string): string => this.translate.instant(key) as string;
    const raw = row.actual.trim();
    const actual = this.num(row.actual);
    let actualError: string | null = null;
    if (raw === '') actualError = t(this.k('validation.actualRequired'));
    else if (actual === null || decimalPlaces(raw) > 4)
      actualError = t('nongNghiep.chung.chungTu.loi.soLuong');
    else if (actual < 0) actualError = t(this.k('validation.actualNegative'));
    const diff = this.diffOf(row);
    const reasonError =
      diff !== null && diff !== 0 && row.reason.trim() === ''
        ? t(this.k('validation.reasonRequired'))
        : null;
    return {
      actual: server?.actual ?? actualError,
      reason: server?.reason ?? reasonError,
      line: server?.line ?? null,
    };
  }

  /** Số dòng chưa hợp lệ (đếm toàn bộ dòng, không chỉ trang đang xem); dòng máy chủ báo không còn trong sổ cũng tính. */
  readonly invalidRowCount = computed(() => {
    this.version();
    const server = this._serverErrors();
    let count = 0;
    this._rows().forEach((row, i) => {
      const e = this.rowCheck(row);
      if (e.actual !== null || e.reason !== null || (server.get(i)?.line ?? null) !== null) count++;
    });
    return count;
  });

  private rowCheck(row: StocktakeRowValue): RowErrors {
    const raw = row.actual.trim();
    const actual = this.num(row.actual);
    const actualError =
      raw === '' || actual === null || actual < 0 || decimalPlaces(raw) > 4 ? 'x' : null;
    const diff = this.diffOf(row);
    const reasonError = diff !== null && diff !== 0 && row.reason.trim() === '' ? 'x' : null;
    return { actual: actualError, reason: reasonError, line: null };
  }

  /** Chưa có dòng nào mà đã bấm Lưu: nhắc lấy dữ liệu sổ sách (`KHO-TB-01`). */
  readonly linesError = computed(() =>
    this.submitted() && this._rows().length === 0
      ? (this.translate.instant('nongNghiep.chung.chungTu.loi.khongCoDong') as string)
      : null,
  );

  /** Số dòng chênh lệch ≠ 0 (chân bảng). */
  readonly diffCount = computed(
    () => this._rows().filter((r) => (this.diffOf(r) ?? 0) !== 0).length,
  );
  readonly underCount = computed(
    () => this._rows().filter((r) => (this.diffOf(r) ?? 0) < 0).length,
  );
  readonly overCount = computed(() => this._rows().filter((r) => (this.diffOf(r) ?? 0) > 0).length);

  /** Chỉ số (trong toàn bộ dòng) của các dòng qua bộ lọc tìm cục bộ — chỉ ẩn dòng, không xoá số đã nhập. */
  readonly visibleIndices = computed(() => {
    const q = this.search().trim().toLowerCase();
    const type = this.itemType();
    const indices: number[] = [];
    this._rows().forEach((r, i) => {
      if (type !== null && r.itemType !== type) return;
      if (
        q === '' ||
        r.itemName.toLowerCase().includes(q) ||
        r.itemCode.toLowerCase().includes(q) ||
        (r.lotNo ?? '').toLowerCase().includes(q)
      )
        indices.push(i);
    });
    return indices;
  });

  readonly paged = computed(() => this.visibleIndices().length >= STOCKTAKE_PAGE_FROM);
  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.visibleIndices().length / this.pageSize())),
  );
  readonly pageIndices = computed(() => {
    const all = this.visibleIndices();
    if (!this.paged()) return all;
    const start = Math.min(this.pageIndex(), this.pageCount() - 1) * this.pageSize();
    return all.slice(start, start + this.pageSize());
  });

  setActual(index: number, value: string): void {
    this.patchRow(index, { actual: value });
  }

  setReason(index: number, value: string): void {
    this.patchRow(index, { reason: value });
  }

  touchRow(index: number): void {
    this._touched.update((s) => new Set(s).add(index));
  }

  private patchRow(index: number, patch: Partial<StocktakeRowValue>): void {
    this._rows.update((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    // Sửa ô bỏ lỗi ô của máy chủ; lỗi mức dòng (không còn trong sổ) giữ đến khi lấy lại sổ sách — sửa số không chữa được nó.
    this._serverErrors.update((m) => {
      const prev = m.get(index);
      if (prev === undefined) return m;
      const next = new Map(m);
      if (prev.line !== null) next.set(index, { ...NO_ERRORS, line: prev.line });
      else next.delete(index);
      return next;
    });
    this._dirtyRows.set(true);
    this.version.update((n) => n + 1);
  }

  setPaging(e: { readonly page: number; readonly pageSize: number }): void {
    this.pageIndex.set(e.page - 1);
    this.pageSize.set(e.pageSize);
  }

  setSearch(text: string): void {
    this.search.set(text);
    this.pageIndex.set(0);
  }

  /** Lọc theo Loại vật tư: chỉ ẩn dòng, không xoá số đã nhập; về trang đầu. */
  setItemType(type: MaterialItemType | null): void {
    this.itemType.set(type);
    this.pageIndex.set(0);
  }

  // ---- Lấy dữ liệu sổ sách ----
  /** Đã có số thực tế nhập dở: lấy lại sẽ xoá số đó nên phải hỏi (spec màn 64, `VTKK-AC-01.9`). */
  readonly hasEnteredActuals = computed(() => this._rows().some((r) => r.actual.trim() !== ''));

  loadBook(): void {
    const warehouseId = this.form.controls.warehouseId.value;
    if (warehouseId === null || this._loadingBook()) return;
    this._loadingBook.set(true);
    this._bookError.set(null);
    this.service
      .bookData(warehouseId)
      .pipe(finalize(() => this._loadingBook.set(false)))
      .subscribe({
        next: (rows) => {
          this._rows.set(rows.map(toRow));
          this._bookLoaded.set(true);
          this._touched.set(new Set());
          this._serverErrors.set(new Map());
          this._dirtyRows.set(true);
          this.pageIndex.set(0);
          this.version.update((n) => n + 1);
        },
        error: (err: unknown) => this._bookError.set(dichLoiBatKy(this.translate, err)),
      });
  }

  readonly bookLoaded = this._bookLoaded.asReadonly();

  // ---- lỗi đầu phiếu ----
  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      warehouseId: text(c.warehouseId),
      name: text(c.name),
      takenAt: text(c.takenAt),
      note: text(c.note),
    };
  });

  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const f = (name: string): string => this.k(`form.field.${name}`);
    const section = 'nongNghiep.chung.chungTu.section.chung';
    const spec = (
      id: string,
      target: string,
      label: string,
      text: string | null,
    ): FormMessageSpec => ({
      id: `stocktake-${id}`,
      sectionKey: section,
      labelKey: label,
      target,
      text,
    });
    const rows: FormMessageSpec[] = [];
    this._rows().forEach((r, i) => {
      const e2 = this.rowErrors(i);
      if (e2.line !== null)
        rows.push({
          id: `stocktake-row-${i}-line`,
          sectionKey: this.k('form.section.lines'),
          labelKey: this.k('form.line.item'),
          target: stocktakeRowId(i, 'actual'),
          text: `${r.itemName}: ${e2.line}`,
        });
      if (e2.actual !== null)
        rows.push({
          id: `stocktake-row-${i}-actual`,
          sectionKey: this.k('form.section.lines'),
          labelKey: this.k('form.line.actual'),
          target: stocktakeRowId(i, 'actual'),
          text: `${r.itemName}: ${e2.actual}`,
        });
      if (e2.reason !== null)
        rows.push({
          id: `stocktake-row-${i}-reason`,
          sectionKey: this.k('form.section.lines'),
          labelKey: this.k('form.line.reason'),
          target: stocktakeRowId(i, 'reason'),
          text: `${r.itemName}: ${e2.reason}`,
        });
    });
    return buildFormMessages(
      [
        spec('warehouse', STOCKTAKE_FIELD_ID.warehouseId, f('warehouse'), e.warehouseId),
        spec('name', STOCKTAKE_FIELD_ID.name, f('name'), e.name),
        spec('takenAt', STOCKTAKE_FIELD_ID.takenAt, f('takenAt'), e.takenAt),
        spec('note', STOCKTAKE_FIELD_ID.note, 'nongNghiep.chung.chungTu.field.ghiChu', e.note),
        ...rows.slice(0, 20),
      ],
      (key) => this.translate.instant(key) as string,
    );
  });

  /**
   * Kiểm đủ như Cân bằng: đầu phiếu, có dòng, mọi dòng có Tồn thực tế, chênh có Lý do (`VTKK-AC-01.8`). Có dòng chưa hợp lệ thì đưa
   * dòng đầu tiên vào trang đang xem — bỏ lọc nếu lọc đang ẩn nó, sang trang cục bộ chứa nó — để focus về được ô lỗi đầu (spec màn
   * 64, mục *Trạng thái*: *kiểm tra dữ liệu*), như lỗi dòng không còn trong sổ của máy chủ. Chỉ khi đầu phiếu đã hợp lệ: đầu phiếu
   * lỗi thì ô đầu phiếu nhận focus trước.
   */
  override validate(): boolean {
    const ok = super.validate();
    const rowsOk = this.invalidRowCount() === 0 && this._rows().length > 0;
    if (!ok || !rowsOk) {
      // Đầu phiếu còn lỗi thì focus về ô đầu phiếu (đứng trước bảng): không đụng tới lọc và trang của bảng.
      if (ok) {
        const first = this.firstInvalidRow();
        if (first !== null) this.revealRow(first);
        this.bumpFailedSubmits();
      }
      return false;
    }
    return true;
  }

  /** Chỉ số (trong toàn bộ dòng) của dòng chưa hợp lệ đầu tiên; `null` khi mọi dòng hợp lệ. */
  private firstInvalidRow(): number | null {
    const server = this._serverErrors();
    const index = this._rows().findIndex((row, i) => {
      const e = this.rowCheck(row);
      return e.actual !== null || e.reason !== null || (server.get(i)?.line ?? null) !== null;
    });
    return index < 0 ? null : index;
  }

  // ---- RecordFormStore ----
  protected fetch(id: string): Observable<Stocktake> {
    return this.service.get(id);
  }

  /** Người dùng thêm hay gỡ tệp: đổi danh sách và đánh dấu form đã đổi — để [Lưu] gửi và `unsavedChangesGuard` hỏi. */
  setAttachments(files: readonly AttachedFile[]): void {
    this.attachments.setFiles(files);
    this.form.markAsDirty();
  }

  private value(): StocktakeFormValue {
    const v = this.form.getRawValue();
    return {
      warehouseId: v.warehouseId,
      name: v.name,
      takenAt: v.takenAt,
      note: v.note,
      rows: this._rows(),
    };
  }

  /** Tải các tệp vừa chọn trước (một tệp hỏng thì dừng, không gọi `POST`), rồi `POST` thân mang `attachmentIds`. */
  protected insert(): Observable<unknown> {
    return this.attachments
      .upload()
      .pipe(
        switchMap((ids) =>
          this.service.create(this.payload(null, ids)).pipe(tap((r) => (this.lastDocNo = r.docNo))),
        ),
      );
  }

  protected replace(record: Stocktake): Observable<unknown> {
    this.lastDocNo = record.docNo;
    return this.attachments
      .upload()
      .pipe(switchMap((ids) => this.service.update(record.id, this.payload(record, ids))));
  }

  private payload(record: Stocktake | null, ids: readonly string[]): Record<string, unknown> {
    return toStocktakePayload(this.value(), {
      create: record === null,
      ...(record === null ? {} : { version: record.version }),
      ...this.attachments.field(ids, record === null),
    });
  }

  protected populate(s: Stocktake | null): void {
    this.form.reset({
      warehouseId: s?.warehouseId ?? null,
      name: s?.name ?? '',
      takenAt: s ? s.stocktakeAt.slice(0, 10) : todayIso(),
      note: s?.note ?? '',
    });
    this.form.controls.warehouseId.enable({ emitEvent: false });
    this._rows.set(
      (s?.lines ?? []).map((l) => ({
        itemType: l.itemType,
        itemId: l.itemId,
        itemCode: l.itemCode,
        itemName: l.itemName,
        baseUnit: l.baseUnit,
        lotNo: l.lotNo,
        expiryDate: l.expiryDate,
        seasonId: l.seasonId,
        gradeId: l.gradeId,
        gradeName: l.gradeName,
        gradeParentName: l.gradeParentName,
        bookQuantity: l.bookQuantity,
        actual: String(l.actualQuantity),
        reason: l.reason ?? '',
      })),
    );
    this._bookLoaded.set((s?.lines.length ?? 0) > 0);
    this._touched.set(new Set());
    this._serverErrors.set(new Map());
    this._dirtyRows.set(false);
    this._bookError.set(null);
    this.search.set('');
    this.itemType.set(null);
    this.pageIndex.set(0);
    this.savedStocktakeId = null;
    this.attachments.reset(s?.attachments ?? []);
    this.version.update((n) => n + 1);
  }

  protected savedMessage(): string {
    return this.translate.instant(this.k('toast.saved'), {
      docNo: this.lastDocNo,
    }) as string;
  }

  override save(done: (saved: { id: string; created: boolean }) => void): void {
    super.save((saved) => {
      this._dirtyRows.set(false);
      done(saved);
    });
  }

  /** Lỗi của lần Lưu: lỗi dòng vào ô của dòng; đã có đợt dở của kho thì hộp thông báo `warning` (`VTKK-TB-03`). */
  protected override fail(rawErr: unknown): void {
    // Tệp hỏng lúc tải lên: câu đã ở dưới khối tệp (`attachments.error`), không còn gì cho khu lỗi chung.
    if (rawErr instanceof AttachmentUploadError) return;
    // Lỗi `AttachmentIds…` của máy chủ cũng xuống dưới khối tệp.
    const err = this.attachments.absorbFailure(rawErr);
    if (err instanceof ApiFailureError) {
      const code = err.body?.error.code;
      if (code === STOCKTAKE_ERROR.activeExists || code === STOCKTAKE_ERROR.alreadyBalanced) {
        this.dialogs
          .notify({
            title: this.translate.instant(this.k('title')) as string,
            message: dichLoi(this.translate, err.body, err.status),
            tone: 'warning',
          })
          .subscribe();
        return;
      }
      const fields = err.body?.error.fieldErrors;
      if (fields) {
        const rowErrors = new Map<number, RowErrors>();
        const header: Record<string, readonly ApiFieldError[]> = {};
        for (const [key, list] of Object.entries(fields)) {
          const line = /^Lines\[(\d+)\]$/.exec(key);
          if (line && list.length > 0) {
            const index = Number(line[1]);
            const prev = rowErrors.get(index) ?? NO_ERRORS;
            rowErrors.set(index, { ...prev, line: cauMaCon(this.translate, list[0]) });
            continue;
          }
          const m = /^Lines\[(\d+)\]\.(ActualQuantity|Reason)$/.exec(key);
          if (m && list.length > 0) {
            const index = Number(m[1]);
            const text = cauMaCon(this.translate, list[0]);
            const prev = rowErrors.get(index) ?? NO_ERRORS;
            rowErrors.set(
              index,
              m[2] === 'Reason' ? { ...prev, reason: text } : { ...prev, actual: text },
            );
          } else {
            header[key === 'StocktakeAt' ? 'TakenAt' : key] = list;
          }
        }
        if (rowErrors.size > 0) this._serverErrors.set(rowErrors);
        const firstLine = [...rowErrors.entries()]
          .filter(([, e]) => e.line !== null)
          .map(([i]) => i)
          .sort((a, b) => a - b)[0];
        super.fail(
          new ApiFailureError(
            {
              ...err.body!,
              error: { ...err.body!.error, fieldErrors: header },
            },
            err.status,
          ),
        );
        this.version.update((n) => n + 1);
        // Dòng không còn trong sổ: đưa dòng đầu bị báo vào trang đang xem rồi focus vào ô Tồn thực tế của nó (spec màn 64).
        if (firstLine !== undefined) {
          this.revealRow(firstLine);
          this.bumpFailedSubmits();
        }
        return;
      }
    }
    super.fail(err);
  }

  /** Đưa dòng `index` vào trang đang xem: bỏ lọc nếu lọc đang ẩn nó, rồi chuyển sang trang cục bộ chứa nó. */
  private revealRow(index: number): void {
    if (!this.visibleIndices().includes(index)) {
      this.search.set('');
      this.itemType.set(null);
    }
    const position = this.visibleIndices().indexOf(index);
    if (position >= 0) this.pageIndex.set(Math.floor(position / this.pageSize()));
  }

  /** Lưu rồi Cân bằng tuần tự — chỉ coi xong khi cả hai xong (`KHO-BR-10`). */
  saveAndBalance(): Observable<StocktakeBalanceResult> {
    this.savedStocktakeId = null;
    const editing = this.editing();
    const save$: Observable<string> =
      editing === null
        ? this.attachments.upload().pipe(
            switchMap((ids) => this.service.create(this.payload(null, ids))),
            tap((r) => (this.lastDocNo = r.docNo)),
            map((r) => r.id),
          )
        : this.form.dirty || this._dirtyRows()
          ? this.attachments.upload().pipe(
              switchMap((ids) => this.service.update(editing.id, this.payload(editing, ids))),
              map(() => editing.id),
            )
          : of(editing.id);
    return save$.pipe(
      tap((id) => {
        this.savedStocktakeId = id;
        this.form.markAsPristine();
        this._dirtyRows.set(false);
      }),
      switchMap((id) => this.service.balance(id, this.lastDocNo || (editing?.docNo ?? ''))),
    );
  }

  get savedId(): string | null {
    return this.savedStocktakeId;
  }

  /** Lỗi theo ô của bước Lưu trong lượt Cân bằng → vào ô, hộp xác nhận đóng; trả `true` khi đã xử lý. */
  handleSaveFailure(err: unknown): boolean {
    // Một tệp hỏng lúc tải lên: câu đã ở dưới khối tệp, hộp xác nhận đóng.
    if (err instanceof AttachmentUploadError) return true;
    if (!(err instanceof ApiFailureError) || this.savedStocktakeId !== null) return false;
    if (err.body?.error.fieldErrors && Object.keys(err.body.error.fieldErrors).length > 0) {
      this.fail(err);
      this.validate();
      return true;
    }
    if (err.body?.error.code === STOCKTAKE_ERROR.activeExists) {
      this.fail(err);
      return true;
    }
    return false;
  }
}

function toRow(b: BookRow): StocktakeRowValue {
  return {
    itemType: b.itemType,
    itemId: b.itemId,
    itemCode: b.itemCode,
    itemName: b.itemName,
    baseUnit: b.baseUnit,
    lotNo: b.lotNo,
    expiryDate: b.expiryDate,
    seasonId: b.seasonId,
    gradeId: b.gradeId,
    gradeName: b.gradeName,
    gradeParentName: b.gradeParentName,
    bookQuantity: b.bookQuantity,
    actual: '',
    reason: '',
  };
}
