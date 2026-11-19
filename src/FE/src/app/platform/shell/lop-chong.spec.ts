import { Component, inject, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { ToastService } from '../../core/toast/toast.service';
import { CoreDialogConfirm } from '../../shared/components/dialog-host/dialog-confirm.component';
import { CoreDialogHost } from '../../shared/components/dialog-host/dialog.component';
import { CoreToastList } from '../../shared/components/toast-host/toast.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({
  selector: 'app-thu-lop-chong',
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

/**
 * Thang lớp chồng của lớp nổi (Design/DESIGN.md §6.4, *Đích sau lô gỡ PrimeNG*): Dialog + nền < hộp xác nhận + nền
 * < Toast. Lớp nổi ở top layer nên `z-index` không còn là phép đo — phép đo là phần tử nằm trên cùng tại một điểm
 * (`elementFromPoint`), chạy trên Chrome thật. `ThuLopChongComponent` mở Dialog rồi mở hộp xác nhận ngay trên nó,
 * đúng khuôn "đang sửa mà bấm đóng → hỏi bỏ thay đổi".
 *
 * Đổi so với bản PrimeNG (ADR-0131 quyết định 17, phép đo hình thức của component bị thay): `z-index` tính ra thay
 * bằng `elementFromPoint`; bộ đếm `ZIndexUtils` của PrimeNG không còn.
 */
describe('Lớp chồng — hộp xác nhận nằm trên Dialog và nền của nó', () => {
  let fixture: ComponentFixture<ThuLopChongComponent>;

  /** Phần tử trên cùng tại tâm một hộp chữ nhật. */
  const trenCungTaiTam = (r: DOMRect): Element | null =>
    document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);

  const vung = (chon: string): HTMLElement => {
    const el = document.querySelector<HTMLElement>(chon);
    expect(el, `thiếu phần tử ${chon}`).not.toBeNull();
    return el as HTMLElement;
  };

  async function veXong(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    // Hàng rào: ca dưới đo bằng `elementFromPoint` trên cả `document`, nên lớp nổi do spec khác bỏ lại làm ca đỏ
    // mơ hồ. Rò thì đỏ ngay ở đây, nêu đúng lớp nổi — spec rò phải tự dọn.
    const roTuSpecKhac = Array.from(
      document.body.querySelectorAll('[role="dialog"], [role="alertdialog"], core-toast [role]'),
    ).map((e) => e.getAttribute('role'));
    expect(roTuSpecKhac, 'lớp nổi còn sót từ spec trước').toStrictEqual([]);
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
    fixture = TestBed.createComponent(ThuLopChongComponent);
    await veXong();
    fixture.componentInstance.xacNhan.set(true);
    await veXong();
  });

  afterEach(() => {
    fixture.destroy();
    document.documentElement.classList.remove('cdk-global-scrollblock');
  });

  it('thứ tự lớp: nền hộp xác nhận phủ cả hộp Dialog lẫn nền của nó; nội dung Dialog không còn ở trên cùng', () => {
    const hopDialog = vung('[role="dialog"]');
    const hopXacNhan = vung('[role="alertdialog"]');
    const r = hopDialog.getBoundingClientRect();

    // Góc hộp Dialog (rộng hơn hộp xác nhận) nằm ngoài hộp xác nhận: phần tử ở đó là NỀN của hộp xác nhận.
    const goc = document.elementFromPoint(r.left + 4, r.top + 4);
    expect(goc, 'không có phần tử nào ở góc hộp Dialog').not.toBeNull();
    expect(hopDialog.contains(goc), 'nội dung Dialog đang nằm trên nền hộp xác nhận').toBe(false);
    expect(hopXacNhan.contains(goc)).toBe(false);
    expect((goc as Element).classList.contains('core-dialog-backdrop')).toBe(true);
    // Điểm ngoài mọi hộp (góc khung nhìn): cũng là một nền, không phải trang.
    const ngoai = document.elementFromPoint(2, 2);
    expect(ngoai?.classList.contains('core-dialog-backdrop')).toBe(true);
  });

  it('tâm nút xác nhận của hộp xác nhận bấm được: phần tử trên cùng ở đó chính là nút', () => {
    const nut = Array.from(vung('[role="alertdialog"]').querySelectorAll('button')).find(
      (b) => (b.textContent ?? '').trim() === 'Bỏ',
    );
    expect(nut).toBeDefined();
    const tren = trenCungTaiTam((nut as HTMLElement).getBoundingClientRect());
    expect(tren === nut || (nut as HTMLElement).contains(tren)).toBe(true);
  });

  // Toast.md: toast luôn trên cùng. Hai nền phủ cả khung nhìn, nên tại tâm toast mà phần tử trên cùng là toast thì
  // toast nằm trên cả hộp xác nhận, cả Dialog, cả hai nền.
  it('toast nằm TRÊN Dialog và hộp xác nhận: tại tâm toast, phần tử trên cùng nằm trong toast', async () => {
    TestBed.inject(ToastService).thanhCong('Đã lưu — thử lớp chồng');
    await veXong();

    const hop = Array.from(
      document.querySelectorAll<HTMLElement>(
        'core-toast [role="alert"], core-toast [role="status"]',
      ),
    ).find((e) => e.textContent?.includes('Đã lưu — thử lớp chồng'));
    expect(hop, 'toast chưa được vẽ').toBeDefined();
    const vungToast = (hop as HTMLElement).closest('core-toast') as HTMLElement;
    expect(getComputedStyle(vungToast).position).not.toBe('static');

    const tren = trenCungTaiTam((hop as HTMLElement).getBoundingClientRect());
    expect(vungToast.contains(tren)).toBe(true);
    expect(vung('[role="alertdialog"]').contains(tren)).toBe(false);
    expect(vung('[role="dialog"]').contains(tren)).toBe(false);
  });
});
