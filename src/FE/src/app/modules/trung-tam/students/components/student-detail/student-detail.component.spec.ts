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
import type { Student } from '../../models/student.model';
import { StudentDetailComponent } from './student-detail.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const FULL: Student = {
  id: 'a1',
  fullName: 'Nguyễn Văn An',
  birthDate: '2015-03-12',
  schoolClass: '9A2',
  parentName: 'Nguyễn Thị Lan',
  parentPhone: '0912345678',
  note: 'Học buổi tối',
  status: 'on_hold',
  createdAt: '2026-11-21T20:30:00.000Z',
  version: 'v-1',
};

/** Thân hộp chi tiết (K9): bảng dịch rỗng nên nhãn hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('StudentDetailComponent — thân hộp xem chi tiết (CH-AC-02.3, CH-AC-02.4, CH-AC-02.7)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentDetailComponent],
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

  function dung(student: Student | null): ComponentFixture<StudentDetailComponent> {
    const f = TestBed.createComponent(StudentDetailComponent);
    f.componentRef.setInput('student', student);
    f.detectChanges();
    return f;
  }
  const text = (f: ComponentFixture<unknown>): string =>
    (f.nativeElement as HTMLElement).textContent ?? '';
  /** Giá trị của ô thứ `i` (0-based) trong nhóm đầu — nhóm trường của form. */
  const dd = (f: ComponentFixture<unknown>, i: number): string =>
    (
      (f.nativeElement as HTMLElement).querySelectorAll('dl')[0].querySelectorAll('dd')[i]
        .textContent ?? ''
    ).trim();

  it('student là null: không vẽ gì (không văng, không hiện nhãn)', () => {
    const f = dung(null);
    expect(text(f).trim()).toBe('');
  });

  it('nhãn và thứ tự ô đúng như form Sửa: fullName, birthDate, schoolClass, status, parentName, parentPhone, note', () => {
    const f = dung(FULL);
    const nhan = Array.from(
      (f.nativeElement as HTMLElement).querySelectorAll('dl')[0].querySelectorAll('dt'),
    ).map((d) => d.textContent?.trim());
    expect(nhan).toEqual([
      'trungTam.students.form.field.fullName',
      'trungTam.students.form.field.birthDate',
      'trungTam.students.form.field.schoolClass',
      'trungTam.students.form.field.status',
      'trungTam.students.form.field.parentName',
      'trungTam.students.form.field.parentPhone',
      'trungTam.students.form.field.note',
    ]);
  });

  it('hiện đủ giá trị của bản ghi', () => {
    const f = dung(FULL);
    const text = (f.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Nguyễn Văn An');
    expect(text).toContain('12/03/2015');
    expect(text).toContain('9A2');
    expect(text).toContain('Nguyễn Thị Lan');
    expect(text).toContain('0912345678');
    expect(text).toContain('Học buổi tối');
  });

  it('trường tuỳ chọn không giá trị: ô hiện "—", không chữ null/undefined/0 (CH-AC-02.7)', () => {
    const f = dung({
      ...FULL,
      ...{ birthDate: null, schoolClass: null, parentName: null, parentPhone: null, note: null },
    });
    // Chỉ đếm dấu "—" ở nhóm thông tin của form; Ngày tạo vẫn có giá trị.
    const dashes = Array.from(f.nativeElement.querySelectorAll('dd')).filter(
      (d) => (d as HTMLElement).textContent?.trim() === '—',
    );
    expect(dashes).toHaveLength(5);
    expect(text(f)).not.toMatch(/null|undefined/);
  });

  it('Trạng thái hiện bằng thẻ trạng thái với khoá dịch của nhãn, không phải mã trên dây on_hold', () => {
    const f = dung(FULL);
    const text = dd(f, 3);
    expect(text).toContain('trungTam.students.status.onHold');
    expect(text).not.toContain('on_hold');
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
    f.componentRef.setInput('student', { ...FULL, fullName: 'Lê Thị Cúc' });
    f.detectChanges();
    expect(text(f)).toContain('Lê Thị Cúc');
    expect(text(f)).not.toContain('Nguyễn Văn An');
  });
});
