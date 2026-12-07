import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, Validators } from '@angular/forms';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { choChuyenDongXong } from '../../../../../shared/components/chuyen-dong.testing';
import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import { LoiTruongTaoDonVi, TaoDonViForm } from '../../models/don-vi-hop.model';
import { HopTaoDonViComponent } from './hop-tao-don-vi.component';

/**
 * Khung hộp thoại md của form "Tạo đơn vị" (Design/Screens/20-don-vi.md, mục *Hộp thoại "Tạo đơn vị"*): giữ hai
 * `<fieldset>`, không nút ✕, chân Huỷ TRƯỚC rồi nút nhấn mạnh, nút chính gắn form bằng thuộc tính `form`; Escape và
 * Huỷ là hai đường đóng — form chưa đổi thì đóng, đã đổi thì hộp ở lại và phát `dismissAttempted`; bấm nền không
 * đóng; đang gửi thì `loadingBlocksClose`. Hộp hỏi rời do nơi dùng mở qua `hienThiXacNhanHuy`; nối hộp hỏi → đóng
 * đo ở store.
 */
class BangDichRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const KHONG_LOI: LoiTruongTaoDonVi = {
  code: null,
  name: null,
  adminUserName: null,
  adminEmail: null,
  adminFullName: null,
  adminTempPassword: null,
};

function dungForm(): TaoDonViForm {
  const fb = new FormBuilder().nonNullable;
  return fb.group({
    code: fb.control('', [Validators.required]),
    name: fb.control('', [Validators.required]),
    adminUserName: fb.control('', [Validators.required]),
    adminEmail: fb.control('', [Validators.required]),
    adminFullName: fb.control('', [Validators.required]),
    adminTempPassword: fb.control('', [Validators.required]),
  });
}

describe('HopTaoDonViComponent — khung hộp thoại', () => {
  let fixture: ComponentFixture<HopTaoDonViComponent>;
  let soLanDong: number;
  let soLanHoi: number;
  let soLanGui: number;

  async function nhip(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    await new Promise((xong) => setTimeout(xong, 30));
    TestBed.tick();
  }

  async function dung(dangLuu = false, daDoi = false): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [HopTaoDonViComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BangDichRong),
        }),
      ],
    }).compileComponents();
    const form = dungForm();
    if (daDoi) form.controls.code.markAsDirty();
    fixture = TestBed.createComponent(HopTaoDonViComponent);
    const r = fixture.componentRef;
    r.setInput('hienThi', true);
    r.setInput('form', form);
    r.setInput('loiTruong', KHONG_LOI);
    r.setInput('loiChung', null);
    r.setInput('dangLuu', dangLuu);
    r.setInput('lanGuiSai', 0);
    r.setInput('hienThiXacNhanHuy', false);
    soLanDong = 0;
    soLanHoi = 0;
    soLanGui = 0;
    fixture.componentInstance.closed.subscribe(() => soLanDong++);
    fixture.componentInstance.dismissAttempted.subscribe(() => soLanHoi++);
    fixture.componentInstance.submitted.subscribe(() => soLanGui++);
    fixture.detectChanges();
    await nhip();
  }

  afterEach(() => {
    fixture?.destroy();
  });

  const hop = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('.cdk-dialog-container[role="dialog"]');
  const nutChan = (): HTMLButtonElement[] => [
    ...(hop()?.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button') ?? []),
  ];
  const nutHuy = (): HTMLButtonElement => nutChan().find((n) => n.textContent!.trim() === 'chung.huy')!;
  const nutChinh = (): HTMLButtonElement =>
    nutChan().find((n) => n.textContent!.trim() === 'donVi.form.xacNhan')!;
  const harness = (): Promise<DialogHarness> =>
    TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      DialogHarness.with({ role: 'dialog' }),
    );

  it('khung là hộp thoại md: tên truy cập là tiêu đề, không nút ✕; giữ HAI <fieldset> (Đơn vị, Tài khoản quản trị đầu tiên); focus vào ô Mã đơn vị', async () => {
    await dung();
    const h = await harness();

    expect(await h.getAccessibleName()).toBe('donVi.form.tieuDe');
    expect(await h.hasCloseButton()).toBe(false);
    expect(document.querySelector('.core-dialog-pane')!.classList).toContain('core-dialog-pane--md');
    const nhom = [...hop()!.querySelectorAll('.core-dialog__body fieldset > legend')].map((l) =>
      l.textContent!.trim(),
    );
    expect(nhom).toEqual(['donVi.form.nhomDonVi', 'donVi.form.nhomQuanTri']);
    expect(document.activeElement?.id).toBe('dv-tao-ma');
  });

  it('chân: Huỷ TRƯỚC rồi nút chính (primary); nút chính ngoài <form>, gắn form bằng thuộc tính form; bấm là gửi đúng một lần', async () => {
    await dung();

    expect(nutChan().map((n) => [n.textContent!.trim(), n.dataset['variant'] ?? null])).toEqual([
      ['chung.huy', 'secondary'],
      ['donVi.form.xacNhan', 'primary'],
    ]);
    expect(nutHuy().type).toBe('button');
    expect(nutChinh().closest('form')).toBeNull();
    expect(nutChinh().type).toBe('submit');
    expect(nutChinh().form).toBe(hop()!.querySelector('form#hop-tao-don-vi-form'));
    nutChinh().click();
    await nhip();
    expect(soLanGui).toBe(1);
  });

  it('form CHƯA đổi: Escape và nút Huỷ đều đóng, phát closed đúng một lần mỗi cách, không phát dismissAttempted', async () => {
    const cach: ((h: DialogHarness) => Promise<void>)[] = [
      (h) => h.pressEscape(),
      async () => nutHuy().click(),
    ];
    for (const [i, dong] of cach.entries()) {
      TestBed.resetTestingModule();
      await dung();
      await dong(await harness());
      await nhip();
      // `closed` phát SAU chiều ra của hộp.
      await choChuyenDongXong();
      expect(soLanDong, `cách đóng thứ ${i + 1} phát closed đúng một lần`).toBe(1);
      expect(soLanHoi, `cách đóng thứ ${i + 1} không hỏi`).toBe(0);
    }
  });

  it('bấm nền KHÔNG đóng (Fiori `sap.m.Dialog`): không phát closed, không phát dismissAttempted', async () => {
    await dung();

    await (await harness()).clickBackdrop();
    await nhip();

    expect(hop()).not.toBeNull();
    expect(soLanDong).toBe(0);
    expect(soLanHoi).toBe(0);
  });

  it('form ĐÃ đổi: Escape và nút Huỷ để hộp ở lại, mỗi lần phát dismissAttempted, không phát closed', async () => {
    await dung(false, true);
    const h = await harness();

    await h.pressEscape();
    await nhip();
    nutHuy().click();
    await nhip();

    expect(soLanHoi).toBe(2);
    expect(soLanDong).toBe(0);
    expect(hop()).not.toBeNull();
  });

  it('hộp hỏi rời (hienThiXacNhanHuy): chữ chung.roiBieuMau.*; "Ở lại" phát discardCancelled, "Rời khỏi" phát discardConfirmed', async () => {
    await dung(false, true);
    let oLai = 0;
    let roi = 0;
    fixture.componentInstance.discardCancelled.subscribe(() => oLai++);
    fixture.componentInstance.discardConfirmed.subscribe(() => roi++);

    fixture.componentRef.setInput('hienThiXacNhanHuy', true);
    await nhip();
    const hopHoi = document.querySelector<HTMLElement>('.cdk-dialog-container[role="alertdialog"]')!;
    expect(hopHoi).not.toBeNull();
    expect(hopHoi.textContent).toContain('chung.roiBieuMau.tieuDe');
    const nut = (chu: string): HTMLButtonElement =>
      [...hopHoi.querySelectorAll<HTMLButtonElement>('button')].find(
        (b) => b.textContent!.trim() === chu,
      )!;

    nut('chung.roiBieuMau.o').click();
    await nhip();
    nut('chung.roiBieuMau.roi').click();
    await nhip();

    expect(oLai).toBe(1);
    expect(roi).toBe(1);
  });

  it('đang gửi (dangLuu): chặn Escape, Huỷ, nền — không phát closed lẫn dismissAttempted; nút chính loading, không gửi lần hai', async () => {
    await dung(true, true);
    const h = await harness();

    await h.pressEscape();
    nutHuy().click();
    await h.clickBackdrop();
    await nhip();

    expect(hop()).not.toBeNull();
    expect(soLanDong).toBe(0);
    expect(soLanHoi).toBe(0);
    expect(nutChinh().getAttribute('aria-busy')).toBe('true');
    nutChinh().click();
    await nhip();
    expect(soLanGui).toBe(0);
  });

  it('nơi dùng đặt hienThi về false (lưu xong): hộp đóng, KHÔNG phát closed, không phát dismissAttempted', async () => {
    await dung(false, true);

    fixture.componentRef.setInput('hienThi', false);
    await nhip();
    await new Promise((xong) => setTimeout(xong, 250));

    expect(hop()).toBeNull();
    expect(soLanDong).toBe(0);
    expect(soLanHoi).toBe(0);
  });
});
