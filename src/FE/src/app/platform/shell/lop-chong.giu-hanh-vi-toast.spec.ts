import { Component, inject, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { ToastService } from '../../core/toast/toast.service';
import { CoreDialogConfirm } from '../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../shared/components/dialog-host/dialog.component';
import { CoreToastList } from '../../shared/components/toast-host/toast.component';

/**
 * CA GHIM HÀNH VI TOAST, LỚP CHỒNG — bước 2.0b của lô gỡ PrimeNG (ADR-0131 quyết định 17).
 *
 * "Toast nằm TRÊN Dialog và ConfirmDialog" (từ đợt Fiori, toast chỉ còn thành công, thông tin — Toast.md Q3). Bản cũ ở `lop-chong.spec.ts` đo bằng `z-index` của
 * `.p-toast` và `.p-dialog-mask` — mất cùng PrimeNG. Bản này chỉ hỏi điều người dùng thấy: tại một điểm
 * mà toast chồng lên hộp, phần tử trên cùng là toast hay hộp (`document.elementFromPoint`). Cách xếp
 * lớp (thang `--z-*` hay thứ tự chèn của CDK overlay) là việc của component mới, ca này không đòi.
 *
 * Tiền đề được khẳng định chứ không giả định: toast PHẢI chồng lên hộp về hình học ở khung nhìn của
 * bộ chạy test, nếu không ca xanh rỗng (hai phần tử không gặp nhau thì "ai nằm trên" vô nghĩa).
 *
 * Đã đổi theo hộp mới (`core-dialog`, `core-dialog-confirm` dựng trên CDK): bỏ `providePrimeNG({ zIndex })` và bộ đếm
 * `ZIndexUtils` — lớp nổi ở top layer, không còn `z-index` để đếm; hai selector hộp `[role="dialog"]`,
 * `[role="alertdialog"]` giữ nguyên vì hộp mới đúng WAI-ARIA.
 */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({
  selector: 'app-thu-lop-chong-toast',
  standalone: true,
  imports: [CoreDialogHost, CoreDialogConfirm, CoreToastList],
  template: `
    <core-dialog [open]="true" title="Hộp" size="lg"><p>nội dung</p></core-dialog>
    <core-dialog-confirm
      [open]="xacNhan()"
      title="Bỏ thay đổi?"
      message="Mất dữ liệu"
      confirmLabel="Bỏ"
      cancelLabel="Ở lại"
    />
    <core-toast [items]="toast.danhSach()" (dismissed)="toast.dismiss($event.id, $event.reason)" />
  `,
})
class ThuLopChongComponent {
  readonly xacNhan = signal(false);
  protected readonly toast = inject(ToastService);
}

const THONG_BAO = '[role="alert"], [role="status"]';

/**
 * Ở khung nhìn của bộ chạy test, toast (góc phải dưới, cách mép theo token khoảng cách) và hộp (giữa màn hình) KHÔNG
 * chạm nhau, nên không có điểm chồng nào để hỏi "ai nằm trên". Dịch hộp xuống và sang phải bằng thuộc tính `translate`
 * (độc lập với chuyển động vào, không đụng thứ tự lớp) để hộp phủ lên vùng toast. Chỉ đổi vị trí, không đổi thứ tự lớp.
 */
const CSS_DICH_HOP_LEN_VUNG_TOAST =
  '[role="dialog"], [role="alertdialog"] { translate: 25vw 150px !important; }';

describe('Toast — lớp chồng: toast nằm trên Dialog và ConfirmDialog', () => {
  let fixture: ComponentFixture<ThuLopChongComponent>;
  let kieuDich: HTMLStyleElement;

  async function veXong(): Promise<void> {
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    // Trình duyệt phát sự kiện `toggle` của popover ở một tác vụ riêng; toast dựa vào nó để lên lại đầu top layer
    // khi một hộp mở SAU nó. Chờ qua tác vụ đó trước khi đo.
    await new Promise((xong) => setTimeout(xong, 0));
  }

  /** Giao của hai hình chữ nhật; `null` nếu không chạm nhau. */
  function giao(a: DOMRect, b: DOMRect): { x: number; y: number; r: number; d: number } | null {
    const trai = Math.max(a.left, b.left);
    const phai = Math.min(a.right, b.right);
    const tren = Math.max(a.top, b.top);
    const duoi = Math.min(a.bottom, b.bottom);
    return phai - trai > 2 && duoi - tren > 2 ? { x: trai, y: tren, r: phai, d: duoi } : null;
  }

  /**
   * Phần tử trên cùng tại TÂM vùng toast chồng lên hộp phải nằm trong toast. Nếu hộp đè lên toast, nó
   * sẽ là phần tử trên cùng ở đó.
   */
  function kiemToastNamTrenHop(toast: HTMLElement, hop: Element, tenHop: string): void {
    const vung = giao(toast.getBoundingClientRect(), hop.getBoundingClientRect());
    const hinh = (r: DOMRect): string =>
      JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round));
    expect(
      vung,
      `tiền đề: toast phải chồng lên ${tenHop} về hình học, nếu không ca này rỗng (toast ${hinh(toast.getBoundingClientRect())}, hộp ${hinh(hop.getBoundingClientRect())})`,
    ).not.toBeNull();
    const tren = document.elementFromPoint((vung!.x + vung!.r) / 2, (vung!.y + vung!.d) / 2);
    expect(tren, `không có phần tử nào tại điểm chồng lên ${tenHop}`).not.toBeNull();
    expect(toast.contains(tren), `${tenHop} đang đè lên toast tại điểm chồng`).toBe(true);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThuLopChongComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    kieuDich = document.createElement('style');
    kieuDich.textContent = CSS_DICH_HOP_LEN_VUNG_TOAST;
    document.head.appendChild(kieuDich);
    fixture = TestBed.createComponent(ThuLopChongComponent);
    await veXong();
  });

  afterEach(() => {
    kieuDich.remove();
    fixture.destroy();
    document.documentElement.classList.remove('cdk-global-scrollblock');
  });

  it('Dialog mở một mình: toast nằm TRÊN hộp Dialog tại điểm chồng', async () => {
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog, 'Dialog chưa mở').not.toBeNull();

    TestBed.inject(ToastService).thanhCong('Đã lưu — thử lớp chồng một.');
    await veXong();

    const toast = Array.from(document.querySelectorAll<HTMLElement>(THONG_BAO)).find((e) =>
      e.textContent?.includes('Đã lưu — thử lớp chồng một.'),
    );
    expect(toast, 'toast chưa được vẽ').toBeDefined();
    kiemToastNamTrenHop(toast!, dialog!, 'Dialog');
  });

  it('ConfirmDialog mở trên Dialog: toast nằm TRÊN cả ConfirmDialog lẫn Dialog tại điểm chồng', async () => {
    fixture.componentInstance.xacNhan.set(true);
    await veXong();
    const xacNhan = document.querySelector('[role="alertdialog"]');
    const dialog = document.querySelector('[role="dialog"]');
    expect(xacNhan, 'ConfirmDialog chưa mở').not.toBeNull();
    expect(dialog, 'Dialog chưa mở').not.toBeNull();

    TestBed.inject(ToastService).thanhCong('Đã lưu — thử lớp chồng hai.');
    await veXong();

    const toast = Array.from(document.querySelectorAll<HTMLElement>(THONG_BAO)).find((e) =>
      e.textContent?.includes('Đã lưu — thử lớp chồng hai.'),
    );
    expect(toast, 'toast chưa được vẽ').toBeDefined();
    kiemToastNamTrenHop(toast!, xacNhan!, 'ConfirmDialog');
    kiemToastNamTrenHop(toast!, dialog!, 'Dialog');
  });

  it('toast đẩy khi ConfirmDialog đã mở lâu (không phải mở cùng lúc) vẫn nằm trên — thứ tự chèn không quyết định lớp', async () => {
    TestBed.inject(ToastService).thanhCong('Toast đến trước hộp xác nhận.');
    await veXong();
    fixture.componentInstance.xacNhan.set(true);
    await veXong();
    const xacNhan = document.querySelector('[role="alertdialog"]');
    expect(xacNhan, 'ConfirmDialog chưa mở').not.toBeNull();

    const toast = Array.from(document.querySelectorAll<HTMLElement>(THONG_BAO)).find((e) =>
      e.textContent?.includes('Toast đến trước hộp xác nhận.'),
    );
    expect(toast, 'toast phải còn hiện sau khi ConfirmDialog mở').toBeDefined();
    kiemToastNamTrenHop(toast!, xacNhan!, 'ConfirmDialog (mở SAU toast)');
  });
});
