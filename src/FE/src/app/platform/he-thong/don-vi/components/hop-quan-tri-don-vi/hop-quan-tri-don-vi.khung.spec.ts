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
import {
  KhoiPhucForm,
  LoaiHopQuanTri,
  LoiTruongQuanTri,
  TaoQuanTriForm,
} from '../../models/don-vi-hop.model';
import { DonVi } from '../../models/don-vi.model';
import { HopQuanTriDonViComponent } from './hop-quan-tri-don-vi.component';

/**
 * Hai hộp thoại của một component (Design/Screens/20-don-vi.md): "Tạo quản trị mới" là hộp thoại `md` (thay Drawer theo
 * Q2) — không nút ✕, chân Huỷ TRƯỚC rồi nút nhấn mạnh, Escape và Huỷ hỏi khi form đã đổi, bấm nền không đóng, nút
 * chính gắn form bằng thuộc tính `form`; "Khôi phục quản trị" GIỮ hộp thoại `sm` (`dirty` + `dismissAttempted`).
 * Hộp hỏi rời dùng chung một cờ `hienThiXacNhanHuy`: chữ `chung.roiBieuMau.*` cho hộp tạo, `chung.roiTrang.*` cho hộp
 * khôi phục.
 */
class BangDichRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const DON_VI: DonVi = {
  id: 'dv-1',
  code: 'ABC',
  name: 'Đơn vị ABC',
  isActive: true,
  createdAt: null,
};

const KHONG_LOI: LoiTruongQuanTri = {
  khoiPhuc: { userName: null, tempPassword: null, goLaiMa: null },
  taoQuanTri: { userName: null, email: null, fullName: null, tempPassword: null, goLaiMa: null },
};

describe('HopQuanTriDonViComponent — hai hộp thoại: "Tạo quản trị mới" md, "Khôi phục quản trị" sm', () => {
  let fixture: ComponentFixture<HopQuanTriDonViComponent>;
  let formKhoiPhuc: KhoiPhucForm;
  let formTaoQuanTri: TaoQuanTriForm;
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

  async function dung(loai: LoaiHopQuanTri, dangGui = false, daDoi = false): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [HopQuanTriDonViComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BangDichRong),
        }),
      ],
    }).compileComponents();
    const fb = new FormBuilder().nonNullable;
    formKhoiPhuc = fb.group({
      userName: fb.control('', [Validators.required]),
      tempPassword: fb.control('', [Validators.required]),
      goLaiMa: fb.control('', [Validators.required]),
    });
    formTaoQuanTri = fb.group({
      userName: fb.control('', [Validators.required]),
      email: fb.control('', [Validators.required, Validators.email]),
      fullName: fb.control('', [Validators.required]),
      tempPassword: fb.control('', [Validators.required]),
      goLaiMa: fb.control('', [Validators.required]),
    });
    if (daDoi) formTaoQuanTri.controls.userName.markAsDirty();
    fixture = TestBed.createComponent(HopQuanTriDonViComponent);
    const r = fixture.componentRef;
    r.setInput('dangMo', loai);
    r.setInput('donVi', DON_VI);
    r.setInput('formKhoiPhuc', formKhoiPhuc);
    r.setInput('formTaoQuanTri', formTaoQuanTri);
    r.setInput('loiTruong', KHONG_LOI);
    r.setInput('loiChung', null);
    r.setInput('dangGui', dangGui);
    r.setInput('hienThiXacNhanHuy', false);
    r.setInput('lanGuiSai', 0);
    soLanDong = 0;
    soLanHoi = 0;
    soLanGui = 0;
    fixture.componentInstance.closed.subscribe(() => soLanDong++);
    fixture.componentInstance.dismissAttempted.subscribe(() => soLanHoi++);
    fixture.componentInstance.submittedTaoQuanTri.subscribe(() => soLanGui++);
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
  const nutTaoQuanTri = (): HTMLButtonElement =>
    nutChan().find((n) => n.textContent!.trim() === 'donVi.taoQuanTri.xacNhan')!;
  const harness = (): Promise<DialogHarness> =>
    TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      DialogHarness.with({ role: 'dialog' }),
    );

  describe('Tạo quản trị mới — hộp thoại md', () => {
    it('khung là hộp thoại md: tên truy cập là tiêu đề, không nút ✕, focus vào ô Tên đăng nhập, chân Huỷ TRƯỚC rồi nút chính (primary)', async () => {
      await dung('tao-quan-tri');
      const h = await harness();

      expect(await h.getAccessibleName()).toBe('donVi.taoQuanTri.tieuDe');
      expect(await h.hasCloseButton()).toBe(false);
      expect(document.querySelector('.core-dialog-pane')!.classList).toContain(
        'core-dialog-pane--md',
      );
      expect(document.activeElement?.id).toBe('dv-tq-ten-dang-nhap');
      expect(nutChan().map((n) => [n.textContent!.trim(), n.dataset['variant'] ?? null])).toEqual([
        ['chung.huy', 'secondary'],
        ['donVi.taoQuanTri.xacNhan', 'primary'],
      ]);
    });

    it('nút chính ngoài <form> gắn form bằng thuộc tính form: bấm là chỉ gửi form tạo quản trị', async () => {
      await dung('tao-quan-tri');

      expect(nutTaoQuanTri().closest('form')).toBeNull();
      expect(nutTaoQuanTri().form).toBe(hop()!.querySelector('form#hop-tao-quan-tri-form'));
      nutTaoQuanTri().click();
      await nhip();
      expect(soLanGui).toBe(1);
    });

    it('form chưa đổi: Escape và Huỷ đều đóng (closed đúng một lần); bấm nền không đóng; form đã đổi: Escape và Huỷ phát dismissAttempted, ở lại', async () => {
      const cach: ((h: DialogHarness) => Promise<void>)[] = [
        (h) => h.pressEscape(),
        async () => nutHuy().click(),
      ];
      for (const [i, dong] of cach.entries()) {
        TestBed.resetTestingModule();
        await dung('tao-quan-tri');
        await dong(await harness());
        await nhip();
        // `closed` phát SAU chiều ra của hộp.
        await choChuyenDongXong();
        expect(soLanDong, `cách đóng thứ ${i + 1}`).toBe(1);
        expect(soLanHoi, `cách đóng thứ ${i + 1} không hỏi`).toBe(0);
      }

      TestBed.resetTestingModule();
      await dung('tao-quan-tri');
      await (await harness()).clickBackdrop();
      await nhip();
      expect(hop(), 'bấm nền không đóng').not.toBeNull();
      expect(soLanDong).toBe(0);

      TestBed.resetTestingModule();
      await dung('tao-quan-tri', false, true);
      await (await harness()).pressEscape();
      await nhip();
      nutHuy().click();
      await nhip();
      expect(soLanHoi).toBe(2);
      expect(soLanDong).toBe(0);
      expect(hop()).not.toBeNull();
    });

    it('chỉ form Tạo quản trị tính vào việc hỏi: form Khôi phục đã đổi không làm hộp Tạo quản trị hỏi', async () => {
      await dung('tao-quan-tri');
      formKhoiPhuc.controls.userName.markAsDirty();
      fixture.componentRef.setInput('loiChung', null);
      await nhip();

      nutHuy().click();
      await nhip();

      expect(soLanHoi).toBe(0);
      expect(soLanDong).toBe(1);
    });

    it('hộp hỏi rời của hộp tạo: chữ chung.roiBieuMau.* ("Rời khỏi", "Ở lại")', async () => {
      await dung('tao-quan-tri', false, true);
      let roi = 0;
      let oLai = 0;
      fixture.componentInstance.discardConfirmed.subscribe(() => roi++);
      fixture.componentInstance.discardCancelled.subscribe(() => oLai++);

      fixture.componentRef.setInput('hienThiXacNhanHuy', true);
      await nhip();
      const hopHoi = document.querySelector<HTMLElement>(
        '.cdk-dialog-container[role="alertdialog"]',
      )!;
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

    it('đang gửi (dangGui): chặn Escape, Huỷ, nền — không phát closed lẫn dismissAttempted; nút chính loading', async () => {
      await dung('tao-quan-tri', true, true);
      const h = await harness();

      await h.pressEscape();
      nutHuy().click();
      await h.clickBackdrop();
      await nhip();

      expect(hop()).not.toBeNull();
      expect(soLanDong).toBe(0);
      expect(soLanHoi).toBe(0);
      expect(nutTaoQuanTri().getAttribute('aria-busy')).toBe('true');
    });

    it('nơi dùng đóng hộp (dangMo về null sau khi lưu): hộp đóng, KHÔNG phát closed, không phát dismissAttempted', async () => {
      await dung('tao-quan-tri', false, true);

      fixture.componentRef.setInput('dangMo', null);
      await nhip();
      await new Promise((xong) => setTimeout(xong, 250));

      expect(hop()).toBeNull();
      expect(soLanDong).toBe(0);
      expect(soLanHoi).toBe(0);
    });
  });

  describe('Khôi phục quản trị — GIỮ hộp thoại sm', () => {
    it('vẫn là hộp thoại sm, tên là tiêu đề, chân Huỷ TRƯỚC rồi nút chính; form đã đổi thì Escape phát dismissAttempted, KHÔNG tự đóng', async () => {
      await dung('khoi-phuc');

      const h = hop()!;
      expect(h.getAttribute('role')).toBe('dialog');
      expect(document.querySelector('.core-dialog-pane')!.classList).toContain(
        'core-dialog-pane--sm',
      );
      expect(nutChan().map((n) => n.textContent!.trim())).toEqual([
        'chung.huy',
        'donVi.khoiPhuc.xacNhan',
      ]);

      formKhoiPhuc.controls.userName.markAsDirty();
      // `[dirty]` của hộp là giá trị đọc lúc vẽ; component OnPush chỉ vẽ lại khi một input đổi.
      fixture.componentRef.setInput('loiChung', 'Câu lỗi chung');
      await nhip();
      h.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
      await nhip();

      expect(soLanHoi).toBe(1);
      expect(soLanDong).toBe(0);
      expect(document.querySelector('.cdk-dialog-container')).not.toBeNull();
    });

    it('hộp hỏi rời của hộp khôi phục: chữ chung.roiTrang.* (giữ)', async () => {
      await dung('khoi-phuc');

      fixture.componentRef.setInput('hienThiXacNhanHuy', true);
      await nhip();
      const hopHoi = document.querySelector<HTMLElement>(
        '.cdk-dialog-container[role="alertdialog"]',
      )!;

      expect(hopHoi.textContent).toContain('chung.roiTrang.tieuDe');
      expect(hopHoi.textContent).toContain('chung.roiTrang.xacNhan');
    });
  });
});
