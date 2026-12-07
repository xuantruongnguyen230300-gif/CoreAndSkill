import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  type FormControl,
  FormGroup,
  NonNullableFormBuilder,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { Observable, catchError, forkJoin, map, of, switchMap, throwError } from 'rxjs';

import { FORMAT_DEFAULTS } from '../../../../shared/pipes/format/format-pipes';
import type { CoreMessage } from '../../../../shared/components/action-bar/public-api';
import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import { HarvestsService } from '../../harvests/services/harvests.service';
import { HouseholdsService } from '../../households/services/households.service';
import type { Household } from '../../households/models/household.model';
import { ProcurementPlansService } from '../../procurement-plans/services/procurement-plans.service';
import type { ProcurementPlan } from '../../procurement-plans/models/procurement-plan.model';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { attachmentRuleOf } from '../../shared/models/document-attachment.model';
import type { AttachedFile } from '../../shared/models/file-attachment.model';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import type { LookupItem } from '../../shared/models/lookup.model';
import { numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import { DocumentFilesService } from '../../shared/services/document-files.service';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import {
  AttachmentUploadError,
  DocumentAttachmentsStore,
} from '../../shared/state/document-attachments.store';
import { type FormMessageSpec, buildFormMessages } from '../../shared/state/form-messages';
import { decimalRule, ruleErrorText, textRequired } from '../../shared/state/form-rules';
import { lookupComboOptions } from '../../shared/state/lookup-combo';
import { RecordFormStore } from '../../shared/state/record-form.store';
import { normalizeRowFailure } from '../../shared/state/row-failure';
import { summaryNumber } from '../../shared/state/summary-text';
import { addressText } from '../../shared/models/address.model';
import {
  PURCHASE_ORDER_ERROR,
  PURCHASE_ORDER_MAX,
  type PurchaseKind,
  type PurchaseOrder,
} from '../models/purchase-order.model';
import { type PurchaseFormValue, toPurchasePayload } from '../services/purchase-orders.mapper';
import { PurchaseOrdersService } from '../services/purchase-orders.service';

/** `id` TĨNH của các ô chung — bấm tin ở thanh chân là tới đúng ô (`input coreInput` mà gắn `[id]=` động bị id sinh sẵn đè). */
export const PO_FIELD_ID = {
  productionGroupId: 'po-form-group',
  seasonId: 'po-form-season',
  householdId: 'po-form-household',
  procurementPeriodId: 'po-form-period',
  harvestRound: 'po-form-round',
  plotId: 'po-form-plot',
  name: 'po-form-name',
  note: 'po-form-note',
  quantity: 'po-form-quantity',
  unitPrice: 'po-form-price',
  debtAmount: 'po-form-debt',
  expiryDate: 'po-form-expiry',
} as const;

interface SubControls {
  agriProductId: FormControl<string | null>;
  quantity: FormControl<string>;
  unitPrice: FormControl<string>;
}
export type SubProductGroup = FormGroup<SubControls>;

const K = {
  quantity: 'nongNghiep.purchaseOrders.validation.quantity',
  money: 'nongNghiep.purchaseOrders.validation.money',
  debtOverTotal: 'nongNghiep.purchaseOrders.validation.debtOverTotal',
} as const;

const rule = (messageKey: string, params?: Readonly<Record<string, string | number>>) => ({
  nnRule: { messageKey, ...(params === undefined ? {} : { params }) },
});

/** Thông tin mùa vụ đã chọn (điền sẵn, chỉ đọc): sản phẩm chính và vườn của mùa vụ. */
interface SeasonInfo {
  readonly productId: string;
  readonly productName: string;
  readonly plots: readonly PlotChoice[];
}
interface PlanInfo {
  readonly id: string;
  readonly name: string;
  readonly productId: string;
  readonly productName: string;
  readonly periods: ProcurementPlan['periods'];
}
const NO_SEASON: SeasonInfo = { productId: '', productName: '', plots: [] };

/**
 * Form Thêm / Sửa phiếu thu mua (spec màn 68, mục *Trang form*; PTM-BR-01…10). MỘT form cho hai hình thức (`kind`, chọn sẵn theo chế
 * độ đang xem): Nhóm sản xuất → Mùa vụ, Nông hộ (đổi nhóm xoá các ô con — K7); theo kế hoạch có Kế hoạch (tự hiện: kế hoạch Đang
 * tiến hành của mùa vụ) và Đợt (điền sẵn giá từ đơn giá đợt, sửa được); khác có Vườn. Tổng tiền = làm tròn(số lượng × giá) + Σ sản
 * phẩm phụ — ô chỉ đọc, máy chủ làm tròn lại; Số tiền còn nợ nhập tay, `0 ≤ còn nợ ≤ tổng`; Đã trả = tổng − còn nợ. Kiểm tra chất
 * lượng chỉ ghi nhận (`qualityPassRate`). Lưu nháp và Hoàn thành là HAI lệnh: `saveAndComplete` lưu rồi hoàn thành khi xác nhận.
 */
@Injectable()
export class PurchaseOrderFormStore extends RecordFormStore<PurchaseOrder> {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(PurchaseOrdersService);
  private readonly seasonsService = inject(SeasonsService);
  private readonly plansService = inject(ProcurementPlansService);
  private readonly harvestsService = inject(HarvestsService);
  private readonly householdsService = inject(HouseholdsService);
  private readonly lookups = inject(LookupOptionsService);
  private readonly fmt = inject(FORMAT_DEFAULTS);
  private readonly destroyRef = inject(DestroyRef);
  /** Khối tệp đính kèm (thẻ `document-attachments.md`): tải lên lúc Lưu, `attachmentIds` trong thân. */
  readonly attachments = new DocumentAttachmentsStore(
    inject(DocumentFilesService),
    this.translate,
    attachmentRuleOf('purchase-orders'),
  );

  protected readonly notFoundCode = PURCHASE_ORDER_ERROR.notFound;
  readonly max = PURCHASE_ORDER_MAX;
  /** Bộ kiểm "còn nợ" chạy ngay lúc dựng form (trước khi `form` được gán): chỉ kiểm sau khi store dựng xong. */
  private ready = false;

  readonly form = this.fb.group({
    kind: this.fb.control<PurchaseKind>('plan'),
    productionGroupId: this.fb.control<string | null>(null, [Validators.required]),
    seasonId: this.fb.control<string | null>(null, [Validators.required]),
    householdId: this.fb.control<string | null>(null, [Validators.required]),
    procurementPeriodId: this.fb.control<string | null>(null),
    harvestRound: this.fb.control<string | null>(null, [Validators.required]),
    plotId: this.fb.control<string | null>(null),
    name: this.fb.control('', [textRequired, Validators.maxLength(PURCHASE_ORDER_MAX.name)]),
    note: this.fb.control('', [Validators.maxLength(PURCHASE_ORDER_MAX.note)]),
    quantity: this.fb.control('', [
      decimalRule({
        messageKey: K.quantity,
        required: true,
        min: 0,
        exclusiveMin: true,
        maxPlaces: PURCHASE_ORDER_MAX.quantityPlaces,
      }),
    ]),
    unitPrice: this.fb.control('', [
      decimalRule({ messageKey: K.money, required: true, min: 0, maxPlaces: 0 }),
    ]),
    debtAmount: this.fb.control('', [
      decimalRule({ messageKey: K.money, required: true, min: 0, maxPlaces: 0 }),
      (c) => this.debtOverTotal(c),
    ]),
    expiryDate: this.fb.control<string | null>(null, [Validators.required]),
    /** Tỉ lệ đạt yêu cầu (chữ, đã kiểm ở hộp riêng); trống là chưa kiểm — chỉ ghi nhận (`PTM-AC-02.1c`). */
    qualityPassRate: this.fb.control(''),
    subProducts: this.fb.array<SubProductGroup>([]),
  });
  readonly subProducts = this.form.controls.subProducts;

  private readonly version = signal(0);
  private readonly groups = signal<readonly LookupItem[]>([]);
  private readonly seasons = signal<readonly LookupItem[]>([]);
  private readonly households = signal<readonly LookupItem[]>([]);
  private readonly products = signal<readonly LookupItem[]>([]);
  private readonly seasonInfo = signal<SeasonInfo>(NO_SEASON);
  private readonly planInfo = signal<PlanInfo | null>(null);
  private readonly rounds = signal<readonly { no: number; name: string }[]>([]);
  private readonly seller = signal<Household | null>(null);
  private readonly _qualityOpen = signal(false);
  readonly qualityOpen = this._qualityOpen.asReadonly();

  readonly kind = computed<PurchaseKind>(() => {
    this.version();
    return this.form.controls.kind.value;
  });
  /** Phiếu Hoàn thành: form Sửa chuyển về trang xem. */
  readonly closed = computed(() => this.editing()?.status === 'completed');

  readonly groupChosen = computed(() => this.current('productionGroupId') !== null);
  readonly seasonChosen = computed(() => this.current('seasonId') !== null);
  readonly planName = computed(() => this.planInfo()?.name ?? '');
  /** Sản phẩm (chữ): theo kế hoạch lấy của kế hoạch; khác lấy sản phẩm chính của mùa vụ. */
  readonly productName = computed(() =>
    this.kind() === 'plan' && this.planInfo() !== null
      ? (this.planInfo()?.productName ?? '')
      : this.seasonInfo().productName,
  );
  private readonly mainProductId = computed(() =>
    this.kind() === 'plan' && this.planInfo() !== null
      ? (this.planInfo()?.productId ?? '')
      : this.seasonInfo().productId,
  );
  readonly groupName = computed(() => {
    const id = this.current('productionGroupId');
    return (
      this.groups().find((g) => g.id === id)?.name ?? this.editing()?.productionGroupName ?? ''
    );
  });

  readonly total = computed(() => {
    this.version();
    return this.computeTotal();
  });
  readonly paid = computed(() => {
    this.version();
    const debt = parseDecimal(this.form.controls.debtAmount.value);
    return debt === null || debt > this.total() ? null : this.total() - debt;
  });
  readonly qualityText = computed(() => {
    this.version();
    return this.form.controls.qualityPassRate.value;
  });
  readonly money = (value: number): string => summaryNumber(this.fmt, value);

  /** Bên bán: hồ sơ nông hộ đã chọn (Sửa lấy từ phiếu); chưa chọn thì trống. */
  readonly sellerInfo = computed(() => {
    const s = this.seller();
    const own = this.editing();
    if (s !== null) {
      return {
        code: s.code,
        name: s.name,
        phone: s.phone ?? '',
        email: s.email ?? '',
        address: addressText(s.address),
      };
    }
    return own !== null && own.householdId === this.current('householdId')
      ? {
          code: own.householdCode,
          name: own.householdName,
          phone: own.householdPhone ?? '',
          email: own.householdEmail ?? '',
          address: own.householdAddress ?? '',
        }
      : null;
  });

  readonly groupOptions = computed<CoreComboboxOption[]>(() =>
    this.options(this.groups(), 'productionGroupId', this.editing()?.productionGroupName),
  );
  readonly seasonOptions = computed<CoreComboboxOption[]>(() =>
    this.options(this.seasons(), 'seasonId', this.editing()?.seasonName),
  );
  readonly householdOptions = computed<CoreComboboxOption[]>(() =>
    this.options(this.households(), 'householdId', this.editing()?.householdName),
  );
  readonly periodOptions = computed<CoreComboboxOption[]>(() => {
    const options = (this.planInfo()?.periods ?? []).map((p) => ({ key: p.id, label: p.name }));
    const own = this.editing();
    const id = this.current('procurementPeriodId');
    if (
      own?.procurementPeriodId &&
      id === own.procurementPeriodId &&
      !options.some((o) => o.key === id)
    ) {
      options.push({ key: id, label: own.procurementPeriodName ?? '' });
    }
    return options;
  });
  readonly roundOptions = computed<CoreComboboxOption[]>(() => {
    const options = this.rounds().map((r) => ({ key: String(r.no), label: r.name }));
    const own = this.current('harvestRound');
    if (own !== null && !options.some((o) => o.key === own)) options.push({ key: own, label: own });
    return options;
  });
  readonly plotOptions = computed<CoreComboboxOption[]>(() => {
    const household = this.current('householdId');
    const options = this.seasonInfo()
      .plots.filter((p) => p.householdId === household)
      .map((p) => ({ key: p.plotId, label: p.plotName }));
    const own = this.editing();
    const id = this.current('plotId');
    if (own?.plotId && id === own.plotId && !options.some((o) => o.key === id)) {
      options.push({ key: id, label: own.plotName ?? '' });
    }
    return options;
  });

  /** Ô Sản phẩm phụ của dòng `index`: bỏ sản phẩm chính và sản phẩm đã chọn ở dòng khác (`PTM-TB-02` ngăn từ gốc). */
  subProductOptions(index: number): CoreComboboxOption[] {
    this.version();
    const taken = new Set(
      this.subProducts.controls
        .filter((_, i) => i !== index)
        .map((g) => g.controls.agriProductId.value),
    );
    return this.products()
      .filter((p) => p.id !== this.mainProductId() && !taken.has(p.id))
      .map((p) => ({ key: p.id, label: p.name }));
  }

  constructor() {
    super();
    this.ready = true;
    const c = this.form.controls;
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((n) => n + 1);
    });
    // Tổng đổi (số lượng, giá, sản phẩm phụ) thì "còn nợ" kiểm lại — hiện lỗi, không tự sửa giá trị (spec màn 68).
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      c.debtAmount.updateValueAndValidity({ emitEvent: false });
    });
    c.productionGroupId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      this.loadSeasonsAndHouseholds(id);
      // Chỉ NGƯỜI DÙNG đổi nhóm (ô `dirty`) mới xoá các ô con; `form.reset()` đặt mọi ô cùng lúc (K7).
      if (c.productionGroupId.dirty) this.clearBelowGroup();
    });
    c.seasonId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (c.seasonId.dirty) this.clearBelowSeason();
      this.loadSeason(id);
    });
    c.householdId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      if (c.householdId.dirty) c.plotId.setValue(null);
      this.loadSeller(id);
    });
    c.kind.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.applyKind();
      if (c.kind.dirty) {
        c.procurementPeriodId.setValue(null);
        c.plotId.setValue(null);
      }
      this.loadPlan(c.seasonId.value);
    });
    c.procurementPeriodId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((id) => {
      // Giá điền sẵn từ đơn giá kế hoạch của đợt; sửa được, không chặn lệch (`PTM-BR-05`).
      if (!c.procurementPeriodId.dirty) return;
      const price = this.planInfo()?.periods.find((p) => p.id === id)?.unitPrice ?? null;
      c.unitPrice.setValue(numberToInput(price));
    });
  }

  override init(id: string | null): void {
    this.lookups
      .items('production-groups', { isActive: 'true' })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.groups.set(items));
    this.lookups
      .items('agri-products', { isActive: 'true' })
      .pipe(catchError(() => of([] as readonly LookupItem[])))
      .subscribe((items) => this.products.set(items));
    super.init(id);
  }

  /** Chọn sẵn hình thức theo chế độ đang xem của danh sách (`?mode=`) khi Thêm. */
  presetKind(kind: PurchaseKind): void {
    if (this.isEdit()) return;
    this.form.controls.kind.setValue(kind);
    this.form.markAsPristine();
  }

  titleKey(): string {
    return this.isEdit()
      ? 'nongNghiep.purchaseOrders.form.titleEdit'
      : 'nongNghiep.purchaseOrders.form.titleCreate';
  }

  // ---- khối sản phẩm phụ ----

  addSubProduct(): SubProductGroup {
    const group: SubProductGroup = this.fb.group({
      agriProductId: this.fb.control<string | null>(null, [Validators.required]),
      quantity: this.fb.control('', [
        decimalRule({
          messageKey: K.quantity,
          required: true,
          min: 0,
          exclusiveMin: true,
          maxPlaces: PURCHASE_ORDER_MAX.quantityPlaces,
        }),
      ]),
      unitPrice: this.fb.control('', [
        decimalRule({ messageKey: K.money, required: true, min: 0, maxPlaces: 0 }),
      ]),
    });
    this.subProducts.push(group);
    this.form.markAsDirty();
    return group;
  }

  removeSubProduct(index: number): void {
    this.subProducts.removeAt(index);
    this.form.markAsDirty();
  }

  subError(group: SubProductGroup, name: keyof SubControls): string | null {
    this.version();
    return ruleErrorText(group.controls[name], this.submitted(), this.translate);
  }

  // ---- hộp Kiểm tra chất lượng (chỉ ghi nhận, không gọi máy chủ) ----

  openQuality(): void {
    this._qualityOpen.set(true);
  }

  closeQuality(): void {
    this._qualityOpen.set(false);
  }

  /** [Lưu] của hộp: đưa tỉ lệ vào form, lưu cùng [Lưu nháp] (`PTM-AC-02.1`). */
  setQuality(rate: string): void {
    this.form.controls.qualityPassRate.setValue(rate);
    this.form.controls.qualityPassRate.markAsDirty();
    this.form.markAsDirty();
    this._qualityOpen.set(false);
  }

  // ---- lỗi và tin ----

  readonly errors = computed(() => {
    this.version();
    const submitted = this.submitted();
    const c = this.form.controls;
    const text = (control: AbstractControl): string | null =>
      ruleErrorText(control, submitted, this.translate);
    return {
      productionGroupId: text(c.productionGroupId),
      seasonId: text(c.seasonId),
      householdId: text(c.householdId),
      procurementPeriodId: text(c.procurementPeriodId),
      harvestRound: text(c.harvestRound),
      plotId: text(c.plotId),
      name: text(c.name),
      note: text(c.note),
      quantity: text(c.quantity),
      unitPrice: text(c.unitPrice),
      debtAmount: text(c.debtAmount),
      expiryDate: text(c.expiryDate),
      subProducts: this.subProducts.controls.some((g) =>
        Object.values(g.controls).some((x) => text(x) !== null),
      ),
    };
  });

  readonly messages = computed<CoreMessage[]>(() => {
    const e = this.errors();
    const f = (name: string): string => `nongNghiep.purchaseOrders.form.field.${name}`;
    const s = (name: string): string => `nongNghiep.purchaseOrders.form.section.${name}`;
    const spec = (
      key: keyof typeof PO_FIELD_ID,
      section: string,
      label: string,
    ): FormMessageSpec => ({
      id: `po-form-${key}`,
      sectionKey: section,
      labelKey: label,
      target: PO_FIELD_ID[key],
      text: e[key],
    });
    return buildFormMessages(
      [
        spec('productionGroupId', s('general'), f('group')),
        spec('seasonId', s('general'), f('season')),
        spec('householdId', s('general'), f('household')),
        spec('procurementPeriodId', s('general'), f('batch')),
        spec('harvestRound', s('general'), f('harvestRound')),
        spec('plotId', s('general'), f('plot')),
        spec('name', s('general'), f('name')),
        spec('note', s('general'), f('note')),
        spec('quantity', s('product'), f('quantity')),
        spec('unitPrice', s('product'), f('price')),
        spec('debtAmount', s('product'), f('debt')),
        spec('expiryDate', s('product'), f('expiry')),
        {
          id: 'po-form-subProducts',
          sectionKey: s('product'),
          labelKey: 'nongNghiep.purchaseOrders.form.byproduct.title',
          text: e.subProducts ? this.t('nongNghiep.purchaseOrders.form.byproduct.hasErrors') : null,
        },
      ],
      (key) => this.t(key),
    );
  });

  // ---- hoàn thành từ form ----

  /** Lưu (Thêm → `POST`, Sửa đã đổi → `PUT`) rồi đọc lại `version` và `POST …/complete` — HAI lệnh riêng, một lượt xác nhận. */
  saveAndComplete(): Observable<string> {
    const editing = this.editing();
    const save$: Observable<string> =
      editing === null
        ? this.attachments.upload().pipe(
            switchMap((ids) => this.service.create(this.payload(null, ids))),
            map((r) => r.id),
          )
        : this.form.dirty
          ? this.attachments.upload().pipe(
              switchMap((ids) => this.service.update(editing.id, this.payload(editing, ids))),
              map(() => editing.id),
            )
          : of(editing.id);
    return save$.pipe(
      switchMap((id) => this.service.get(id)),
      switchMap((fresh) =>
        this.service.complete(fresh.id, fresh.version).pipe(map(() => fresh.id)),
      ),
      catchError((err: unknown) => throwError(() => normalizeRowFailure(err))),
    );
  }

  markSaved(): void {
    this.form.markAsPristine();
  }

  // ---- RecordFormStore ----

  protected fetch(id: string): Observable<PurchaseOrder> {
    return this.service.get(id);
  }

  /** Tải các tệp vừa chọn trước (một tệp hỏng thì dừng, không gọi `POST`), rồi `POST` thân mang `attachmentIds`. */
  protected insert(): Observable<unknown> {
    return this.attachments.upload().pipe(
      switchMap((ids) => this.service.create(this.payload(null, ids))),
      catchError((err: unknown) => throwError(() => normalizeRowFailure(err))),
    );
  }

  protected replace(record: PurchaseOrder): Observable<unknown> {
    return this.attachments.upload().pipe(
      switchMap((ids) => this.service.update(record.id, this.payload(record, ids))),
      catchError((err: unknown) => throwError(() => normalizeRowFailure(err))),
    );
  }

  /** Thân ghi; `ids` là danh sách tệp sau lần tải lên (`DocumentAttachmentsStore.field` quyết có gửi hay không). */
  private payload(record: PurchaseOrder | null, ids: readonly string[]) {
    return toPurchasePayload(
      this.value(this.attachments.field(ids, record === null)),
      record?.version,
    );
  }

  /** Người dùng thêm hay gỡ tệp: đổi danh sách và đánh dấu form đã đổi — để [Lưu nháp] gửi và `unsavedChangesGuard` hỏi. */
  setAttachments(files: readonly AttachedFile[]): void {
    this.attachments.setFiles(files);
    this.form.markAsDirty();
  }

  protected populate(o: PurchaseOrder | null): void {
    this.subProducts.clear({ emitEvent: false });
    this.form.reset({
      kind: o?.kind ?? this.form.controls.kind.value,
      productionGroupId: o?.productionGroupId ?? null,
      seasonId: o?.seasonId ?? null,
      householdId: o?.householdId ?? null,
      procurementPeriodId: o?.procurementPeriodId ?? null,
      harvestRound: o ? String(o.harvestRound) : null,
      plotId: o?.plotId ?? null,
      name: o?.name ?? '',
      note: o?.note ?? '',
      quantity: numberToInput(o?.quantity),
      unitPrice: numberToInput(o?.unitPrice),
      debtAmount: numberToInput(o?.debtAmount),
      expiryDate: o?.expiryDate ?? null,
      qualityPassRate: numberToInput(o?.qualityPassRate),
    });
    for (const p of o?.subProducts ?? []) {
      const g = this.addSubProduct();
      g.reset({
        agriProductId: p.agriProductId,
        quantity: numberToInput(p.quantity),
        unitPrice: numberToInput(p.unitPrice),
      });
    }
    this.attachments.reset(o?.attachments ?? []);
    this.seller.set(null);
    this.applyKind();
    this.form.markAsPristine();
    this.version.update((n) => n + 1);
  }

  protected savedMessage(): string {
    const code = this.editing()?.code ?? '';
    return code === ''
      ? this.t('nongNghiep.purchaseOrders.toast.draftSavedPlain')
      : this.t('nongNghiep.purchaseOrders.toast.draftSaved', { code });
  }

  protected override fail(err: unknown): void {
    // Tệp hỏng lúc tải lên: câu đã ở dưới khối tệp (`attachments.error`), không còn gì cho khu lỗi chung.
    if (err instanceof AttachmentUploadError) return;
    // Lỗi `AttachmentIds…` của máy chủ cũng xuống dưới khối tệp.
    super.fail(normalizeRowFailure(this.attachments.absorbFailure(err)));
  }

  // ---- nội bộ ----

  private t(key: string, params?: object): string {
    return this.translate.instant(key, params) as string;
  }

  private current(
    name:
      | 'productionGroupId'
      | 'seasonId'
      | 'householdId'
      | 'procurementPeriodId'
      | 'harvestRound'
      | 'plotId',
  ): string | null {
    this.version();
    return this.form.controls[name].value;
  }

  private options(
    items: readonly LookupItem[],
    name: 'productionGroupId' | 'seasonId' | 'householdId',
    ownName: string | undefined,
  ): CoreComboboxOption[] {
    const own = this.editing();
    const id = this.form.controls[name].value;
    return lookupComboOptions({
      items,
      activeOnly: true,
      withCode: false,
      keep:
        own && id !== null && ownName !== undefined ? { id, label: ownName, active: true } : null,
      inactiveText: this.t('nongNghiep.chung.trangThai.inactive'),
    });
  }

  /** Đọc thẳng điều khiển (không qua tín hiệu): bộ kiểm "còn nợ" chạy lúc đang đặt giá trị, khi `version` chưa kịp tăng. */
  private computeTotal(): number {
    const c = this.form.controls;
    const line = (q: string, p: string): number => {
      const qty = parseDecimal(q);
      const price = parseDecimal(p);
      return qty === null || price === null ? 0 : Math.round(qty * price);
    };
    let total = line(c.quantity.value, c.unitPrice.value);
    for (const g of this.subProducts.controls) {
      total += line(g.controls.quantity.value, g.controls.unitPrice.value);
    }
    return total;
  }

  private debtOverTotal(c: AbstractControl): ReturnType<typeof rule> | null {
    if (!this.ready) return null;
    const debt = parseDecimal(typeof c.value === 'string' ? c.value : '');
    const total = this.computeTotal();
    return debt !== null && debt > total
      ? rule(K.debtOverTotal, { total: summaryNumber(this.fmt, total) })
      : null;
  }

  /** Hình thức *theo kế hoạch* bắt buộc Đợt; *khác* thì Vườn là tuỳ chọn (`PTM-AC-01.16`). */
  private applyKind(): void {
    const period = this.form.controls.procurementPeriodId;
    const validators: ValidatorFn[] =
      this.form.controls.kind.value === 'plan' ? [Validators.required] : [];
    period.setValidators(validators);
    period.updateValueAndValidity({ emitEvent: false });
  }

  private clearBelowGroup(): void {
    const c = this.form.controls;
    for (const control of [c.seasonId, c.householdId]) control.setValue(null);
  }

  private clearBelowSeason(): void {
    const c = this.form.controls;
    for (const control of [c.procurementPeriodId, c.harvestRound, c.plotId]) control.setValue(null);
  }

  private loadSeasonsAndHouseholds(groupId: string | null): void {
    if (groupId === null) {
      this.seasons.set([]);
      this.households.set([]);
      return;
    }
    const empty = [] as readonly LookupItem[];
    this.lookups
      .items('seasons', { productionGroupId: groupId })
      .pipe(catchError(() => of(empty)))
      .subscribe((items) => this.seasons.set(items));
    this.lookups
      .items('households', { productionGroupId: groupId, isActive: 'true' })
      .pipe(catchError(() => of(empty)))
      .subscribe((items) => this.households.set(items));
  }

  /** Mùa vụ vừa chọn: sản phẩm chính, vườn, các lần thu hoạch (67) và kế hoạch Đang tiến hành (khi theo kế hoạch). */
  private loadSeason(seasonId: string | null): void {
    this.seasonInfo.set(NO_SEASON);
    this.rounds.set([]);
    this.planInfo.set(null);
    if (seasonId === null) return;
    forkJoin({
      season: this.seasonsService.get(seasonId).pipe(catchError(() => of(null))),
      harvests: this.harvestsService
        .list({
          page: 1,
          pageSize: 100,
          sortBy: 'roundNo',
          sortDescending: false,
          filters: { seasonId },
        })
        .pipe(catchError(() => of(null))),
    }).subscribe(({ season, harvests }) => {
      if (this.form.controls.seasonId.value !== seasonId) return;
      this.seasonInfo.set({
        productId: season?.mainProductId ?? '',
        productName: season?.mainProductName ?? '',
        plots: season?.plots ?? [],
      });
      this.rounds.set(
        (harvests?.items ?? [])
          .filter((h) => h.roundNo !== null)
          .map((h) => ({ no: h.roundNo ?? 0, name: h.roundName ?? String(h.roundNo) })),
      );
    });
    this.loadPlan(seasonId);
  }

  /** Kế hoạch thu mua Đang tiến hành của mùa vụ (mới nhất) và các đợt của nó; chỉ khi hình thức là theo kế hoạch. */
  private loadPlan(seasonId: string | null): void {
    this.planInfo.set(null);
    if (seasonId === null || this.form.controls.kind.value !== 'plan') return;
    this.plansService
      .list({
        page: 1,
        pageSize: 1,
        sortBy: 'startDate',
        sortDescending: true,
        filters: { seasonId, status: 'IN_PROGRESS' },
      })
      .pipe(
        switchMap((page) => {
          const first = page.items[0];
          return first === undefined ? of(null) : this.plansService.get(first.id);
        }),
        catchError(() => of(null)),
      )
      .subscribe((plan) => {
        if (this.form.controls.seasonId.value !== seasonId) return;
        this.planInfo.set(
          plan === null
            ? null
            : {
                id: plan.id,
                name: plan.name,
                productId: plan.agriProductId,
                productName: plan.agriProductName,
                periods: plan.periods,
              },
        );
      });
  }

  private loadSeller(householdId: string | null): void {
    this.seller.set(null);
    if (householdId === null) return;
    this.householdsService
      .get(householdId)
      .pipe(catchError(() => of(null)))
      .subscribe((h) => {
        if (this.form.controls.householdId.value === householdId) this.seller.set(h);
      });
  }

  private value(attachment: { readonly attachmentIds?: readonly string[] } = {}): PurchaseFormValue {
    const v = this.form.getRawValue();
    return {
      ...attachment,
      kind: v.kind,
      seasonId: v.seasonId ?? '',
      householdId: v.householdId ?? '',
      procurementPlanId: this.planInfo()?.id ?? this.editing()?.procurementPlanId ?? null,
      procurementPeriodId: v.procurementPeriodId,
      harvestRound: parseDecimal(v.harvestRound) ?? 0,
      plotId: v.plotId,
      name: v.name,
      quantity: parseDecimal(v.quantity) ?? 0,
      unitPrice: parseDecimal(v.unitPrice) ?? 0,
      debtAmount: parseDecimal(v.debtAmount) ?? 0,
      expiryDate: v.expiryDate ?? '',
      qualityPassRate: parseDecimal(v.qualityPassRate),
      note: v.note,
      subProducts: v.subProducts.map((s) => ({
        agriProductId: s.agriProductId ?? '',
        quantity: parseDecimal(s.quantity) ?? 0,
        unitPrice: parseDecimal(s.unitPrice) ?? 0,
      })),
    };
  }
}
