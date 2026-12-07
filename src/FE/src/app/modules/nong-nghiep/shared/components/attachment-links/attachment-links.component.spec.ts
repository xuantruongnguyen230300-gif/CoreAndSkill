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
import { AttachmentLinksComponent } from './attachment-links.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

describe('AttachmentLinksComponent — danh sách tệp chỉ đọc ở trang xem (thẻ document-attachments.md §4)', () => {
  let fixture: ComponentFixture<AttachmentLinksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttachmentLinksComponent],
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
    fixture = TestBed.createComponent(AttachmentLinksComponent);
  });

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('mỗi tệp một hàng: tên là nút, dung lượng; không có nút Gỡ (chứng từ khoá không thêm, không bớt tệp)', () => {
    fixture.componentRef.setInput('files', [
      { id: 'f1', name: 'bien-ban.pdf', contentType: 'application/pdf', size: 2048 },
      { id: 'f2', name: 'anh.png', contentType: 'image/png', size: 10 },
    ]);
    fixture.detectChanges();

    const hang = root().querySelectorAll('[data-role="attachment-link"]');
    expect(hang).toHaveLength(2);
    expect(hang[0].textContent).toContain('bien-ban.pdf');
    expect(root().querySelector('[data-role="remove-file"]')).toBeNull();
  });

  it('bấm tên tệp phát download với id tệp', () => {
    fixture.componentRef.setInput('files', [
      { id: 'f1', name: 'a.pdf', contentType: 'application/pdf', size: 1 },
      { id: 'f2', name: 'b.pdf', contentType: 'application/pdf', size: 1 },
    ]);
    fixture.detectChanges();
    const ids: string[] = [];
    fixture.componentInstance.download.subscribe((id) => ids.push(id));

    root().querySelectorAll<HTMLButtonElement>('[data-role="download-file"]')[1].click();

    expect(ids).toStrictEqual(['f2']);
  });

  it('không tệp: nêu "không có tệp đính kèm", không danh sách', () => {
    fixture.componentRef.setInput('files', []);
    fixture.detectChanges();
    expect(root().querySelector('[data-role="attachment-link"]')).toBeNull();
    expect(root().querySelector('[data-role="no-attachment"]')?.textContent).toContain(
      'nongNghiep.chung.tep.khongCo',
    );
  });
});
