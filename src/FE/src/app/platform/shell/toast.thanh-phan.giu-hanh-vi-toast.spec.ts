import { Dialog } from '@angular/cdk/dialog';
import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { BEN_HIEN_LOI } from '../../core/hien-loi/ben-hien-loi';
import { ToastService } from '../../core/toast/toast.service';
import { choChuyenDongXong } from '../../shared/components/chuyen-dong.testing';
import { OverlayStackService } from '../../shared/components/dialog-host/overlay-stack.service';
import { CoreToastList } from '../../shared/components/toast-host/toast.component';
import { HienLoiBangHopService } from './hien-loi/hien-loi-bang-hop.service';

/**
 * CA GHIM HÀNH VI TOAST Ở MỨC NƠI DÙNG — đặt ở `platform/shell/` để sống qua mọi lượt thay component.
 *
 * Đợt Fiori 2026-11-11 (Q3, ADR-0141 quyết định 40, 42): toast theo `sap.m.MessageToast` — chỉ thành công, thông tin;
 * một câu, `role="alert"`, hiện 3000 ms rồi mờ 1000 ms, không nút. Lỗi và cảnh báo RỜI toast sang hộp thông báo
 * (Fiori `MessageBox.error`, `MessageBox.warning`) — NGHIỆP VỤ giữ nguyên: câu lỗi, mã theo dõi, hành động "Tải lại
 * trang" (chạy đúng một lần), câu cảnh báo xung đột ghi. Các ca nghiệp vụ dưới đây đổi bộ chọn từ toast sang hộp thông
 * báo (Toast.md mục *Danh sách hành vi của bản cũ*), không đổi giá trị mong đợi. Cầu tạm `toast.loi()`, `toast.canhBao()`
 * đã gỡ sau lô 3: các ca đó nay gọi thẳng cổng `BEN_HIEN_LOI` mà mọi nơi báo lỗi dùng, cùng khẳng định.
 *
 * Mọi truy vấn đi qua thứ người dùng và trình đọc màn hình thấy: `role`, `aria-live`, mô tả truy cập của hộp, tên
 * truy cập của nút, chữ hiển thị.
 */

const CAU_LOI = 'Không lưu được hồ sơ.';
const CAU_XUNG_DOT = 'Người khác vừa đổi bản ghi này. Tải lại rồi nhập lại.';
const NHAN_TAI_LAI = 'Tải lại trang';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: {
        dong: 'Đóng',
        xemChiTiet: 'Xem chi tiết',
        thongBao: { loi: 'Lỗi', canhBao: 'Cảnh báo', maTheoDoi: 'Mã theo dõi: {{traceId}}' },
      },
    });
  }
}

// Nơi ghép giống `app.html`: danh sách của service vào `items`, `dismissed` nối với `dismiss`.
@Component({
  selector: 'app-toast-host-giu-hanh-vi',
  imports: [CoreToastList],
  template: `
    <input id="o-nhap" aria-label="Ô nhập" />
    <core-toast [items]="toast.danhSach()" (dismissed)="toast.dismiss($event.id, $event.reason)" />
  `,
})
class ToastHostComponent {
  protected readonly toast = inject(ToastService);
}

const chuCua = (e: Element): string => (e.textContent ?? '').replace(/\s+/g, ' ').trim();
const tenNut = (n: Element): string =>
  (n.getAttribute('aria-label') ?? n.textContent ?? '').replace(/\s+/g, ' ').trim();

// Hộp thông báo nằm ở lớp nổi (CDK) — tìm trong cả tài liệu.
const cacHop = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>('.cdk-dialog-container[role="alertdialog"]'));
const tenHop = (hop: HTMLElement): string =>
  chuCua(document.getElementById(hop.getAttribute('aria-labelledby')!)!);
const cauHop = (hop: HTMLElement): string =>
  chuCua(document.getElementById(hop.getAttribute('aria-describedby')!)!);
const nutChan = (hop: HTMLElement): HTMLButtonElement[] =>
  Array.from(hop.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button'));

describe('Toast — hành vi nơi dùng (MessageToast; lỗi, cảnh báo sang hộp thông báo)', () => {
  let fixture: ComponentFixture<ToastHostComponent>;
  let root: HTMLElement;
  let toast: ToastService;
  /** Cổng hiện lỗi thật của ứng dụng — `HienLoiBangHopService` qua `BEN_HIEN_LOI`, như `app.config.ts`. */
  const benHienLoi = () => TestBed.inject(BEN_HIEN_LOI);

  const cacToast = (): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>('core-toast .toast__chu'));

  async function veXong(): Promise<void> {
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((xong) => setTimeout(xong));
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ToastHostComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: BEN_HIEN_LOI, useExisting: HienLoiBangHopService },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    fixture = TestBed.createComponent(ToastHostComponent);
    root = fixture.nativeElement as HTMLElement;
    toast = TestBed.inject(ToastService);
    await veXong();
  });

  afterEach(() => {
    vi.useRealTimers();
    const stack = TestBed.inject(OverlayStackService);
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  });

  describe('toast thành công, thông tin', () => {
    it('vùng có aria-live nằm trong <core-toast> TRƯỚC toast đầu tiên', () => {
      const vung = root.querySelector('core-toast')!;
      expect(vung.getAttribute('aria-live')).toBe('polite');
      expect(cacToast()).toHaveLength(0);
    });

    it.each([
      { ten: 'thanhCong', day: (t: ToastService) => t.thanhCong('Đã lưu người dùng.') },
      { ten: 'thongTin', day: (t: ToastService) => t.thongTin('Đã lưu người dùng.') },
    ])(
      '$ten → đúng MỘT phần tử role="status" (đọc polite) mang đúng câu, không nút',
      async ({ day }) => {
        day(toast);
        await veXong();

        expect(cacToast()).toHaveLength(1);
        expect(cacToast()[0].getAttribute('role')).toBe('status');
        expect(chuCua(cacToast()[0])).toBe('Đã lưu người dùng.');
        expect(cacToast()[0].querySelector('button')).toBeNull();
      },
    );

    it('toast hiện → focus ở lại ô người dùng đang giữ', async () => {
      const o = root.querySelector<HTMLInputElement>('#o-nhap')!;
      o.focus();

      toast.thanhCong('Đã lưu.');
      await veXong();

      expect(document.activeElement).toBe(o);
    });

    it('V-01 — hai toast CÙNG nội dung trong cùng một nhịp → hai phần tử riêng, không gộp, không mất cái đầu', async () => {
      toast.thanhCong('Trùng.');
      toast.thanhCong('Trùng.');
      await veXong();

      expect(cacToast()).toHaveLength(2);
    });

    it('toast đẩy SAU không làm mất toast đã hiện', async () => {
      toast.thanhCong('Trước.');
      await veXong();
      toast.thongTin('Sau.');
      await veXong();

      expect(cacToast().map(chuCua)).toStrictEqual(['Trước.', 'Sau.']);
    });

    it('vừa hiện → còn đó; sau 1 giây vẫn còn; hết 4 giây hiện cộng 1 giây mờ thì tự biến mất', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      toast.thanhCong('Đã lưu.');
      await fixture.whenStable();
      fixture.detectChanges();

      await vi.advanceTimersByTimeAsync(1000);
      fixture.detectChanges();
      expect(cacToast()).toHaveLength(1);

      await vi.advanceTimersByTimeAsync(3000);
      TestBed.tick();
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(1000);
      TestBed.tick();
      fixture.detectChanges();

      expect(cacToast()).toHaveLength(0);
    });
  });

  describe('lỗi của một thao tác → hộp thông báo lỗi (nghiệp vụ giữ)', () => {
    it('lỗi kèm traceId qua cổng hiện lỗi → KHÔNG toast; một hộp lỗi mang đúng câu, và mã theo dõi đọc được ở vùng chi tiết', async () => {
      benHienLoi().hien({ cau: CAU_LOI, ma: null, traceId: 'trace-42' });
      await veXong();

      expect(cacToast()).toHaveLength(0);
      const [hop] = cacHop();
      expect(tenHop(hop)).toBe('Lỗi');
      expect(cauHop(hop)).toBe(CAU_LOI);
      expect(chuCua(hop)).toContain('Mã theo dõi: trace-42');
    });

    it('lỗi KHÔNG traceId → hộp chỉ có câu lỗi, không rò "null", "undefined" hay nhãn mã theo dõi trống', async () => {
      benHienLoi().hien({ cau: CAU_LOI, ma: null, traceId: null });
      await veXong();

      const [hop] = cacHop();
      expect(chuCua(hop)).not.toMatch(/null|undefined|Mã theo dõi/);
    });

    it('hành động "Tải lại trang" → nút chính đứng SAU Đóng; bấm thì chạy ĐÚNG MỘT lần', async () => {
      const chay = vi.fn();
      benHienLoi().hien({
        cau: CAU_LOI,
        ma: null,
        traceId: null,
        hanhDong: { nhan: NHAN_TAI_LAI, chay },
      });
      await veXong();

      const [hop] = cacHop();
      expect(nutChan(hop).map(tenNut)).toStrictEqual(['Đóng', NHAN_TAI_LAI]);
      const nut = nutChan(hop)[1];
      nut.click();
      await veXong();
      nut.click();
      // Hành động chạy khi hộp phát `closed`, tức SAU chiều ra — bấm lần hai trong lúc hộp đang ra không chạy lại.
      await choChuyenDongXong();
      await veXong();

      expect(chay).toHaveBeenCalledTimes(1);
    });

    it('lỗi KHÔNG có hành động → chỉ có nút Đóng', async () => {
      benHienLoi().hien({ cau: CAU_LOI, ma: null, traceId: null });
      await veXong();

      expect(nutChan(cacHop()[0]).map(tenNut)).toStrictEqual(['Đóng']);
    });
  });

  describe('cảnh báo xung đột ghi → hộp thông báo cảnh báo (nghiệp vụ giữ)', () => {
    it('cảnh báo (mức canh-bao) qua cổng hiện lỗi → KHÔNG toast; hộp "Cảnh báo" mang đúng câu, KHÔNG mang mã theo dõi', async () => {
      benHienLoi().hien({ cau: CAU_XUNG_DOT, ma: null, traceId: null, muc: 'canh-bao' });
      await veXong();

      expect(cacToast()).toHaveLength(0);
      const [hop] = cacHop();
      expect(tenHop(hop)).toBe('Cảnh báo');
      expect(cauHop(hop)).toBe(CAU_XUNG_DOT);
      expect(chuCua(hop)).not.toContain('Mã theo dõi');
    });
  });
});
