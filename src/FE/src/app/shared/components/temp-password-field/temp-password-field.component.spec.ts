import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Clipboard } from '@angular/cdk/clipboard';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CoreInput } from '../form-field/public-api';
import {
  CoreTempPasswordField,
  THOI_GIAN_BAO_DA_SAO_CHEP_MS,
} from './temp-password-field.component';

class BangDichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: {
        matKhauTam: {
          tao: 'Tạo mật khẩu',
          saoChep: 'Sao chép',
          daSaoChep: 'Đã sao chép',
          daSaoChepThongBao: 'Đã sao chép mật khẩu',
        },
      },
      xacThuc: { matKhau: { hien: 'Hiện mật khẩu', an: 'Ẩn mật khẩu' } },
    });
  }
}

@Component({
  imports: [CoreTempPasswordField, CoreInput, ReactiveFormsModule],
  template: `
    <core-temp-password-field
      label="Mật khẩu tạm"
      hint="Người nhận phải đổi ở lần đăng nhập đầu."
      [error]="loi()"
      required
    >
      <input
        coreInput
        id="mk-thu"
        type="password"
        autocomplete="new-password"
        [formControl]="control"
      />
    </core-temp-password-field>
  `,
})
class Host {
  readonly control = new FormControl('', { nonNullable: true });
  readonly loi = signal<string | null>(null);
}

describe('CoreTempPasswordField — ô mật khẩu tạm dùng chung', () => {
  let fixture: ComponentFixture<Host>;
  let clipboard: { copy: ReturnType<typeof vi.fn> };
  let announce: ReturnType<typeof vi.fn>;

  const goc = (): HTMLElement => fixture.nativeElement;
  const o = (): HTMLInputElement => goc().querySelector<HTMLInputElement>('input#mk-thu')!;
  const nutTao = (): HTMLButtonElement =>
    goc().querySelector<HTMLButtonElement>('.core-temp-password-field__tao')!;
  const nutSaoChep = (): HTMLButtonElement =>
    goc().querySelector<HTMLButtonElement>('.core-temp-password-field__sao-chep')!;
  const nutMat = (): HTMLButtonElement =>
    goc().querySelector<HTMLButtonElement>('core-password-reveal button')!;
  const bamDuoc = (nut: HTMLButtonElement): boolean => nut.getAttribute('aria-disabled') !== 'true';

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
  }

  beforeEach(async () => {
    clipboard = { copy: vi.fn().mockReturnValue(true) };
    announce = vi.fn();
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BangDichGia),
        }),
        { provide: Clipboard, useValue: clipboard },
        { provide: LiveAnnouncer, useValue: { announce } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    await veLai();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('vẫn là ô mật khẩu có nhãn, gợi ý, dấu bắt buộc và nút hiện/ẩn của ô mật khẩu', () => {
    expect(o().type).toBe('password');
    expect(goc().querySelector('label')?.getAttribute('for')).toBe('mk-thu');
    expect(goc().querySelector('label')?.textContent).toContain('Mật khẩu tạm');
    expect(goc().querySelector('.core-form-field__hint')?.textContent).toContain(
      'đổi ở lần đăng nhập đầu',
    );
    expect(o().getAttribute('aria-required')).toBe('true');
    expect(nutMat()).not.toBeNull();
  });

  it('lỗi hiện dưới ô, không dưới hai nút', async () => {
    fixture.componentInstance.loi.set('Bắt buộc');
    await veLai();
    expect(goc().querySelector('.core-form-field__error')?.textContent).toContain('Bắt buộc');
    expect(o().getAttribute('aria-invalid')).toBe('true');
  });

  it('hai nút là type=button (không gửi form) và mang đúng nhãn', () => {
    expect(nutTao().type).toBe('button');
    expect(nutSaoChep().type).toBe('button');
    expect(nutTao().textContent).toContain('Tạo mật khẩu');
    expect(nutSaoChep().textContent).toContain('Sao chép');
  });

  describe('Tạo mật khẩu', () => {
    it('điền 16 ký tự vào control, đánh dấu dirty và touched', async () => {
      const c = fixture.componentInstance.control;
      expect(c.dirty).toBe(false);
      expect(c.touched).toBe(false);

      nutTao().click();
      await veLai();

      expect(c.value).toHaveLength(16);
      expect(c.dirty).toBe(true);
      expect(c.touched).toBe(true);
      expect(o().value).toBe(c.value);
    });

    it('chuyển ô sang chế độ HIỆN chữ để người quản trị thấy mật khẩu vừa tạo', async () => {
      expect(o().type).toBe('password');
      nutTao().click();
      await veLai();
      expect(o().type).toBe('text');
    });

    it('bấm lại thì sinh mật khẩu mới', async () => {
      const c = fixture.componentInstance.control;
      nutTao().click();
      await veLai();
      const truoc = c.value;
      nutTao().click();
      await veLai();
      expect(c.value).toHaveLength(16);
      expect(c.value).not.toBe(truoc);
    });

    it('người dùng vẫn ẩn lại được bằng nút mắt sau khi tạo', async () => {
      nutTao().click();
      await veLai();
      nutMat().click();
      await veLai();
      expect(o().type).toBe('password');
    });

    it('control đang khoá (form đang gửi) thì nút khoá và không sinh gì', async () => {
      const c = fixture.componentInstance.control;
      c.disable();
      await veLai();
      expect(bamDuoc(nutTao())).toBe(false);
      nutTao().click();
      await veLai();
      expect(c.value).toBe('');
    });
  });

  describe('Sao chép', () => {
    it('tắt khi ô rỗng và không chép gì', async () => {
      expect(bamDuoc(nutSaoChep())).toBe(false);
      nutSaoChep().click();
      await veLai();
      expect(clipboard.copy).not.toHaveBeenCalled();
    });

    it('bật khi ô có chữ, kể cả chữ gõ tay; chép đúng giá trị đang có trong ô', async () => {
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      expect(bamDuoc(nutSaoChep())).toBe(true);

      nutSaoChep().click();
      await veLai();

      expect(clipboard.copy).toHaveBeenCalledTimes(1);
      expect(clipboard.copy).toHaveBeenCalledWith('Tam-Pass-9');
    });

    it('chép đúng mật khẩu vừa tạo', async () => {
      nutTao().click();
      await veLai();
      const mk = fixture.componentInstance.control.value;

      nutSaoChep().click();
      await veLai();

      expect(clipboard.copy).toHaveBeenCalledWith(mk);
    });

    it('xoá hết chữ thì nút tắt trở lại', async () => {
      const c = fixture.componentInstance.control;
      c.setValue('abc');
      await veLai();
      c.setValue('');
      await veLai();
      expect(bamDuoc(nutSaoChep())).toBe(false);
    });

    it('đổi nhãn thành "Đã sao chép", báo trình đọc màn hình, rồi trở lại sau 2 giây', async () => {
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      // Đồng hồ giả chỉ bật sau khi form đã dựng xong; trong đoạn này vẽ lại đồng bộ, không chờ `whenStable`.
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const veNhanh = (): void => {
        fixture.detectChanges();
        TestBed.tick();
      };

      nutSaoChep().click();
      veNhanh();

      expect(nutSaoChep().textContent).toContain('Đã sao chép');
      expect(announce).toHaveBeenCalledWith('Đã sao chép mật khẩu', 'polite');

      await vi.advanceTimersByTimeAsync(THOI_GIAN_BAO_DA_SAO_CHEP_MS - 1);
      veNhanh();
      expect(nutSaoChep().textContent).toContain('Đã sao chép');

      await vi.advanceTimersByTimeAsync(1);
      veNhanh();
      expect(nutSaoChep().textContent).toContain('Sao chép');
      expect(nutSaoChep().textContent).not.toContain('Đã sao chép');
    });

    it('chép thất bại thì không đổi nhãn, không báo', async () => {
      clipboard.copy.mockReturnValue(false);
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();

      nutSaoChep().click();
      await veLai();

      expect(nutSaoChep().textContent).not.toContain('Đã sao chép');
      expect(announce).not.toHaveBeenCalled();
    });
  });

  // ---- Đối chiếu FormField.md, khối "Ô mật khẩu tạm — Tạo mật khẩu và Sao chép" ----

  describe('Tạo mật khẩu — chất lượng mật khẩu qua component thật (không giả hàm sinh)', () => {
    it('mỗi lần bấm sinh ra mật khẩu đủ bốn lớp ký tự (hoa, thường, số, @#$%&*?!) và không có ký tự dễ nhầm 0 O o 1 l I', async () => {
      const c = fixture.componentInstance.control;

      for (let lan = 0; lan < 30; lan++) {
        nutTao().click();
        await veLai();
        const mk = c.value;

        expect(mk, `lần ${lan}: chữ hoa`).toMatch(/[A-Z]/);
        expect(mk, `lần ${lan}: chữ thường`).toMatch(/[a-z]/);
        expect(mk, `lần ${lan}: chữ số`).toMatch(/[0-9]/);
        expect(mk, `lần ${lan}: ký tự đặc biệt`).toMatch(/[@#$%&*?!]/);
        expect(mk, `lần ${lan}: không ký tự dễ nhầm`).not.toMatch(/[0Oo1lI]/);
      }
    });

    it('sau khi tạo, nút hiện/ẩn mang tên truy cập "Ẩn mật khẩu"; bấm mắt để ẩn lại thì đổi về "Hiện mật khẩu"', async () => {
      expect(nutMat().getAttribute('aria-label')).toBe('Hiện mật khẩu');

      nutTao().click();
      await veLai();
      expect(nutMat().getAttribute('aria-label')).toBe('Ẩn mật khẩu');

      nutMat().click();
      await veLai();
      expect(nutMat().getAttribute('aria-label')).toBe('Hiện mật khẩu');
    });

    it('bấm Tạo không báo qua live region — live region chỉ dành cho Sao chép', async () => {
      nutTao().click();
      await veLai();

      expect(announce).not.toHaveBeenCalled();
    });

    it('bấm Tạo ngay sau khi vừa Sao chép → nhãn "Đã sao chép" tắt ngay (mật khẩu mới thì lần chép trước không còn đúng)', async () => {
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      nutSaoChep().click();
      await veLai();
      expect(nutSaoChep().textContent).toContain('Đã sao chép');

      nutTao().click();
      await veLai();

      expect(nutSaoChep().textContent).not.toContain('Đã sao chép');
      expect(nutSaoChep().textContent).toContain('Sao chép');
    });
  });

  describe('Sao chép — phản hồi', () => {
    it('bấm lần hai khi đang báo → hẹn giờ tính lại từ lần bấm sau, nhãn không tắt sớm theo lần đầu; mỗi lần bấm báo một lần', async () => {
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const veNhanh = (): void => {
        fixture.detectChanges();
        TestBed.tick();
      };

      nutSaoChep().click();
      veNhanh();
      await vi.advanceTimersByTimeAsync(1500);
      nutSaoChep().click();
      veNhanh();
      // Đã quá 2 giây kể từ lần bấm đầu, mới 1 giây kể từ lần bấm hai.
      await vi.advanceTimersByTimeAsync(1000);
      veNhanh();
      expect(nutSaoChep().textContent).toContain('Đã sao chép');

      await vi.advanceTimersByTimeAsync(THOI_GIAN_BAO_DA_SAO_CHEP_MS - 1000);
      veNhanh();
      expect(nutSaoChep().textContent).not.toContain('Đã sao chép');
      expect(announce).toHaveBeenCalledTimes(2);
    });

    it('icon: Tạo mật khẩu mang "key"; Sao chép mang "copy", đổi sang "accept" khi đã sao chép rồi trở lại "copy"', async () => {
      const icon = (nut: HTMLElement): string | null =>
        nut.querySelector('core-icon')?.getAttribute('data-icon') ?? null;
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      expect(icon(nutTao())).toBe('key');
      expect(icon(nutSaoChep())).toBe('copy');
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const veNhanh = (): void => {
        fixture.detectChanges();
        TestBed.tick();
      };

      nutSaoChep().click();
      veNhanh();
      expect(icon(nutSaoChep())).toBe('accept');

      await vi.advanceTimersByTimeAsync(THOI_GIAN_BAO_DA_SAO_CHEP_MS);
      veNhanh();
      expect(icon(nutSaoChep())).toBe('copy');
    });
  });

  describe('form khoá lúc gửi — cả hai nút khoá theo ô', () => {
    it('control khoá khi ô đã có chữ → CẢ nút Tạo lẫn nút Sao chép đều khoá', async () => {
      const c = fixture.componentInstance.control;
      c.setValue('Tam-Pass-9');
      await veLai();
      expect(bamDuoc(nutSaoChep())).toBe(true);

      c.disable();
      await veLai();

      expect(bamDuoc(nutTao())).toBe(false);
      expect(bamDuoc(nutSaoChep())).toBe(false);
    });

    it('control khoá khi ô đã có chữ, bấm Sao chép → không chép gì', async () => {
      const c = fixture.componentInstance.control;
      c.setValue('Tam-Pass-9');
      c.disable();
      await veLai();

      nutSaoChep().click();
      await veLai();

      expect(clipboard.copy).not.toHaveBeenCalled();
    });

    it('mở khoá control (form gửi xong/lỗi) → hai nút bật lại, nút Sao chép theo chữ đang có trong ô', async () => {
      const c = fixture.componentInstance.control;
      c.setValue('Tam-Pass-9');
      c.disable();
      await veLai();

      c.enable();
      await veLai();

      expect(bamDuoc(nutTao())).toBe(true);
      expect(bamDuoc(nutSaoChep())).toBe(true);
    });
  });

  describe('bố cục và bàn phím', () => {
    it('hai nút nằm NGOÀI core-form-field (hàng riêng dưới khung ô), không trong khe coreSuffix', () => {
      const truong = goc().querySelector('core-form-field')!;

      expect(truong.contains(nutTao())).toBe(false);
      expect(truong.contains(nutSaoChep())).toBe(false);
      expect(nutTao().closest('[coreSuffix]')).toBeNull();
      expect(nutSaoChep().closest('[coreSuffix]')).toBeNull();
    });

    it('thứ tự trong DOM (= thứ tự Tab): ô → nút hiện/ẩn → Tạo mật khẩu → Sao chép', () => {
      const dungTruoc = (a: Element, b: Element): boolean =>
        (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

      expect(dungTruoc(o(), nutMat())).toBe(true);
      expect(dungTruoc(nutMat(), nutTao())).toBe(true);
      expect(dungTruoc(nutTao(), nutSaoChep())).toBe(true);
    });

    it('focus ở lại nút Tạo mật khẩu sau khi bấm — không nhảy sang ô', async () => {
      nutTao().focus();

      nutTao().click();
      await veLai();

      expect(document.activeElement).toBe(nutTao());
    });

    it('focus ở lại nút Sao chép sau khi bấm — không nhảy sang ô', async () => {
      fixture.componentInstance.control.setValue('Tam-Pass-9');
      await veLai();
      nutSaoChep().focus();

      nutSaoChep().click();
      await veLai();

      expect(document.activeElement).toBe(nutSaoChep());
    });
  });

  describe('đặt lại form', () => {
    it('reset control thì ô về chế độ ẩn và nhãn Sao chép trở lại', async () => {
      const c = fixture.componentInstance.control;
      nutTao().click();
      await veLai();
      nutSaoChep().click();
      await veLai();
      expect(o().type).toBe('text');

      c.reset('');
      await veLai();

      expect(o().type).toBe('password');
      expect(nutSaoChep().textContent).not.toContain('Đã sao chép');
      expect(bamDuoc(nutSaoChep())).toBe(false);
    });
  });
});
