import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { HouseholdScopeStore } from '../../../shared/state/household-scope.store';
import type { DiseaseDiary, RequisitionStatus } from '../../models/disease-diary.model';
import { DiseaseDiariesService } from '../../services/disease-diaries.service';
import { DiseaseDiaryListPage } from './disease-diary-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const diary = (id: string, status: RequisitionStatus): DiseaseDiary => ({
  id,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  householdId: 'h1',
  householdName: 'Nguyễn Văn A',
  plotId: 'p1',
  plotName: 'Vườn 1',
  diseaseId: 'x1',
  diseaseName: `Bệnh ${id}`,
  recordedDate: '2026-04-08',
  description: null,
  requisitionStatus: status,
  requisitionRequestedBy: null,
  requisitionRequestedAt: null,
  createdAt: null,
  createdBy: null,
  regulation: null,
});

const READ = nongNghiepPermission('disease-diaries', 'read');
const CREATE = nongNghiepPermission('disease-diaries', 'create');

/** Màn Nhật ký dựng bằng DOM thật: chỉ service, quyền và phạm vi nông hộ là giả. */
describe('DiseaseDiaryListPage — spec màn 58, mục Danh sách nhật ký', () => {
  let fixture: ComponentFixture<DiseaseDiaryListPage>;
  let api: { list: Mock; get: Mock };
  const scoped = signal(false);
  const inactive = signal(true);
  const rows = [
    diary('A', 'none'),
    diary('B', 'pending'),
    diary('C', 'approved'),
    diary('D', 'rejected'),
  ];

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[]): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: rows, page: 1, pageSize: 20, totalCount: rows.length })),
      get: vi.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [DiseaseDiaryListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: DiseaseDiariesService, useValue: api },
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped, scope: signal(null), householdActive: inactive },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DiseaseDiaryListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Bệnh A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => {
    scoped.set(false);
    inactive.set(true);
  });

  it('lưới: sắp xếp mặc định Thời gian ghi nhận giảm dần; nhãn yêu cầu cấp phát theo C3; mỗi dòng một nút `show`; không Sửa, không Xoá', async () => {
    await dung([READ]);
    expect(root().querySelector('th[data-col="recordedDate"]')?.getAttribute('aria-sort')).toBe(
      'descending',
    );
    for (const s of ['none', 'pending', 'approved', 'rejected']) {
      expect(text()).toContain(`nongNghiep.diseaseDiaries.requisition.${s}`);
    }
    expect(text()).toContain('08/04/2026');
    expect(labels('nongNghiep.diseaseDiaries.row.viewLabel')).toHaveLength(4);
    expect(text()).not.toContain('nongNghiep.chung.hanhDong.xoa');
    expect(text()).not.toContain('nongNghiep.chung.hanhDong.sua');
  });

  it('nút yêu cầu cấp phát chỉ ở Không yêu cầu và Từ chối, và chỉ khi có quyền', async () => {
    await dung([READ]);
    expect(labels('nongNghiep.diseaseDiaries.row.request')).toEqual([]);
    TestBed.resetTestingModule();
    await dung([READ, CREATE]);
    expect(labels('nongNghiep.diseaseDiaries.row.request')).toHaveLength(2);
  });

  it('có quyền Ghi nhật ký: nút chính ở Toolbar; chỉ Xem thì không', async () => {
    await dung([READ]);
    expect(text()).not.toContain('nongNghiep.diseaseDiaries.action.add');
    TestBed.resetTestingModule();
    await dung([READ, CREATE]);
    expect(text()).toContain('nongNghiep.diseaseDiaries.action.add');
  });

  it('tài khoản liên kết nông hộ: chip chỉ đọc, không cột Tên nông hộ', async () => {
    scoped.set(true);
    await dung([READ, CREATE]);
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
    expect(root().querySelector('th[data-col="household"]')).toBeNull();
  });

  it('hộ Ngừng hoạt động: dải cảnh báo, không nút "Ghi nhật ký…" nhưng vẫn xem được', async () => {
    scoped.set(true);
    inactive.set(false);
    await dung([READ, CREATE]);
    expect(text()).toContain('nongNghiep.households.mine.inactiveNotice');
    expect(text()).not.toContain('nongNghiep.diseaseDiaries.action.add');
    expect(labels('nongNghiep.diseaseDiaries.row.viewLabel')).toHaveLength(4);
  });
});
