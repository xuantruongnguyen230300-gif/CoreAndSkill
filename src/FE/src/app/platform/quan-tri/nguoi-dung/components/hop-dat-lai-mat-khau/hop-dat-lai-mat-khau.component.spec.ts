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
import { DatLaiMatKhauForm } from '../../models/nguoi-dung-hop.model';
import { HopDatLaiMatKhauComponent } from './hop-dat-lai-mat-khau.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

describe('HopDatLaiMatKhauComponent — focus về ô sai khi bấm gửi (09-forms-validation.md §5)', () => {
  let fixture: ComponentFixture<HopDatLaiMatKhauComponent>;
  let form: DatLaiMatKhauForm;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HopDatLaiMatKhauComponent],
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
    form = fb.group({ tempPassword: fb.control('', [Validators.required]) });
    fixture = TestBed.createComponent(HopDatLaiMatKhauComponent);
    fixture.componentRef.setInput('hienThi', true);
    fixture.componentRef.setInput('tenDangNhap', 'an');
    fixture.componentRef.setInput('form', form);
    fixture.componentRef.setInput('loiMatKhau', null);
    fixture.componentRef.setInput('xungDot', false);
    fixture.componentRef.setInput('loiChung', null);
    fixture.componentRef.setInput('dangGui', false);
    fixture.componentRef.setInput('lanGuiSai', 0);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
  }

  it('gửi ô trống → focus về ô mật khẩu tạm', async () => {
    form.markAllAsTouched();
    fixture.componentRef.setInput('loiMatKhau', 'Bắt buộc');
    fixture.componentRef.setInput('lanGuiSai', 1);
    await veLai();
    expect(document.activeElement?.id).toBe('nddat-mk');
  });

  it('lanGuiSai còn 0 → không tự kéo focus dù form đang sai', async () => {
    // Hộp vừa mở đã đặt focus vào ô đầu (Dialog.md, *Focus lúc mở*); bỏ focus đó để thấy lanGuiSai không tự kéo.
    (document.activeElement as HTMLElement | null)?.blur();
    form.markAllAsTouched();
    await veLai();
    expect(document.activeElement?.id).not.toBe('nddat-mk');
  });

  it('ô mật khẩu tạm là ô dùng chung: "Tạo mật khẩu" điền vào đúng control của form và đánh dấu dirty', async () => {
    const nutTao = document.querySelector<HTMLButtonElement>(
      'core-temp-password-field .core-temp-password-field__tao',
    );
    expect(nutTao).not.toBeNull();
    expect(form.controls.tempPassword.value).toBe('');

    nutTao!.click();
    await veLai();

    expect(form.controls.tempPassword.value).toHaveLength(16);
    expect(form.dirty).toBe(true);
    expect((document.getElementById('nddat-mk') as HTMLInputElement).type).toBe('text');
  });

  // Dialog.md, mục *Hộp thoại có form* (người dùng chốt 2026-11-11): nút chính `type="submit"` gắn `form="<id>"`.
  describe('Enter gửi form (Dialog.md, Hộp thoại có form)', () => {
    const formEl = (): HTMLFormElement =>
      document.querySelector<HTMLFormElement>('form#hop-dat-lai-mat-khau-form')!;
    const nutChan = (): HTMLButtonElement[] =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button'));

    it('form có id khuôn <tên hộp>-form; nút chính ở chân là submit gắn form, Huỷ giữ type=button', () => {
      // Chân hộp (Dialog.md *Biến thể*): Huỷ TRƯỚC, nút chính SAU.
      const [huy, chinh] = nutChan();
      expect(chinh.type).toBe('submit');
      expect(chinh.form).toBe(formEl());
      expect(huy.type).toBe('button');
      expect(nutGuiMacDinh(formEl())).toBe(chinh);
    });

    it('Enter gửi form, phát submitted đúng một lần', async () => {
      const gui = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);

      enterTrongO(formEl());
      await veLai();

      expect(gui).toHaveBeenCalledTimes(1);
    });

    it('nút chính loading → Enter không gửi', async () => {
      fixture.componentRef.setInput('dangGui', true);
      await veLai();
      const gui = vi.fn();
      fixture.componentInstance.submitted.subscribe(gui);

      enterTrongO(formEl());
      await veLai();

      expect(gui).not.toHaveBeenCalled();
    });
  });
});
