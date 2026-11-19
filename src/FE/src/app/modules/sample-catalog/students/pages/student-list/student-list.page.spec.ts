import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import type { PageQuery } from '../../../../../core/http/paged.model';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ListViewsService } from '../../../../../core/list/list-views.service';
import { ToastService } from '../../../../../core/toast/toast.service';
import type { ToolbarActionEvent } from '../../../../../shared/components/toolbar/public-api';
import type { UiMenuItem } from '../../../../../shared/components/menu-list/ui-menu-item';
import { matchStudents, pageOf } from '../../in-memory/student-query';
import { seedStudents } from '../../in-memory/student-seed';
import type { Student } from '../../models/student.model';
import { STUDENT_PERMISSION } from '../../models/student-permissions';
import { StudentsService } from '../../services/students.service';
import { StudentFilterStore } from '../../state/student-filter.store';
import { StudentListPage } from './student-list.page';

/** Bề mặt protected mà spec chạm — thao tác của `Toolbar` và menu dòng đi qua đúng các hàm trang nối vào lưới. */
interface PageApi {
  list: { totalCount(): number; rows(): readonly Student[]; setPaging(c: { page: number }): void };
  selection: { (): ReadonlyMap<string, unknown>; set(v: ReadonlyMap<string, unknown>): void };
  onToolbar(e: ToolbarActionEvent): void;
  rowMenu(): UiMenuItem[];
  toolbarConfig(): {
    import?: { id: string; labelKey: string; hidden?: boolean };
    export?: { formats?: readonly { id: string }[]; hidden?: boolean };
    bulk?: readonly { id: string; hidden?: boolean }[];
    primary?: { id: string; hidden?: boolean };
  };
}

const ALL = seedStudents();

describe('StudentListPage — danh sách học sinh (spec màn M-01)', () => {
  let fixture: ComponentFixture<StudentListPage>;
  let page: PageApi;
  let router: Router;
  let service: Mocked<Pick<StudentsService, 'list' | 'export' | 'deleteMany'>>;
  let toast: { thanhCong: ReturnType<typeof vi.fn>; thongTin: ReturnType<typeof vi.fn> };
  /** Khoá của người xem — mặc định đủ sáu khoá (AC-15.1); ca thiếu khoá dựng lại màn với tập khác. */
  let quyen: Set<string>;

  const settle = async (): Promise<void> => {
    for (let i = 0; i < 4; i++) {
      await new Promise((r) => setTimeout(r));
      await fixture.whenStable();
    }
  };
  const lastQuery = (): PageQuery => service.list.mock.calls.at(-1)?.[0] as PageQuery;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    quyen = new Set(Object.values(STUDENT_PERMISSION));
    service = {
      list: vi.fn((q: PageQuery) => of(pageOf(matchStudents(ALL, q), q))),
      export: vi.fn(),
      deleteMany: vi.fn(),
    };
    toast = { thanhCong: vi.fn(), thongTin: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [StudentListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService(),
        // `NhapTepService` hiện lỗi thao tác qua `HienLoiThaoTac` → cổng BEN_HIEN_LOI (ADR-0142); spec ghi lại, không mở hộp.
        provideBenHienLoiGhiLai(),
        { provide: StudentsService, useValue: service },
        { provide: AuthService, useValue: { coQuyen: (ma: string) => quyen.has(ma) } },
        { provide: ToastService, useValue: toast },
        {
          provide: ListViewsService,
          useValue: { load: () => of(null), save: () => of(undefined) },
        },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    fixture = TestBed.createComponent(StudentListPage);
    page = fixture.componentInstance as unknown as PageApi;
    fixture.detectChanges();
    await settle();
  });

  it('mở màn: một lần tải trang 1 cỡ 20; 20 dòng HS0001 … HS0020, tổng 200; không dải dữ liệu mẫu; ba cột ẩn mặc định (AC-01.1, 01.2, 01.11)', () => {
    expect(service.list).toHaveBeenCalledTimes(1);
    expect(lastQuery()).toEqual(expect.objectContaining({ page: 1, pageSize: 20 }));
    expect(page.list.totalCount()).toBe(200);
    const codes = [...el().querySelectorAll<HTMLAnchorElement>('tbody a[href]')].map((a) =>
      a.textContent?.trim(),
    );
    expect(codes.length).toBe(20);
    expect(codes[0]).toBe('HS0001');
    expect(codes[19]).toBe('HS0020');
    // Không còn dải thông báo dữ liệu mẫu (người dùng bỏ cho gọn).
    expect(el().querySelector('core-alert')).toBeNull();
    const headers = [...el().querySelectorAll('thead th')].map((th) => th.textContent ?? '');
    expect(headers.some((h) => h.includes('sampleCatalog.students.column.phone'))).toBe(false);
    expect(headers.some((h) => h.includes('sampleCatalog.students.column.enrollmentDate'))).toBe(
      true,
    );
  });

  it('lọc qua panel: tiêu chí lên URL, service nhận đúng bộ lọc, về trang 1 (AC-03.2, BR-19)', async () => {
    page.list.setPaging({ page: 3 });
    await settle();
    const filter = fixture.debugElement.injector.get(StudentFilterStore);
    filter.open();
    filter.toggle('grade', '9', true);
    filter.filters.apply();
    await settle();
    expect(router.parseUrl(router.url).queryParams).toEqual({ grade: '9' });
    expect(lastQuery()).toEqual(expect.objectContaining({ page: 1, filters: { grade: '9' } }));
    expect(page.list.totalCount()).toBe(30);
  });

  it('phân trang: trang 2 bắt đầu từ HS0021 (BR-19)', async () => {
    page.list.setPaging({ page: 2 });
    await settle();
    expect(lastQuery().page).toBe(2);
    expect(page.list.rows()[0].code).toBe('HS0021');
  });

  it('hàng loạt Xoá trên các dòng đã chọn: gọi service đúng khoá, bỏ chọn, tải lại giữ trang (AC-07.3, BR-20)', async () => {
    service.deleteMany.mockReturnValue(of(['st-0001', 'st-0002']));
    page.selection.set(
      new Map([
        ['st-0001', null],
        ['st-0002', null],
      ]),
    );
    const calls = service.list.mock.calls.length;
    page.onToolbar({ id: 'delete', scope: { kind: 'keys', keys: ['st-0001', 'st-0002'] } });
    await settle();
    expect(service.deleteMany).toHaveBeenCalledWith(['st-0001', 'st-0002']);
    expect(page.selection().size).toBe(0);
    expect(service.list.mock.calls.length).toBe(calls + 1);
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.delete.done');
  });

  it('phạm vi "tất cả kết quả" không chạy hàng loạt (BR-20)', () => {
    page.onToolbar({ id: 'delete', scope: { kind: 'all-results' } });
    expect(service.deleteMany).not.toHaveBeenCalled();
  });

  it('Xuất N theo dòng đã chọn: service nhận khoá, truy vấn đang xem và định dạng đã chọn; tệp tải về; lựa chọn giữ nguyên (AC-12.2, 12.8)', async () => {
    const res = new HttpResponse({
      body: new Blob(['x']),
      headers: new HttpHeaders({
        'Content-Disposition': 'attachment; filename="hoc-sinh-20261117.csv"',
      }),
    });
    service.export.mockReturnValue(of(res));
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:gia');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    page.selection.set(new Map([['st-0003', null]]));
    page.onToolbar({ id: 'export', format: 'xlsx', scope: { kind: 'keys', keys: ['st-0003'] } });
    await settle();
    expect(service.export).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
      ['st-0003'],
      'xlsx',
    );
    expect(createUrl).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(toast.thanhCong).toHaveBeenCalledWith('sampleCatalog.students.export.success');
    expect(page.selection().size).toBe(1);
  });

  it('Toolbar: nút Nhập khai với nhãn chung của Core; Xuất khai ba định dạng csv, xlsx, xls theo thứ tự (US-12, US-14)', () => {
    expect(page.toolbarConfig().import).toEqual({
      id: 'nhap',
      labelKey: 'chung.thanhCongCu.nhap',
      hidden: false,
    });
    expect(page.toolbarConfig().export?.formats?.map((f) => f.id)).toEqual(['csv', 'xlsx', 'xls']);
  });

  it('menu dòng: đúng ba mục Xem chi tiết, Sửa…, Xoá; Xoá dồn cuối, nguy hiểm (AC-10.1)', () => {
    expect(page.rowMenu().map((m) => m.key)).toEqual(['view', 'edit', 'delete']);
    expect(page.rowMenu().at(-1)?.danger).toBe(true);
  });

  // ADR-0159 quyết định 7, BR-36, US-15: sáu khoá gác nút; thiếu khoá thì ẨN (không vô hiệu hoá).
  describe('gác theo sáu khoá sample-catalog.students.* (AC-15.1 … 15.7)', () => {
    const P = STUDENT_PERMISSION;

    async function dungVoi(
      ...khoa: readonly string[]
    ): Promise<{ page: PageApi; root: HTMLElement }> {
      quyen = new Set(khoa);
      const f = TestBed.createComponent(StudentListPage);
      f.detectChanges();
      for (let i = 0; i < 4; i++) {
        await new Promise((r) => setTimeout(r));
        await f.whenStable();
      }
      return {
        page: f.componentInstance as unknown as PageApi,
        root: f.nativeElement as HTMLElement,
      };
    }

    it('đủ sáu khoá: mọi nút hiện; menu dòng Xem chi tiết, Sửa…, Xoá; có cột chọn (AC-15.1)', async () => {
      const { page: p, root } = await dungVoi(...Object.values(P));
      const c = p.toolbarConfig();
      expect([c.primary?.hidden, c.import?.hidden, c.export?.hidden, c.bulk?.[0].hidden]).toEqual([
        false,
        false,
        false,
        false,
      ]);
      expect(p.rowMenu().map((m) => m.key)).toEqual(['view', 'edit', 'delete']);
      expect(root.querySelector('thead th.o-chon')).not.toBeNull();
    });

    it('chỉ có read: ẩn Thêm, Nhập, Xuất, Xoá hàng loạt; menu dòng chỉ còn Xem chi tiết; KHÔNG cột chọn (AC-15.2)', async () => {
      const { page: p, root } = await dungVoi(P.read);
      const c = p.toolbarConfig();
      expect([c.primary?.hidden, c.import?.hidden, c.export?.hidden, c.bulk?.[0].hidden]).toEqual([
        true,
        true,
        true,
        true,
      ]);
      expect(p.rowMenu().map((m) => m.key)).toEqual(['view']);
      expect(root.querySelector('thead th.o-chon')).toBeNull();
      // Tìm, lọc, chế độ xem vẫn dùng được: chỉ cần read.
      expect(root.querySelector('core-toolbar core-search')).not.toBeNull();
    });

    it('thiếu create: ẩn Thêm (Toolbar và trạng thái rỗng); Sửa…, Xoá, Xuất, Nhập còn (AC-15.3)', async () => {
      const { page: p } = await dungVoi(P.read, P.update, P.delete, P.export, P.import);
      const c = p.toolbarConfig();
      expect(c.primary?.hidden).toBe(true);
      expect([c.import?.hidden, c.export?.hidden, c.bulk?.[0].hidden]).toEqual([
        false,
        false,
        false,
      ]);
      expect(p.rowMenu().map((m) => m.key)).toEqual(['view', 'edit', 'delete']);
    });

    it('thiếu update: menu dòng không có Sửa…; Xoá còn (AC-15.4)', async () => {
      const { page: p } = await dungVoi(P.read, P.create, P.delete, P.export, P.import);
      expect(p.rowMenu().map((m) => m.key)).toEqual(['view', 'delete']);
    });

    it('thiếu delete: menu dòng và Xoá hàng loạt ẩn; còn export thì VẪN có cột chọn để Xuất N (AC-15.5)', async () => {
      const { page: p, root } = await dungVoi(P.read, P.create, P.update, P.export, P.import);
      expect(p.rowMenu().map((m) => m.key)).toEqual(['view', 'edit']);
      expect(p.toolbarConfig().bulk?.[0].hidden).toBe(true);
      expect(root.querySelector('thead th.o-chon')).not.toBeNull();
    });

    it('thiếu export: ẩn Xuất; còn delete thì VẪN có cột chọn cho Xoá hàng loạt (AC-15.6)', async () => {
      const { page: p, root } = await dungVoi(P.read, P.create, P.update, P.delete, P.import);
      expect(p.toolbarConfig().export?.hidden).toBe(true);
      expect(p.toolbarConfig().bulk?.[0].hidden).toBe(false);
      expect(root.querySelector('thead th.o-chon')).not.toBeNull();
    });

    it('thiếu import: ẩn Nhập; Thêm, Xuất còn (AC-15.7)', async () => {
      const { page: p } = await dungVoi(P.read, P.create, P.update, P.delete, P.export);
      expect(p.toolbarConfig().import?.hidden).toBe(true);
      expect([p.toolbarConfig().primary?.hidden, p.toolbarConfig().export?.hidden]).toEqual([
        false,
        false,
      ]);
    });
  });

  it('tìm không ra: trạng thái rỗng có lọc, nút xoá tìm kiếm và bộ lọc đưa về mặc định (AC-02.9, TB-21)', async () => {
    await router.navigateByUrl('/?searchText=zzzz');
    await settle();
    const empty = el().querySelector('core-empty-state');
    expect(empty?.textContent).toContain('sampleCatalog.students.noResults.title');
    empty?.querySelector<HTMLButtonElement>('button')?.click();
    await settle();
    expect(router.parseUrl(router.url).queryParams).toEqual({});
    expect(page.list.totalCount()).toBe(200);
  });
});
