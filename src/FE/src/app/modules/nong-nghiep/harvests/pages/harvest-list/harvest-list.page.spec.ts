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
import type { Mock } from 'vitest';

import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { Harvest, HarvestMode } from '../../models/harvest.model';
import { HarvestsService } from '../../services/harvests.service';
import { HarvestListPage } from './harvest-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const harvest = (id: string, mode: HarvestMode): Harvest => ({
  mode,
  id,
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  roundNo: mode === 'plan' ? 1 : null,
  roundName: mode === 'plan' ? `Lần ${id}` : null,
  startDate: '2027-05-01',
  endDate: '2027-05-31',
  householdCount: 3,
  roundCount: 2,
  forecastQuantity: 1250,
  purchasedQuantity: 300,
  unit: 'kg',
  status: 'running',
});

/** Màn Thu hoạch dựng bằng DOM thật: chỉ service và phạm vi nông hộ là giả. Bản đầu chỉ xem. */
describe('HarvestListPage — spec màn 67, mục Danh sách thu hoạch', () => {
  let fixture: ComponentFixture<HarvestListPage>;
  let api: { list: Mock; get: Mock };
  const scoped = signal(false);

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(mode: HarvestMode): Promise<void> {
    api = {
      list: vi.fn().mockReturnValue(
        of({
          items: [harvest('A', mode)],
          page: 1,
          pageSize: 20,
          totalCount: 1,
        }),
      ),
      get: vi.fn().mockImplementation((_id: string, m: HarvestMode) =>
        of({
          ...harvest('A', m),
          households: [
            {
              householdId: 'h1',
              householdCode: 'NH-01',
              householdName: 'Hộ A',
              purchasedQuantity: 120.5,
              orderCount: 2,
            },
          ],
        }),
      ),
    };
    await TestBed.configureTestingModule({
      imports: [HarvestListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: HarvestsService, useValue: api },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped, scope: signal(null), householdActive: signal(true) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    if (mode === 'other') {
      await TestBed.inject(Router).navigate([], { queryParams: { mode: 'other' } });
    }
    fixture = TestBed.createComponent(HarvestListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Tía tô vụ xuân');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  beforeEach(() => scoped.set(false));

  it('mặc định chế độ theo kế hoạch: cột Lần thu hoạch, không cột Nhóm sản xuất; hai nút Segmented; không nút Thêm', async () => {
    await dung('plan');
    expect(root().querySelector('th[data-col="roundNo"]')).not.toBeNull();
    expect(root().querySelector('th[data-col="productionGroupName"]')).toBeNull();
    expect(root().querySelectorAll('core-segmented input[type="radio"]')).toHaveLength(2);
    expect(text()).toContain('Lần A');
    expect(text()).not.toContain('nongNghiep.harvests.action');
    const filters = (api.list.mock.calls[0]?.[0] as { filters?: Record<string, string> }).filters;
    expect(filters?.['mode']).toBeUndefined();
  });

  it('chế độ khác (URL mode=other): cột Nhóm sản xuất thay cột Lần thu hoạch; service nhận mode=other', async () => {
    await dung('other');
    expect(root().querySelector('th[data-col="productionGroupName"]')).not.toBeNull();
    expect(root().querySelector('th[data-col="roundNo"]')).toBeNull();
    const q = api.list.mock.calls.at(-1)?.[0] as { filters: Record<string, string> };
    expect(q.filters['mode']).toBe('other');
  });

  it('sản lượng dự báo và đã thu mua có đơn vị; nhãn trạng thái theo P2; MỘT nút `show` mỗi dòng, không Sửa, Xoá', async () => {
    await dung('plan');
    expect(text()).toMatch(/1[.,]250/);
    expect(text()).toContain('nongNghiep.harvests.status.inProgress');
    const buttons = Array.from(root().querySelectorAll('[aria-label^="nongNghiep.harvests.row."]'));
    expect(buttons).toHaveLength(1);
    expect(root().querySelector('[aria-label*="Sửa"], [aria-label*="Xoá"]')).toBeNull();
  });

  it('bấm Xem chi tiết: đọc chi tiết kèm mode rồi mở hộp có bảng Sản lượng theo nông hộ, chân chỉ có Đóng', async () => {
    await dung('plan');
    (root().querySelector('[aria-label^="nongNghiep.harvests.row."]') as HTMLElement).click();
    await ve();
    const hop = (): HTMLElement | null =>
      document.querySelector('.cdk-overlay-container [role="dialog"]');
    await vi.waitFor(() => expect(hop()?.querySelector('dl')).not.toBeNull());
    expect(hop()?.textContent).toContain('nongNghiep.harvests.detail.title');
    expect(hop()?.textContent).toContain('chung.dong');
    expect(api.get).toHaveBeenCalledWith('A', 'plan');
    expect(hop()?.textContent).toContain('nongNghiep.harvests.detail.byHouseholdTitle');
    expect(hop()?.textContent).toContain('Hộ A');
    expect(hop()?.textContent).toMatch(/120[.,]5/);
  });

  it('tài khoản liên kết nông hộ (cấp NHÓM): chip chỉ đọc, không cột Nhóm sản xuất ở chế độ khác', async () => {
    scoped.set(true);
    await dung('other');
    expect(text()).toContain('nongNghiep.chung.phamVi.nhomCuaToi');
    expect(root().querySelector('th[data-col="productionGroupName"]')).toBeNull();
  });
});
