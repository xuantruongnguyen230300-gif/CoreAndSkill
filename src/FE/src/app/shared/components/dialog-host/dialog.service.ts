import type { DialogConfig as CdkDialogConfig, DialogRef } from '@angular/cdk/dialog';
import type { ComponentType } from '@angular/cdk/overlay';
import { Injectable, type TemplateRef, inject } from '@angular/core';
import { type Observable, filter, map } from 'rxjs';

import { CoreDialogConfirmContent } from './dialog-confirm-content.component';
import { datFocusDauHop } from './dialog-focus';
import { CoreDialogNotifyContent } from './dialog-notify-content.component';
import {
  DONG_HOP_THONG_BAO,
  type DialogConfig,
  type DialogConfirmConfig,
  type DialogConfirmResult,
  type DialogNotifyConfig,
  type DialogSize,
} from './dialog.types';
import { OverlayStackService } from './overlay-stack.service';

let demId = 0;

type CauHinhNen = Pick<
  CdkDialogConfig,
  | 'id'
  | 'role'
  | 'ariaModal'
  | 'ariaLabelledBy'
  | 'ariaDescribedBy'
  | 'panelClass'
  | 'backdropClass'
>;

/**
 * Mã riêng — mở hộp cho `core-dialog`, `core-dialog-confirm` khai báo của màn (lớp ghép, dời từ `dialog/` khi mã sinh
 * về, ADR-0139 quyết định 5). Dựng trên `@angular/cdk/dialog` với lớp khung `core-dialog-pane` của mã sinh: bẫy focus,
 * khoá cuộn nền, lớp nổi ở top layer. Phần chồng lớp (trả focus,
 * vòng đời theo điều hướng) nằm ở `OverlayStackService`.
 *
 * Nội dung của `open()` dựng bằng `<core-dialog-layout>` (mã sinh): tiêu đề của khung là tên truy cập.
 * Hộp hỏi một lần dựng sẵn `confirm()` mở thân của `core-dialog-confirm` (icon theo mức) qua chồng lớp nổi. Hộp thông
 * báo `notify()` có nút hành động (`actions`) sau nút Đóng (Dialog.md mục *API*, ADR-0142).
 */
@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly stack = inject(OverlayStackService);

  open<R = unknown, D = unknown, C = unknown>(
    noiDung: ComponentType<C> | TemplateRef<C>,
    cauHinh: DialogConfig<D> = {},
  ): DialogRef<R, C> {
    const vaiTro = cauHinh.role ?? 'dialog';
    const nen = this.nen(cauHinh.size ?? 'md', vaiTro);
    return this.stack.open<R, D, C>(
      noiDung,
      {
        ...nen,
        // `alertdialog` bắt buộc có mô tả: khung đặt id này cho đoạn `description`.
        ariaDescribedBy: vaiTro === 'alertdialog' ? `${nen.id}-description` : null,
        data: cauHinh.data,
        disableClose: cauHinh.disableClose,
        injector: cauHinh.injector,
      },
      {
        initialFocus: cauHinh.initialFocus ?? 'first-field',
        focusFirstField: datFocusDauHop,
        canClose: cauHinh.canDismiss,
        closeOnNavigation: cauHinh.closeOnNavigation ?? true,
        // Nền che chỉ che, không phải đường đóng (Dialog.md, Accessibility hàng *Bấm nền*).
        bamNenDong: false,
        destroyRef: cauHinh.destroyRef,
      },
    );
  }

  /**
   * Hộp hỏi một lần dựng sẵn — thân của `core-dialog-confirm` (`CoreDialogConfirmBody`): icon trạng thái theo `severity`
   * (`ask` câu hỏi, `warning`, `danger`), Huỷ đứng trước nút xác nhận
   * ngoài cùng phải (nút `danger` nền đỏ đặc ở mức `danger`), focus lúc mở vào Huỷ. Mở QUA chồng lớp nổi (hộp bên dưới `inert`, Escape chỉ lớp trên cùng, focus về
   * đúng chỗ khi đóng). Phát MỘT lần: `'confirm'`, `'alternate'` hay `'cancel'` (Escape, Huỷ). Bấm nền không đóng;
   * điều hướng không đóng — hộp hỏi thường là câu hỏi của chính một lần điều hướng.
   */
  confirm(cauHinh: DialogConfirmConfig): Observable<DialogConfirmResult> {
    const ref = this.open<DialogConfirmResult, DialogConfirmConfig, CoreDialogConfirmContent>(
      CoreDialogConfirmContent,
      {
        size: 'sm',
        role: 'alertdialog',
        data: cauHinh,
        disableClose: true,
        initialFocus: '[data-autofocus]',
        closeOnNavigation: false,
      },
    );
    this.escapeDong(ref, 'cancel');
    return ref.closed.pipe(map((ketQua) => ketQua ?? 'cancel'));
  }

  /**
   * Hộp thông báo (tone `info`, `success`, `warning`, `danger`): phát MỘT lần khi đóng — `id`
   * của nút hành động đã bấm, hay `'close'` khi đóng bằng nút Đóng, Escape. Bấm nền không đóng; điều hướng không
   * đóng (tin phải đọc — mã theo dõi không được mất giữa chừng). Focus lúc mở vào nút Đóng, nút đầu của chân.
   */
  notify(cauHinh: DialogNotifyConfig): Observable<string> {
    const ref = this.open<string, DialogNotifyConfig, CoreDialogNotifyContent>(
      CoreDialogNotifyContent,
      {
        size: 'sm',
        role: 'alertdialog',
        data: cauHinh,
        // Escape do chính nội dung bắt (ra 'close'); nền không phải đường đóng.
        disableClose: true,
        initialFocus: '[data-autofocus]',
        closeOnNavigation: false,
      },
    );
    this.escapeDong(ref, DONG_HOP_THONG_BAO);
    return ref.closed.pipe(map((ketQua) => ketQua ?? DONG_HOP_THONG_BAO));
  }

  /**
   * Hộp dựng sẵn chặn đóng của CDK (`disableClose`) để nền không là đường đóng; Escape vẫn đóng — nhận qua bộ phát phím
   * của CDK (chỉ lớp trên cùng), nên bắt được cả khi phím gõ ngoài phần tử con của nội dung.
   */
  private escapeDong<R, C>(ref: DialogRef<R, C>, ketQua: R): void {
    ref.keydownEvents
      .pipe(
        filter((e) => e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey),
      )
      .subscribe((e) => {
        e.preventDefault();
        ref.close(ketQua);
      });
  }

  private nen(size: DialogSize, role: 'dialog' | 'alertdialog'): CauHinhNen & { id: string } {
    // Tiền tố riêng: `CoreDialog` của mã sinh đánh số `core-dialog-<n>` bằng bộ đếm của nó — chung tiền tố thì hai
    // hộp mở bằng hai service trùng id và CDK từ chối mở hộp thứ hai.
    const id = `core-hop-thoai-${demId++}`;
    return {
      id,
      role,
      ariaModal: true,
      // Khung đặt cùng id này cho `<h2>`: tên đọc lên luôn là tiêu đề nhìn thấy.
      ariaLabelledBy: `${id}-title`,
      panelClass: ['core-dialog-pane', `core-dialog-pane--${size}`],
      backdropClass: 'core-dialog-backdrop',
    };
  }
}
