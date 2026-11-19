import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Mocked } from 'vitest';

import { ToastService } from '../../../../../core/toast/toast.service';
import { seedStudents } from '../../in-memory/student-seed';
import { StudentsService } from '../../services/students.service';
import { StudentFormStore } from '../../state/student-form.store';
import { StudentFormPage } from './student-form.page';

@Component({ template: '' })
class Stub {}

const HS0001 = seedStudents()[0];

describe('StudentFormPage — trang Thêm/Sửa học sinh (spec màn M-02)', () => {
  let service: Mocked<Pick<StudentsService, 'get' | 'create' | 'update'>>;
  let toast: { thanhCong: ReturnType<typeof vi.fn>; thongTin: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    service = { get: vi.fn(() => of(HS0001)), create: vi.fn(), update: vi.fn() };
    toast = { thanhCong: vi.fn(), thongTin: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([
          {
            path: 'students',
            children: [
              { path: '', component: Stub },
              { path: 'new', component: StudentFormPage },
              { path: ':id', component: Stub },
              { path: ':id/edit', component: StudentFormPage },
            ],
          },
        ]),
        { provide: StudentsService, useValue: service },
        { provide: ToastService, useValue: toast },
      ],
    });
  });

  async function open(
    url: string,
  ): Promise<{ harness: RouterTestingHarness; root: HTMLElement; store: StudentFormStore }> {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, StudentFormPage);
    harness.detectChanges();
    await harness.fixture.whenStable();
    const store = harness.fixture.debugElement
      .query((d) => d.componentInstance === page)
      .injector.get(StudentFormStore);
    return { harness, root: harness.routeNativeElement as HTMLElement, store };
  }

  const submit = async (harness: RouterTestingHarness, root: HTMLElement): Promise<void> => {
    root.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r));
  };

  it('Thêm: ba phần của ObjectPage, focus vào ô Mã lúc mở (spec màn, *Accessibility* M-02)', async () => {
    const { root } = await open('/students/new?grade=9');
    expect(root.querySelectorAll('section.core-object-page-section').length).toBe(3);
    expect(document.activeElement?.id).toBe('student-form-code');
    expect(
      (root.querySelector('#student-form-grade') as HTMLInputElement | null)?.value ?? '',
    ).toBe('');
  });

  it('Lưu khi trống: không gọi service, lỗi hiện dưới ô, focus về ô lỗi đầu, thanh chân có nút thông báo (AC-08.4)', async () => {
    const { harness, root } = await open('/students/new');
    await submit(harness, root);
    expect(service.create).not.toHaveBeenCalled();
    expect(root.textContent).toContain('sampleCatalog.students.validation.required.enter');
    // Giới tính là RadioGroup có `required` của Core — câu nghiệp vụ vẫn thắng câu chung của control.
    const gender = root.querySelector('#student-form-gender');
    expect(gender?.textContent).toContain('sampleCatalog.students.validation.required.choose');
    expect(document.activeElement?.id).toBe('student-form-code');
    expect(root.querySelector('.core-action-bar__messages')).not.toBeNull();
  });

  it('Lưu hợp lệ: toast TB-01 và về danh sách giữ truy vấn (AC-08.2, 08.22)', async () => {
    service.create.mockReturnValue(of({ ...HS0001, id: 'st-0201', code: 'HS0201' }));
    const { harness, root, store } = await open('/students/new?grade=6&page=2');
    store.form.patchValue({
      code: 'HS0201',
      name: 'Lê Minh Châu',
      birthDate: '2013-06-10',
      gender: 'female',
      className: '7A1',
      phone: '0912345678',
      enrollmentDate: '2020-09-05',
    });
    await submit(harness, root);
    expect(service.create).toHaveBeenCalledTimes(1);
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.form.created');
    expect(TestBed.inject(Router).url).toBe('/students?grade=6&page=2');
  });

  it('Sửa: điền sẵn, ô Mã chỉ đọc, focus vào Họ tên; lưu không đổi gì báo TB-19 (AC-09.1, 09.7)', async () => {
    const { harness, root } = await open('/students/st-0001/edit');
    const code = root.querySelector<HTMLInputElement>('#student-form-code');
    expect(code?.value).toBe('HS0001');
    expect(code?.readOnly).toBe(true);
    expect(document.activeElement?.id).toBe('student-form-name');
    await submit(harness, root);
    expect(service.update).not.toHaveBeenCalled();
    expect(toast.thongTin).toHaveBeenCalledWith('sampleCatalog.students.form.noChanges');
    expect(TestBed.inject(Router).url).toBe('/students');
  });

  it('Huỷ khi đã đổi: hỏi TB-17, Ở lại giữ form (AC-08.20)', async () => {
    const { harness, root, store } = await open('/students/new');
    store.form.controls.name.setValue('Ai đó');
    const cancel = [...root.querySelectorAll<HTMLButtonElement>('core-action-bar button')].find(
      (b) => b.textContent?.includes('chung.huy'),
    );
    cancel?.click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain(
      'sampleCatalog.students.form.discard.title',
    );
    expect(TestBed.inject(Router).url).toBe('/students/new');
  });
});
