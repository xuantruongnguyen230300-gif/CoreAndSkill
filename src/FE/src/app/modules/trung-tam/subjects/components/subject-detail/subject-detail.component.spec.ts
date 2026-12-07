import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { provideFormat } from '../../../../../shared/pipes/format/format-pipes';
import type { Subject } from '../../models/subject.model';
import { SubjectDetailComponent } from './subject-detail.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const FULL: Subject = {
  id: 'm1',
  name: 'Toán',
  createdAt: '2026-11-21T20:30:00.000Z',
  version: 'v-1',
};

/** Thân hộp chi tiết (K9): bảng dịch rỗng nên nhãn hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('SubjectDetailComponent — thân hộp xem chi tiết (CH-AC-02.3, CH-AC-02.4, CH-AC-02.7)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectDetailComponent],
      providers: [
        provideZonelessChangeDetection(),
        // Ngôn ngữ của app (vi) do composition root cấp; TestBed mặc định en-US sẽ in ngày tháng-ngày-năm.
        provideFormat({ locale: 'vi-VN' }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
  });

  function dung(subject: Subject | null): ComponentFixture<SubjectDetailComponent> {
    const f = TestBed.createComponent(SubjectDetailComponent);
    f.componentRef.setInput('subject', subject);
    f.detectChanges();
    return f;
  }
  const text = (f: ComponentFixture<unknown>): string =>
    (f.nativeElement as HTMLElement).textContent ?? '';

  it('subject là null: không vẽ gì (không văng, không hiện nhãn)', () => {
    const f = dung(null);
    expect(text(f).trim()).toBe('');
  });

  it('nhãn và thứ tự ô đúng như form Sửa: name', () => {
    const f = dung(FULL);
    const nhan = Array.from(
      (f.nativeElement as HTMLElement).querySelectorAll('dl')[0].querySelectorAll('dt'),
    ).map((d) => d.textContent?.trim());
    expect(nhan).toEqual(['trungTam.subjects.form.field.name']);
  });

  it('hiện đủ giá trị của bản ghi', () => {
    const f = dung(FULL);
    const text = (f.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Toán');
  });

  it('nhóm thông tin hệ thống chỉ có Ngày tạo', () => {
    const f = dung(FULL);
    const nhom = (f.nativeElement as HTMLElement).querySelectorAll('dl')[1];
    const nhan = Array.from(nhom.querySelectorAll('dt')).map((d) => d.textContent?.trim());
    expect(nhan).toEqual(['trungTam.chiTiet.ngayTao']);
  });

  it('Ngày tạo hiện theo giờ Việt Nam (UTC+7), sang ngày kế khi quá nửa đêm UTC: 20:30Z ngày 21 → 03:30 ngày 22', () => {
    const f = dung(FULL);
    const v = (f.nativeElement as HTMLElement)
      .querySelectorAll('dl')[1]
      .querySelector('dd')
      ?.textContent?.trim();
    expect(v).toContain('03:30');
    expect(v).toContain('22/11/2026');
    expect(v).not.toContain('21/11/2026');
  });

  it('createdAt null (máy chủ không có): Ngày tạo hiện "—", không chữ null hay Invalid Date', () => {
    const f = dung({ ...FULL, createdAt: null });
    const v = (f.nativeElement as HTMLElement)
      .querySelectorAll('dl')[1]
      .querySelector('dd')
      ?.textContent?.trim();
    expect(v).toBe('—');
  });

  it('đổi input sang bản ghi khác: nội dung cập nhật theo (OnPush vẫn vẽ lại khi input đổi)', () => {
    const f = dung(FULL);
    f.componentRef.setInput('subject', { ...FULL, name: 'Văn' });
    f.detectChanges();
    expect(text(f)).toContain('Văn');
    expect(text(f)).not.toContain('Toán');
  });
});
