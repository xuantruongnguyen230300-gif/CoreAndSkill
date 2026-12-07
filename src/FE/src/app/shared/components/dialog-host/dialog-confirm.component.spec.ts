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

import { CoreDialogConfirm } from './dialog-confirm.component';
import { CoreDialogHost } from './dialog.component';
import { DialogHarness } from '../dialog/dialog.harness';
import type { DialogSeverity } from './dialog.types';
import { OverlayStackService } from './overlay-stack.service';
import { choChuyenDongXong, laDangRa } from '../chuyen-dong.testing';

const BAN_DICH: TranslationObject = { chung: { dong: 'Đóng', huy: 'Huỷ' } };

class BanDichInline extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({
  imports: [CoreDialogHost, CoreDialogConfirm],
  template: `
    <button id="xoa" type="button" (click)="moHoi.set(true)">Xoá</button>
    <core-dialog
      title="Thêm vai trò"
      [open]="moHop()"
      [dirty]="true"
      (dismissAttempted)="hoiRoiTrang()"
    >
      <input id="ten" aria-label="Tên" />
    </core-dialog>
    <core-dialog-confirm
      title="Xoá vai trò Kế toán?"
      message="Vai trò bị xoá vĩnh viễn."
      confirmLabel="Xoá vai trò"
      [open]="moHoi()"
      [severity]="muc()"
      [loading]="dangXuLy()"
      [error]="loi()"
      [requireAcknowledge]="tuyChonTick()"
      (confirmed)="daXacNhan = daXacNhan + 1"
      (cancelled)="daHuy = daHuy + 1"
    />
  `,
})
class TrangComponent {
  readonly moHop = signal(false);
  readonly moHoi = signal(false);
  readonly muc = signal<DialogSeverity>('ask');
  readonly dangXuLy = signal(false);
  readonly loi = signal<string | null>(null);
  readonly tuyChonTick = signal<string | null>(null);
  daXacNhan = 0;
  daHuy = 0;
  soLanHoiRoiTrang = 0;

  hoiRoiTrang(): void {
    this.soLanHoiRoiTrang++;
    this.moHoi.set(true);
  }
}

const tick = (ms = 0): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('CoreDialogConfirm', () => {
  let fixture: ComponentFixture<TrangComponent>;
  let trang: TrangComponent;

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

  const harness = () => TestbedHarnessEnvironment.documentRootLoader(fixture);
  const nutGoc = (id: string): HTMLButtonElement => fixture.nativeElement.querySelector(`#${id}`);
  const hoi = (): HTMLElement | null =>
    document.querySelector('.cdk-dialog-container[role="alertdialog"]');
  const nut = (chu: string): HTMLButtonElement =>
    [...hoi()!.querySelectorAll<HTMLButtonElement>('button')].find(
      (n) => n.textContent!.trim() === chu,
    )!;

  async function moHoi(): Promise<DialogHarness> {
    nutGoc('xoa').focus();
    nutGoc('xoa').click();
    await nhip();
    return harness().getHarness(DialogHarness.with({ role: 'alertdialog' }));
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

  it('là alertdialog có tên (câu hỏi) và mô tả (hậu quả); không có nút Đóng ở đầu', async () => {
    const dialog = await moHoi();
    expect(await dialog.getRole()).toBe('alertdialog');
    expect(await dialog.getAccessibleName()).toBe('Xoá vai trò Kế toán?');
    expect(document.getElementById(hoi()!.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Vai trò bị xoá vĩnh viễn.',
    );
    expect(await dialog.hasCloseButton()).toBe(false);
    expect(hoi()!.getAttribute('aria-modal')).toBe('true');
  });

  it('mở rồi VẪN MỞ sau cú bấm mở', async () => {
    await moHoi();
    await tick(60);
    await new Promise((xong) => requestAnimationFrame(() => xong(undefined)));
    expect(hoi()).not.toBeNull();
    expect(trang.daHuy).toBe(0);
  });

  for (const muc of ['ask', 'warning', 'danger'] as const) {
    // ADR-0143 quyết định 7: Huỷ đứng trước, nút xác nhận ngoài cùng phải; mức `danger` dùng nút `danger` nền nhạt chữ đỏ.
    it(`mức ${muc}: focus vào nút Huỷ, data-severity, Huỷ đứng ĐẦU chân, nút xác nhận CUỐI (danger ở mức danger)`, async () => {
      trang.muc.set(muc);
      const dialog = await moHoi();
      expect(document.activeElement).toBe(nut('Huỷ'));
      expect(await dialog.getSeverity()).toBe(muc);
      const chan = await dialog.getFooterButtons();
      expect(await chan[0].getText()).toBe('Huỷ');
      expect(await chan.at(-1)!.getText()).toBe('Xoá vai trò');
      expect(await chan.at(-1)!.getVariant()).toBe(muc === 'danger' ? 'danger' : 'primary');
    });
  }

  describe('một đường ra cancelled', () => {
    it('clickBackdrop: KHÔNG phát cancelled, hộp ở lại (nền che chỉ che, không phải đường đóng)', async () => {
      const dialog = await moHoi();
      await dialog.clickBackdrop();
      await nhip();
      expect(trang.daHuy).toBe(0);
      expect(hoi()).not.toBeNull();
    });

    for (const cach of ['pressEscape'] as const) {
      it(`${cach}: phát cancelled đúng một lần, hộp giữ mở cho tới khi nơi dùng đóng`, async () => {
        const dialog = await moHoi();
        await dialog[cach]();
        await nhip();
        expect(trang.daHuy).toBe(1);
        expect(hoi()).not.toBeNull();
        trang.moHoi.set(false);
        await nhipSauDong();
        expect(hoi()).toBeNull();
        expect(document.activeElement).toBe(nutGoc('xoa'));
        expect(trang.daHuy).toBe(1);
      });
    }

    it('nơi dùng đặt open = false: hộp hỏi ra có chiều ra (còn trong DOM, inert), focus về nút đã mở ngay', async () => {
      await moHoi();
      trang.moHoi.set(false);
      await nhip();
      expect(hoi(), 'chiều ra giữ hộp').not.toBeNull();
      expect(laDangRa(hoi()!.parentElement)).toBe(true);
      expect(document.activeElement).toBe(nutGoc('xoa'));
      await choChuyenDongXong();
    });

    it('nút Huỷ cũng là cancelled', async () => {
      await moHoi();
      nut('Huỷ').click();
      await nhip();
      expect(trang.daHuy).toBe(1);
    });
  });

  it('xác nhận phát confirmed đúng một lần và KHÔNG tự đóng', async () => {
    await moHoi();
    nut('Xoá vai trò').click();
    await nhip();
    expect(trang.daXacNhan).toBe(1);
    expect(hoi()).not.toBeNull();
  });

  describe('đang xử lý (loading)', () => {
    it('aria-busy; nút huỷ khoá, nút xác nhận báo bận; Escape, nền, nút huỷ không phát cancelled', async () => {
      const dialog = await moHoi();
      trang.dangXuLy.set(true);
      await nhip();
      expect(await dialog.isBusy()).toBe(true);
      const [huy, xacNhan] = await dialog.getFooterButtons();
      expect(await huy.isDisabled()).toBe(true);
      expect(await xacNhan.isLoading()).toBe(true);
      await dialog.pressEscape();
      await dialog.clickBackdrop();
      nut('Huỷ').click();
      await nhip();
      expect(trang.daHuy).toBe(0);
      expect(hoi()).not.toBeNull();
    });

    it('bấm xác nhận lúc đang xử lý không phát confirmed lần hai', async () => {
      await moHoi();
      nut('Xoá vai trò').click();
      trang.dangXuLy.set(true);
      await nhip();
      nut('Xoá vai trò').click();
      await nhip();
      expect(trang.daXacNhan).toBe(1);
    });

    it('xong thì nơi dùng đóng; nút huỷ vẫn hiện suốt lúc đó, hộp không thành cái bẫy', async () => {
      await moHoi();
      trang.dangXuLy.set(true);
      await nhip();
      expect(nut('Huỷ')).toBeTruthy();
      trang.dangXuLy.set(false);
      trang.moHoi.set(false);
      await nhipSauDong();
      expect(hoi()).toBeNull();
    });
  });

  describe('lỗi từ máy chủ', () => {
    it('câu lỗi hiện trong hộp (vai alert), hộp giữ mở, hai nút dùng lại được để thử lại', async () => {
      const dialog = await moHoi();
      nut('Xoá vai trò').click();
      trang.loi.set('Không xoá được vai trò.');
      await nhip();
      expect(hoi()!.querySelector('[role="alert"]')!.textContent).toContain('Không xoá được');
      expect(await dialog.isBusy()).toBe(false);
      const [huy, xacNhan] = await dialog.getFooterButtons();
      expect(await huy.isDisabled()).toBe(false);
      expect(await xacNhan.isDisabled()).toBe(false);
      nut('Xoá vai trò').click();
      await nhip();
      expect(trang.daXacNhan).toBe(2);
    });

    it('chỗ của dòng lỗi giữ sẵn: hiện lỗi một dòng không đổi chiều cao hộp (DESIGN.md §9.1)', async () => {
      await moHoi();
      // Hộp còn đang phóng vào (transform + đường cong nảy vọt quá 1) thì getBoundingClientRect đo hộp đã biến đổi; ca hỏi về
      // chiều cao BỐ CỤC nên chờ hết hoạt cảnh vào và đọc offsetHeight.
      await choChuyenDongXong();
      const cao = () => (hoi()!.closest('.cdk-dialog-container') as HTMLElement).offsetHeight;
      const truoc = cao();
      trang.loi.set('Không xoá được vai trò.');
      await nhip();
      expect(hoi()!.querySelector('.core-dialog__error-text')).not.toBeNull();
      expect(hoi()!.querySelector('core-alert')).toBeNull();
      expect(cao()).toBe(truoc);
    });

    it('chỗ giữ chưa có lỗi cao đúng MỘT dòng chữ (không cao cỡ dải Alert); lỗi một dòng là chữ danger kèm icon', async () => {
      await moHoi();
      // Đo sau khi hộp vào xong: giữa chừng hộp đang phóng bằng transform nên mọi chiều cao đo được lệch.
      await choChuyenDongXong();
      const cho = hoi()!.querySelector<HTMLElement>('.core-dialog__error')!;
      const dong = (() => {
        const thu = document.createElement('div');
        thu.style.cssText = 'block-size:1lh;position:absolute;visibility:hidden';
        cho.appendChild(thu);
        const cao = thu.getBoundingClientRect().height;
        thu.remove();
        return cao;
      })();
      expect(Math.round(cho.getBoundingClientRect().height)).toBe(Math.round(dong));
      trang.loi.set('Không xoá được vai trò.');
      await nhip();
      const chu = cho.querySelector<HTMLElement>('.core-dialog__error-text')!;
      expect(chu.querySelector('core-icon')).not.toBeNull();
      expect(getComputedStyle(chu).color).not.toBe(getComputedStyle(cho).color);
      expect(Math.round(cho.getBoundingClientRect().height)).toBe(Math.round(dong));
    });

    it('huỷ sau lỗi, đóng rồi mở lại: câu lỗi cũ biến mất khi nơi dùng gỡ nó; Escape sau lỗi vẫn huỷ được', async () => {
      const dialog = await moHoi();
      trang.loi.set('Không xoá được vai trò.');
      await nhip();
      await dialog.pressEscape();
      await nhip();
      expect(trang.daHuy).toBe(1);
      trang.moHoi.set(false);
      trang.loi.set(null);
      await nhip();
      await moHoi();
      expect(hoi()!.querySelector('.core-dialog__error-text')).toBeNull();
    });
  });

  describe('requireAcknowledge', () => {
    it('ô chưa đánh dấu và nút xác nhận khoá; đánh dấu thì mở khoá; đóng rồi mở lại về chưa đánh dấu', async () => {
      trang.tuyChonTick.set('Tôi hiểu việc này không hoàn tác được');
      const dialog = await moHoi();
      const o = () => hoi()!.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      // Nút xác nhận đứng CUỐI chân, ngoài cùng phải (ADR-0143 quyết định 7).
      const xacNhan = async () => (await dialog.getFooterButtons()).at(-1)!;
      expect(o().checked).toBe(false);
      expect(await (await xacNhan()).isDisabled()).toBe(true);
      nut('Xoá vai trò').click();
      await nhip();
      expect(trang.daXacNhan).toBe(0);
      o().click();
      await nhip();
      expect(await (await xacNhan()).isDisabled()).toBe(false);
      trang.moHoi.set(false);
      await nhipSauDong();
      await moHoi();
      expect(o().checked).toBe(false);
      expect(
        await (
          await (
            await harness().getHarness(DialogHarness.with({ role: 'alertdialog' }))
          ).getFooterButtons()
        )
          .at(-1)!
          .isDisabled(),
      ).toBe(true);
    });
  });

  describe('mở trên một hộp thoại đang dirty ("rời trang?")', () => {
    async function moHaiLop(): Promise<void> {
      nutGoc('xoa').focus();
      trang.moHop.set(true);
      await nhip();
      const o = document.querySelector<HTMLInputElement>('#ten')!;
      o.value = 'Kế toán';
      o.focus();
      await (await harness().getHarness(DialogHarness.with({ role: 'dialog' }))).pressEscape();
      await nhip();
    }

    it('hộp dưới ở lại với chữ đã gõ; Escape trên hộp hỏi chỉ đóng hộp hỏi, KHÔNG hỏi lại', async () => {
      await moHaiLop();
      expect(trang.soLanHoiRoiTrang).toBe(1);
      expect(hoi()).not.toBeNull();
      const dialog = await harness().getHarness(DialogHarness.with({ role: 'alertdialog' }));
      await dialog.pressEscape();
      await nhip();
      expect(trang.daHuy).toBe(1);
      expect(trang.soLanHoiRoiTrang).toBe(1);
      trang.moHoi.set(false);
      await nhipSauDong();
      expect(hoi()).toBeNull();
      expect(document.querySelector<HTMLInputElement>('#ten')!.value).toBe('Kế toán');
    });

    it('hộp hỏi đóng thì focus trở lại TRONG hộp bên dưới', async () => {
      await moHaiLop();
      nut('Huỷ').click();
      trang.moHoi.set(false);
      await nhip();
      const duoi = document.querySelector('.cdk-dialog-container[role="dialog"]')!;
      expect(duoi.contains(document.activeElement)).toBe(true);
    });
  });
});
