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

import {
  enterTrongO,
  nutGuiMacDinh,
} from '../../../../../shared/components/dialog/dialog-enter.testing';
import { SuaNguoiDungForm } from '../../models/nguoi-dung-hop.model';
import { HopSuaNguoiDungComponent } from './hop-sua-nguoi-dung.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

describe('HopSuaNguoiDungComponent — focus về ô sai đầu tiên khi bấm gửi (09-forms-validation.md §5)', () => {
  let fixture: ComponentFixture<HopSuaNguoiDungComponent>;
  let form: SuaNguoiDungForm;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HopSuaNguoiDungComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();

    const fb = new FormBuilder().nonNullable;
    form = fb.group({
      email: fb.control('', [Validators.required]),
      fullName: fb.control('', [Validators.required]),
      roleIds: fb.control<readonly string[]>([]),
    });
    fixture = TestBed.createComponent(HopSuaNguoiDungComponent);
    fixture.componentRef.setInput('hienThi', true);
    fixture.componentRef.setInput('tenDangNhap', 'an');
    fixture.componentRef.setInput('form', form);
    fixture.componentRef.setInput('loiTruong', { email: null, fullName: null, roleIds: null });
    fixture.componentRef.setInput('xungDot', false);
    fixture.componentRef.setInput('loiChung', null);
    fixture.componentRef.setInput('dangGui', false);
    fixture.componentRef.setInput('lanGuiSai', 0);
    fixture.componentRef.setInput('kieuVaiTro', 'sua');
    fixture.componentRef.setInput('vaiTro', {
      options: [],
      loading: false,
      error: null,
      selected: [],
    });
    fixture.componentRef.setInput('vaiTroDirty', false);
    fixture.componentRef.setInput('heThongCuaMinh', []);
    fixture.componentRef.setInput('vaiTroHienCo', []);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
  }

  async function bamGuiSai(lan: number): Promise<void> {
    form.markAllAsTouched();
    // `aria-invalid` của ô suy từ chuỗi lỗi truyền vào field (FormField.md, hàng 8), không từ control: câu lỗi
    // chỉ có ở ô đang sai — ở đây suy từ validator của form dựng sẵn.
    const loi = (c: { invalid: boolean }): string | null => (c.invalid ? 'Bắt buộc' : null);
    fixture.componentRef.setInput('loiTruong', {
      email: loi(form.controls.email),
      fullName: loi(form.controls.fullName),
      roleIds: null,
    });
    fixture.componentRef.setInput('lanGuiSai', lan);
    await veLai();
  }

  it('gửi form trống → focus về ô ĐẦU TIÊN có lỗi (Email)', async () => {
    await bamGuiSai(1);
    expect(document.activeElement?.id).toBe('ndsua-email');
  });

  it('chỉ Họ tên sai → focus về Họ tên', async () => {
    form.patchValue({ email: 'an@b.vn' });
    await bamGuiSai(1);
    expect(document.activeElement?.id).toBe('ndsua-ho-ten');
  });

  it('lanGuiSai còn 0 → không tự kéo focus dù form đang sai', async () => {
    // Hộp vừa mở đã đặt focus vào ô đầu (Dialog.md, *Focus lúc mở*); bỏ focus đó để thấy lanGuiSai không tự kéo.
    (document.activeElement as HTMLElement | null)?.blur();
    form.markAllAsTouched();
    await veLai();
    expect(document.activeElement?.id).not.toBe('ndsua-email');
  });

  // Ô "Vai trò" theo đúng MỘT trong ba ca (Design/Screens/10-nguoi-dung.md, hộp "Sửa người dùng").
  describe('ô "Vai trò" — ba ca', () => {
    const combobox = (): Element | null => document.querySelector('[role="combobox"]');
    const oToanQuyen = (): HTMLInputElement | null =>
      document.querySelector<HTMLInputElement>('input#ndsua-toan-quyen');

    it('ca "sua": ô chọn nhiều bắt buộc; hiện lỗi "bắt buộc" của form dưới ô; không có chữ "Toàn quyền"', async () => {
      fixture.componentRef.setInput('loiTruong', {
        email: null,
        fullName: null,
        roleIds: 'Bắt buộc',
      });
      await veLai();

      expect(combobox()).not.toBeNull();
      expect(oToanQuyen()).toBeNull();
      expect(document.body.textContent).toContain('Bắt buộc');
    });

    it('ca "sua": ô chọn nhận tuỳ chọn và giá trị đã chọn từ `vaiTro`', async () => {
      fixture.componentRef.setInput('vaiTro', {
        options: [{ key: 'a', label: 'A' }],
        loading: false,
        error: null,
        selected: ['a'],
      });
      await veLai();

      expect(combobox()).not.toBeNull();
      expect(document.body.textContent).toContain('A');
    });

    it('ca "sua": vai trò hệ thống của chính mình đứng ngoài ô, thành nhóm chỉ đọc có nhãn', async () => {
      fixture.componentRef.setInput('heThongCuaMinh', [{ id: 'qt', name: 'Quản trị' }]);
      await veLai();

      const nhom = document.querySelector('[role="group"][aria-labelledby="ndsua-he-thong-nhan"]');
      expect(nhom?.textContent).toContain('Quản trị');
      expect(document.getElementById('ndsua-he-thong-nhan')?.textContent).toContain(
        'nguoiDung.ganVaiTro.vaiTroHeThongCuaBan',
      );
    });

    it('ca "chi-doc": ô CHỈ ĐỌC kèm gợi ý thiếu quyền, không ẩn; hiện vai trò hiện có', async () => {
      fixture.componentRef.setInput('kieuVaiTro', 'chi-doc');
      fixture.componentRef.setInput('vaiTroHienCo', [{ id: 'a', name: 'Kế toán' }]);
      await veLai();

      expect(document.body.textContent).toContain('nguoiDung.form.vaiTroChiDoc');
      expect(document.body.textContent).toContain('Kế toán');
      expect(oToanQuyen()).toBeNull();
    });

    it('ca "toan-quyen": không ô chọn, chữ chỉ đọc "Toàn quyền — quản trị đơn vị"', async () => {
      fixture.componentRef.setInput('kieuVaiTro', 'toan-quyen');
      await veLai();

      expect(combobox()).toBeNull();
      expect(oToanQuyen()?.value).toBe('nguoiDung.vaiTro.toanQuyen');
      expect(oToanQuyen()?.hasAttribute('readonly')).toBe(true);
    });

    it('ô chọn đã đổi (vaiTroDirty) thì hộp coi là dirty: Escape hỏi rời thay vì đóng', async () => {
      const hoi = vi.fn();
      const dong = vi.fn();
      fixture.componentInstance.dismissAttempted.subscribe(hoi);
      fixture.componentInstance.closed.subscribe(dong);
      fixture.componentRef.setInput('vaiTroDirty', true);
      await veLai();

      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          code: 'Escape',
          keyCode: 27,
          bubbles: true,
          cancelable: true,
        }),
      );
      await veLai();

      expect(hoi).toHaveBeenCalledTimes(1);
      expect(dong).not.toHaveBeenCalled();
    });
  });

  // Dialog.md, mục *Hộp thoại có form* (người dùng chốt 2026-11-11): nút chính `type="submit"` gắn `form="<id>"`.
  describe('Enter gửi form (Dialog.md, Hộp thoại có form)', () => {
    const formEl = (): HTMLFormElement =>
      document.querySelector<HTMLFormElement>('form#hop-sua-nguoi-dung-form')!;
    const nutChan = (): HTMLButtonElement[] =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button'));

    it('luật 1, 2, 6: form có id khuôn <tên hộp>-form; nút chính ở chân là submit gắn form, Huỷ giữ type=button', () => {
      // Chân hộp (Dialog.md *Biến thể*): Huỷ TRƯỚC, nút chính SAU.
      const [huy, chinh] = nutChan();
      expect(formEl()).not.toBeNull();
      expect(chinh.type).toBe('submit');
      expect(chinh.form).toBe(formEl());
      expect(chinh.closest('form')).toBeNull();
      expect(huy.type).toBe('button');
      expect(nutGuiMacDinh(formEl())).toBe(chinh);
    });

    it('luật 3, 4: Enter trong hộp ba ô gửi form, phát submitted đúng một lần (một đường gửi)', async () => {
      const gui = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);

      enterTrongO(formEl());
      await veLai();

      expect(gui).toHaveBeenCalledTimes(1);
    });

    it('bấm chính nút chính cũng chỉ gửi một lần, không có đường (click) thứ hai', async () => {
      const gui = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);

      nutChan()[1].click(); // nút chính đứng sau Huỷ
      await veLai();

      expect(gui).toHaveBeenCalledTimes(1);
    });

    it('luật 5: nút chính loading → Enter không gửi', async () => {
      fixture.componentRef.setInput('dangGui', true);
      await veLai();
      const gui = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);

      enterTrongO(formEl());
      await veLai();

      expect(gui).not.toHaveBeenCalled();
    });

    it('bấm Huỷ không gửi form', async () => {
      const gui = vi.fn();
      const dong = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);
      fixture.componentInstance.closed.subscribe(dong);

      nutChan()[0].click(); // Huỷ đứng trước nút chính
      await veLai();

      expect(gui).not.toHaveBeenCalled();
      expect(dong).toHaveBeenCalledTimes(1);
    });
  });
});
