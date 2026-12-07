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
import type { Teacher } from '../../models/teacher.model';
import { TeacherDetailComponent } from './teacher-detail.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const FULL: Teacher = {
  id: 't1',
  fullName: 'Trần Văn Bình',
  phone: '0987654321',
  status: 'active',
  note: 'Dạy buổi tối',
  subjects: [
    { id: 's1', name: 'Toán' },
    { id: 's2', name: 'Lý' },
  ],
  createdAt: '2026-11-21T20:30:00.000Z',
  version: 'v-1',
};

/** Thân hộp chi tiết (K9): bảng dịch rỗng nên nhãn hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('TeacherDetailComponent — thân hộp xem chi tiết (CH-AC-02.3, CH-AC-02.4, CH-AC-02.7)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeacherDetailComponent],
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

  function dung(teacher: Teacher | null): ComponentFixture<TeacherDetailComponent> {
    const f = TestBed.createComponent(TeacherDetailComponent);
    f.componentRef.setInput('teacher', teacher);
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

  it('teacher là null: không vẽ gì (không văng, không hiện nhãn)', () => {
    const f = dung(null);
    expect(text(f).trim()).toBe('');
  });

  it('nhãn và thứ tự ô đúng như form Sửa: fullName, phone, status, subjects, note', () => {
    const f = dung(FULL);
    const nhan = Array.from(
      (f.nativeElement as HTMLElement).querySelectorAll('dl')[0].querySelectorAll('dt'),
    ).map((d) => d.textContent?.trim());
    expect(nhan).toEqual([
      'trungTam.teachers.form.field.fullName',
      'trungTam.teachers.form.field.phone',
      'trungTam.teachers.form.field.status',
      'trungTam.teachers.form.field.subjects',
      'trungTam.teachers.form.field.note',
    ]);
  });

  it('hiện đủ giá trị của bản ghi', () => {
    const f = dung(FULL);
    const text = (f.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Trần Văn Bình');
    expect(text).toContain('0987654321');
    expect(text).toContain('Dạy buổi tối');
  });

  it('trường tuỳ chọn không giá trị: ô hiện "—", không chữ null/undefined/0 (CH-AC-02.7)', () => {
    const f = dung({ ...FULL, ...{ phone: null, subjects: [], note: null } });
    // Chỉ đếm dấu "—" ở nhóm thông tin của form; Ngày tạo vẫn có giá trị.
    const dashes = Array.from(f.nativeElement.querySelectorAll('dd')).filter(
      (d) => (d as HTMLElement).textContent?.trim() === '—',
    );
    expect(dashes).toHaveLength(3);
    expect(text(f)).not.toMatch(/null|undefined/);
  });

  it('Môn dạy: tên các môn nối bằng dấu phẩy, sắp theo bảng chữ cái tiếng Việt (Lý trước Toán), không hiện id', () => {
    const f = dung(FULL);
    expect(dd(f, 3)).toBe('Lý, Toán');
  });

  it('Môn dạy đổi (input mới): chữ cập nhật theo, không dính bản cũ', () => {
    const f = dung(FULL);
    f.componentRef.setInput('teacher', { ...FULL, subjects: [{ id: 's9', name: 'Hoá' }] });
    f.detectChanges();
    expect(dd(f, 3)).toBe('Hoá');
  });

  it('Trạng thái hiện bằng khoá dịch của nhãn, không phải mã trên dây active', () => {
    const f = dung(FULL);
    expect(dd(f, 2)).toContain('trungTam.teachers.status.active');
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
    f.componentRef.setInput('teacher', { ...FULL, fullName: 'Lê Thị Cúc' });
    f.detectChanges();
    expect(text(f)).toContain('Lê Thị Cúc');
    expect(text(f)).not.toContain('Trần Văn Bình');
  });
});
