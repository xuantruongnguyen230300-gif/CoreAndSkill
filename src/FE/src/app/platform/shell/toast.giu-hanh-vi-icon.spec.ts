import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { ToastService } from '../../core/toast/toast.service';
import { CoreToastList } from '../../shared/components/toast-host/toast.component';

/**
 * GHIM HÀNH VI ICON CỦA TOAST — đặt cạnh các tệp ghim toast ở `platform/shell/` vì `<core-toast>` là phần của khung
 * ứng dụng (`app.html`), không thuộc một màn riêng.
 *
 * Quyết định 2026-11-18 (Toast.md mục *Bốn tone*): mỗi toast có icon theo tone đầu dòng — cùng bảng với `Alert`
 * (`sys-enter-2`, `information`, `alert`, `error`). Icon là trang trí: chữ mà trình đọc màn hình đọc lên đúng bằng
 * câu, nằm ở phần tử chữ mang role, không lẫn tên icon. Bản cũ (không icon, Fiori MessageToast) hết đối tượng.
 */

@Component({
  selector: 'app-toast-host-giu-hanh-vi-icon',
  standalone: true,
  imports: [CoreToastList],
  template: `<core-toast
    [items]="toast.danhSach()"
    (dismissed)="toast.dismiss($event.id, $event.reason)"
  />`,
})
class ToastHostComponent {
  protected readonly toast = inject(ToastService);
}

describe('Toast — icon theo tone', () => {
  let fixture: ComponentFixture<ToastHostComponent>;
  let root: HTMLElement;
  let toast: ToastService;

  async function veXong(): Promise<void> {
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ToastHostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({ lang: 'vi', fallbackLang: 'vi' }),
      ],
    });
    fixture = TestBed.createComponent(ToastHostComponent);
    root = fixture.nativeElement as HTMLElement;
    toast = TestBed.inject(ToastService);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  const cacToast = (): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>('core-toast [data-toast-id]'));

  it.each([
    { tone: 'thanhCong', day: (t: ToastService) => t.thanhCong('Đã lưu thành công.') },
    { tone: 'thongTin', day: (t: ToastService) => t.thongTin('Đã lưu thành công.') },
    { tone: 'canhBao', day: (t: ToastService) => t.canhBao('Đã lưu thành công.') },
    { tone: 'loi', day: (t: ToastService) => t.loi('Đã lưu thành công.') },
  ])(
    '$tone: đúng một icon đầu dòng nằm NGOÀI phần tử chữ — chữ đọc lên đúng bằng câu',
    async ({ day }) => {
      day(toast);
      await veXong();

      const [e] = cacToast();
      expect(e.querySelectorAll('core-icon')).toHaveLength(1);
      expect(e.querySelector('.toast__chu core-icon, .toast__chu svg')).toBeNull();
      expect((e.querySelector('.toast__chu')!.textContent ?? '').trim()).toBe('Đã lưu thành công.');
    },
  );

  it('bốn toast cùng lúc: mỗi toast một icon, bốn icon khác nhau', async () => {
    toast.thanhCong('Một.');
    toast.thongTin('Hai.');
    toast.canhBao('Ba.');
    toast.loi('Bốn.');
    await veXong();

    expect(cacToast()).toHaveLength(4);
    const icon = cacToast().map((t) => t.querySelector('core-icon')?.innerHTML ?? '');
    expect(new Set(icon).size).toBe(4);
  });
});
