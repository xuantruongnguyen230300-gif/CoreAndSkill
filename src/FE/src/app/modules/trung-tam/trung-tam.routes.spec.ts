import { Routes } from '@angular/router';

import { TRUNG_TAM_ROUTES } from './trung-tam.routes';

/** Bảy tài nguyên của module, đúng đoạn URL của ba spec màn `Design/Screens/40…42` (ADR-0167 quyết định 7). */
const TAI_NGUYEN = [
  'students',
  'teachers',
  'subjects',
  'classes',
  'enrollments',
  'attendance',
  'receivables',
] as const;

describe('TRUNG_TAM_ROUTES — khung tuyến bảy tài nguyên', () => {
  it('khai đúng bảy đoạn URL tiếng Anh theo thứ tự menu, rồi địa chỉ cũ của Báo cáo nhanh', () => {
    expect(TRUNG_TAM_ROUTES.map((r) => r.path)).toEqual([...TAI_NGUYEN, 'reports']);
  });

  it('reports: địa chỉ cũ của màn Báo cáo nhanh chuyển hướng về /trang-chu — không trang lỗi, không guard (TC-AC-07.7)', () => {
    const tuyen = TRUNG_TAM_ROUTES.find((r) => r.path === 'reports')!;
    expect(tuyen.redirectTo).toBe('/trang-chu');
    expect(tuyen.pathMatch).toBe('full');
    expect(tuyen.canActivate).toBeUndefined();
    expect(tuyen.loadChildren).toBeUndefined();
  });

  // `classes` có bốn tuyến (danh sách, Thêm, chi tiết, Sửa) và `receivables` có hai (danh sách, chi tiết) — kiểm riêng ở dưới.
  for (const tn of TAI_NGUYEN.filter((t) => t !== 'classes' && t !== 'receivables')) {
    it(`${tn}: nạp chậm một tuyến gốc có tiêu đề và đúng một guard`, async () => {
      const tuyen = TRUNG_TAM_ROUTES.find((r) => r.path === tn)!;
      const con = await (tuyen.loadChildren as () => Promise<Routes>)();
      expect(con).toHaveLength(1);
      expect(con[0].path).toBe('');
      expect(con[0].title).toBe(`trungTam.${tn}.title`);
      expect(con[0].canActivate).toHaveLength(1);
    });
  }

  it('attendance: một tuyến có guard quyền và canDeactivate — chưa lưu điểm danh thì hỏi trước khi rời', async () => {
    const tuyen = TRUNG_TAM_ROUTES.find((r) => r.path === 'attendance')!;
    const con = await (tuyen.loadChildren as () => Promise<Routes>)();
    expect(con).toHaveLength(1);
    expect(con[0].canDeactivate).toHaveLength(1);
    expect(con[0].loadComponent).toBeTypeOf('function');
  });

  it('receivables: hai tuyến — danh sách và chi tiết `:id`, mỗi tuyến đúng một guard quyền, không canDeactivate (mọi ghi là hộp thoại)', async () => {
    const tuyen = TRUNG_TAM_ROUTES.find((r) => r.path === 'receivables')!;
    const con = await (tuyen.loadChildren as () => Promise<Routes>)();
    expect(con.map((r) => r.path)).toEqual(['', ':id']);
    expect(con.every((r) => (r.canActivate?.length ?? 0) === 1)).toBe(true);
    expect(con.every((r) => r.canDeactivate === undefined)).toBe(true);
    expect(con.map((r) => r.title)).toEqual([
      'trungTam.receivables.title',
      'trungTam.receivables.detail.title',
    ]);
    expect(con.every((r) => typeof r.loadComponent === 'function')).toBe(true);
  });

  it('classes: bốn tuyến — `new` đứng trước `:id`, hai tuyến form có canDeactivate, mọi tuyến có guard quyền', async () => {
    const tuyen = TRUNG_TAM_ROUTES.find((r) => r.path === 'classes')!;
    const con = await (tuyen.loadChildren as () => Promise<Routes>)();
    expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    expect(con.every((r) => (r.canActivate?.length ?? 0) === 1)).toBe(true);
    expect(con.map((r) => r.canDeactivate?.length ?? 0)).toEqual([0, 1, 0, 1]);
    expect(con[0].title).toBe('trungTam.classes.title');
  });
});
