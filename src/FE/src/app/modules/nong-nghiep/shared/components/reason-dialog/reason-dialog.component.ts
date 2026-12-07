import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { CoreAlert, CoreLiveRegion } from '../../../../../shared/components/alert/public-api';
import { CoreButton } from '../../../../../shared/components/button/public-api';
import { CoreDialogHost } from '../../../../../shared/components/dialog-host/dialog.component';
import { CoreFormField, CoreInput } from '../../../../../shared/components/form-field/public-api';
import { focusOSaiKhiGuiSai } from '../../../../../shared/forms/focus-o-sai-dau-tien';
import type { ReasonDialogStore } from '../../state/reason-dialog.store';

/**
 * Hộp nhập lý do (spec màn 52, C6): `Dialog` `sm`, thân là `<form>` với MỘT `textarea` bắt buộc kèm bộ đếm; focus lúc mở vào ô
 * lý do (ô đầu của hộp); [Đóng] rồi nút hành động mang tên chính hành động (`danger` nền đặc — việc không hoàn tác). Component
 * dumb: đọc `ReasonDialogStore` do nơi dùng cấp ở `providers`, không gọi máy chủ.
 */
@Component({
  selector: 'app-reason-dialog',
  imports: [
    ReactiveFormsModule,
    CoreAlert,
    CoreButton,
    CoreDialogHost,
    CoreFormField,
    CoreInput,
    CoreLiveRegion,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let s = store();
    @let r = s.request();
    <core-dialog
      [open]="s.open()"
      size="sm"
      [title]="r?.title ?? ''"
      [description]="r?.message ?? null"
      [loading]="s.busy()"
      [loadingBlocksClose]="s.busy()"
      (closed)="s.close()"
    >
      <div coreLiveRegion="assertive">
        @if (s.error(); as message) {
          <core-alert tone="danger">{{ message }}</core-alert>
        }
      </div>
      <!-- Form không có FormGroup nên không có sự kiện ngSubmit: chặn gửi gốc của trình duyệt (tải lại trang) và gọi store. -->
      <form
        #formEl
        id="reason-dialog-form"
        (submit)="$event.preventDefault(); s.submit()"
        novalidate
      >
        <core-form-field required counter [label]="r?.label ?? ''" [error]="s.fieldError()">
          <textarea
            coreInput
            rows="4"
            id="reason-dialog-reason"
            [attr.maxlength]="s.max"
            [formControl]="s.control"
            (input)="s.touched()"
            (blur)="s.control.markAsTouched(); s.touched()"
          ></textarea>
        </core-form-field>
      </form>
      <button coreButton coreDialogFooter type="button" [disabled]="s.busy()" (click)="s.close()">
        {{ r?.closeLabel }}
      </button>
      <button
        coreButton
        coreDialogFooter
        variant="danger"
        type="submit"
        form="reason-dialog-form"
        [loading]="s.busy()"
      >
        {{ r?.confirmLabel }}
      </button>
    </core-dialog>
  `,
})
export class ReasonDialogComponent {
  readonly store = input.required<ReasonDialogStore>();
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    focusOSaiKhiGuiSai(
      computed(() => this.store().failedSubmits()),
      () => this.formEl()?.nativeElement,
    );
  }
}
