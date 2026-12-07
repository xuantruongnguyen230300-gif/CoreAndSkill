import { Component, output, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { TrangChuPage } from '../../../../../platform/trang-chu/pages/trang-chu/trang-chu.page';
import type { HouseholdScope } from '../../../shared/models/household-scope.model';
import {
  type HouseholdScopeStatus,
  HouseholdScopeStore,
} from '../../../shared/state/household-scope.store';
import { HomeDashboardPage } from '../home-dashboard/home-dashboard.page';
import { HomeFarmerPage } from '../home-farmer/home-farmer.page';
import { NongNghiepHomePage } from './home.page';

@Component({ selector: 'app-trang-chu', template: 'TRANG-CHAO-CORE' })
class TrangChaoGia {}

@Component({ selector: 'app-nong-nghiep-home-dashboard', template: 'DASHBOARD-DON-VI' })
class DashboardGia {}

@Component({ selector: 'app-nong-nghiep-home-farmer', template: 'TRANG-NONG-HO' })
class NongHoGia {
  readonly unlinked = output<void>();
  static instance: NongHoGia | null = null;
  constructor() {
    NongHoGia.instance = this;
  }
}

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      nongNghiep: { trangChu: { title: 'Trang chủ', error: { block: 'Không tải được.' } } },
      chung: { thuLai: 'Thử lại' },
    });
  }
}

const SCOPE: HouseholdScope = {
  householdId: 'h1',
  householdCode: 'NH-0001',
  householdName: 'Nguyễn Thị Xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm lúa',
};

describe('NongNghiepHomePage — chọn trang Nông hộ, dashboard đơn vị hay trang chào của Core (TC-BR-06)', () => {
  const laVanHanh = signal(false);
  const nguoiDung = signal<{ id: string; workingTenant: boolean } | null>({
    id: 'u1',
    workingTenant: true,
  });
  const scope = signal<HouseholdScope | null>(null);
  const status = signal<HouseholdScopeStatus>('ready');
  let ensureLoaded: ReturnType<typeof vi.fn>;
  let reset: ReturnType<typeof vi.fn>;

  function dung() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
        { provide: AuthService, useValue: { laVanHanhHeThong: laVanHanh, nguoiDung } },
        { provide: HouseholdScopeStore, useValue: { scope, status, ensureLoaded, reset } },
      ],
    });
    // Ba trang con kéo biểu đồ, bảng, API — ở đây chỉ kiểm việc CHỌN, nên thay bằng phần tử giả cùng selector.
    TestBed.overrideComponent(NongNghiepHomePage, {
      remove: { imports: [HomeDashboardPage, HomeFarmerPage, TrangChuPage] },
      add: { imports: [DashboardGia, NongHoGia, TrangChaoGia] },
    });
    const fixture = TestBed.createComponent(NongNghiepHomePage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      root,
      dashboard: () => root.querySelector('app-nong-nghiep-home-dashboard'),
      nongHo: () => root.querySelector('app-nong-nghiep-home-farmer'),
      trangChao: () => root.querySelector('app-trang-chu'),
    };
  }

  beforeEach(() => {
    laVanHanh.set(false);
    nguoiDung.set({ id: 'u1', workingTenant: true });
    scope.set(null);
    status.set('ready');
    NongHoGia.instance = null;
    ensureLoaded = vi.fn().mockResolvedValue(undefined);
    reset = vi.fn();
  });

  it('người dùng của đơn vị, không liên kết nông hộ: dashboard của đơn vị (TC-AC-01.1)', () => {
    const { dashboard, nongHo, trangChao } = dung();
    expect(dashboard()).not.toBeNull();
    expect(nongHo()).toBeNull();
    expect(trangChao()).toBeNull();
  });

  it('tài khoản liên kết nông hộ: trang Nông hộ, KHÔNG dashboard đơn vị (TC-AC-01.3, CH-BR-13)', () => {
    scope.set(SCOPE);
    const { dashboard, nongHo } = dung();
    expect(nongHo()).not.toBeNull();
    expect(dashboard()).toBeNull();
  });

  it('tự nạp phạm vi nông hộ của phiên (trang chủ nằm ngoài tuyến /nong-nghiep nên resolver không chạy)', () => {
    dung();
    expect(ensureLoaded).toHaveBeenCalledTimes(1);
  });

  it('chưa biết phạm vi: chỉ một khung chờ, chưa dựng trang nào — tránh dựng dashboard rồi đổi sang trang Nông hộ', () => {
    status.set('loading');
    const { dashboard, nongHo, trangChao, root } = dung();
    expect(dashboard()).toBeNull();
    expect(nongHo()).toBeNull();
    expect(trangChao()).toBeNull();
    expect(root.querySelector('core-card[data-state="loading"]')).not.toBeNull();
  });

  it('không đọc được phạm vi: EmptyState lỗi kèm "Thử lại"; bấm thì đặt lại và nạp lại', () => {
    status.set('error');
    const { root } = dung();
    expect(root.querySelector('core-empty-state')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('core-empty-state button')!.click();
    expect(reset).toHaveBeenCalledTimes(1);
    expect(ensureLoaded).toHaveBeenCalledTimes(2);
  });

  it('tài khoản vận hành CHƯA vào đơn vị nào: trang chào của Core, không gọi phạm vi (ADR-0175 quyết định 3)', () => {
    laVanHanh.set(true);
    nguoiDung.set({ id: 'u1', workingTenant: false });
    const { dashboard, nongHo, trangChao } = dung();
    expect(trangChao()).not.toBeNull();
    expect(dashboard()).toBeNull();
    expect(nongHo()).toBeNull();
    expect(ensureLoaded).not.toHaveBeenCalled();
  });

  it('tài khoản vận hành ĐANG làm việc trong một đơn vị: dashboard của đơn vị đó', () => {
    laVanHanh.set(true);
    const { dashboard, trangChao } = dung();
    expect(dashboard()).not.toBeNull();
    expect(trangChao()).toBeNull();
  });

  it('liên kết bị gỡ giữa phiên (trang Nông hộ phát unlinked): coi như tài khoản thường, dashboard đơn vị (CH-BR-13)', () => {
    scope.set(SCOPE);
    const { fixture, dashboard, nongHo } = dung();
    expect(nongHo()).not.toBeNull();

    NongHoGia.instance!.unlinked.emit();
    fixture.detectChanges();

    expect(dashboard()).not.toBeNull();
    expect(nongHo()).toBeNull();
  });
});
