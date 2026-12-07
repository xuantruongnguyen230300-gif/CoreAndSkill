import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../../../../../core/auth/auth.service';
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import { HomeDashboardPage } from '../home-dashboard/home-dashboard.page';
import { TrungTamHomePage } from './home.page';

@Component({ selector: 'app-trang-chu', template: 'TRANG-CHAO-CORE' })
class TrangChaoGia {}

@Component({ selector: 'app-home-dashboard', template: 'TRANG-DOANH-THU' })
class DoanhThuGia {}

describe('TrungTamHomePage — chọn trang doanh thu hay trang chào của Core theo phiên (ADR-0175 quyết định 3)', () => {
  const laVanHanh = signal(false);
  const nguoiDung = signal<{ workingTenant: boolean } | null>({ workingTenant: false });

  function dung() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: AuthService, useValue: { laVanHanhHeThong: laVanHanh, nguoiDung } },
      ],
    });
    // Hai trang con thật kéo biểu đồ, bảng, API — ở đây chỉ kiểm việc CHỌN, nên thay bằng hai phần tử giả cùng selector.
    TestBed.overrideComponent(TrungTamHomePage, {
      remove: { imports: [HomeDashboardPage, TrangChuPage] },
      add: { imports: [DoanhThuGia, TrangChaoGia] },
    });
    const fixture = TestBed.createComponent(TrungTamHomePage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      doanhThu: () => root.querySelector('app-home-dashboard'),
      trangChao: () => root.querySelector('app-trang-chu'),
    };
  }

  beforeEach(() => {
    laVanHanh.set(false);
    nguoiDung.set({ workingTenant: false });
  });

  it('người dùng của đơn vị: trang doanh thu, không trang chào (TC-AC-07.9)', () => {
    const { doanhThu, trangChao } = dung();
    expect(doanhThu()).not.toBeNull();
    expect(trangChao()).toBeNull();
  });

  it('tài khoản vận hành CHƯA vào đơn vị nào: trang chào của Core, trang doanh thu không được dựng (TC-AC-07.10)', () => {
    laVanHanh.set(true);
    const { doanhThu, trangChao } = dung();
    expect(trangChao()).not.toBeNull();
    expect(doanhThu()).toBeNull();
  });

  it('tài khoản vận hành ĐANG làm việc trong một đơn vị: trang doanh thu của đơn vị đó', () => {
    laVanHanh.set(true);
    nguoiDung.set({ workingTenant: true });
    const { doanhThu, trangChao } = dung();
    expect(doanhThu()).not.toBeNull();
    expect(trangChao()).toBeNull();
  });

  it('phiên đổi giữa chừng (vào đơn vị trong cùng phiên trình duyệt): trang đổi theo, không giữ trang cũ', () => {
    laVanHanh.set(true);
    const { fixture, doanhThu, trangChao } = dung();
    expect(trangChao()).not.toBeNull();

    nguoiDung.set({ workingTenant: true });
    fixture.detectChanges();

    expect(doanhThu()).not.toBeNull();
    expect(trangChao()).toBeNull();
  });
});
