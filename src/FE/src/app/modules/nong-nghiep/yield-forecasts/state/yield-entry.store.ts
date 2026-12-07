import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { Observable } from 'rxjs';

import { numberToInput, parseDecimal } from '../../shared/models/production-numbers';
import { decimalRule, ruleErrorText } from '../../shared/state/form-rules';
import { RecordDialogStore, type DialogHooks } from '../../shared/state/record-dialog.store';
import { unitLabel } from '../../shared/state/summary-text';
import {
  YIELD_ERROR,
  YIELD_QUANTITY_PLACES,
  type YieldEntry,
  type YieldPeriod,
} from '../models/yield-forecast.model';
import { YieldForecastsService } from '../services/yield-forecasts.service';

/** `id` của ô số — để focus ô lỗi và nối nhãn. */
export const YIELD_ENTRY_FIELD_ID = { quantity: 'yield-entry-quantity' } as const;

/**
 * Hộp nhập dự báo của MỘT nông hộ (spec màn 59, mục *Hộp nhập dự báo của một nông hộ*; DBSL-AC-02.2…09): `Dialog` `sm`, một ô số
 * ≥ 0 (nhập 0 hợp lệ), điền sẵn số hiện tại nếu đã có; Lưu GHI ĐÈ số cũ. Người của nhóm nhập thay cho hộ khác; tài khoản liên kết
 * chỉ nhập dòng của hộ mình. Cấp ở `providers` của nơi dùng (ADR-0049).
 */
@Injectable()
export class YieldEntryStore extends RecordDialogStore {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(YieldForecastsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notFoundCode = YIELD_ERROR.notFound;
  protected readonly stateCodes = [
    YIELD_ERROR.invalidStatus,
    YIELD_ERROR.seasonInvalidStatus,
  ] as const;

  readonly form = this.fb.group({
    quantity: this.fb.control('', [
      decimalRule({
        messageKey: 'nongNghiep.yieldForecasts.enter.validation.nonNegative',
        required: true,
        min: 0,
        maxPlaces: YIELD_QUANTITY_PLACES,
      }),
    ]),
  });

  private readonly version = signal(0);
  private readonly _period = signal<YieldPeriod | null>(null);
  private readonly _entry = signal<YieldEntry | null>(null);
  readonly period = this._period.asReadonly();
  readonly entry = this._entry.asReadonly();
  readonly ids = YIELD_ENTRY_FIELD_ID;

  /** Đơn vị tính của sản phẩm chính (chữ đã dịch); rỗng khi mùa vụ chưa chọn sản phẩm chính. */
  readonly unit = computed(() => {
    const code = this._entry()?.unit ?? this._period()?.unit ?? '';
    return code === '' ? '' : unitLabel(this.translate, code);
  });

  /** Câu lỗi dưới ô số (khác `error` của gốc: câu cho khu lỗi chung của hộp). */
  readonly errorText = computed(() => {
    this.version();
    return ruleErrorText(this.form.controls.quantity, this.submitted(), this.translate);
  });

  constructor() {
    super();
    this.form.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.version.update((v) => v + 1);
    });
  }

  /** Mở hộp cho một dòng của bảng; `hooks.saved` tải lại bảng và thẻ số sau khi lưu. */
  openFor(period: YieldPeriod, entry: YieldEntry, hooks: DialogHooks): void {
    this._period.set(period);
    this._entry.set(entry);
    this.openDialog(null, hooks);
  }

  protected insert(): Observable<unknown> {
    const entry = this._entry();
    const period = this._period();
    const quantity = parseDecimal(this.form.controls.quantity.value) ?? 0;
    return this.service.saveEntry(period?.id ?? '', entry?.householdId ?? '', quantity);
  }

  protected replace(): Observable<unknown> {
    return this.insert();
  }

  protected populate(): void {
    this.form.reset({ quantity: numberToInput(this._entry()?.quantity) });
  }

  protected savedMessage(): string {
    return this.translate.instant('nongNghiep.yieldForecasts.toast.forecastSaved', {
      household: this._entry()?.householdName ?? '',
    }) as string;
  }
}
