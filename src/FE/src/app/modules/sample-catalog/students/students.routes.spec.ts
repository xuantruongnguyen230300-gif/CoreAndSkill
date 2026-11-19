import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  type CanActivateFn,
  type Route,
  Router,
  type RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../core/config/core-routes';
import { STUDENT_PERMISSION } from './models/student-permissions';
import { STUDENTS_ROUTES } from './students.routes';

/**
 * ADR-0159 quyết định 7, BR-36, AC-15.8, 15.9: tuyến gác bằng `permissionGuard` — thiếu `read` thì cả danh sách lẫn chi
 * tiết bị chặn theo cách Core chặn tuyến thiếu quyền (đưa tới trang Không có quyền); form Thêm, Sửa gác thêm khoá của
 * chính nó, nên gõ địa chỉ thẳng không mở được form mà nút đã ẩn.
 */
describe('STUDENTS_ROUTES — tuyến gác theo quyền', () => {
  let quyen: Set<string>;
  let router: Router;

  beforeEach(() => {
    quyen = new Set();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: { coQuyen: (ma: string) => quyen.has(ma) } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/trang-chu',
          },
        },
      ],
    });
    router = TestBed.inject(Router);
  });

  const goc = STUDENTS_ROUTES[0];
  const con = (path: string): Route => goc.children!.find((r) => r.path === path)!;

  /** Chạy mọi guard `canActivate` của tuyến theo thứ tự cha → con như Router; trả `true` hay UrlTree của lần chặn đầu. */
  function chay(...tuyen: Route[]): boolean | UrlTree {
    for (const t of tuyen) {
      for (const g of (t.canActivate ?? []) as CanActivateFn[]) {
        const kq = TestBed.runInInjectionContext(() =>
          g({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        ) as boolean | UrlTree;
        if (kq !== true) return kq;
      }
    }
    return true;
  }

  it('thiếu read: danh sách, chi tiết, form đều bị chặn, đưa tới trang Không có quyền (AC-15.9)', () => {
    quyen = new Set([STUDENT_PERMISSION.create, STUDENT_PERMISSION.update]);
    for (const path of ['', ':id', 'new', ':id/edit']) {
      const kq = chay(goc, con(path));
      expect(kq, path).toBeInstanceOf(UrlTree);
      expect(router.serializeUrl(kq as UrlTree), path).toBe('/khong-co-quyen');
    }
  });

  it('có read: danh sách và chi tiết mở được', () => {
    quyen = new Set([STUDENT_PERMISSION.read]);
    expect(chay(goc, con(''))).toBe(true);
    expect(chay(goc, con(':id'))).toBe(true);
  });

  it('form Thêm cần thêm create; form Sửa cần thêm update — chỉ có read thì bị chặn', () => {
    quyen = new Set([STUDENT_PERMISSION.read]);
    expect(chay(goc, con('new'))).toBeInstanceOf(UrlTree);
    expect(chay(goc, con(':id/edit'))).toBeInstanceOf(UrlTree);

    quyen = new Set([STUDENT_PERMISSION.read, STUDENT_PERMISSION.create]);
    expect(chay(goc, con('new'))).toBe(true);
    expect(chay(goc, con(':id/edit'))).toBeInstanceOf(UrlTree);

    quyen = new Set([STUDENT_PERMISSION.read, STUDENT_PERMISSION.update]);
    expect(chay(goc, con(':id/edit'))).toBe(true);
    expect(chay(goc, con('new'))).toBeInstanceOf(UrlTree);
  });
});
