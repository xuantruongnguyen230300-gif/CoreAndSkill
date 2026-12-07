import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { decimalRule, ruleErrorText } from '../../../shared/state/form-rules';
import { PURCHASE_ORDER_MAX } from '../../models/purchase-order.model';

/**
 * Hộp Kiểm tra chất lượng sản phẩm (spec màn 68, mục *Trang form*): `Dialog` `sm`, thân `<form>`, MỘT ô *Tỉ lệ đạt yêu cầu (%)* bắt
 * buộc, 0–100, tối đa hai chữ số lẻ (`PTM-TB-04`). [Lưu] ĐƯA KẾT QUẢ VÀO FORM của màn, KHÔNG gọi máy chủ — lưu cùng [Lưu nháp]; tỉ lệ
 * chỉ ghi nhận, không đổi số lượng, giá, tổng (`PTM-AC-02.1c`). Component có trạng thái ô của riêng nó (một ô, không dữ liệu máy chủ),
 * nhận giá trị hiện có qua `initial` và trả kết quả qua `saved`.
 */
@Component({
  selector: 'app-purchase-quality-dialog',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    CoreButton,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <core-dialog
      [open]="open()"
      size="sm"
      [title]="'nongNghiep.purchaseOrders.form.quality.title' | translate"
      (closed)="closed.emit()"
    >
      <form id="purchase-quality-form" [formGroup]="group" (ngSubmit)="save()" novalidate>
        <core-form-field
          required
          [label]="'nongNghiep.purchaseOrders.form.quality.rate' | translate"
          [error]="error()"
        >
          <input
            coreInput
            inputmode="decimal"
            autocomplete="off"
            id="purchase-quality-rate"
            formControlName="rate"
          />
        </core-form-field>
      </form>
      <button coreButton coreDialogFooter type="button" (click)="closed.emit()">
        {{ 'chung.huy' | translate }}
      </button>
      <button
        coreButton
        coreDialogFooter
        variant="primary"
        type="submit"
        form="purchase-quality-form"
      >
        {{ 'chung.luu' | translate }}
      </button>
    </core-dialog>
  `,
})
export class PurchaseQualityDialogComponent {
  readonly open = input(false);
  /** Tỉ lệ đang có trong form (chữ), trống khi chưa kiểm. */
  readonly initial = input('');
  readonly saved = output<string>();
  readonly closed = output<void>();

  private readonly translate = inject(TranslateService);
  private readonly submitted = signal(false);
  private readonly tick = signal(0);
  protected readonly control = new FormControl('', {
    nonNullable: true,
    validators: [
      decimalRule({
        messageKey: 'nongNghiep.purchaseOrders.validation.rateRange',
        required: true,
        min: 0,
        max: 100,
        maxPlaces: PURCHASE_ORDER_MAX.ratePlaces,
      }),
    ],
  });
  /** `<form>` PHẢI có `[formGroup]`: không có thì `ngSubmit` không bao giờ phát và trình duyệt tải lại trang. */
  protected readonly group = new FormGroup({ rate: this.control });
  /** Câu dưới ô: trống → "bắt buộc"; ngoài 0–100 hay chữ → `rateRange` (`PTM-AC-02.1b`). */
  protected readonly error = computed(() => {
    this.tick();
    return ruleErrorText(this.control, this.submitted(), this.translate);
  });

  constructor() {
    this.control.valueChanges.subscribe(() => this.tick.update((n) => n + 1));
    // Mở hộp: ô bắt đầu từ giá trị đang có, chưa "đã bấm".
    effect(() => {
      if (!this.open()) return;
      const initial = this.initial();
      untracked(() => {
        this.control.reset(initial);
        this.submitted.set(false);
        this.tick.update((n) => n + 1);
      });
    });
  }

  protected save(): void {
    this.submitted.set(true);
    this.control.markAsTouched();
    this.tick.update((n) => n + 1);
    if (this.control.invalid) return;
    this.saved.emit(this.control.value.trim().replace(',', '.'));
  }
}
