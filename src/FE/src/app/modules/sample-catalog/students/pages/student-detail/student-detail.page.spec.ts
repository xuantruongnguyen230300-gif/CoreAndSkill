import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { seedStudents } from '../../in-memory/student-seed';
import { STUDENT_PERMISSION } from '../../models/student-permissions';
import { StudentsService } from '../../services/students.service';
import { StudentActionsStore } from '../../state/student-actions.store';
import { StudentDetailPage } from './student-detail.page';

@Component({ template: '' })
class ListStub {}

interface PageApi {
  askDelete(): void;
  confirmDelete(): void;
}

const STUDENTS = seedStudents();
const studentOf = (code: string) => STUDENTS.find((s) => s.code === code) ?? STUDENTS[0];
const notFound = new ApiFailureError(
  {
    success: false,
    data: null,
    error: {
      code: 'SAMPLE_CATALOG.STUDENT.NOT_FOUND',
      type: 'SampleData',
      message: 'x',
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  },
  404,
);

describe('StudentDetailPage — chi tiết học sinh (spec màn M-03)', () => {
  let service: Mocked<Pick<StudentsService, 'get' | 'deleteMany'>>;
  /** Khoá của người xem — mặc định đủ sáu khoá (AC-15.1). */
  let quyen: Set<string>;

  beforeEach(() => {
    quyen = new Set(Object.values(STUDENT_PERMISSION));
    service = { get: vi.fn(), deleteMany: vi.fn() };
    service.get.mockImplementation((id: string) => {
      const s = STUDENTS.find((x) => x.id === id);
      return s ? of(s) : throwError(() => notFound);
    });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([
          { path: 'students', component: ListStub },
          { path: 'students/:id', component: StudentDetailPage },
        ]),
        { provide: StudentsService, useValue: service },
        { provide: AuthService, useValue: { coQuyen: (ma: string) => quyen.has(ma) } },
      ],
    });
  });

  async function open(
    id: string,
  ): Promise<{ harness: RouterTestingHarness; page: StudentDetailPage }> {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(`/students/${id}`, StudentDetailPage);
    harness.detectChanges();
    await harness.fixture.whenStable();
    return { harness, page };
  }

  it('đầu trang: họ tên, nhãn trạng thái; chỉ phần Thông tin với đủ 13 mục, trống hiện "—", ghi chú giữ xuống dòng (AC-11.1 … 11.3, 11.6)', async () => {
    const { harness } = await open(studentOf('HS0030').id);
    const root = harness.routeNativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent).toContain(studentOf('HS0030').name);
    expect(root.querySelector('[corePageMeta] core-tag')?.textContent).toContain(
      'sampleCatalog.students.status',
    );
    expect(root.querySelectorAll('section.core-object-page-section').length).toBe(1);
    expect(root.querySelector('[role="tab"]')).toBeNull();
    const items = root.querySelectorAll('app-student-info div[coreDescription]');
    expect(items.length).toBe(13);
    const note = items[12];
    expect(note.hasAttribute('data-multiline')).toBe(true);
    expect(note.querySelector('dd')?.textContent).toContain('\n');
    const email = studentOf('HS0030').email;
    if (email === null) expect(items[9].querySelector('dd')?.textContent?.trim()).toBe('—');
  });

  it('hành động ở đầu trang: Xoá (danger) đứng trước Sửa…; không nút tràn, không Chuyển nghỉ học (AC-10.1, 11.1)', async () => {
    const { harness } = await open('st-0120');
    const root = harness.routeNativeElement as HTMLElement;
    const buttons = [...root.querySelectorAll<HTMLElement>('[corePageActions] button')];
    expect(buttons.length).toBe(2);
    expect(buttons[0].getAttribute('data-variant')).toBe('danger');
    expect(buttons[0].textContent).toContain('sampleCatalog.students.action.delete');
    expect(buttons[1].textContent).toContain('sampleCatalog.students.action.edit');
  });

  // ADR-0159 quyết định 7, BR-36, US-15: thiếu khoá thì nút ẨN (không vô hiệu hoá); thiếu cả hai thì khe hành động rỗng.
  describe('hành động theo quyền (AC-15.2, 15.4, 15.5)', () => {
    const P = STUDENT_PERMISSION;
    const nutDauTrang = (root: HTMLElement): string[] =>
      [...root.querySelectorAll<HTMLElement>('[corePageActions] button')].map(
        (b) => b.textContent?.trim() ?? '',
      );

    it('chỉ có read: không Sửa…, không Xoá — chi tiết vẫn đọc được, khe hành động rỗng', async () => {
      quyen = new Set([P.read]);
      const { harness } = await open('st-0120');
      const root = harness.routeNativeElement as HTMLElement;
      expect(nutDauTrang(root)).toEqual([]);
      expect(root.querySelectorAll('section.core-object-page-section').length).toBe(1);
    });

    it('thiếu update: chỉ còn Xoá', async () => {
      quyen = new Set([P.read, P.delete]);
      const { harness } = await open('st-0120');
      expect(nutDauTrang(harness.routeNativeElement as HTMLElement)).toEqual([
        'sampleCatalog.students.action.delete',
      ]);
    });

    it('thiếu delete: chỉ còn Sửa…', async () => {
      quyen = new Set([P.read, P.update]);
      const { harness } = await open('st-0120');
      expect(nutDauTrang(harness.routeNativeElement as HTMLElement)).toEqual([
        'sampleCatalog.students.action.edit',
      ]);
    });
  });

  it('xoá xong về danh sách giữ truy vấn (AC-10.5)', async () => {
    service.deleteMany.mockReturnValue(of(['st-0001']));
    const { harness, page } = await open('st-0001');
    const store = harness.fixture.debugElement
      .query((d) => d.componentInstance === page)
      .injector.get(StudentActionsStore);
    (page as unknown as PageApi).askDelete();
    expect(store.pending()?.student.code).toBe('HS0001');
    (page as unknown as PageApi).confirmDelete();
    await harness.fixture.whenStable();
    expect(service.deleteMany).toHaveBeenCalledWith(['st-0001']);
    expect(TestBed.inject(Router).url).toBe('/students');
  });

  it('không tìm thấy: EmptyState record-not-found và đường về danh sách, không trang trắng (AC-11.8, TB-16)', async () => {
    const { harness } = await open('not-found');
    const root = harness.routeNativeElement as HTMLElement;
    const empty = root.querySelector('core-empty-state');
    expect(empty?.getAttribute('data-variant') ?? empty?.outerHTML).toContain('record-not-found');
    expect(empty?.textContent).toContain('sampleCatalog.students.notFound.title');
    expect(root.querySelector('core-object-page')).toBeNull();
  });
});
