import { Dialog, DialogRef } from '@angular/cdk/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import {
  ApplicationRef,
  Component,
  DestroyRef,
  inject,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { CoreDialogLayout as DialogLayoutComponent } from '../dialog/public-api';
import { DialogHarness } from '../dialog/dialog.harness';
import { DialogService } from './dialog.service';
import type { DialogConfirmResult, DialogSeverity } from './dialog.types';
import { OverlayStackService } from './overlay-stack.service';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { choChuyenDongXong, laDangRa } from '../chuyen-dong.testing';

// Bản dịch inline — ba khoá của Dialog.md mục *Khoá i18n*.
const BAN_DICH: TranslationObject = {
  chung: { dong: 'Đóng', daHieu: 'Đã hiểu', huy: 'Huỷ', xemChiTiet: 'Xem chi tiết' },
};

class BanDichInline extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({
  imports: [DialogLayoutComponent],
  template: `
    <core-dialog-layout title="Nhập lý do từ chối" description="Người gửi sẽ thấy lý do này.">
      <textarea aria-label="Lý do"></textarea>
      <button coreDialogFooter type="button" (click)="ref.close('ok')">Từ chối đơn</button>
    </core-dialog-layout>
  `,
})
class NoiDungComponent {
  readonly ref = inject(DialogRef);
}

@Component({
  imports: [DialogLayoutComponent],
  template: `
    <core-dialog-layout title="Không có ô nhập">
      <p>Chỉ có chữ.</p>
      <button coreDialogFooter type="button" id="nut-chan">Xong</button>
    </core-dialog-layout>
  `,
})
class KhongOComponent {}

@Component({
  imports: [DialogLayoutComponent],
  template: `<core-dialog-layout title="Hộp trống" />`,
})
class TrongComponent {}

@Component({
  imports: [DialogLayoutComponent],
  template: `
    <core-dialog-layout title="Hai ô nhập">
      <button type="button" id="nut-than">Nút trong thân</button>
      <input aria-label="Ô một" id="o-mot" />
      <input aria-label="Ô hai" id="o-hai" />
      <input aria-label="Ô chỉ đọc" readonly />
    </core-dialog-layout>
  `,
})
class HaiOComponent {}

@Component({
  template: `
    <button id="mo" type="button" (click)="mo()">Mở hộp</button>
    <main id="chinh">trang</main>
    @if (conNutPhu()) {
      <button id="phu" type="button" (click)="moTuNutPhu()">Nút phụ</button>
    }
  `,
})
class TrangComponent {
  private readonly dialogs = inject(DialogService);
  readonly conNutPhu = signal(true);
  lanDong: unknown[] = [];

  mo(): DialogRef<string, NoiDungComponent> {
    const ref = this.dialogs.open<string, unknown, NoiDungComponent>(NoiDungComponent, {
      size: 'sm',
    });
    ref.closed.subscribe((ketQua) => this.lanDong.push(ketQua));
    return ref;
  }

  moTuNutPhu(): void {
    this.dialogs.open(NoiDungComponent);
  }
}

@Component({ template: '<p>trang</p>' })
class TrangRongComponent {}

const tick = (ms = 0): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DialogService', () => {
  let fixture: ComponentFixture<TrangComponent>;
  let dialogs: DialogService;

  async function nhip(): Promise<void> {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
    await tick();
    TestBed.tick();
  }

  /** Sau một lệnh đóng: chờ hết chiều ra (hộp gỡ, `closed` phát) rồi cho Angular dọn. */
  async function nhipSauDong(): Promise<void> {
    await nhip();
    await choChuyenDongXong();
    await nhip();
  }

  function harness() {
    return TestbedHarnessEnvironment.documentRootLoader(fixture);
  }

  function nutMo(id = 'mo'): HTMLButtonElement {
    return fixture.nativeElement.querySelector(`#${id}`);
  }

  function hop(): HTMLElement {
    return document.querySelector<HTMLElement>('.cdk-dialog-container')!;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: TrangRongComponent },
          { path: 'khac', component: TrangRongComponent },
        ]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BanDichInline),
        }),
      ],
    });
    fixture = TestBed.createComponent(TrangComponent);
    fixture.autoDetectChanges();
    dialogs = TestBed.inject(DialogService);
  });

  function forceCloseTatCa(): void {
    const stack = TestBed.inject(OverlayStackService);
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  }

  afterEach(() => {
    // Gỡ mọi lớp còn mở: `Dialog.ngOnDestroy` đóng qua `closePredicate`, nên hộp `dirty` sẽ ở lại.
    const stack = TestBed.inject(OverlayStackService);
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  });

  describe('open()', () => {
    it('là hộp modal có tên là tiêu đề nhìn thấy (aria-labelledby trỏ vào <h2> có thật)', async () => {
      const ref = dialogs.open(NoiDungComponent, { size: 'sm' });
      await nhip();
      const dialog = await harness().getHarness(DialogHarness);
      const host = hop();
      expect(await dialog.getRole()).toBe('dialog');
      expect(host.getAttribute('aria-modal')).toBe('true');
      const tieuDe = document.getElementById(host.getAttribute('aria-labelledby')!)!;
      expect(tieuDe.tagName).toBe('H2');
      expect(tieuDe.textContent).toBe('Nhập lý do từ chối');
      expect(await dialog.getAccessibleName()).toBe('Nhập lý do từ chối');
      expect(host.id).toBe(ref.id);
      expect(document.querySelector('.core-dialog-pane')!.classList).toContain(
        'core-dialog-pane--sm',
      );
      // Khung không dùng <header>/<footer>: không thêm landmark banner/contentinfo lồng nhau.
      expect(host.querySelector('header, footer')).toBeNull();
    });

    it('nền, pane và khung ở lớp nổi nhận mặc định của token tầng component (ADR-0138): nền che, nền hộp, bo, không viền', async () => {
      dialogs.open(NoiDungComponent, { size: 'sm' });
      await nhip();
      const nen = document.querySelector<HTMLElement>('.core-dialog-backdrop')!;
      expect(getComputedStyle(nen).backgroundColor).toBe(
        giaTriToken('backgroundColor', '--core-color-bg-overlay'),
      );
      const cs = getComputedStyle(document.querySelector<HTMLElement>('core-dialog-layout')!);
      expect(cs.backgroundColor).toBe(
        giaTriToken('backgroundColor', '--core-color-bg-surface-raised'),
      );
      // Không viền (Dialog.md mục *Trạng thái*); bo theo `--core-radius-dialog`.
      expect(cs.borderTopWidth).toBe('0px');
      expect(cs.borderTopLeftRadius).toBe(
        giaTriToken('borderTopLeftRadius', '--core-radius-dialog'),
      );
    });

    it('nút Đóng đóng hộp, trừ khi đang chặn đóng (ví dụ lúc ghi)', async () => {
      const ref = dialogs.open(NoiDungComponent, { disableClose: true });
      await nhip();
      let daDong = false;
      ref.closed.subscribe(() => (daDong = true));
      const dialog = await harness().getHarness(DialogHarness);
      await dialog.clickClose();
      await choChuyenDongXong();
      expect(daDong).toBe(false);
      ref.disableClose = false;
      await dialog.clickClose();
      await choChuyenDongXong();
      expect(daDong).toBe(true);
    });

    it('nút Đóng có tên truy cập từ khoá chung.dong', async () => {
      dialogs.open(NoiDungComponent);
      await nhip();
      expect(
        hop().querySelector('.core-dialog__header button[aria-label]')!.getAttribute('aria-label'),
      ).toBe('Đóng');
    });

    it('chân nhận phần tử mang coreDialogFooter; thân rỗng thì ẩn', async () => {
      dialogs.open(NoiDungComponent);
      await nhip();
      const chan = hop().querySelector('.core-dialog__footer')!;
      expect([...chan.querySelectorAll('button')].map((n) => n.textContent!.trim())).toEqual([
        'Từ chối đơn',
      ]);
      dialogs.open(TrongComponent);
      await nhip();
      const tren = [...document.querySelectorAll('.cdk-dialog-container')].at(-1)!;
      expect(getComputedStyle(tren.querySelector('.core-dialog__body')!).display).toBe('none');
      expect(getComputedStyle(tren.querySelector('.core-dialog__footer')!).display).toBe('none');
    });

    it('ref.close(kếtQuả) đóng không hỏi canDismiss và trả kết quả', async () => {
      let hoi = 0;
      const ref = dialogs.open<string>(NoiDungComponent, {
        canDismiss: () => (hoi++, false),
      });
      await nhip();
      let ketQua: string | undefined;
      ref.closed.subscribe((k) => (ketQua = k));
      hop().querySelector<HTMLButtonElement>('.core-dialog__footer button')!.click();
      expect(hoi).toBe(0);
      await choChuyenDongXong();
      expect(ketQua).toBe('ok');
    });

    it('closed phát SAU chiều ra: ngay lúc đóng hộp còn trong DOM mang inert và chưa phát; hết hoạt cảnh mới phát đúng một lần', async () => {
      const ref = dialogs.open<string>(NoiDungComponent);
      await nhip();
      const phat: unknown[] = [];
      ref.closed.subscribe((k) => phat.push(k));
      hop().querySelector<HTMLButtonElement>('.core-dialog__footer button')!.click();
      await nhip();
      expect(hop(), 'hộp còn tới hết chiều ra').not.toBeNull();
      expect(laDangRa(hop().parentElement)).toBe(true);
      expect(phat).toEqual([]);
      await choChuyenDongXong();
      expect(phat).toEqual(['ok']);
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
    });

    it('nền che cũng ra cùng hộp: mang inert và dấu đang ra ngay lúc lệnh đóng, gỡ khi hết hoạt cảnh', async () => {
      const ref = dialogs.open<string>(NoiDungComponent);
      await nhip();
      const nen = ref.overlayRef.backdropElement!;
      hop().querySelector<HTMLButtonElement>('.core-dialog__footer button')!.click();
      await nhip();
      expect(laDangRa(nen)).toBe(true);
      await choChuyenDongXong();
      expect(nen.isConnected).toBe(false);
    });
  });

  describe('notify() — hộp thông báo (Dialog.md mục API)', () => {
    function nutChan(): HTMLButtonElement[] {
      return [...hop().querySelectorAll<HTMLButtonElement>('.core-dialog__footer button')];
    }

    it('tone warning (MessageBox.warning): alertdialog, icon alert, MỘT nút "Đã hiểu" là nút chính, nhận focus; Escape phát "close" một lần', async () => {
      const ketQua: string[] = [];
      dialogs
        .notify({ title: 'Cảnh báo', message: 'Người khác vừa sửa bản ghi này.', tone: 'warning' })
        .subscribe((k) => ketQua.push(k));
      await nhip();

      expect(hop().getAttribute('role')).toBe('alertdialog');
      expect(document.getElementById(hop().getAttribute('aria-describedby')!)!.textContent).toBe(
        'Người khác vừa sửa bản ghi này.',
      );
      // Vòng icon là con trực tiếp của khung, đứng TRƯỚC đầu hộp: bố cục hai cột (vòng trái, chữ và chân bên phải).
      const icon = hop().querySelector('.core-dialog > .core-dialog__icon')!;
      expect(icon.getAttribute('data-tone')).toBe('warning');
      expect(icon.nextElementSibling!.classList.contains('core-dialog__header')).toBe(true);
      expect(icon.querySelector('core-icon')!.getAttribute('data-icon')).toBe('alert');
      expect(hop().querySelector('.core-dialog__header button')).toBeNull();
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Đã hiểu']);
      expect(nutChan()[0].getAttribute('data-variant')).toBe('primary');
      expect(document.activeElement).toBe(nutChan()[0]);

      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await nhipSauDong();
      expect(ketQua).toEqual(['close']);
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
    });

    it('tone warning KÈM hành động: Đóng (không phải "Đã hiểu") thường, hành động là nút chính; closeLabel của nơi gọi luôn thắng', async () => {
      dialogs
        .notify({
          title: 'Cảnh báo',
          message: 'Người khác vừa sửa vai trò này.',
          tone: 'warning',
          actions: [{ id: 'tai-lai', label: 'Tải lại' }],
        })
        .subscribe();
      await nhip();
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Đóng', 'Tải lại']);
      expect(nutChan()[0].getAttribute('data-variant')).toBe('secondary');
      expect(nutChan()[1].getAttribute('data-variant')).toBe('primary');
      nutChan()[0].click();
      await nhipSauDong();

      dialogs
        .notify({
          title: 'Cảnh báo',
          message: 'Đã lưu một phần.',
          tone: 'warning',
          closeLabel: 'Xong',
        })
        .subscribe();
      await nhip();
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Xong']);
    });

    it('nhiều actions: Đóng đầu tiên, nút đầu của mảng là nút chính ngoài cùng phải', async () => {
      dialogs
        .notify({
          title: 'Lỗi',
          message: 'Không tải được.',
          actions: [
            { id: 'a', label: 'Tải lại' },
            { id: 'b', label: 'Báo lỗi' },
          ],
        })
        .subscribe();
      await nhip();
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Đóng', 'Báo lỗi', 'Tải lại']);
      expect(nutChan().at(-1)!.getAttribute('data-variant')).toBe('primary');
      expect(document.activeElement).toBe(nutChan()[0]);
    });

    it('actions: nút hành động chính đứng SAU Đóng (ngoài cùng phải), focus vào Đóng; bấm thì phát id của nó; bấm nền không đóng', async () => {
      const ketQua: string[] = [];
      dialogs
        .notify({
          title: 'Lỗi',
          message: 'Không tải được phần ứng dụng.',
          tone: 'danger',
          actions: [{ id: 'tai-lai', label: 'Tải lại trang' }],
        })
        .subscribe((k) => ketQua.push(k));
      await nhip();

      const [dong, hanhDong] = nutChan();
      expect(hanhDong.textContent!.trim()).toBe('Tải lại trang');
      expect(hanhDong.getAttribute('data-variant')).toBe('primary');
      expect(dong.textContent!.trim()).toBe('Đóng');
      expect(document.activeElement).toBe(dong);

      (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
      await nhipSauDong();
      expect(ketQua).toEqual([]);

      hanhDong.click();
      await nhipSauDong();
      expect(ketQua).toEqual(['tai-lai']);
    });
  });

  describe('focus lúc mở (initialFocus)', () => {
    it('có ô nhập: vào ô ĐẦU TIÊN không readonly, mang cờ ô tự nhận focus; không bao giờ vào nút Đóng', async () => {
      dialogs.open(HaiOComponent);
      await nhip();
      const dialog = await harness().getHarness(DialogHarness);
      const dangGiu = document.activeElement as HTMLElement;
      expect(dangGiu.id).toBe('o-mot');
      expect(dangGiu.hasAttribute('data-focus-luc-mo')).toBe(true);
      expect(dangGiu.closest('.core-dialog__header button[aria-label]')).toBeNull();
      expect(await (await dialog.getFocusedElement())!.getAttribute('id')).toBe('o-mot');
    });

    it('không có ô nhập: vào phần tử tương tác đầu của chân, không vào nút Đóng', async () => {
      dialogs.open(KhongOComponent);
      await nhip();
      expect(document.activeElement!.id).toBe('nut-chan');
    });

    it('không còn gì nhận focus: vào chính hộp (tabindex=-1), không vào nút Đóng', async () => {
      dialogs.open(TrongComponent);
      await nhip();
      expect(document.activeElement).toBe(hop());
      expect(hop().getAttribute('tabindex')).toBe('-1');
    });

    it('initialFocus="first-tabbable" là lối thoát của CDK: rơi vào nút Đóng', async () => {
      dialogs.open(HaiOComponent, { initialFocus: 'first-tabbable' });
      await nhip();
      expect(document.activeElement!.closest('.core-dialog__header')).not.toBeNull();
    });
  });

  describe('đóng và trả focus', () => {
    it('mở rồi VẪN MỞ sau cú bấm mở (cú bấm không lọt thành bấm nền hay bấm ngoài)', async () => {
      nutMo().click();
      await nhip();
      expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);
      await tick(60);
      await new Promise((xong) => requestAnimationFrame(() => xong(undefined)));
      expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);
    });

    it('đóng bằng Escape: focus về đúng nút đã mở, không còn lớp phủ', async () => {
      nutMo().focus();
      nutMo().click();
      await nhip();
      expect(document.activeElement).not.toBe(nutMo());
      await (await harness().getHarness(DialogHarness)).pressEscape();
      await nhip();
      // Focus về nút đã mở NGAY lúc lệnh đóng chạy, không đợi chiều ra.
      expect(document.activeElement).toBe(nutMo());
      expect(document.querySelector('.cdk-dialog-container')).not.toBeNull();
      await nhipSauDong();
      expect(document.activeElement).toBe(nutMo());
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
      expect(document.querySelector('[data-lop-noi]')).toBeNull();
    });

    it('đóng bằng nút Đóng: cũng trả focus về nút đã mở; bấm nền không đóng (Fiori)', async () => {
      nutMo().focus();
      nutMo().click();
      await nhip();
      await (await harness().getHarness(DialogHarness)).clickBackdrop();
      await nhip();
      expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);
      forceCloseTatCa();
      await nhip();
      for (const cach of ['clickClose'] as const) {
        nutMo().focus();
        nutMo().click();
        await nhip();
        await (await harness().getHarness(DialogHarness))[cach]();
        await nhip();
        expect(document.activeElement, cach).toBe(nutMo());
        await nhipSauDong();
      }
    });

    it('phần tử đã mở không còn trong DOM: focus về <main>', async () => {
      nutMo('phu').focus();
      nutMo('phu').click();
      await nhip();
      fixture.componentInstance.conNutPhu.set(false);
      await nhip();
      await (await harness().getHarness(DialogHarness)).pressEscape();
      await nhipSauDong();
      expect(document.activeElement).toBe(fixture.nativeElement.querySelector('main'));
    });

    it('đóng rồi huỷ chủ NGAY: không sót lớp phủ, hộp, khoá cuộn nền hay inert', async () => {
      const ref = fixture.componentInstance.mo();
      await nhip();
      ref.close();
      fixture.destroy();
      TestBed.inject(Dialog)
        .openDialogs.slice()
        .forEach((r) => r.close());
      await nhip();
      // Hộp ra có chiều ra (lệnh `ref.close()` đã chạy trước khi chủ bị huỷ): chờ hết hoạt cảnh rồi mới đếm.
      await choChuyenDongXong();
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
      expect(document.querySelector('.cdk-overlay-backdrop')).toBeNull();
      // Hết chiều ra: không sót `inert`.
      expect(document.querySelector('[inert]')).toBeNull();
      expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
    });

    it('khoá cuộn nền khi mở và nhả khi đóng', async () => {
      const dem = document.createElement('div');
      dem.style.blockSize = '300vh';
      document.body.appendChild(dem);
      try {
        const ref = dialogs.open(NoiDungComponent);
        await nhip();
        expect(document.documentElement.classList).toContain('cdk-global-scrollblock');
        ref.close();
        await nhipSauDong();
        expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
      } finally {
        dem.remove();
      }
    });
  });

  describe('canDismiss', () => {
    it('Escape và nút Đóng hỏi; bấm nền không hỏi, không đóng (Fiori); false giữ hộp ở lại', async () => {
      let hoi = 0;
      dialogs.open(NoiDungComponent, { canDismiss: () => (hoi++, false) });
      await nhip();
      const dialog = await harness().getHarness(DialogHarness);
      await dialog.pressEscape();
      await dialog.clickBackdrop();
      await dialog.clickClose();
      expect(hoi).toBe(2);
      expect(document.querySelector('.cdk-dialog-container')).not.toBeNull();
    });

    it('true thì đóng', async () => {
      const ref = dialogs.open(NoiDungComponent, { canDismiss: () => true });
      await nhip();
      let daDong = false;
      ref.closed.subscribe(() => (daDong = true));
      await (await harness().getHarness(DialogHarness)).pressEscape();
      await choChuyenDongXong();
      expect(daDong).toBe(true);
    });
  });

  describe('confirm() — hộp xác nhận (Dialog.md mục Biến thể, ba mức)', () => {
    function nutChan(): HTMLButtonElement[] {
      return [...hop().querySelectorAll<HTMLButtonElement>('.core-dialog__footer button')];
    }

    it.each([
      { muc: undefined, mucDoc: 'ask', tone: 'question', icon: 'sys-help-2' },
      { muc: 'warning', mucDoc: 'warning', tone: 'warning', icon: 'alert' },
      { muc: 'danger', mucDoc: 'danger', tone: 'danger', icon: 'error' },
    ] as const)(
      'severity $mucDoc: icon $icon ở đầu hộp, data-severity; Huỷ (chung.huy) đứng đầu, nút xác nhận cuối, focus vào Huỷ',
      async ({ muc, mucDoc, tone, icon }) => {
        let ketQua: DialogConfirmResult | undefined;
        dialogs
          .confirm({
            title: 'Xoá vai trò Kế toán?',
            message: 'Không lấy lại được.',
            confirmLabel: 'Xoá vai trò',
            ...(muc ? { severity: muc as DialogSeverity } : {}),
          })
          .subscribe((k) => (ketQua = k));
        await nhip();

        expect(hop().getAttribute('role')).toBe('alertdialog');
        expect(hop().querySelector('[data-severity]')!.getAttribute('data-severity')).toBe(mucDoc);
        const hinh = hop().querySelectorAll('.core-dialog > .core-dialog__icon');
        expect(hinh.length).toBe(1);
        expect(hinh[0].getAttribute('data-tone')).toBe(tone);
        expect(hinh[0].querySelector('core-icon')!.getAttribute('data-icon')).toBe(icon);
        expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Huỷ', 'Xoá vai trò']);
        expect(nutChan()[1].getAttribute('data-variant')).toBe(
          mucDoc === 'danger' ? 'danger' : 'primary',
        );
        // Nút chính nguy hiểm là đỏ ĐẶC; nút `danger` ở nơi khác vẫn nền nhạt (biến thể chung của Button không đổi).
        if (mucDoc === 'danger') {
          expect(getComputedStyle(nutChan()[1]).backgroundColor).toBe(
            giaTriToken('backgroundColor', '--core-color-bg-danger'),
          );
          expect(getComputedStyle(nutChan()[1]).color).toBe(
            giaTriToken('color', '--core-color-text-on-danger'),
          );
        }
        expect(document.activeElement).toBe(nutChan()[0]);

        nutChan()[1].click();
        await nhipSauDong();
        expect(ketQua).toBe('confirm');
        expect(document.querySelector('.cdk-dialog-container')).toBeNull();
      },
    );

    it('lựa chọn thứ ba đứng giữa, phát "alternate"; Escape phát "cancel"', async () => {
      const ketQua: DialogConfirmResult[] = [];
      dialogs
        .confirm({
          title: 'Lưu thay đổi?',
          message: 'Bạn có thay đổi chưa lưu.',
          confirmLabel: 'Lưu',
          alternateLabel: 'Không lưu',
        })
        .subscribe((k) => ketQua.push(k));
      await nhip();
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Huỷ', 'Không lưu', 'Lưu']);
      nutChan()[1].click();
      await nhipSauDong();
      dialogs
        .confirm({ title: 'Rời trang?', message: 'Chữ đã gõ sẽ mất.', confirmLabel: 'Rời đi' })
        .subscribe((k) => ketQua.push(k));
      await nhip();
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await nhipSauDong();
      expect(ketQua).toEqual(['alternate', 'cancel']);
    });
  });

  describe('hai lớp chồng nhau', () => {
    async function moHaiLop(): Promise<{
      duoi: DialogRef<unknown, HaiOComponent>;
      hoiDuoi: () => number;
      ketQua: () => DialogConfirmResult | undefined;
    }> {
      nutMo().focus();
      let hoiDuoi = 0;
      const duoi = dialogs.open(HaiOComponent, { canDismiss: () => (hoiDuoi++, false) });
      await nhip();
      let ketQua: DialogConfirmResult | undefined;
      dialogs
        .confirm({ title: 'Rời trang?', message: 'Chữ đã gõ sẽ mất.', confirmLabel: 'Rời đi' })
        .subscribe((k) => (ketQua = k));
      await nhip();
      return { duoi, hoiDuoi: () => hoiDuoi, ketQua: () => ketQua };
    }

    it('hộp bên dưới mang inert; lớp trên cùng thì không', async () => {
      await moHaiLop();
      const [duoi, tren] = [...document.querySelectorAll<HTMLElement>('.cdk-dialog-container')];
      expect(duoi.closest('[inert]')).not.toBeNull();
      expect(tren.closest('[inert]')).toBeNull();
    });

    it('Escape chỉ đóng lớp trên cùng: hộp hỏi đóng, KHÔNG hiện lại, hộp dưới không nhận Escape', async () => {
      const { hoiDuoi, ketQua } = await moHaiLop();
      const tren = (await harness().getAllHarnesses(DialogHarness)).at(-1)!;
      await tren.pressEscape();
      await nhipSauDong();
      expect(ketQua()).toBe('cancel');
      expect(hoiDuoi()).toBe(0);
      expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);
      // Hết chiều ra: không sót `inert` nào.
      expect(document.querySelector('[inert]')).toBeNull();
    });

    it('lớp trên bắt đầu ra thì lớp dưới hết inert NGAY (không đợi hết chiều ra), lớp đang ra mang inert', async () => {
      await moHaiLop();
      const [duoi, tren] = [...document.querySelectorAll<HTMLElement>('.cdk-dialog-container')];
      const harnessTren = (await harness().getAllHarnesses(DialogHarness)).at(-1)!;
      await harnessTren.pressEscape();
      await nhip();
      expect(document.querySelectorAll('.cdk-dialog-container')).toHaveLength(2);
      expect(duoi.closest('[inert]'), 'hộp dưới nhận tương tác ngay').toBeNull();
      expect(laDangRa(tren.parentElement)).toBe(true);
      await choChuyenDongXong();
    });

    it('hộp hỏi đóng thì focus trở lại ĐÚNG ô đã giữ focus trong hộp bên dưới', async () => {
      const duoi = dialogs.open(HaiOComponent);
      await nhip();
      const oDangGiu = duoi.overlayRef.overlayElement.querySelector<HTMLElement>('#o-hai')!;
      oDangGiu.focus();
      dialogs
        .confirm({ title: 'Hỏi tiếp', message: 'Câu hỏi thứ hai.', confirmLabel: 'Đồng ý hỏi' })
        .subscribe();
      await nhip();
      expect(duoi.overlayRef.overlayElement.contains(document.activeElement)).toBe(false);
      const tren = (await harness().getAllHarnesses(DialogHarness)).at(-1)!;
      await tren.pressEscape();
      await nhip();
      expect(document.activeElement).toBe(oDangGiu);
      await choChuyenDongXong();
    });
  });

  describe('vòng đời theo điều hướng', () => {
    it('lượt điều hướng hoàn tất thì gỡ hộp đã mở trước nó', async () => {
      const ref = dialogs.open(NoiDungComponent);
      await nhip();
      let daDong = false;
      ref.closed.subscribe(() => (daDong = true));
      await TestBed.inject(Router).navigateByUrl('/khac');
      await nhip();
      // Đóng cưỡng bức khi điều hướng: gỡ ngay, không chiều ra.
      expect(daDong).toBe(true);
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
    });

    it('hộp mở NGAY SAU khi điều hướng bắt đầu không bị lượt đó gỡ; điều hướng bị huỷ không gỡ gì', async () => {
      const router = TestBed.inject(Router);
      dialogs.open(NoiDungComponent);
      await nhip();
      const huy = router.navigateByUrl('/khong-co-tuyen-nay').catch(() => undefined);
      await huy;
      await nhip();
      expect(document.querySelector('.cdk-dialog-container')).not.toBeNull();
    });

    it('không để closeOnNavigation của CDK đóng lúc bấm Back: hộp chỉ gỡ khi lượt điều hướng hoàn tất', async () => {
      const ref = dialogs.open(NoiDungComponent);
      await nhip();
      expect(ref.config.closeOnNavigation).toBe(false);
    });

    it('destroyRef của nơi gọi: chủ bị huỷ thì hộp gỡ ngay, kể cả khi canDismiss chặn', async () => {
      const chu = TestBed.createComponent(TrangRongComponent);
      dialogs.open(NoiDungComponent, {
        canDismiss: () => false,
        destroyRef: chu.componentRef.injector.get(DestroyRef),
      });
      await nhip();
      expect(document.querySelector('.cdk-dialog-container')).not.toBeNull();
      chu.destroy();
      await nhip();
      expect(document.querySelector('.cdk-dialog-container')).toBeNull();
    });
  });
});
