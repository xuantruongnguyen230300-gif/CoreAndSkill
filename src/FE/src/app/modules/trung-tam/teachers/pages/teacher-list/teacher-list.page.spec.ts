import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { TEACHER_PERMISSION } from '../../models/teacher-permissions';
import { TEACHER_ERROR, type Teacher } from '../../models/teacher.model';
import { TeacherSubjectOptionsService } from '../../services/teacher-subject-options.service';
import { TeachersService } from '../../services/teachers.service';
import { TeacherListPage } from './teacher-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const AN: Teacher = {
  id: 'a1',
  fullName: 'Nguyễn Văn An',
  phone: '0987654321',
  note: null,
  status: 'active',
  subjects: [
    { id: 's1', name: 'Toán' },
    { id: 's2', name: 'Lý' },
  ],
  createdAt: '2026-11-21T03:12:44.000Z',
  version: 'v-1',
};
const BINH: Teacher = { ...AN, id: 'b2', fullName: 'Trần Thị Bình' };

const TRANG = { items: [AN, BINH], page: 1, pageSize: 20, totalCount: 2 };

function apiError(code: string, status = 404): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'NotFound',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const P = TEACHER_PERMISSION;
const DOC_DOC = [P.read];

/** Màn Giáo viên dựng bằng DOM thật: lưới, hộp, luồng nhập đều là mã thật; chỉ service và quyền là giả. */
describe('TeacherListPage — xem chi tiết, nhập tệp, cột hành động (CH-US-02, CH-US-03)', () => {
  let fixture: ComponentFixture<TeacherListPage>;
  let service: Mocked<Pick<TeachersService, 'list' | 'get' | 'importSource'>>;
  let lookup: Mocked<Pick<TeacherSubjectOptionsService, 'list'>>;

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Chờ tới khi điều kiện đúng, vẽ lại giữa các lần thử (hộp mở/đóng chạy qua effect và overlay). */
  async function cho(dieuKien: () => boolean): Promise<void> {
    await vi.waitFor(
      async () => {
        await ve();
        expect(dieuKien()).toBe(true);
      },
      { timeout: 2000, interval: 20 },
    );
  }

  async function dung(quyen: readonly string[]): Promise<void> {
    service = {
      list: vi.fn<TeachersService['list']>().mockReturnValue(of(TRANG)),
      get: vi.fn<TeachersService['get']>().mockReturnValue(of(AN)),
      importSource: vi.fn<TeachersService['importSource']>().mockReturnValue({
        downloadTemplate: () => new Subject(),
        execute: () => new Subject(),
      }),
    };
    lookup = {
      list: vi.fn<TeacherSubjectOptionsService['list']>().mockReturnValue(of([])),
    };
    await TestBed.configureTestingModule({
      imports: [TeacherListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: TeachersService, useValue: service },
        { provide: TeacherSubjectOptionsService, useValue: lookup },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TeacherListPage);
    await ve();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  /** Nút hành động của dòng đầu (cột hành động): khoá dịch của nhãn đứng ở `aria-label` vì bảng dịch rỗng. */
  const rowButtons = (): string[] =>
    Array.from(root().querySelectorAll('button[aria-label^="trungTam.teachers.row."]')).map((b) =>
      (b.getAttribute('aria-label') ?? '').replace('trungTam.teachers.row.', ''),
    );
  const viewBtn = (i = 0): HTMLButtonElement =>
    root().querySelectorAll<HTMLButtonElement>(
      'button[aria-label="trungTam.teachers.row.viewLabel"]',
    )[i];
  const detail = (): Element | null => document.querySelector('app-teacher-detail');
  const formEl = (): Element | null => document.querySelector('#teacher-form');
  const footerBtn = (key: string): HTMLButtonElement | undefined =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === key,
    );

  describe('cột hành động (K2, CH-AC-02.1, CH-AC-02.2)', () => {
    it('đủ quyền: mỗi dòng có show, edit, delete theo đúng thứ tự — show đứng NGAY TRƯỚC Sửa', async () => {
      await dung([P.read, P.update, P.delete]);
      expect(rowButtons().slice(0, 3)).toEqual(['viewLabel', 'editLabel', 'deleteLabel']);
    });

    it('chỉ có read: chỉ có nút show, không Sửa, không Xoá', async () => {
      await dung(DOC_DOC);
      expect(rowButtons()).toEqual(['viewLabel', 'viewLabel']);
    });

    it('có read và update, không delete: show rồi edit, không Xoá', async () => {
      await dung([P.read, P.update]);
      expect(rowButtons().slice(0, 2)).toEqual(['viewLabel', 'editLabel']);
      expect(rowButtons()).not.toContain('deleteLabel');
    });

    it('cột hành động rộng 5.5rem do stylesheet của trang đặt cho lưới (ba nút icon)', async () => {
      await dung([P.read, P.update, P.delete]);
      const grid = root().querySelector('core-data-grid') as HTMLElement;
      expect(getComputedStyle(grid).getPropertyValue('--core-data-grid-actions-width').trim()).toBe(
        '5.5rem',
      );
    });
  });

  describe('xem chi tiết (K9, CH-AC-02.3 … CH-AC-02.10)', () => {
    it('bấm show của dòng B đọc đúng id của B bằng get(), rồi mở hộp ở chế độ xem: thân chi tiết, không có form, không có [Lưu]', async () => {
      await dung([P.read, P.update]);
      service.get.mockReturnValue(of(BINH));
      viewBtn(1).click();
      await cho(() => detail() !== null);

      expect(service.get).toHaveBeenCalledExactlyOnceWith('b2');
      expect(formEl()).toBeNull();
      expect(document.querySelector('button[form="teacher-form"]')).toBeNull();
      expect(detail()?.textContent).toContain('Trần Thị Bình');
    });

    it('trong lúc get() chưa trả: nút show của dòng đó aria-busy, hộp chưa mở; bấm lặp không gửi thêm request', async () => {
      await dung(DOC_DOC);
      const cho$ = new Subject<Teacher>();
      service.get.mockReturnValue(cho$);

      viewBtn(0).click();
      await ve();
      expect(viewBtn(0).getAttribute('aria-busy')).toBe('true');
      expect(detail()).toBeNull();

      viewBtn(0).click();
      viewBtn(1).click(); // dòng khác cũng bị chặn trong lúc đang đọc
      await ve();
      expect(service.get).toHaveBeenCalledTimes(1);

      cho$.next(AN);
      cho$.complete();
      await cho(() => detail() !== null);
      expect(viewBtn(0).getAttribute('aria-busy')).not.toBe('true');
    });

    it('xong một lần đọc thì bấm show lần nữa được (cờ đang-đọc đã nhả)', async () => {
      await dung(DOC_DOC);
      viewBtn(0).click();
      await cho(() => detail() !== null);
      footerBtn('chung.dong')?.click();
      await cho(() => detail() === null);

      viewBtn(0).click();
      await cho(() => detail() !== null);
      expect(service.get).toHaveBeenCalledTimes(2);
    });

    it('404 khi đọc (CH-AC-02.9): hộp KHÔNG mở, danh sách tải lại, nút show hết busy', async () => {
      await dung(DOC_DOC);
      service.get.mockReturnValue(throwError(() => apiError(TEACHER_ERROR.notFound)));
      expect(service.list).toHaveBeenCalledTimes(1);

      viewBtn(0).click();
      await ve();

      expect(detail()).toBeNull();
      expect(formEl()).toBeNull();
      expect(service.list).toHaveBeenCalledTimes(2);
      expect(viewBtn(0).getAttribute('aria-busy')).not.toBe('true');
    });

    it('lỗi khác 404 khi đọc (500): hộp không mở và danh sách KHÔNG tải lại (lỗi đi đường chung của interceptor)', async () => {
      await dung(DOC_DOC);
      service.get.mockReturnValue(throwError(() => apiError('CORE.INTERNAL', 500)));

      viewBtn(0).click();
      await ve();

      expect(detail()).toBeNull();
      expect(service.list).toHaveBeenCalledTimes(1);
      expect(viewBtn(0).getAttribute('aria-busy')).not.toBe('true');
    });

    it('lỗi không phải ApiFailureError khi đọc (mất mạng): không văng, hộp không mở, không tải lại', async () => {
      await dung(DOC_DOC);
      service.get.mockReturnValue(throwError(() => new Error('mạng')));

      viewBtn(0).click();
      await ve();

      expect(detail()).toBeNull();
      expect(service.list).toHaveBeenCalledTimes(1);
    });

    it('chỉ có read (CH-AC-02.6): hộp xem chỉ có [Đóng], không có [Sửa…]', async () => {
      await dung(DOC_DOC);
      viewBtn(0).click();
      await cho(() => detail() !== null);

      expect(footerBtn('chung.dong')).toBeDefined();
      expect(footerBtn('trungTam.chiTiet.sua')).toBeUndefined();
    });

    it('có update: bấm [Sửa…] đổi CÙNG hộp sang form Sửa của đúng bản ghi đang xem, không gọi lại get()', async () => {
      await dung([P.read, P.update]);
      service.get.mockReturnValue(of(BINH));
      viewBtn(1).click();
      await cho(() => detail() !== null);
      expect(service.get).toHaveBeenCalledTimes(1);

      footerBtn('trungTam.chiTiet.sua')?.click();
      await cho(() => formEl() !== null);

      expect(detail()).toBeNull();
      expect(service.get).toHaveBeenCalledTimes(1);
      const ten = document.querySelector<HTMLInputElement>('#teacher-form-fullName');
      expect(ten?.value).toBe('Trần Thị Bình');
      expect(document.querySelector('#teacher-form-phone')).not.toBeNull();
    });

    it('GV-AC-02.4: chế độ xem hiện tên các môn dạy từ chính bản ghi, kể cả khi KHÔNG có quyền đọc môn học; không nạp danh mục môn', async () => {
      await dung(DOC_DOC);
      viewBtn(0).click();
      await cho(() => detail() !== null);

      expect(detail()?.textContent).toContain('Lý, Toán');
      expect(lookup.list).not.toHaveBeenCalled();
    });

    it('chế độ xem KHÔNG nạp danh mục môn dù có quyền đọc môn học; chỉ nạp khi bấm [Sửa…]', async () => {
      await dung([P.read, P.update, P.subjectsRead]);
      viewBtn(0).click();
      await cho(() => detail() !== null);
      expect(lookup.list).not.toHaveBeenCalled();

      footerBtn('trungTam.chiTiet.sua')?.click();
      await cho(() => formEl() !== null);

      expect(lookup.list).toHaveBeenCalledTimes(1);
    });

    it('giáo viên không có môn dạy nào (GV-AC-02.3): ô Môn dạy trống, hiện dấu "—", không chữ null/undefined', async () => {
      await dung(DOC_DOC);
      // Mọi ô khác có giá trị: dấu "—" chỉ có thể đến từ ô Môn dạy.
      service.get.mockReturnValue(of({ ...AN, subjects: [], note: 'Dạy buổi tối' }));
      viewBtn(0).click();
      await cho(() => detail() !== null);

      const text = detail()?.textContent ?? '';
      expect(text).toContain('—');
      expect(text).not.toMatch(/null|undefined/);
    });

    it('[Đóng] ở chế độ xem đóng hộp ngay, không hỏi "rời khỏi biểu mẫu" (CH-AC-02.8), danh sách không tải lại', async () => {
      await dung([P.read, P.update]);
      viewBtn(0).click();
      await cho(() => detail() !== null);

      footerBtn('chung.dong')?.click();
      await cho(() => detail() === null);

      expect(document.body.textContent).not.toContain('chung.roiBieuMau.tieuDe');
      expect(service.list).toHaveBeenCalledTimes(1);
    });

    it('Xem → Sửa → [Huỷ] khi chưa đổi gì: đóng HẲN về lưới, không quay lại chế độ xem (CH-AC-02.10)', async () => {
      await dung([P.read, P.update]);
      viewBtn(0).click();
      await cho(() => detail() !== null);
      footerBtn('trungTam.chiTiet.sua')?.click();
      await cho(() => formEl() !== null);

      footerBtn('chung.huy')?.click();
      await cho(() => formEl() === null);

      expect(detail()).toBeNull();
    });

    it('Xem → Sửa → đổi ô → [Huỷ] → chọn "Rời khỏi": đóng hẳn về lưới, không lưu, không quay lại chế độ xem', async () => {
      await dung([P.read, P.update]);
      viewBtn(0).click();
      await cho(() => detail() !== null);
      footerBtn('trungTam.chiTiet.sua')?.click();
      await cho(() => formEl() !== null);

      const ten = document.querySelector<HTMLInputElement>('#teacher-form-fullName');
      if (!ten) throw new Error('thiếu ô Họ tên');
      ten.value = 'Tên đã sửa';
      ten.dispatchEvent(new Event('input', { bubbles: true }));
      await ve();
      footerBtn('chung.huy')?.click();
      await cho(() => footerBtn('chung.roiBieuMau.roi') !== undefined);

      footerBtn('chung.roiBieuMau.roi')?.click();
      await cho(() => formEl() === null);

      expect(detail()).toBeNull();
    });

    it('nút Sửa của dòng (không qua hộp xem) mở thẳng form Sửa và KHÔNG gọi get()', async () => {
      await dung([P.read, P.update]);
      root()
        .querySelector<HTMLButtonElement>('button[aria-label="trungTam.teachers.row.editLabel"]')
        ?.click();
      await cho(() => formEl() !== null);

      expect(service.get).not.toHaveBeenCalled();
      expect(detail()).toBeNull();
    });
  });

  describe('nút Nhập chỉ khi có CẢ import và create (CH-AC-03.1, CH-AC-03.2, CH-BR-15)', () => {
    const importBtn = (): Element | null => root().querySelector('button[data-action="import"]');

    it('có import và create: có nút Nhập', async () => {
      await dung([P.read, P.import, P.create]);
      expect(importBtn()).not.toBeNull();
    });

    it('có create, không có import: không có nút Nhập', async () => {
      await dung([P.read, P.create]);
      expect(importBtn()).toBeNull();
    });

    it('có import, không có create: không có nút Nhập', async () => {
      await dung([P.read, P.import]);
      expect(importBtn()).toBeNull();
    });

    it('chỉ có read: không có nút Nhập', async () => {
      await dung(DOC_DOC);
      expect(importBtn()).toBeNull();
    });

    it('nguồn nhập được dựng một lần với bộ dịch của trang (importSource nhận translate)', async () => {
      await dung([P.read, P.import, P.create]);
      expect(service.importSource).toHaveBeenCalledTimes(1);
      expect(service.importSource.mock.calls[0][0]).toBeDefined();
    });
  });
});
