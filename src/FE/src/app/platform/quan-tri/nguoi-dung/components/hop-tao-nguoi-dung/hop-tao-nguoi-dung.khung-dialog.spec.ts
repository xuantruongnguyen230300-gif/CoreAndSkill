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
import { TaoNguoiDungForm, VaiTroChon } from '../../models/nguoi-dung-hop.model';
import { HopTaoNguoiDungComponent } from './hop-tao-nguoi-dung.component';

/**
 * Khung hộp thoại md của form "Thêm người dùng" (Design/Screens/10-nguoi-dung.md, mục *Hộp thoại "Thêm người
 * dùng"*): không nút ✕, chân Huỷ TRƯỚC rồi nút nhấn mạnh, nút chính gắn form bằng thuộc tính `form`; Escape và Huỷ là
 * hai đường đóng — form chưa đổi thì đóng, đã đổi thì hộp ở lại và phát `dismissAttempted`; bấm nền không đóng; đang
 * gửi thì `loadingBlocksClose`; lưu xong nơi dùng đặt `hienThi` về `false`.
 *
 * Component hộp là dumb: hộp hỏi "Rời khỏi biểu mẫu khi chưa lưu?" mở theo `hienThiXacNhanHuy` do nơi dùng đưa xuống;
 * việc nối `dismissAttempted` → hộp hỏi → đóng đo ở store và ở page.
 */
class BangDichRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const VAI_TRO_TRONG: VaiTroChon = { options: [], loading: false, error: null, selected: [] };

function dungForm(): TaoNguoiDungForm {
  const fb = new FormBuilder().nonNullable;
  return fb.group({
    userName: fb.control('', [Validators.required]),
    email: fb.control('', [Validators.required]),
    fullName: fb.control('', [Validators.required]),
    tempPassword: fb.control('', [Validators.required]),
    roleIds: fb.control<readonly string[]>([]),
  });
}

describe('HopTaoNguoiDungComponent — khung hộp thoại', () => {
  let fixture: ComponentFixture<HopTaoNguoiDungComponent>;
  let form: TaoNguoiDungForm;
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
      imports: [HopTaoNguoiDungComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BangDichRong),
        }),
      ],
    }).compileComponents();
    form = dungForm();
    if (daDoi) form.controls.userName.markAsDirty();
    fixture = TestBed.createComponent(HopTaoNguoiDungComponent);
    const r = fixture.componentRef;
    r.setInput('hienThi', true);
    r.setInput('form', form);
    r.setInput('loiTruong', {
      userName: null,
      email: null,
      fullName: null,
      tempPassword: null,
      roleIds: null,
    });
    r.setInput('loiChung', null);
    r.setInput('dangLuu', dangLuu);
    r.setInput('chuaCoVaiTro', false);
    r.setInput('coQuyenTaoVaiTro', true);
    r.setInput('vaiTro', VAI_TRO_TRONG);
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
  const nutHuy = (): HTMLButtonElement =>
    nutChan().find((n) => n.textContent!.trim() === 'chung.huy')!;
  const nutChinh = (): HTMLButtonElement =>
    nutChan().find((n) => n.textContent!.trim() === 'nguoiDung.form.xacNhanTao')!;
  const harness = (): Promise<DialogHarness> =>
    TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      DialogHarness.with({ role: 'dialog' }),
    );

  it('khung là hộp thoại md: tên truy cập là tiêu đề, không nút ✕, thân mang form, chân Huỷ TRƯỚC rồi nút chính (primary)', async () => {
    await dung();
    const h = await harness();

    expect(await h.getAccessibleName()).toBe('nguoiDung.form.tieuDeTao');
    expect(await h.hasCloseButton()).toBe(false);
    expect(document.querySelector('.core-dialog-pane')!.classList).toContain(
      'core-dialog-pane--md',
    );
    expect(hop()!.querySelector('.core-dialog__body form#hop-tao-nguoi-dung-form')).not.toBeNull();
    expect(nutChan().map((n) => [n.textContent!.trim(), n.dataset['variant'] ?? null])).toEqual([
      ['chung.huy', 'secondary'],
      ['nguoiDung.form.xacNhanTao', 'primary'],
    ]);
    // Luật 6 của Dialog.md *Hộp thoại có form*: Huỷ không bao giờ là nút gửi.
    expect(nutHuy().type).toBe('button');
  });

  it('mở: focus vào ô đầu "Tên đăng nhập"', async () => {
    await dung();

    expect(document.activeElement?.id).toBe('nd-tao-ten');
  });

  it('nút chính nằm NGOÀI <form> nhưng gắn vào nó bằng thuộc tính form: bấm là gửi, đúng một lần', async () => {
    await dung();

    expect(nutChinh().closest('form')).toBeNull();
    expect(nutChinh().type).toBe('submit');
    expect(nutChinh().form).toBe(hop()!.querySelector('form#hop-tao-nguoi-dung-form'));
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

  it('hộp hỏi rời (hienThiXacNhanHuy): mở TRÊN hộp tạo với chữ chung.roiBieuMau.*; "Ở lại" phát discardCancelled, "Rời khỏi" phát discardConfirmed', async () => {
    await dung(false, true);
    let oLai = 0;
    let roi = 0;
    fixture.componentInstance.discardCancelled.subscribe(() => oLai++);
    fixture.componentInstance.discardConfirmed.subscribe(() => roi++);

    fixture.componentRef.setInput('hienThiXacNhanHuy', true);
    await nhip();
    const hopHoi = document.querySelector<HTMLElement>(
      '.cdk-dialog-container[role="alertdialog"]',
    )!;
    expect(hopHoi).not.toBeNull();
    expect(hopHoi.textContent).toContain('chung.roiBieuMau.tieuDe');
    expect(hopHoi.textContent).toContain('chung.roiBieuMau.moTa');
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
    expect(hop(), 'hộp tạo vẫn còn: đóng là việc của nơi dùng').not.toBeNull();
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

  it('gửi xong (dangLuu về false) thì đóng lại được', async () => {
    await dung(true);
    fixture.componentRef.setInput('dangLuu', false);
    await nhip();

    await (await harness()).pressEscape();
    await nhip();
    await choChuyenDongXong();

    expect(soLanDong).toBe(1);
  });

  it('nơi dùng đặt hienThi về false (lưu xong): hộp đóng, KHÔNG phát closed, không phát dismissAttempted', async () => {
    await dung(false, true);

    fixture.componentRef.setInput('hienThi', false);
    await nhip();
    // Hộp mờ ra 150 ms trước khi gỡ khỏi DOM (Dialog.md *Chuyển động*).
    await new Promise((xong) => setTimeout(xong, 250));

    expect(hop()).toBeNull();
    expect(soLanDong).toBe(0);
    expect(soLanHoi).toBe(0);
  });
});
