import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { Observable, Subject, catchError, map, of, switchMap, tap } from 'rxjs';

import { ApiFailureError } from '../../../../../core/http/api-result.model';
import type { CoreMessage } from '../../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import { withRowKeys } from '../../catalog/state/catalog-failure';
import { todayIso } from '../../models/date-text';
import { numberToInput } from '../../models/production-numbers';
import type { LookupItem } from '../../models/lookup.model';
import { LookupOptionsService } from '../../services/lookup-options.service';
import { type FormMessageSpec, buildFormMessages } from '../../state/form-messages';
import { decimalRule, ruleErrorText, textRequired } from '../../state/form-rules';
import { lookupComboOptions } from '../../state/lookup-combo';
import { RecordFormStore } from '../../state/record-form.store';
import { unitLabel } from '../../state/summary-text';
import { dateText } from '../../models/date-text';
import { attachmentRuleOf } from '../../models/document-attachment.model';
import type { AttachedFile } from '../../models/file-attachment.model';
import { DocumentFilesService } from '../../services/document-files.service';
import {
  AttachmentUploadError,
  DocumentAttachmentsStore,
} from '../../state/document-attachments.store';
import {
  type GradeChoice,
  type MaterialItemType,
  type PurchaseSource,
  STOCK_CONFIG_OFF,
  STOCK_ERROR,
  STOCK_ITEM_TYPES,
  type TransferAvailability,
  STOCK_MAX,
  STOCK_QUANTITY_PLACES,
  type StockBalance,
  type StockConfig,
  type StockDocument,
  type StockItemChoice,
  type StockPostResult,
  type WarehouseChoice,
  itemKey,
} from '../models/stock.model';
import { STOCK_DOC_SCREEN } from '../models/stock-doc-screen.model';
import { StockDocumentService } from '../services/stock-document.service';
import { StockLookupService, gradePath } from '../services/stock-lookup.service';
import {
  type StockFormValue,
  type StockLineFormValue,
  type StockPayloadMode,
  toOpeningPayload,
  toStockPayload,
} from '../services/stock.mapper';

/** `id` của các ô đầu phiếu — bấm tin ở thanh chân là tới đúng ô. */
export const STOCK_FIELD_ID = {
  businessType: 'stock-form-type',
  docDate: 'stock-form-date',
  recipientId: 'stock-form-recipient',
  warehouseId: 'stock-form-warehouse',
  sourceParty: 'stock-form-source',
  originId: 'stock-form-origin',
  note: 'stock-form-note',
  lines: 'stock-form-lines',
} as const;

/** `id` của ô `name` ở dòng thứ `index` (từ 0). */
export const stockLineId = (index: number, name: string): string => `stock-line-${index}-${name}`;

const K = {
  quantity: 'nongNghiep.chung.chungTu.loi.soLuong',
  noLines: 'nongNghiep.chung.chungTu.loi.khongCoDong',
  sameWarehouse: 'nongNghiep.chung.chungTu.loi.khoTrung',
  recipient: 'nongNghiep.materialIssues.validation.recipientRequired',
  grade: 'nongNghiep.chung.nongSan.loi.thieuPhanLoai',
  wasteReason: 'nongNghiep.chung.nongSan.loi.thieuLyDoHuy',
} as const;

const rule = (messageKey: string) => ({ nnRule: { messageKey } });

interface LineControls {
  warehouseId: FormControl<string | null>;
  counterWarehouseId: FormControl<string | null>;
  itemKey: FormControl<string | null>;
  lotNo: FormControl<string>;
  expiryDate: FormControl<string | null>;
  seasonId: FormControl<string | null>;
  gradeId: FormControl<string | null>;
  quantity: FormControl<string>;
  reason: FormControl<string>;
}
export type StockLineGroup = FormGroup<LineControls>;

/** Tên ô của một dòng dùng trong tin của thanh chân. */
const LINE_FIELDS = [
  'warehouseId',
  'counterWarehouseId',
  'itemKey',
  'lotNo',
  'expiryDate',
  'seasonId',
  'gradeId',
  'quantity',
  'reason',
] as const;

/** Mã trên dây của khoá lỗi dòng → tên control của form (`ItemId` là `itemKey` ở form; `Unit` hiện dưới ô Số lượng). */
function remapLineKeys(err: ApiFailureError): ApiFailureError {
  const body = err.body;
  const fieldErrors = body?.error.fieldErrors;
  if (!body || !fieldErrors) return err;
  const mapped: Record<string, (typeof fieldErrors)[string]> = {};
  for (const [key, list] of Object.entries(fieldErrors)) {
    const next = key
      .replace(/(Lines\[\d+\])\.ItemId$/, '$1.ItemKey')
      .replace(/(Lines\[\d+\])\.ItemType$/, '$1.ItemKey')
      .replace(/(Lines\[\d+\])\.Unit$/, '$1.Quantity');
    mapped[next] = [...(mapped[next] ?? []), ...list];
  }
  return new ApiFailureError(
    { ...body, error: { ...body.error, fieldErrors: mapped } },
    err.status,
  );
}

/**
 * Form Thêm / Sửa chứng từ kho (khuôn `61-…` CT2, CT4–CT6; card `material-receipts.md`): đầu phiếu và khối dòng hàng, ô nào hiện
 * phụ thuộc công tắc của cấu hình kho đọc MỘT lần khi mở. Dùng cho phiếu nhập, xuất, điều chuyển — loại phiếu do `STOCK_DOC_SCREEN`
 * khai. Phiếu xuất cấp phát cho nông hộ sinh từ yêu cầu (`origin = REQUISITION`, còn `Khởi tạo`): chỉ chọn Kho xuất, Số lô, Số
 * lượng; không thêm, xoá dòng; Loại, Đối tượng nhận, Mặt hàng chỉ đọc (spec màn 64 mục 2, `VTCP-BR-06`). Ghi sổ = Lưu rồi `post`
 * tuần tự; chỉ báo thành công khi cả hai xong (`saveAndPost`).
 */
@Injectable()
export class StockDocFormStore extends RecordFormStore<StockDocument> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(StockDocumentService);
  private readonly lookup = inject(StockLookupService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly destroyRef = inject(DestroyRef);
  readonly screen = inject(STOCK_DOC_SCREEN);
  /** Khối tệp đính kèm (thẻ `document-attachments.md`): tải lên lúc Lưu, `attachmentIds` trong thân; mọi loại phiếu kho đều có (§1). */
  readonly attachments = new DocumentAttachmentsStore(
    inject(DocumentFilesService),
    this.translate,
    attachmentRuleOf(this.screen.resource),
  );

  protected readonly notFoundCode = STOCK_ERROR.docNotFound;

  // ---- dữ liệu nguồn của các ô chọn ----
  private readonly _config = signal<StockConfig>(STOCK_CONFIG_OFF);
  readonly config = this._config.asReadonly();
  private readonly _warehouses = signal<readonly WarehouseChoice[]>([]);
  private readonly _items = signal<readonly StockItemChoice[]>([]);
  private readonly _seasons = signal<readonly LookupItem[]>([]);
  private readonly _groups = signal<readonly LookupItem[]>([]);
  private readonly _grades = signal<readonly GradeChoice[]>([]);
  private readonly extraGrades = signal<readonly GradeChoice[]>([]);
  private readonly _availability = signal<TransferAvailability | null>(null);
  /** Điều kiện lập điều chuyển nông sản (`null` tới khi máy chủ trả hay khi không phải điều chuyển nông sản). */
  readonly availability = this._availability.asReadonly();
  private readonly _purchaseSources = signal<readonly PurchaseSource[]>([]);
  private readonly pickedSource = signal<PurchaseSource | null>(null);
  private readonly purchaseQuery$ = new Subject<string>();
  /** Đổi kho ở đầu phiếu xuất khi đã có dòng: chờ người dùng xác nhận (đổi kho làm các dòng mất lô). */
  readonly pendingWarehouse = signal<{ next: string | null; prev: string | null } | null>(null);
  private committedWarehouse: string | null = null;
  private readonly _loadingSources = signal(true);
  readonly loadingSources = this._loadingSources.asReadonly();
  private readonly _balances = signal<ReadonlyMap<string, readonly StockBalance[]>>(new Map());
  private readonly extraItems = signal<readonly StockItemChoice[]>([]);
  /** Mọi mặt hàng từng thấy qua các lượt tìm: mục đã chọn giữ tên, đơn vị khi kết quả tìm đổi (`_items` chỉ là lượt mới nhất). */
  private readonly knownItems = signal<ReadonlyMap<string, StockItemChoice>>(new Map());
  private readonly _itemsLoading = signal(false);
  readonly itemsLoading = this._itemsLoading.asReadonly();
  private readonly itemQuery$ = new Subject<string>();
  private itemText = '';
  private readonly extraWarehouses = signal<readonly WarehouseChoice[]>([]);
  private readonly version = signal(0);
  private readonly _announcement = signal('');
  readonly announcement = this._announcement.asReadonly();
  /** Bộ lọc ô Mặt hàng (khuôn CT4): chỉ để lọc, không thêm dòng. */
  readonly category = signal<MaterialItemType | null>(null);
  readonly materialClass = signal<string | null>(null);
  private lastDocNo = '';

  readonly form = this.fb.group({
    businessType: this.fb.control<string | null>(null, [this.businessTypeRule()]),
    docDate: this.fb.control<string | null>(null, [Validators.required]),
    /** Chỉ ở tồn đầu kỳ: kho và năm tài chính của bản (định danh — khoá sau khi tạo). */
    warehouseId: this.fb.control<string | null>(null, [this.warehouseHeadRequired()]),
    fiscalYear: this.fb.control('', [this.openingRequired()]),
    /** Kho nông sản: nguồn nhập (phiếu nhập tạo tay), phiếu thu mua nguồn (loại Nhập thu mua). */
    sourceParty: this.fb.control<string | null>(null, [this.sourcePartyRule()]),
    originId: this.fb.control<string | null>(null, [this.originRule()]),
    recipientId: this.fb.control<string | null>(null, [this.recipientRule()]),
    note: this.fb.control('', [Validators.maxLength(STOCK_MAX.note)]),
    lines: this.fb.array<StockLineGroup>([], [this.minLinesRule()]),
  });

  readonly lines: FormArray<StockLineGroup> = this.form.controls.lines;

  // ---- chế độ của phiếu ----
  /** Phiếu xuất cấp phát nông hộ sinh từ yêu cầu: sửa một phần (spec màn 64 mục 2). */
  readonly fromRequisition = computed(() => {
    const d = this.editing();
    return d !== null && d.originType === 'REQUISITION' && d.businessType === 'TO_HOUSEHOLD';
  });
  /** Phiếu không còn sửa được (đã ghi sổ, hay hệ thống sinh): trang chuyển về trang xem (CT2). */
  readonly notEditable = computed(() => {
    const d = this.editing();
    return d !== null && (d.status === 'posted' || d.isSystemGenerated);
  });
  /** Tệp đổi được: bản tồn đầu kỳ do kết chuyển sinh chỉ xem (thẻ §4 — ghi tệp cần `origin = INITIAL`). */
  readonly attachmentsEditable = computed(() => {
    const d = this.editing();
    return !(this.screen.kind === 'opening' && d !== null && d.businessType !== 'INITIAL');
  });
  readonly manualTypes = this.screen.businessTypes.filter((t) => t.manual);
  readonly hasTypes = this.manualTypes.length > 0;
  readonly kind = this.screen.kind;
  /** Kho nông sản: mặt hàng, cấu hình, kho theo loại hàng nông sản. */
  readonly produce = this.screen.itemKind === 'produce';
  readonly stockKind = this.screen.itemKind ?? 'material';
  /** Phiếu nhập, xuất nông sản: kho ở ĐẦU phiếu (một phiếu một kho), dòng không có ô Kho (spec màn 71). */
  readonly headerWarehouse = this.produce && (this.kind === 'receipt' || this.kind === 'issue');
  /** Phiếu nhập nông sản có Nguồn nhập; phiếu xuất nông sản có Lý do hủy theo loại. */
  readonly hasSourceParty = this.produce && this.kind === 'receipt';

  private readonly formValue = computed(() => {
    this.version();
    return this.form.getRawValue();
  });

  readonly showRecipient = computed(() => {
    if (!this.screen.hasRecipient) return false;
    return this.formValue().businessType === 'TO_GROUP' || this.fromRequisition();
  });

  /** Phiếu thu mua nguồn đang chọn (ô chọn đọc giá trị này; chọn mới đi qua `pickPurchaseSource`). */
  readonly originValue = computed(() => this.formValue().originId ?? null);
  /** Kho ở đầu phiếu đang chọn. */
  readonly headerWarehouseId = computed(() => this.formValue().warehouseId ?? null);
  /** Loại phiếu đang chọn là Nhập thu mua (chứng từ nguồn là phiếu thu mua hoàn thành). */
  readonly isPurchaseIn = computed(() => this.formValue().businessType === 'PURCHASE_IN');
  /** Phiếu xuất huỷ: dòng có Lý do hủy bắt buộc (NS5). */
  readonly isDisposal = computed(
    () => this.produce && this.kind === 'issue' && this.formValue().businessType === 'DISPOSAL',
  );
  /** Ô Phân loại sản phẩm hiện khi công tắc bật (NS2). */
  readonly showGrade = computed(() => this.produce && this._config().trackByGrade);
  /** Loại chọn được ở ô Loại nghiệp vụ: Sửa phiếu Nhập thu mua khoá loại; Sửa phiếu khác bỏ Nhập thu mua (card §0.1). */
  readonly typeOptions = computed(() => {
    const d = this.editing();
    if (d === null) return this.manualTypes;
    return d.businessType === 'PURCHASE_IN'
      ? this.manualTypes
      : this.manualTypes.filter((t) => t.wire !== 'PURCHASE_IN');
  });

  readonly mode = computed<StockPayloadMode>(() => {
    const c = this._config();
    return {
      kind: this.screen.kind,
      trackByLot: c.trackByLot,
      trackExpiry: c.trackExpiry,
      trackBySeason: c.trackBySeason,
      recipientRequired: this.screen.hasRecipient && this.formValue().businessType === 'TO_GROUP',
      keepOrigin: this.fromRequisition(),
      ...(this.produce
        ? {
            headerWarehouse: this.headerWarehouse,
            trackByGrade: c.trackByGrade,
            sendReason: this.isDisposal(),
            sendSourceParty: this.hasSourceParty,
          }
        : {}),
    };
  });

  // ---- tuỳ chọn ----
  readonly warehouseOptions = computed<CoreComboboxOption[]>(() => {
    const t = this.t('nongNghiep.chung.trangThai.inactive');
    const own = this.extraWarehouses();
    const selected = new Set<string>();
    for (const l of this.formValue().lines) {
      if (l.warehouseId) selected.add(l.warehouseId);
      if (l.counterWarehouseId) selected.add(l.counterWarehouseId);
    }
    const options: CoreComboboxOption[] = this._warehouses().map((w) => ({
      key: w.id,
      label: w.name,
      description: w.code,
    }));
    for (const w of own) {
      if (selected.has(w.id) && !options.some((o) => o.key === w.id)) {
        options.push({ key: w.id, label: w.name, description: `${w.code} · ${t}` });
      }
    }
    return options;
  });

  private readonly itemIndex = computed(() => {
    const map = new Map<string, StockItemChoice>();
    for (const i of this.extraItems()) map.set(i.key, i);
    for (const i of this.knownItems().values()) map.set(i.key, i);
    for (const i of this._items()) map.set(i.key, i);
    return map;
  });

  /**
   * Ô Mặt hàng (tìm trên máy chủ): kết quả lượt tìm mới nhất — chỉ mặt hàng Hoạt động, thu hẹp theo Danh mục và Loại (CT4) — cộng
   * mục đang chọn ở các dòng, luôn có mặt dù không nằm trong kết quả.
   */
  readonly itemOptions = computed<CoreComboboxOption[]>(() => {
    const cat = this.category();
    const cls = this.materialClass();
    const index = this.itemIndex();
    const inactive = this.t('nongNghiep.chung.trangThai.inactive');
    const options: CoreComboboxOption[] = [];
    const seen = new Set<string>();
    const add = (i: StockItemChoice): void => {
      if (seen.has(i.key)) return;
      seen.add(i.key);
      options.push({
        key: i.key,
        label: i.name,
        description: i.active ? i.code : `${i.code} · ${inactive}`,
      });
    };
    for (const i of this._items()) {
      if (!i.active || (cat !== null && i.type !== cat)) continue;
      if (cls !== null && i.materialClass !== cls) continue;
      add(i);
    }
    for (const l of this.formValue().lines) {
      const chosen = l.itemKey === null ? undefined : index.get(l.itemKey);
      if (chosen) add(chosen);
    }
    return options;
  });

  /** Ô Phân loại sản phẩm: mục lá hoạt động, nhãn là đường dẫn đầy đủ; mục đang chọn (kể cả đã ngừng) luôn có mặt (NS2). */
  readonly gradeOptions = computed<CoreComboboxOption[]>(() => {
    const inactive = this.t('nongNghiep.chung.trangThai.inactive');
    const options: CoreComboboxOption[] = this._grades().map((g) => ({
      key: g.id,
      label: g.label,
    }));
    const selected = new Set(this.formValue().lines.map((l) => l.gradeId));
    for (const g of this.extraGrades()) {
      if (selected.has(g.id) && !options.some((o) => o.key === g.id)) {
        options.push({ key: g.id, label: `${g.label} · ${inactive}` });
      }
    }
    return options;
  });

  /** Ô Phiếu thu mua nguồn: kết quả tìm trên máy chủ cộng phiếu đang chọn. */
  readonly purchaseSourceOptions = computed<CoreComboboxOption[]>(() => {
    const options: CoreComboboxOption[] = this._purchaseSources().map((p) => ({
      key: p.id,
      label: p.name,
      description: p.code,
    }));
    const own = this.editing();
    const picked = this.pickedSource();
    const id = this.formValue().originId;
    if (id && !options.some((o) => o.key === id)) {
      options.push({
        key: id,
        label: picked?.name ?? own?.sourceDocNo ?? id,
        ...(picked ? { description: picked.code } : {}),
      });
    }
    return options;
  });

  readonly seasonOptions = computed<CoreComboboxOption[]>(() =>
    lookupComboOptions({
      items: this._seasons(),
      activeOnly: false,
      withCode: false,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    }),
  );

  readonly groupOptions = computed<CoreComboboxOption[]>(() => {
    const own = this.editing();
    return lookupComboOptions({
      items: this._groups(),
      activeOnly: true,
      withCode: false,
      keep:
        own?.recipientId && own.recipientName
          ? { id: own.recipientId, label: own.recipientName, active: true }
          : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    this.form.controls.businessType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const c = this.form.controls;
        if (c.businessType.dirty && !this.showRecipientNow() && c.recipientId.value !== null) {
          c.recipientId.setValue(null);
          this._announcement.set(
            this.t('nongNghiep.chung.chon.daXoaCon', {
              truongCon: this.t('nongNghiep.materialIssues.form.field.recipient').toLowerCase(),
              truongCha: this.t('nongNghiep.chung.chungTu.field.loaiNghiepVu').toLowerCase(),
            }),
          );
        }
        c.recipientId.updateValueAndValidity({ emitEvent: false });
        if (c.businessType.dirty && this.produce && this.kind === 'issue') {
          this._announcement.set(
            this.t(
              this.isDisposal()
                ? 'nongNghiep.produceIssues.form.reasonShown'
                : 'nongNghiep.produceIssues.form.reasonHidden',
            ),
          );
        }
        if (c.businessType.dirty && !this.isPurchaseIn() && c.originId.value !== null) {
          c.originId.setValue(null);
          this.pickedSource.set(null);
        }
        c.originId.updateValueAndValidity({ emitEvent: false });
        c.sourceParty.updateValueAndValidity({ emitEvent: false });
        for (const l of this.lines.controls)
          l.controls.reason.updateValueAndValidity({ emitEvent: false });
      });
    this.form.controls.warehouseId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((next) => this.onHeaderWarehouse(next));
    this.purchaseQuery$
      .pipe(
        switchMap((text) =>
          this.lookup
            .purchaseSources(text.trim())
            .pipe(catchError(() => of([] as readonly PurchaseSource[]))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => this._purchaseSources.set(items));
    // Ô Mặt hàng tìm trên máy chủ: ô chọn đã chờ 250 ms sau lần gõ (`debounce` của Combobox); lượt tìm cũ bị thay, không ghi đè lượt mới.
    this.itemQuery$
      .pipe(
        tap(() => this._itemsLoading.set(true)),
        switchMap((text) =>
          this.lookup
            .items(this.stockKind, {
              searchText: text,
              ...(this.category() === null ? {} : { types: [this.category() as MaterialItemType] }),
              materialClass: this.materialClass(),
            })
            .pipe(catchError(() => of([] as readonly StockItemChoice[]))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this._items.set(items);
        this.knownItems.update((m) => new Map([...m, ...items.map((i) => [i.key, i] as const)]));
        this._itemsLoading.set(false);
      });
  }

  // ---- kho ở đầu phiếu (kho nông sản) ----
  private hasPickedItems(): boolean {
    return this.lines.controls.some((l) => l.controls.itemKey.value !== null);
  }

  private onHeaderWarehouse(next: string | null): void {
    if (!this.headerWarehouse) return;
    const control = this.form.controls.warehouseId;
    const prev = this.committedWarehouse;
    if (next === prev) return;
    // Phiếu xuất: đổi kho khi đã có dòng thì hỏi — đổi kho làm các dòng mất lô (spec màn 71).
    if (
      control.dirty &&
      this.kind === 'issue' &&
      this.hasPickedItems() &&
      this.pendingWarehouse() === null
    ) {
      this.pendingWarehouse.set({ next, prev });
      return;
    }
    this.commitWarehouse(next);
  }

  private commitWarehouse(next: string | null): void {
    this.committedWarehouse = next;
    const clear = this.kind === 'issue';
    for (const l of this.lines.controls) {
      l.controls.warehouseId.setValue(next, { emitEvent: false });
      if (clear && l.controls.lotNo.value !== '') {
        l.controls.lotNo.setValue('');
        l.controls.expiryDate.setValue(null);
      }
      this.ensureBalancesOf(l);
    }
    this.version.update((n) => n + 1);
  }

  /** Hộp "Đổi kho xuất?": đồng ý thì áp kho mới và xoá số lô ở các dòng. */
  confirmWarehouseChange(): void {
    const p = this.pendingWarehouse();
    if (p === null) return;
    this.pendingWarehouse.set(null);
    this.commitWarehouse(p.next);
    this._announcement.set(
      this.t('nongNghiep.chung.chon.daXoaCon', {
        truongCon: this.t('nongNghiep.chung.chungTu.dong.soLo').toLowerCase(),
        truongCha: this.t(`nongNghiep.${this.screen.i18n}.form.field.warehouse`).toLowerCase(),
      }),
    );
  }

  /** Hộp "Đổi kho xuất?": huỷ thì giữ kho cũ. */
  cancelWarehouseChange(): void {
    const p = this.pendingWarehouse();
    if (p === null) return;
    this.pendingWarehouse.set(null);
    this.form.controls.warehouseId.setValue(p.prev, { emitEvent: false });
    this.version.update((n) => n + 1);
  }

  // ---- ô Mặt hàng: tìm trên máy chủ ----
  /** Ô Mặt hàng gõ chữ (hay vừa mở) → hỏi lại các danh mục theo chữ đó, Danh mục và Loại đang chọn. */
  searchItems(text: string): void {
    this.itemText = text;
    this.itemQuery$.next(text);
  }

  /** Lọc Danh mục: đổi thì xoá lọc Loại (Loại phụ thuộc Danh mục) và hỏi lại theo chữ đang gõ. */
  setCategory(value: MaterialItemType | null): void {
    this.category.set(value);
    this.materialClass.set(null);
    this.itemQuery$.next(this.itemText);
  }

  setMaterialClass(value: string | null): void {
    this.materialClass.set(value);
    this.itemQuery$.next(this.itemText);
  }

  // ---- phiếu thu mua nguồn (Nhập thu mua) ----
  searchPurchaseSources(text: string): void {
    this.purchaseQuery$.next(text);
  }

  /** Chọn phiếu thu mua: điền nguồn nhập mặc định và các dòng gợi ý (số còn nhập được, hạn của phiếu) — card `produce-receipts.md` §0.1, §8. */
  pickPurchaseSource(id: string | null): void {
    const c = this.form.controls;
    const source = id === null ? null : (this._purchaseSources().find((p) => p.id === id) ?? null);
    this.pickedSource.set(source);
    c.originId.setValue(id);
    c.originId.markAsDirty();
    if (source === null) return;
    if (c.sourceParty.value === null) c.sourceParty.setValue('LINKED_HOUSEHOLD');
    this.lines.clear({ emitEvent: false });
    const rows = source.lines.filter((l) => l.remainingQuantity > 0);
    for (const l of rows) {
      this.addLine({
        warehouseId: this.committedWarehouse,
        itemKey: itemKey('AGRI_PRODUCT', l.itemId),
        quantity: numberToInput(l.remainingQuantity),
        expiryDate: source.expiryDate,
      });
    }
    if (rows.length === 0) this.addLine({ warehouseId: this.committedWarehouse });
    this.lines.markAsDirty();
    this.form.markAsDirty();
    this.version.update((n) => n + 1);
  }

  private showRecipientNow(): boolean {
    // `form` chưa dựng khi validator chạy lần đầu lúc tạo điều khiển — coi như chưa chọn loại.
    return this.screen.hasRecipient && this.form?.controls.businessType.value === 'TO_GROUP';
  }

  override init(id: string | null): void {
    this.loadSources();
    super.init(id);
  }

  titleKey(): string {
    return `nongNghiep.${this.screen.i18n}.form.${this.isEdit() ? 'titleEdit' : 'titleCreate'}`;
  }

  // ---- nạp nguồn ----
  private loadSources(): void {
    this.lookup
      .config(this.stockKind)
      .pipe(catchError(() => of(STOCK_CONFIG_OFF)))
      .subscribe((c) => {
        this._config.set(c);
        for (const l of this.lines.controls) this.revalidateLine(l);
        this._loadingSources.set(false);
      });
    this.lookup
      .warehouses(this.stockKind)
      .pipe(catchError(() => of([] as readonly WarehouseChoice[])))
      .subscribe((w) => {
        this._warehouses.set(
          this.produce && this.kind === 'transfer' ? w.filter((x) => x.physical) : w,
        );
      });
    this.searchItems('');
    if (this.produce) {
      this.lookup
        .grades()
        .pipe(catchError(() => of([] as readonly GradeChoice[])))
        .subscribe((g) => this._grades.set(g));
    }
    if (this.produce && this.kind === 'transfer') {
      this.lookup
        .transferAvailability()
        .pipe(catchError(() => of(null)))
        .subscribe((a) => this._availability.set(a));
    }
    if (this.hasSourceParty) this.purchaseQuery$.next('');
    this.lookups
      .items('seasons')
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((s) => this._seasons.set(s));
    if (this.screen.hasRecipient) {
      this.lookups
        .items('production-groups')
        .pipe(catchError(() => of([] as readonly LookupItem[])))
        .subscribe((g) => this._groups.set(g));
    }
  }

  private revalidateLine(line: StockLineGroup): void {
    for (const c of Object.values(line.controls)) c.updateValueAndValidity({ emitEvent: false });
    this.version.update((n) => n + 1);
  }

  // ---- validator ----
  private businessTypeRule(): ValidatorFn {
    return (c) =>
      this.screen.businessTypes.some((t) => t.manual) && !c.value ? { required: true } : null;
  }

  private recipientRule(): ValidatorFn {
    return (c) =>
      this.screen.hasRecipient && this.showRecipientNow() && !c.value ? rule(K.recipient) : null;
  }

  private openingRequired(): ValidatorFn {
    return (c) => (this.screen.kind === 'opening' && !c.value ? { required: true } : null);
  }

  /** Kho ở đầu bản: bắt buộc ở tồn đầu kỳ và ở phiếu nhập, xuất nông sản. */
  private warehouseHeadRequired(): ValidatorFn {
    return (c) =>
      (this.screen.kind === 'opening' || this.headerWarehouse) && !c.value
        ? { required: true }
        : null;
  }

  /** Nguồn nhập bắt buộc ở phiếu nhập nông sản tạo tay (`NSNK-AC-01.3`); phiếu Nhập thu mua mặc định nên không bắt buộc. */
  private sourcePartyRule(): ValidatorFn {
    return (c) =>
      this.hasSourceParty && c.parent?.get('businessType')?.value !== 'PURCHASE_IN' && !c.value
        ? { required: true }
        : null;
  }

  private originRule(): ValidatorFn {
    return (c) =>
      this.hasSourceParty && c.parent?.get('businessType')?.value === 'PURCHASE_IN' && !c.value
        ? { required: true }
        : null;
  }

  private minLinesRule(): ValidatorFn {
    return (c) => ((c as FormArray).length === 0 ? rule(K.noLines) : null);
  }

  private conditional(on: () => boolean): ValidatorFn {
    return (c) => (on() ? textRequiredOrNull(c) : null);
  }

  // ---- dòng ----
  /** Thêm một dòng; `value` có khi nạp lúc Sửa. */
  addLine(value?: Partial<StockLineFormValue>): StockLineGroup {
    const c = this._config;
    const isReceipt = this.screen.kind === 'receipt';
    const isOpening = this.screen.kind === 'opening';
    const isTransfer = this.screen.kind === 'transfer';
    const group: StockLineGroup = this.fb.group({
      warehouseId: this.fb.control<string | null>(
        value?.warehouseId ?? (this.headerWarehouse ? this.committedWarehouse : null),
        isOpening || this.headerWarehouse ? [] : [Validators.required],
      ),
      counterWarehouseId: this.fb.control<string | null>(value?.counterWarehouseId ?? null, [
        (ctl: AbstractControl) => {
          if (!isTransfer) return null;
          if (!ctl.value) return { required: true };
          return ctl.value === ctl.parent?.get('warehouseId')?.value ? rule(K.sameWarehouse) : null;
        },
      ]),
      itemKey: this.fb.control<string | null>(value?.itemKey ?? null, [Validators.required]),
      lotNo: this.fb.control(value?.lotNo ?? '', [
        this.conditional(() => c().trackByLot),
        Validators.maxLength(STOCK_MAX.lotNo),
      ]),
      expiryDate: this.fb.control<string | null>(value?.expiryDate ?? null, [
        (ctl) => (isReceipt && c().trackExpiry && !ctl.value ? { required: true } : null),
      ]),
      seasonId: this.fb.control<string | null>(value?.seasonId ?? null, [
        (ctl) => (c().trackBySeason && !ctl.value ? { required: true } : null),
      ]),
      gradeId: this.fb.control<string | null>(value?.gradeId ?? null, [
        (ctl) => (this.produce && c().trackByGrade && !ctl.value ? rule(K.grade) : null),
      ]),
      quantity: this.fb.control(value?.quantity ?? '', [
        decimalRule({
          messageKey: K.quantity,
          required: true,
          min: 0,
          exclusiveMin: true,
          maxPlaces: STOCK_QUANTITY_PLACES,
        }),
      ]),
      reason: this.fb.control(value?.reason ?? '', [
        Validators.maxLength(STOCK_MAX.reason),
        (ctl) => (this.isDisposal() && ctl.value.trim() === '' ? rule(K.wasteReason) : null),
      ]),
    });
    this.wireLine(group);
    this.lines.push(group);
    return group;
  }

  private wireLine(group: StockLineGroup): void {
    const c = group.controls;
    const dependent = this.screen.kind === 'issue' || this.screen.kind === 'transfer';
    c.warehouseId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.counterWarehouseId.updateValueAndValidity({ emitEvent: false });
      if (!c.warehouseId.dirty || !dependent) return;
      const had = c.itemKey.value !== null || c.lotNo.value !== '';
      c.itemKey.setValue(null);
      c.lotNo.setValue('');
      c.expiryDate.setValue(null);
      if (had)
        this.announceCleared(
          'nongNghiep.chung.chungTu.dong.matHang',
          'nongNghiep.chung.chungTu.dong.kho',
        );
    });
    c.itemKey.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (c.itemKey.dirty && dependent && (c.lotNo.value !== '' || c.expiryDate.value !== null)) {
        c.lotNo.setValue('');
        c.expiryDate.setValue(null);
        this.announceCleared(
          'nongNghiep.chung.chungTu.dong.soLo',
          'nongNghiep.chung.chungTu.dong.matHang',
        );
      }
      this.ensureBalancesOf(group);
    });
    c.gradeId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      // Phân loại là một phần của bộ chọn lô: đổi phân loại thì xoá lô (NS2).
      if (c.gradeId.dirty && dependent && (c.lotNo.value !== '' || c.expiryDate.value !== null)) {
        c.lotNo.setValue('');
        c.expiryDate.setValue(null);
        this.announceCleared(
          'nongNghiep.chung.chungTu.dong.soLo',
          'nongNghiep.chung.nongSan.dong.phanLoai',
        );
      }
      this.ensureBalancesOf(group);
    });
    c.lotNo.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (!dependent || !c.lotNo.dirty) return;
      const row = this.balancesOf(group).find((b) => (b.lotNo ?? '') === c.lotNo.value);
      c.expiryDate.setValue(row?.expiryDate ?? null);
    });
    c.counterWarehouseId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.warehouseId.updateValueAndValidity({ emitEvent: false });
    });
  }

  private announceCleared(child: string, parent: string): void {
    this._announcement.set(
      this.t('nongNghiep.chung.chon.daXoaCon', {
        truongCon: this.t(child).toLowerCase(),
        truongCha: this.t(parent).toLowerCase(),
      }),
    );
  }

  removeLine(index: number): void {
    if (this.fromRequisition()) return;
    this.lines.removeAt(index);
    this.lines.markAsDirty();
    this.form.markAsDirty();
  }

  appendLine(): void {
    if (this.fromRequisition()) return;
    this.addLine();
    this.form.markAsDirty();
  }

  // ---- tồn của kho ----
  private balanceKey(warehouseId: string, key: string, gradeId: string | null): string {
    return `${warehouseId}|${key}|${gradeId ?? ''}`;
  }

  /** Chưa chọn phân loại (khi công tắc bật) thì chưa có lô để chọn: ô Lô chờ ô Phân loại. */
  private awaitingGrade(group: StockLineGroup): boolean {
    return this.produce && this._config().trackByGrade && !group.controls.gradeId.value;
  }

  private ensureBalancesOf(group: StockLineGroup): void {
    if (this.screen.kind === 'receipt' || this.screen.kind === 'opening') return;
    const wh = group.controls.warehouseId.value;
    const key = group.controls.itemKey.value;
    if (!wh || !key) return;
    if (this.awaitingGrade(group)) return;
    const grade = group.controls.gradeId.value;
    const cacheKey = this.balanceKey(wh, key, this.produce ? grade : null);
    if (this._balances().has(cacheKey)) return;
    this._balances.update((m) => new Map(m).set(cacheKey, []));
    const { type, id } = {
      type: key.slice(0, key.indexOf('|')),
      id: key.slice(key.indexOf('|') + 1),
    };
    this.lookup
      .balances(
        wh,
        { itemType: type, itemId: id, ...(this.produce && grade ? { gradeId: grade } : {}) },
        this.stockKind,
      )
      .pipe(catchError(() => of([] as readonly StockBalance[])))
      .subscribe((rows) => {
        this._balances.update((m) => new Map(m).set(cacheKey, rows));
        this.version.update((n) => n + 1);
      });
  }

  private balancesOf(group: StockLineGroup): readonly StockBalance[] {
    const wh = group.controls.warehouseId.value;
    const key = group.controls.itemKey.value;
    if (!wh || !key) return [];
    return (
      this._balances().get(
        this.balanceKey(wh, key, this.produce ? group.controls.gradeId.value : null),
      ) ?? []
    );
  }

  /** Mặt hàng của dòng (đơn vị gốc, mã, tên). */
  itemOf(group: StockLineGroup): StockItemChoice | null {
    this.version();
    const key = group.controls.itemKey.value;
    return key ? (this.itemIndex().get(key) ?? null) : null;
  }

  /** Đơn vị tính của dòng: chỉ đơn vị gốc của mặt hàng (card `material-receipts.md` §0). */
  unitOf(group: StockLineGroup): string {
    const unit = this.itemOf(group)?.unit ?? '';
    return unit === '' ? '' : unitLabel(this.translate, unit);
  }

  /** Mục chọn lô của dòng xuất, điều chuyển: "số lô · tồn · hạn" kèm dấu hạn dùng (CT4). */
  lotOptions(group: StockLineGroup): CoreComboboxOption[] {
    this.version();
    const unit = this.unitOf(group);
    const options = this.balancesOf(group)
      .filter((b) => b.lotNo !== null)
      .map((b): CoreComboboxOption => {
        const text = this.t('nongNghiep.chung.chungTu.lo.tuyChon', {
          soLo: b.lotNo,
          ton: b.quantity,
          donVi: unit,
          han: dateText(b.expiryDate),
        });
        const flag = this.expiryFlag(b);
        return {
          key: b.lotNo ?? '',
          label: b.expiryDate === null ? text.replace(/ · hạn\s*$/, '') : text,
          ...(flag ? { description: this.t(`nongNghiep.chung.chungTu.hanDung.${flag}`) } : {}),
        };
      });
    const current = group.controls.lotNo.value;
    if (current !== '' && !options.some((o) => o.key === current)) {
      options.push({ key: current, label: current });
    }
    return options;
  }

  private expiryFlag(b: StockBalance): 'daHet' | 'sapHet' | null {
    if (b.expiryDate !== null && b.expiryDate < todayIso()) return 'daHet';
    return b.expiringSoon ? 'sapHet' : null;
  }

  /** Dấu hạn dùng của lô đang chọn ở dòng — `null` khi không có (luôn kèm chữ, không chỉ màu). */
  expiryFlagOf(group: StockLineGroup): 'daHet' | 'sapHet' | null {
    this.version();
    const lot = group.controls.lotNo.value;
    const row = this.balancesOf(group).find((b) => (b.lotNo ?? '') === lot);
    return row ? this.expiryFlag(row) : null;
  }

  /** Chữ phụ "Tồn: x đơn vị" của dòng xuất, điều chuyển; `null` khi chưa chọn đủ ô. */
  availableText(group: StockLineGroup): string | null {
    this.version();
    if (this.screen.kind === 'receipt' || this.screen.kind === 'opening') return null;
    if (!group.controls.warehouseId.value || !group.controls.itemKey.value) return null;
    const rows = this.balancesOf(group);
    const lot = group.controls.lotNo.value;
    const season = group.controls.seasonId.value;
    const config = this._config();
    const sum = rows
      .filter((b) => !config.trackByLot || (b.lotNo ?? '') === lot)
      .filter((b) => !config.trackBySeason || season === null || b.seasonId === season)
      .reduce((a, b) => a + b.quantity, 0);
    if (config.trackByLot && lot === '') return null;
    if (this.awaitingGrade(group)) return null;
    if (this.produce) {
      return this.t('nongNghiep.chung.nongSan.dong.tonKhaDungChuThich', {
        ton: sum,
        donVi: this.unitOf(group),
      });
    }
    return this.t('nongNghiep.chung.chungTu.dong.tonChuThich', {
      ton: sum,
      donVi: this.unitOf(group),
    });
  }

  // ---- lỗi ----
  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      businessType: text(c.businessType),
      docDate: text(c.docDate),
      warehouseId: text(c.warehouseId),
      sourceParty: text(c.sourceParty),
      originId: text(c.originId),
      fiscalYear: text(c.fiscalYear),
      recipientId: text(c.recipientId),
      note: text(c.note),
      lines:
        this.lines.errors !== null && (this.lines.touched || submitted) ? text(this.lines) : null,
    };
  });

  /** Câu lỗi dưới ô `name` của dòng. */
  lineError(group: StockLineGroup, name: keyof LineControls): string | null {
    this.version();
    return ruleErrorText(group.controls[name], this.submitted(), this.translate);
  }

  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const i18n = this.screen.i18n;
    const spec = (
      id: string,
      target: string,
      label: string,
      text: string | null,
    ): FormMessageSpec => ({
      id: `stock-${id}`,
      sectionKey: 'nongNghiep.chung.chungTu.section.chung',
      labelKey: label,
      target,
      text,
    });
    const header: FormMessageSpec[] = [
      spec(
        'type',
        STOCK_FIELD_ID.businessType,
        'nongNghiep.chung.chungTu.field.loaiNghiepVu',
        e.businessType,
      ),
      spec(
        'warehouse',
        'stock-form-warehouse',
        this.produce
          ? `nongNghiep.${i18n}.form.field.warehouse`
          : 'nongNghiep.materialOpeningStocks.form.field.warehouse',
        e.warehouseId,
      ),
      spec(
        'source',
        STOCK_FIELD_ID.sourceParty,
        `nongNghiep.${i18n}.form.field.source`,
        e.sourceParty,
      ),
      spec(
        'origin',
        STOCK_FIELD_ID.originId,
        `nongNghiep.${i18n}.form.field.purchaseSource`,
        e.originId,
      ),
      spec('year', 'stock-form-year', `nongNghiep.${i18n}.form.field.fiscalYear`, e.fiscalYear),
      spec('date', STOCK_FIELD_ID.docDate, `nongNghiep.${i18n}.form.field.docDate`, e.docDate),
      spec(
        'recipient',
        STOCK_FIELD_ID.recipientId,
        'nongNghiep.materialIssues.form.field.recipient',
        e.recipientId,
      ),
      spec('note', STOCK_FIELD_ID.note, 'nongNghiep.chung.chungTu.field.ghiChu', e.note),
      {
        id: 'stock-lines',
        sectionKey: 'nongNghiep.chung.chungTu.section.dong',
        labelKey: 'nongNghiep.chung.chungTu.section.dong',
        target: STOCK_FIELD_ID.lines,
        text: e.lines,
      },
    ];
    const rows: FormMessageSpec[] = [];
    this.lines.controls.forEach((line, index) => {
      for (const name of LINE_FIELDS) {
        const text = this.lineError(line, name);
        if (text === null) continue;
        rows.push({
          id: `stock-line-${index}-${name}`,
          sectionKey: 'nongNghiep.chung.chungTu.section.dong',
          labelKey: 'nongNghiep.chung.chungTu.dong.nhan',
          target: stockLineId(index, name),
          text: `${this.t('nongNghiep.chung.chungTu.dong.nhan', { n: index + 1 })}: ${text}`,
        });
      }
    });
    return buildFormMessages([...header, ...rows], (key) => this.t(key));
  });

  // ---- RecordFormStore ----
  protected fetch(id: string): Observable<StockDocument> {
    return this.service.get(id);
  }

  /** Tải các tệp vừa chọn trước (một tệp hỏng thì dừng, không gọi `POST`), rồi `POST` thân mang `attachmentIds`. */
  protected insert(): Observable<unknown> {
    return this.attachments
      .upload()
      .pipe(
        switchMap((ids) =>
          this.service
            .create(this.payload(null, ids))
            .pipe(tap((r) => (this.lastDocNo = r.docNo))),
        ),
      );
  }

  protected replace(record: StockDocument): Observable<unknown> {
    this.lastDocNo = record.docNo;
    return this.attachments
      .upload()
      .pipe(switchMap((ids) => this.service.update(record.id, this.payload(record, ids))));
  }

  /** Thân ghi: phiếu thường, hay bản tồn đầu kỳ (kho, năm chỉ gửi khi Thêm); `ids` là danh sách tệp sau lần tải lên. */
  private payload(record: StockDocument | null, ids: readonly string[]): object {
    const value = this.value(this.attachments.field(ids, record === null));
    if (this.screen.kind === 'opening') {
      const h = this.form.getRawValue();
      return toOpeningPayload(
        value,
        this.mode(),
        record === null ? { warehouseId: h.warehouseId, fiscalYear: h.fiscalYear } : null,
        record?.version,
      );
    }
    return toStockPayload(value, this.mode(), record?.version);
  }

  private value(attachment: { readonly attachmentIds?: readonly string[] } = {}): StockFormValue {
    const v = this.form.getRawValue();
    return {
      ...attachment,
      businessType: v.businessType,
      docDate: v.docDate,
      recipientId: v.recipientId,
      note: v.note,
      lines: v.lines,
      warehouseId: v.warehouseId,
      sourceParty: v.sourceParty,
      originId: v.originId,
    };
  }

  protected populate(doc: StockDocument | null): void {
    this.lines.clear({ emitEvent: false });
    if (doc === null) {
      const def = this.manualTypes.find((t) => t.isDefault) ?? this.manualTypes[0];
      this.form.reset({
        businessType: def?.wire ?? null,
        docDate: todayIso(),
        warehouseId: null,
        fiscalYear: String(new Date().getFullYear()),
        sourceParty: null,
        originId: null,
        recipientId: null,
        note: '',
      });
      this.extraItems.set([]);
      this.extraWarehouses.set([]);
      this.extraGrades.set([]);
      this.pickedSource.set(null);
      this.committedWarehouse = null;
      this.addLine();
      this.form.controls.businessType.enable({ emitEvent: false });
    } else {
      this.form.reset({
        businessType: doc.businessType,
        docDate: doc.docDate,
        warehouseId: doc.warehouseId,
        fiscalYear: doc.fiscalYear === null ? '' : String(doc.fiscalYear),
        sourceParty: doc.sourceParty,
        originId: doc.businessType === 'PURCHASE_IN' ? doc.originId : null,
        recipientId: doc.recipientId,
        note: doc.note ?? '',
      });
      this.committedWarehouse = this.headerWarehouse ? doc.warehouseId : null;
      this.extraGrades.set(
        doc.lines
          .filter((l) => l.gradeId !== null)
          .map((l) => ({
            id: l.gradeId ?? '',
            label: gradePath(l.gradeParentName, l.gradeName ?? ''),
            active: false,
          })),
      );
      if (
        (doc.originType === 'REQUISITION' && doc.businessType === 'TO_HOUSEHOLD') ||
        doc.businessType === 'PURCHASE_IN'
      ) {
        this.form.controls.businessType.disable({ emitEvent: false });
      } else {
        this.form.controls.businessType.enable({ emitEvent: false });
      }
      this.extraItems.set(
        doc.lines.map((l) => ({
          key: itemKey(l.itemType, l.itemId),
          type: l.itemType,
          id: l.itemId,
          code: l.itemCode,
          name: l.itemName,
          unit: l.baseUnit,
          materialClass: null,
          active: false,
        })),
      );
      const extra = new Map<string, WarehouseChoice>();
      for (const l of doc.lines) {
        for (const [id, name] of [
          [l.warehouseId, l.warehouseName],
          [l.counterWarehouseId, l.counterWarehouseName],
        ] as const) {
          if (id) extra.set(id, { id, code: '', name: name ?? '', active: false, physical: true });
        }
      }
      this.extraWarehouses.set([...extra.values()]);
      for (const l of doc.lines) {
        const g = this.addLine({
          warehouseId: l.warehouseId,
          counterWarehouseId: l.counterWarehouseId,
          itemKey: itemKey(l.itemType, l.itemId),
          lotNo: l.lotNo ?? '',
          expiryDate: l.expiryDate,
          seasonId: l.seasonId,
          gradeId: l.gradeId,
          quantity: numberToInput(l.quantity),
          reason: l.reason ?? '',
        });
        this.ensureBalancesOf(g);
      }
    }
    // Kho, năm là định danh của bản tồn đầu kỳ: khoá khi Sửa (spec màn 63).
    for (const control of [this.form.controls.warehouseId, this.form.controls.fiscalYear]) {
      if (doc === null) control.enable({ emitEvent: false });
      else control.disable({ emitEvent: false });
    }
    this.attachments.reset(doc?.attachments ?? []);
    this.category.set(null);
    this.materialClass.set(null);
    this.itemText = '';
    this._announcement.set('');
    this.pendingWarehouse.set(null);
    this.version.update((n) => n + 1);
  }

  /** Người dùng thêm hay gỡ tệp: đổi danh sách và đánh dấu form đã đổi — để [Lưu] gửi và `unsavedChangesGuard` hỏi. */
  setAttachments(files: readonly AttachedFile[]): void {
    this.attachments.setFiles(files);
    this.form.markAsDirty();
  }

  protected savedMessage(): string {
    return this.t(this.screen.saveToastKey ?? 'nongNghiep.chung.chungTu.toast.daLuuNhap', {
      soPhieu: this.lastDocNo,
      docNo: this.lastDocNo,
    });
  }

  /** Mở khoá ô theo chế độ: phiếu sinh từ yêu cầu cấp phát chỉ cho sửa Kho xuất, Số lô, Số lượng. */
  isLineFieldLocked(name: 'itemKey'): boolean {
    return name === 'itemKey' && this.fromRequisition();
  }

  /** Dòng ghi theo khuôn: Lưu rồi Ghi sổ tuần tự — chỉ coi xong khi cả hai xong (`KHO-BR-10`; *Cần chốt chung* 5). */
  saveAndPost(): Observable<StockPostResult> {
    this.savedId = null;
    const editing = this.editing();
    const save$: Observable<string> =
      editing === null
        ? this.attachments.upload().pipe(
            switchMap((ids) => this.service.create(this.payload(null, ids))),
            tap((r) => (this.lastDocNo = r.docNo)),
            map((r) => r.id),
          )
        : this.form.dirty
          ? this.attachments.upload().pipe(
              switchMap((ids) => this.service.update(editing.id, this.payload(editing, ids))),
              map(() => editing.id),
            )
          : of(editing.id);
    return save$.pipe(
      tap((id) => {
        this.savedId = id;
        this.form.markAsPristine();
      }),
      switchMap((id) => this.service.post(id)),
    );
  }

  /** Id của phiếu đã lưu trong lần `saveAndPost` gần nhất (bước Lưu xong, Ghi sổ có thể còn hỏng). */
  savedId: string | null = null;

  /** Lỗi theo ô của bước Lưu → vào ô, hộp xác nhận đóng; trả `true` khi đã xử lý. */
  handleSaveFailure(err: unknown): boolean {
    // Một tệp hỏng lúc tải lên: câu đã ở dưới khối tệp, hộp xác nhận đóng.
    if (err instanceof AttachmentUploadError) return true;
    if (!(err instanceof ApiFailureError)) return false;
    const fields = err.body?.error.fieldErrors;
    if (fields && Object.keys(fields).length > 0 && this.savedId === null) {
      this.fail(remapLineKeys(withRowKeys(err)));
      this.markFailed();
      return true;
    }
    if (err.body?.error.code === STOCK_ERROR.conflict) {
      this.fail(err);
      return true;
    }
    return false;
  }

  /** Đặt cờ bấm Lưu hỏng để trang đưa focus về ô sai đầu tiên. */
  private markFailed(): void {
    this.validate();
  }

  protected override fail(err: unknown): void {
    // Tệp hỏng lúc tải lên: câu đã ở dưới khối tệp (`attachments.error`), không còn gì cho khu lỗi chung.
    if (err instanceof AttachmentUploadError) return;
    // Lỗi `AttachmentIds…` của máy chủ cũng xuống dưới khối tệp.
    const rest = this.attachments.absorbFailure(err);
    if (rest instanceof ApiFailureError) {
      super.fail(remapLineKeys(withRowKeys(rest)));
      return;
    }
    super.fail(rest);
  }

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }
}

function textRequiredOrNull(c: AbstractControl): { required: true } | null {
  return textRequired(c) as { required: true } | null;
}

/** Danh mục (loại hàng) của bộ lọc ô Mặt hàng: bốn giá trị cố định. */
export const STOCK_CATEGORY_OPTIONS = STOCK_ITEM_TYPES;
