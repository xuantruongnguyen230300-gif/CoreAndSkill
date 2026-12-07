import { Dialog } from '@angular/cdk/dialog';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ApplicationRef, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { CoreDialogHost } from './dialog.component';
import { DialogHarness } from '../dialog/dialog.harness';
import { OverlayStackService } from './overlay-stack.service';
import { choChuyenDongXong, laDangRa } from '../chuyen-dong.testing';
import { guiPhim } from '../phim.testing';

const BAN_DICH: TranslationObject = { chung: { dong: 'Đóng', huy: 'Huỷ' } };

class BanDichInline extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({
  imports: [CoreDialogHost],
  template: `
    <button id="mo" type="button" (click)="open.set(true)">Thêm</button>
    <main id="chinh">trang</main>
    @if (conHop()) {
      <core-dialog
        title="Thêm vai trò"
        description="Điền tên vai trò."
        [open]="open()"
        [dirty]="dirty()"
        [loading]="loading()"
        [loadingBlocksClose]="khoaDong()"
        [closable]="closable()"
        (closed)="khiDong()"
        (dismissAttempted)="khiCoDong()"
      >
        <input id="ten" aria-label="Tên" />
        <button coreDialogStart id="phu" type="button">Phụ</button>
        <button coreDialogFooter id="luu" type="button">Lưu</button>
      </core-dialog>
    }
  `,
})
class TrangComponent {
  readonly open = signal(false);
  readonly dirty = signal(false);
  readonly loading = signal(false);
  readonly khoaDong = signal(false);
  readonly closable = signal(true);
  readonly conHop = signal(true);
  soLanDong = 0;
  soLanCoDong = 0;

  khiDong(): void {
    this.soLanDong++;
    // Nơi dùng đặt `open` về `false` trong handler `closed` (Dialog.md, *Hành vi khi người dùng đóng*).
    this.open.set(false);
  }

  khiCoDong(): void {
    this.soLanCoDong++;
  }
}

const tick = (ms = 0): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('CoreDialogHost', () => {
  let fixture: ComponentFixture<TrangComponent>;
  let trang: TrangComponent;

  async function nhip(): Promise<void> {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
    await tick();
    TestBed.tick();
  }

  const nutMo = (): HTMLButtonElement => fixture.nativeElement.querySelector('#mo');
  const hop = (): HTMLElement | null => document.querySelector('.cdk-dialog-container');

  async function moHop(): Promise<DialogHarness> {
    nutMo().focus();
    nutMo().click();
    await nhip();
    return TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(DialogHarness);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BanDichInline),
        }),
      ],
    });
    fixture = TestBed.createComponent(TrangComponent);
    trang = fixture.componentInstance;
    fixture.autoDetectChanges();
  });

  afterEach(() => {
    const stack = TestBed.inject(OverlayStackService);
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  });

  it('không dựng gì trước khi mở; mở thì có role=dialog, tên là tiêu đề, mô tả, aria-modal', async () => {
    await nhip();
    expect(hop()).toBeNull();
    const dialog = await moHop();
    expect(await dialog.getRole()).toBe('dialog');
    expect(await dialog.getAccessibleName()).toBe('Thêm vai trò');
    expect(await dialog.getDescription()).toBe('Điền tên vai trò.');
    expect(hop()!.getAttribute('aria-modal')).toBe('true');
  });

  it('thân và chân vào qua ng-content; nút coreDialogStart dạt trái', async () => {
    await moHop();
    expect(hop()!.querySelector('.core-dialog__body #ten')).not.toBeNull();
    const nut = [...hop()!.querySelectorAll('.core-dialog__footer button')];
    expect(nut.map((n) => n.textContent!.trim())).toEqual(['Phụ', 'Lưu']);
    const phu = hop()!.querySelector('#phu')!;
    expect(getComputedStyle(phu).marginInlineEnd).not.toBe('0px');
  });

  it('mở rồi VẪN MỞ sau cú bấm mở', async () => {
    await moHop();
    await tick(60);
    await new Promise((xong) => requestAnimationFrame(() => xong(undefined)));
    expect(hop()).not.toBeNull();
    expect(trang.soLanDong).toBe(0);
  });

  it('focus lúc mở vào ô nhập đầu tiên, mang cờ ô tự nhận focus, không vào nút Đóng', async () => {
    await moHop();
    const dangGiu = document.activeElement as HTMLElement;
    expect(dangGiu.id).toBe('ten');
    expect(dangGiu.hasAttribute('data-focus-luc-mo')).toBe(true);
  });

  describe('chưa gõ gì: các đường đóng của người dùng', () => {
    // Fiori `sap.m.Dialog` modal: bấm nền KHÔNG phải đường đóng (Dialog.md mục *Hành vi khi người dùng đóng*).
    it('clickBackdrop: hộp ở lại, không hỏi, không phát gì', async () => {
      const dialog = await moHop();
      await dialog.clickBackdrop();
      await nhip();
      expect(hop()).not.toBeNull();
      expect(trang.soLanDong).toBe(0);
      expect(trang.soLanCoDong).toBe(0);
    });

    for (const cach of ['pressEscape', 'clickClose'] as const) {
      it(`${cach}: hộp có chiều ra — còn trong DOM mang inert, focus về nút đã mở NGAY, chưa phát closed`, async () => {
        const dialog = await moHop();
        await dialog[cach]();
        await nhip();
        expect(hop(), 'hộp phải còn tới hết chiều ra').not.toBeNull();
        expect(laDangRa(hop()!.parentElement)).toBe(true);
        expect(document.activeElement).toBe(nutMo());
        expect(trang.soLanDong).toBe(0);
        await choChuyenDongXong();
      });

      it(`${cach}: hết chiều ra thì hộp gỡ, phát closed ĐÚNG MỘT LẦN, mở lại được`, async () => {
        const dialog = await moHop();
        await dialog[cach]();
        await choChuyenDongXong();
        await nhip();
        expect(hop()).toBeNull();
        expect(trang.soLanDong).toBe(1);
        expect(trang.soLanCoDong).toBe(0);
        expect(document.activeElement).toBe(nutMo());
        await moHop();
        expect(hop()).not.toBeNull();
        expect(trang.soLanDong).toBe(1);
      });
    }

    it('lệnh đóng thứ hai trong lúc hộp đang ra không phát closed lần hai', async () => {
      const dialog = await moHop();
      await dialog.pressEscape();
      await nhip();
      expect(hop()).not.toBeNull();
      guiPhim('Escape');
      await choChuyenDongXong();
      await nhip();
      expect(trang.soLanDong).toBe(1);
    });

    it('closable=false chỉ ẩn nút Đóng; Escape vẫn đóng', async () => {
      trang.closable.set(false);
      const dialog = await moHop();
      expect(await dialog.hasCloseButton()).toBe(false);
      await dialog.pressEscape();
      await choChuyenDongXong();
      await nhip();
      expect(hop()).toBeNull();
    });
  });

  describe('nơi dùng tự đặt open = false', () => {
    it('hộp có chiều ra (closeAnimated): còn trong DOM mang inert, focus về nút đã mở ngay', async () => {
      await moHop();
      trang.open.set(false);
      await nhip();
      expect(hop(), 'open = false cũng có chiều ra, không gỡ trần').not.toBeNull();
      expect(laDangRa(hop()!.parentElement)).toBe(true);
      expect(document.activeElement).toBe(nutMo());
      await choChuyenDongXong();
    });

    it('hết chiều ra thì hộp gỡ và KHÔNG phát closed', async () => {
      await moHop();
      trang.open.set(false);
      await choChuyenDongXong();
      await nhip();
      expect(hop()).toBeNull();
      expect(trang.soLanDong).toBe(0);
    });

    it('open = false lúc dirty: đóng luôn, không hỏi dirty (nơi dùng đã quyết, ví dụ sau khi lưu)', async () => {
      await moHop();
      trang.dirty.set(true);
      await nhip();
      trang.open.set(false);
      await choChuyenDongXong();
      await nhip();
      expect(hop()).toBeNull();
      expect(trang.soLanCoDong).toBe(0);
    });

    it('đặt open=false rồi huỷ chủ NGAY: không sót lớp phủ, hộp, khoá cuộn nền hay inert', async () => {
      await moHop();
      trang.open.set(false);
      fixture.destroy();
      await nhip();
      await tick(60);
      expect(hop()).toBeNull();
      expect(document.querySelector('.cdk-overlay-backdrop')).toBeNull();
      expect(document.querySelector('[inert]')).toBeNull();
      expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
    });
  });

  describe('dirty', () => {
    for (const cach of ['pressEscape', 'clickClose'] as const) {
      it(`${cach}: hộp KHÔNG đóng, chữ đã gõ còn nguyên, phát dismissAttempted, không phát closed`, async () => {
        const dialog = await moHop();
        const o = hop()!.querySelector<HTMLInputElement>('#ten')!;
        o.value = 'Kế toán';
        trang.dirty.set(true);
        await nhip();
        await dialog[cach]();
        await nhip();
        expect(hop()).not.toBeNull();
        expect(o.value).toBe('Kế toán');
        expect(trang.soLanCoDong).toBe(1);
        expect(trang.soLanDong).toBe(0);
      });
    }

    it('Escape tới TRƯỚC lượt dò thay đổi của lần gõ cuối (trình duyệt ưu tiên sự kiện nhập hơn hẹn giờ): vẫn hỏi, không đóng mất chữ', async () => {
      await moHop();
      const o = hop()!.querySelector<HTMLInputElement>('#ten')!;
      o.value = 'Kế toán';
      // Nơi dùng vừa thành `dirty` (lần gõ) nhưng binding `[dirty]` chưa được dò lại: phím Escape tới ngay, cùng nhịp.
      trang.dirty.set(true);
      const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      Object.defineProperty(esc, 'keyCode', { get: () => 27 });
      o.dispatchEvent(esc);
      await nhip();
      expect(hop()).not.toBeNull();
      expect(o.value).toBe('Kế toán');
      expect(trang.soLanCoDong).toBe(1);
      expect(trang.soLanDong).toBe(0);
    });

    it('hết dirty thì đóng được', async () => {
      const dialog = await moHop();
      trang.dirty.set(true);
      await nhip();
      await dialog.pressEscape();
      trang.dirty.set(false);
      await nhip();
      await dialog.pressEscape();
      await choChuyenDongXong();
      await nhip();
      expect(hop()).toBeNull();
      expect(trang.soLanDong).toBe(1);
    });

    it('chủ bị huỷ khi dirty: hộp gỡ ngay, không sót gì, không phát closed', async () => {
      await moHop();
      trang.dirty.set(true);
      await nhip();
      trang.conHop.set(false);
      await nhip();
      expect(hop()).toBeNull();
      expect(document.querySelector('.cdk-overlay-backdrop')).toBeNull();
      expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
      expect(trang.soLanDong).toBe(0);
    });
  });

  describe('loading', () => {
    it('loading đặt aria-busy trên hộp và gỡ khi hết', async () => {
      const dialog = await moHop();
      expect(await dialog.isBusy()).toBe(false);
      trang.loading.set(true);
      await nhip();
      expect(await dialog.isBusy()).toBe(true);
      trang.loading.set(false);
      await nhip();
      expect(await dialog.isBusy()).toBe(false);
    });

    it('loading một mình không chặn đóng', async () => {
      const dialog = await moHop();
      trang.loading.set(true);
      await nhip();
      await dialog.pressEscape();
      await choChuyenDongXong();
      await nhip();
      expect(hop()).toBeNull();
    });

    for (const cach of ['pressEscape', 'clickBackdrop', 'clickClose'] as const) {
      it(`loadingBlocksClose + loading: ${cach} không đóng, không hỏi, không phát gì — thắng cả dirty`, async () => {
        const dialog = await moHop();
        trang.dirty.set(true);
        trang.loading.set(true);
        trang.khoaDong.set(true);
        await nhip();
        await dialog[cach]();
        await nhip();
        expect(hop()).not.toBeNull();
        expect(trang.soLanCoDong).toBe(0);
        expect(trang.soLanDong).toBe(0);
      });
    }

    it('gửi lỗi: hết loading thì hộp vẫn mở, và đường đóng hỏi lại theo dirty', async () => {
      const dialog = await moHop();
      trang.dirty.set(true);
      trang.loading.set(true);
      trang.khoaDong.set(true);
      await nhip();
      trang.loading.set(false);
      trang.khoaDong.set(false);
      await nhip();
      await dialog.pressEscape();
      await nhip();
      expect(hop()).not.toBeNull();
      expect(trang.soLanCoDong).toBe(1);
    });
  });
});
