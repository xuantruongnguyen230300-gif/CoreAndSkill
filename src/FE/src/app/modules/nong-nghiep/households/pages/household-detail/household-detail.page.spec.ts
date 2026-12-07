import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { PlotsService } from '../../../plots/services/plots.service';
import type { ProductionGroup } from '../../../production-groups/models/production-group.model';
import { ProductionGroupsService } from '../../../production-groups/services/production-groups.service';
import type { HouseholdScope } from '../../../shared/models/household-scope.model';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import { HOUSEHOLD_ERROR, type Household } from '../../models/household.model';
import { HouseholdAssessmentsService } from '../../services/household-assessments.service';
import { HouseholdsService } from '../../services/households.service';
import { HouseholdDetailPage } from './household-detail.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const H: Household = {
  id: 'h1',
  code: 'NH-0001',
  name: 'Nguyễn Thị Xuân',
  phone: '0912345678',
  email: null,
  gender: 'female',
  dateOfBirth: null,
  idNumber: null,
  idIssuePlace: null,
  idIssueDate: null,
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau',
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '28165',
    wardName: 'Xã Phước Lý',
    detail: 'Ấp Trong',
    inCatalog: true,
  },
  account: { userId: 'u1', userName: 'xuan.nt', fullName: 'Nguyễn Thị Xuân' },
  status: 'active',
  plotCount: 1,
  totalAreaHa: 1.9,
  productionCapacity: 15,
  version: 'v1',
};
const G = {
  id: 'g1',
  name: 'Nhóm SX Rau',
  cropSpeciesName: 'Tía tô',
  standard: 'VIETGAP',
  isPublic: true,
  address: H.address,
} as unknown as ProductionGroup;

const MINE: HouseholdScope = {
  householdId: 'h1',
  householdCode: 'NH-0001',
  householdName: 'Nguyễn Thị Xuân',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm SX Rau',
};

const p = (
  r: Parameters<typeof nongNghiepPermission>[0],
  a: Parameters<typeof nongNghiepPermission>[1],
): string => nongNghiepPermission(r, a);
const ALL = [
  p('households', 'read'),
  p('households', 'update'),
  p('households', 'delete'),
  p('production-groups', 'read'),
  p('plots', 'read'),
  p('plots', 'create'),
];

function notFound(): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: HOUSEHOLD_ERROR.notFound,
      type: 'NotFound',
      message: 'nf',
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 404);
}

/** Chi tiết nông hộ dựng bằng DOM thật, cả chế độ thường lẫn "Hồ sơ nông hộ của tôi" (spec màn 50, 51). */
describe('HouseholdDetailPage — chi tiết nông hộ và hồ sơ của tôi', () => {
  let fixture: ComponentFixture<HouseholdDetailPage>;
  const scope = signal<HouseholdScope | null>(null);
  const get = vi.fn();
  const assessmentsList = vi.fn();

  async function dung(quyen: readonly string[]): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [HouseholdDetailPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'h1' }),
              queryParamMap: convertToParamMap({}),
            },
            queryParamMap: of(convertToParamMap({})),
          },
        },
        { provide: HouseholdsService, useValue: { get } },
        { provide: ProductionGroupsService, useValue: { get: () => of(G) } },
        {
          provide: PlotsService,
          useValue: { list: () => of({ items: [], page: 1, pageSize: 20, totalCount: 0 }) },
        },
        { provide: HouseholdAssessmentsService, useValue: { list: assessmentsList } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        { provide: HouseholdScopeStore, useValue: { scope, scoped: signal(scope() !== null) } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HouseholdDetailPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(text().length).toBeGreaterThan(0);
      expect(root().querySelector('core-object-page, core-empty-state')).not.toBeNull();
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const hasButtonLabelled = (label: string): boolean =>
    root().querySelector(`[aria-label="${label}"]`) !== null;

  beforeEach(() => {
    scope.set(null);
    get.mockReset();
    get.mockReturnValue(of(H));
    assessmentsList.mockReset();
    assessmentsList.mockReturnValue(of({ items: [], page: 1, pageSize: 20, totalCount: 0 }));
  });

  it('section "Các lần đánh giá": thiếu quyền Xem kết quả đánh giá thì KHÔNG vẽ và KHÔNG gọi API (spec màn 50, DG-AC-03.2)', async () => {
    await dung(ALL);
    expect(text()).not.toContain('nongNghiep.households.detail.section.assessments');
    expect(root().querySelector('app-household-assessments')).toBeNull();
    expect(assessmentsList).not.toHaveBeenCalled();
  });

  it('section "Các lần đánh giá": có quyền thì đứng SAU section Vườn và gọi danh sách phiếu của đúng hộ', async () => {
    await dung([...ALL, p('control-assessments', 'read')]);
    expect(text()).toContain('nongNghiep.households.detail.section.assessments');
    expect(root().querySelector('app-household-assessments')).not.toBeNull();
    expect(assessmentsList).toHaveBeenCalledWith('h1', 1, 20);
    const iPlots = text().indexOf('nongNghiep.households.detail.section.plots');
    const iAssess = text().indexOf('nongNghiep.households.detail.section.assessments');
    expect(iAssess).toBeGreaterThan(iPlots);
  });

  it('chế độ thường: tên làm tiêu đề, đường dẫn về danh sách, phần Tài khoản đăng nhập, menu `…`, không phần "của tôi"', async () => {
    await dung(ALL);
    expect(text()).toContain('Nguyễn Thị Xuân');
    expect(root().querySelector('nav a[href="/nong-nghiep/households"]')).not.toBeNull();
    expect(text()).toContain('xuan.nt — Nguyễn Thị Xuân');
    expect(text()).toContain('nongNghiep.households.detail.section.account');
    expect(text()).not.toContain('nongNghiep.households.mine.section.group');
    expect(hasButtonLabelled('nongNghiep.households.row.more')).toBe(true);
    // Thêm vườn không ở chi tiết nông hộ thường (spec màn 50).
    expect(text()).not.toContain('nongNghiep.plots.action.add');
  });

  it('hồ sơ của tôi: tiêu đề riêng, không đường dẫn, không phần Tài khoản, không menu `…`, có Nhóm của tôi và Thêm vườn', async () => {
    scope.set(MINE);
    await dung(ALL);
    expect(text()).toContain('nongNghiep.households.mine.title');
    expect(root().querySelector('a[href="/nong-nghiep/households"]')).toBeNull();
    expect(text()).not.toContain('nongNghiep.households.detail.section.account');
    expect(text()).toContain('nongNghiep.households.mine.section.group');
    expect(text()).toContain('nongNghiep.households.mine.section.plots');
    expect(hasButtonLabelled('nongNghiep.households.row.more')).toBe(false);
    expect(text()).toContain('nongNghiep.plots.action.add');
    expect(text()).toContain('nongNghiep.households.mine.action.edit');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(text()).toContain('nongNghiep.productionGroups.standard.VIETGAP');
    });
  });

  it('hồ sơ của tôi khi hộ Ngừng hoạt động: dải cảnh báo warning đứng trên PageHeader', async () => {
    scope.set(MINE);
    get.mockReturnValue(of({ ...H, status: 'inactive' }));
    await dung(ALL);
    expect(text()).toContain('nongNghiep.households.mine.inactiveNotice');
  });

  it('hồ sơ của tôi: hộ đã bị loại khỏi nhóm thì phần nhóm là chữ "Chưa thuộc nhóm nào" (NH-AC-05.11)', async () => {
    scope.set(MINE);
    get.mockReturnValue(of({ ...H, productionGroupId: null, productionGroupName: null }));
    await dung(ALL);
    expect(text()).toContain('nongNghiep.households.mine.noGroup');
  });

  it('người liên kết mở bản ghi của hộ khác (404): "không còn tồn tại" kèm nút về hồ sơ của mình, không nói thiếu quyền (CH-TB-11)', async () => {
    scope.set({ ...MINE, householdId: 'h9' });
    get.mockReturnValue(throwError(() => notFound()));
    await dung(ALL);
    expect(text()).toContain('nongNghiep.chung.phamVi.khongTonTai');
    const back = Array.from(root().querySelectorAll('a')).find((a) =>
      (a.textContent ?? '').includes('nongNghiep.chung.phamVi.veHoSo'),
    );
    expect(back?.getAttribute('href')).toBe('/nong-nghiep/households/h9');
  });
});
