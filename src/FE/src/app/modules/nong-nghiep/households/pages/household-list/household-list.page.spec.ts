import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import type { HouseholdScope } from '../../../shared/models/household-scope.model';
import { catalogPermissions } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { Household } from '../../models/household.model';
import { HouseholdsService } from '../../services/households.service';
import { HouseholdListPage } from './household-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const MINE: HouseholdScope = {
  householdId: 'h9',
  householdCode: 'NH-9',
  householdName: 'Nguyễn Thị Xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau',
};

const HO: Household = {
  id: 'h1',
  code: 'NH-0001',
  name: 'Lê Văn Lý',
  phone: null,
  email: null,
  gender: null,
  dateOfBirth: null,
  idNumber: null,
  idIssuePlace: null,
  idIssueDate: null,
  productionGroupId: null,
  productionGroupName: null,
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: null,
    inCatalog: true,
  },
  account: null,
  status: 'active',
  plotCount: 0,
  totalAreaHa: 0,
  productionCapacity: null,
  version: 'v',
};

const P = catalogPermissions('households');

/** Màn Nông hộ ở menu: tài khoản liên kết thì chuyển hướng tới hồ sơ của mình (spec màn 51). */
describe('HouseholdListPage — chuyển hướng hồ sơ của tôi (spec màn 51) và danh sách (spec màn 50)', () => {
  let fixture: ComponentFixture<HouseholdListPage>;
  let navigate: ReturnType<typeof vi.spyOn>;
  const scope = signal<HouseholdScope | null>(null);
  const list = vi.fn();

  async function dung(quyen: readonly string[]): Promise<void> {
    list.mockReturnValue(of({ items: [HO], page: 1, pageSize: 20, totalCount: 1 }));
    await TestBed.configureTestingModule({
      imports: [HouseholdListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: HouseholdsService, useValue: { list } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scope, scoped: signal(scope() !== null) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(HouseholdListPage);
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  const text = (): string => (fixture.nativeElement as HTMLElement).textContent ?? '';

  beforeEach(() => {
    scope.set(null);
    list.mockReset();
  });

  it('tài khoản liên kết nông hộ: chuyển hướng replaceUrl sang chi tiết của hộ mình, KHÔNG tải danh sách, vùng nội dung giữ chỗ', async () => {
    scope.set(MINE);
    await dung([P.read]);
    expect(navigate).toHaveBeenCalledWith(['/nong-nghiep/households', 'h9'], { replaceUrl: true });
    expect(list).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).querySelector('core-skeleton')).not.toBeNull();
    expect(text()).not.toContain('nongNghiep.households.title');
  });

  it('người không liên kết: không chuyển hướng, thấy tiêu đề và lưới; hộ chưa có nhóm hiện "—" ở cột Nhóm', async () => {
    await dung([P.read]);
    expect(navigate).not.toHaveBeenCalled();
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      expect(text()).toContain('NH-0001');
    });
    expect(text()).toContain('nongNghiep.households.title');
    expect(text()).toContain('—');
  });
});
