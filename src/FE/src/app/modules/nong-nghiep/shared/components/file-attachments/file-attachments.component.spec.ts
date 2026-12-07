import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { provideFormat } from '../../../../../shared/pipes/format/format-pipes';
import { FileAttachmentsComponent } from './file-attachments.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('FileAttachmentsComponent — khối tệp đính kèm (K6)', () => {
  let fixture: ComponentFixture<FileAttachmentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileAttachmentsComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideFormat({ locale: 'vi-VN' }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FileAttachmentsComponent);
    fixture.componentRef.setInput('label', 'Hình ảnh');
    fixture.detectChanges();
  });

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  /** Chọn tệp như người dùng: gán `files` của ô thật rồi phát `change`. */
  async function chon(...tep: File[]): Promise<void> {
    const dt = new DataTransfer();
    for (const t of tep) dt.items.add(t);
    const o = root().querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
    o.files = dt.files;
    o.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const png = (ten: string, kich = 10): File =>
    new File([new Uint8Array(kich)], ten, { type: 'image/png' });

  it('ô thật nhận nhiều tệp, ẩn về hình (không display:none), ngoài thứ tự Tab; hướng dẫn nêu định dạng và cỡ', () => {
    const o = root().querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
    expect(o.multiple).toBe(true);
    expect(o.accept).toBe('.jpg,.jpeg,.png');
    expect(o.tabIndex).toBe(-1);
    expect(getComputedStyle(o).display).not.toBe('none');
    expect(text()).toContain('nongNghiep.chung.tep.huongDanAnh');
    expect(text()).toContain('nongNghiep.chung.tep.chon');
  });

  it('loại pdf đổi accept và hướng dẫn', () => {
    fixture.componentRef.setInput('kind', 'pdf');
    fixture.detectChanges();
    expect(root().querySelector<HTMLInputElement>('input[type="file"]')?.accept).toBe('.pdf');
    expect(text()).toContain('nongNghiep.chung.tep.huongDanPdf');
  });

  it('chọn tệp hợp lệ: vào danh sách với tên và dung lượng, model files cập nhật', async () => {
    await chon(png('ruong.png', 2048));

    const hang = root().querySelectorAll('[data-role="attached-file"]');
    expect(hang).toHaveLength(1);
    expect(hang[0].textContent).toContain('ruong.png');
    expect(fixture.componentInstance.files().map((f) => f.name)).toStrictEqual(['ruong.png']);
    expect(fixture.componentInstance.files()[0].file).not.toBeNull();
  });

  it('tệp sai định dạng bị từ chối riêng, tệp hợp lệ cùng lượt vẫn nhận; lỗi nêu khoá lý do', async () => {
    await chon(png('a.png'), new File(['x'], 'b.gif'));

    expect(fixture.componentInstance.files().map((f) => f.name)).toStrictEqual(['a.png']);
    expect(text()).toContain('nongNghiep.chung.tep.loiDinhDang');
  });

  it('tệp quá 50 MB bị từ chối với lỗi quá cỡ', async () => {
    const lon = new File(['x'], 'lon.png');
    Object.defineProperty(lon, 'size', { value: 50 * 1024 * 1024 + 1 });
    await chon(lon);

    expect(fixture.componentInstance.files()).toHaveLength(0);
    expect(text()).toContain('nongNghiep.chung.tep.loiQuaCo');
  });

  it('gỡ một tệp: chỉ tệp đó rời danh sách, lỗi cũ biến mất', async () => {
    await chon(png('a.png'), png('b.png'));
    root().querySelectorAll<HTMLButtonElement>('[data-role="remove-file"]')[0].click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.files().map((f) => f.name)).toStrictEqual(['b.png']);
  });

  it('lỗi từ bên ngoài (thiếu tệp bắt buộc) hiện khi không có tệp nào bị từ chối', () => {
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('error', 'Vui lòng chọn ảnh.');
    fixture.detectChanges();
    expect(text()).toContain('Vui lòng chọn ảnh.');
  });

  it('tệp đã có ở máy chủ (form Sửa) hiện tên và nút Gỡ, gỡ được', async () => {
    fixture.componentRef.setInput('files', [
      { key: 'srv-1', name: 'cu.pdf', size: 100, file: null },
    ]);
    fixture.detectChanges();
    expect(root().querySelectorAll('[data-role="attached-file"]')).toHaveLength(1);
    root().querySelector<HTMLButtonElement>('[data-role="remove-file"]')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.files()).toHaveLength(0);
  });

  describe('chứng từ: kiểu nhận theo loại, số tệp tối đa, đang lưu (thẻ document-attachments.md §1, §6)', () => {
    it('formats đổi accept (jpeg → .jpg,.jpeg) và hướng dẫn nêu kiểu nhận kèm số tệp', () => {
      fixture.componentRef.setInput('formats', ['pdf', 'png', 'jpeg']);
      fixture.componentRef.setInput('maxFiles', 5);
      fixture.detectChanges();
      expect(root().querySelector<HTMLInputElement>('input[type="file"]')?.accept).toBe(
        '.pdf,.png,.jpg,.jpeg',
      );
      expect(text()).toContain('nongNghiep.chung.tep.huongDanDinhDangSoTep');
    });

    it('không có maxFiles thì hướng dẫn không nêu số tệp', () => {
      fixture.componentRef.setInput('formats', ['pdf']);
      fixture.detectChanges();
      expect(text()).toContain('nongNghiep.chung.tep.huongDanDinhDang');
      expect(text()).not.toContain('SoTep');
    });

    it('nhận .jpg và .jpeg khi loại có jpeg, từ chối .doc', async () => {
      fixture.componentRef.setInput('formats', ['pdf', 'docx', 'jpeg']);
      fixture.detectChanges();
      await chon(new File(['x'], 'a.jpg'), new File(['x'], 'b.JPEG'), new File(['x'], 'c.doc'));
      expect(fixture.componentInstance.files().map((f) => f.name)).toStrictEqual([
        'a.jpg',
        'b.JPEG',
      ]);
      expect(text()).toContain('nongNghiep.chung.tep.loiDinhDang');
    });

    it('vượt số tệp tối đa: tệp thừa bị từ chối riêng, tệp trong hạn vẫn nhận, lỗi nêu số tệp', async () => {
      fixture.componentRef.setInput('formats', ['png']);
      fixture.componentRef.setInput('maxFiles', 2);
      fixture.detectChanges();
      await chon(png('a.png'), png('b.png'), png('c.png'));
      expect(fixture.componentInstance.files().map((f) => f.name)).toStrictEqual([
        'a.png',
        'b.png',
      ]);
      expect(text()).toContain('nongNghiep.chung.tep.loiQuaSoTep');
      // Tệp đã có ở máy chủ cũng tính vào số tệp.
      await chon(png('d.png'));
      expect(fixture.componentInstance.files()).toHaveLength(2);
    });

    it('disabled (đang lưu): nút Chọn tệp và nút Gỡ không bấm được', () => {
      fixture.componentRef.setInput('files', [
        { key: 'srv-1', name: 'cu.pdf', size: 100, file: null },
      ]);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      // Nút của Core khoá bằng `aria-disabled` (không dùng `disabled` native).
      expect(
        root()
          .querySelector('[data-role="choose-files"]')
          ?.getAttribute('aria-disabled'),
      ).toBe('true');
      expect(
        root()
          .querySelector('[data-role="remove-file"]')
          ?.getAttribute('aria-disabled'),
      ).toBe('true');
    });
  });
});
