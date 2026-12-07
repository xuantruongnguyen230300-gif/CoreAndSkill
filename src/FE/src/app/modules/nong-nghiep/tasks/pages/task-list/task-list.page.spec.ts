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
import type { Task, TaskDisplayStatus, TaskStatus, TaskSummary } from '../../models/task.model';
import { TasksService } from '../../services/tasks.service';
import { TaskListPage } from './task-list.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const task = (
  id: string,
  status: TaskStatus,
  extra: Partial<Task> & { display?: TaskDisplayStatus } = {},
): Task => ({
  id,
  seasonId: 's1',
  seasonName: 'Tía tô vụ xuân',
  seasonRunning: true,
  householdId: 'h1',
  householdName: 'Nguyễn Văn A',
  householdActive: true,
  plotId: 'p1',
  plotName: 'Vườn 1',
  plotAreaHa: 0.5,
  source: 'process',
  reason: null,
  name: `Việc ${id}`,
  instruction: null,
  isRequired: false,
  needsTechnicalCheck: false,
  needsApproval: true,
  plannedStartDate: '2027-03-05',
  plannedEndDate: '2027-03-07',
  actualDate: null,
  status,
  displayStatus: extra.display ?? status,
  reportNote: null,
  reportedBy: null,
  reportedAt: null,
  approvedBy: null,
  approvedAt: null,
  reworkReason: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v1',
  baseUnit: null,
  laborCostType: null,
  laborNorm: null,
  materials: [],
  ...extra,
});

const SUMMARY: TaskSummary = { all: 7, pending: 3, rework: 2, overdue: 5, done: 1 };

const READ = nongNghiepPermission('tasks', 'read');
const CREATE = nongNghiepPermission('tasks', 'create');
const UPDATE = nongNghiepPermission('tasks', 'update');
const REPORT = nongNghiepPermission('tasks', 'report');
const APPROVE = nongNghiepPermission('tasks', 'approve');

/** Màn Công việc dựng bằng DOM thật: lưới, dải lọc nhanh, hộp là mã thật; chỉ service, quyền và phạm vi nông hộ là giả. */
describe('TaskListPage — spec màn 57, mục Danh sách công việc', () => {
  let fixture: ComponentFixture<TaskListPage>;
  let api: { list: Mock; summary: Mock; get: Mock };
  const scoped = signal(false);
  const rows = [
    task('A', 'todo'),
    task('B', 'todo', { display: 'overdue' }),
    task('C', 'pending', { reportedBy: 'nguoi-khac' }),
    task('D', 'pendingExtra', { source: 'extra', reason: 'weather' }),
    task('E', 'rework', { reworkReason: 'Chưa đạt' }),
    task('F', 'done'),
    task('G', 'todo', { seasonRunning: false }),
    task('H', 'pending', { reportedBy: 'me' }),
  ];

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(quyen: readonly string[], trang: Task[] = rows): Promise<void> {
    api = {
      list: vi
        .fn()
        .mockReturnValue(of({ items: trang, page: 1, pageSize: 20, totalCount: trang.length })),
      summary: vi.fn().mockReturnValue(of(SUMMARY)),
      get: vi.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [TaskListPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        { provide: TasksService, useValue: api },
        {
          provide: AuthService,
          useValue: {
            coQuyen: (k: string) => quyen.includes(k),
            nguoiDung: () => ({ userName: 'me', fullName: 'Tôi' }),
          },
        },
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
    fixture = TestBed.createComponent(TaskListPage);
    await ve();
    await vi.waitFor(async () => {
      await ve();
      expect(text()).toContain('Việc A');
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const labels = (prefix: string): string[] =>
    Array.from(root().querySelectorAll(`[aria-label^="${prefix}"]`)).map(
      (b) => b.getAttribute('aria-label') ?? '',
    );

  beforeEach(() => scoped.set(false));

  it('mặc định nguồn "theo quy trình": gửi source=PROCESS, sắp theo ngày kết thúc dự kiến TĂNG dần; nhãn trạng thái theo C3', async () => {
    await dung([READ]);
    const q = api.list.mock.calls[0][0] as { filters: Record<string, string> };
    expect(q.filters['source']).toBe('PROCESS');
    expect(q.filters['status']).toBeUndefined();
    expect(root().querySelector('th[data-col="plannedEndDate"]')?.getAttribute('aria-sort')).toBe(
      'ascending',
    );
    for (const s of ['todo', 'pending', 'pendingExtra', 'rework', 'overdue', 'done']) {
      expect(text()).toContain(`nongNghiep.tasks.status.${s}`);
    }
    expect(text()).toContain('05/03/2027 – 07/03/2027');
  });

  it('dải lọc nhanh: Segmented hai nguồn và Tabs lọc với số do máy chủ tính; "Chờ duyệt" gộp hai loại ở một số', async () => {
    await dung([READ]);
    expect(root().querySelectorAll('core-segmented input[type="radio"]')).toHaveLength(2);
    const counts = Array.from(root().querySelectorAll('.core-tabs__count')).map((c) =>
      (c.textContent ?? '').trim(),
    );
    expect(counts).toEqual(['7', '3', '2', '5', '1']);
    expect(root().querySelectorAll('core-tabs [role="tab"]')).toHaveLength(5);
    expect(root().querySelector('core-tabs [role="tabpanel"]')).toBeNull();
  });

  it('đổi sang nguồn "công việc phát sinh" thì gọi lại với source=EXTRA', async () => {
    await dung([READ]);
    const extra = root().querySelector<HTMLInputElement>('core-segmented input[value="extra"]');
    extra?.click();
    await vi.waitFor(async () => {
      await ve();
      const last = api.list.mock.calls.at(-1)?.[0] as { filters: Record<string, string> };
      expect(last.filters['source']).toBe('EXTRA');
    });
  });

  it('chỉ có quyền Xem: không nút Thêm, không cột hành động', async () => {
    await dung([READ]);
    expect(text()).not.toContain('nongNghiep.tasks.action.add');
    expect(labels('nongNghiep.tasks.row.')).toEqual([]);
  });

  it('nút theo trạng thái: Báo hoàn thành ở Chưa thực hiện, Quá hạn, Làm lại (không ở mùa vụ đã đóng); Duyệt ở Chờ duyệt, Chờ duyệt phát sinh', async () => {
    await dung([READ, REPORT, APPROVE, UPDATE]);
    expect(labels('nongNghiep.tasks.row.reportLabel')).toHaveLength(3);
    // Việc H do chính người dùng báo: không Duyệt, không Yêu cầu làm lại (CV-AC-03.7); việc C, D thì được.
    expect(labels('nongNghiep.tasks.row.approveLabel')).toHaveLength(2);
    // Menu `…`: A, B, E (Sửa), C (Làm lại + Sửa), D (Sửa), H (Sửa) — không F (Hoàn thành), không G (mùa vụ đã đóng).
    expect(labels('nongNghiep.tasks.row.moreLabel')).toHaveLength(6);
  });

  it('có quyền Thêm công việc phát sinh: nút chính ở Toolbar', async () => {
    await dung([READ, CREATE]);
    expect(text()).toContain('nongNghiep.tasks.action.add');
  });

  it('tài khoản liên kết nông hộ: chip chỉ đọc, không cột Nông hộ, không Duyệt, Yêu cầu làm lại, Sửa; vẫn Báo hoàn thành (C8, spec màn 60)', async () => {
    scoped.set(true);
    await dung([READ, REPORT, APPROVE, UPDATE]);
    expect(text()).toContain('nongNghiep.chung.phamVi.nongHoCuaToi');
    expect(root().querySelector('th[data-col="household"]')).toBeNull();
    expect(labels('nongNghiep.tasks.row.reportLabel')).toHaveLength(3);
    expect(labels('nongNghiep.tasks.row.approveLabel')).toEqual([]);
    expect(labels('nongNghiep.tasks.row.moreLabel')).toEqual([]);
  });

  it('bấm tên công việc: đọc chi tiết rồi mở hộp xem', async () => {
    await dung([READ]);
    api.get.mockReturnValue(of(rows[4]));
    const link = Array.from(root().querySelectorAll<HTMLButtonElement>('.task-list__link')).find(
      (b) => (b.textContent ?? '').includes('Việc E'),
    );
    link?.click();
    await vi.waitFor(async () => {
      await ve();
      expect(api.get).toHaveBeenCalledWith('E');
      expect(document.body.textContent).toContain('nongNghiep.tasks.detail.reworkAlert');
    });
  });
});
