import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { ToastService } from '../../../../core/toast/toast.service';
import { QuestionSetsService } from '../../question-sets/services/question-sets.service';
import type { ControlPlan, HouseholdOption } from '../models/control-plan.model';
import { ControlPlansService } from '../services/control-plans.service';
import { ControlPlanFormStore } from './control-plan-form.store';

const hh = (id: string): HouseholdOption => ({
  id,
  code: id.toUpperCase(),
  name: `Hộ ${id}`,
  groupName: null,
  phone: null,
  address: '',
});

const plan = (over: Partial<ControlPlan> = {}): ControlPlan => ({
  id: 'p1',
  code: 'KS-0001',
  name: 'Kế hoạch',
  questionSetId: 's1',
  questionSetCode: 'BCH',
  questionSetName: 'Bộ',
  frequency: 'periodic',
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  status: 'new',
  note: null,
  householdCount: 1,
  completedCount: 0,
  assessors: [{ userId: 'u1', userName: 'an', fullName: 'An' }],
  households: [
    {
      householdId: 'h1',
      code: 'H1',
      name: 'Hộ 1',
      active: true,
      groupName: null,
      phone: null,
      address: '',
      plannedDate: null,
      assessmentId: null,
      assessmentStatus: null,
      scorePercent: null,
      passed: null,
    },
  ],
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: '5',
  ...over,
});

describe('ControlPlanFormStore — form kế hoạch (spec màn 76)', () => {
  let store: ControlPlanFormStore;
  let service: {
    get: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    lock: ReturnType<typeof vi.fn>;
    staffOptions: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    service = {
      get: vi.fn(() => of(plan())),
      create: vi.fn(() => of({ id: 'p1' })),
      update: vi.fn(() => of(undefined)),
      lock: vi.fn(() => of(undefined)),
      staffOptions: vi.fn(() => of([{ userId: 'u9', userName: 'binh', fullName: 'Bình' }])),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ControlPlanFormStore,
        { provide: ControlPlansService, useValue: service },
        {
          provide: QuestionSetsService,
          useValue: {
            list: () =>
              of({
                items: [{ id: 's1', code: 'BCH', name: 'Bộ' }],
                page: 1,
                pageSize: 100,
                totalCount: 1,
              }),
          },
        },
        { provide: ToastService, useValue: { thanhCong: vi.fn(), canhBao: vi.fn() } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
      ],
    });
    store = TestBed.inject(ControlPlanFormStore);
  });

  afterEach(() => vi.useRealTimers());

  const fill = (): void => {
    store.form.patchValue({
      name: 'Kế hoạch mới',
      questionSetId: 's1',
      frequency: 'periodic',
      assessorUserIds: ['u1'],
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });
  };

  it('Thêm: lưu nháp KHÔNG đòi nông hộ (KS-AC-02.7); thiếu trường bắt buộc thì chặn', () => {
    store.init(null);
    expect(store.validate()).toBe(false);
    expect(store.errors().name).not.toBeNull();
    expect(store.errors().questionSetId).not.toBeNull();
    expect(store.errors().assessorUserIds).not.toBeNull();
    fill();
    expect(store.validate()).toBe(true);
    expect(store.households()).toEqual([]);
  });

  it('thời gian kết thúc phải từ ngày bắt đầu; đổi ngày bắt đầu kiểm lại ngày kết thúc', () => {
    store.init(null);
    fill();
    store.form.controls.endDate.setValue('2026-11-30');
    store.form.controls.endDate.markAsTouched();
    expect(store.errors().endDate).toBe('nongNghiep.controlPlans.error.endBeforeStart');
    store.form.controls.startDate.setValue('2026-11-01');
    expect(store.form.controls.endDate.valid).toBe(true);
  });

  it('thêm nông hộ: mỗi hộ một lần, gỡ ngay không hỏi; ngày ngoài khoảng bị chặn Lưu, không tự xoá', () => {
    store.init(null);
    fill();
    store.addHouseholds([hh('a'), hh('b')]);
    store.addHouseholds([hh('a'), hh('c')]);
    expect(store.households().map((h) => h.householdId)).toEqual(['a', 'b', 'c']);
    store.removeHousehold('b');
    expect(store.households()).toHaveLength(2);

    store.setPlannedDate('a', '2026-12-15');
    expect(store.validate()).toBe(true);
    store.form.controls.endDate.setValue('2026-12-10');
    expect(store.outOfRange().has('a')).toBe(true);
    expect(store.validate()).toBe(false);
    expect(store.households().find((h) => h.householdId === 'a')?.plannedDate).toBe('2026-12-15');
  });

  it('lưu Thêm gửi thân đúng khuôn kèm danh sách nông hộ và ngày dự kiến', () => {
    store.init(null);
    fill();
    store.addHouseholds([hh('a')]);
    store.setPlannedDate('a', '2026-12-15');
    const done = vi.fn();
    store.save(done);
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Kế hoạch mới',
        frequency: 'PERIODIC',
        assessorUserIds: ['u1'],
        households: [{ householdId: 'a', plannedDate: '2026-12-15' }],
      }),
    );
    expect(done).toHaveBeenCalledWith({ id: 'p1', created: true });
  });

  it('Sửa kế hoạch đã chốt: chỉ Ghi chú và Người phụ trách sửa được; bảng nông hộ chỉ đọc', () => {
    service.get.mockReturnValue(of(plan({ status: 'pending' })));
    store.init('p1');
    expect(store.fullEdit()).toBe(false);
    store.addHouseholds([hh('z')]);
    store.removeHousehold('h1');
    store.setPlannedDate('h1', '2026-12-05');
    expect(store.households().map((h) => h.householdId)).toEqual(['h1']);
    expect(store.households()[0].plannedDate).toBeNull();
  });

  it('ô người phụ trách tìm trên máy chủ sau 250 ms; tên người đã chọn của bản ghi không mất khi kết quả đổi', () => {
    store.init('p1');
    vi.advanceTimersByTime(250);
    expect(service.staffOptions).toHaveBeenCalledWith('');
    store.searchStaff('bin');
    vi.advanceTimersByTime(100);
    expect(service.staffOptions).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(200);
    expect(service.staffOptions).toHaveBeenLastCalledWith('bin');
    const labels = store.staffOptions().map((o) => o.label);
    expect(labels).toContain('An');
    expect(labels).toContain('Bình');
  });

  it('điều kiện chốt: cần ít nhất một nông hộ', () => {
    store.init(null);
    expect(store.lockBlockers()).toHaveLength(1);
    store.addHouseholds([hh('a')]);
    expect(store.lockBlockers()).toEqual([]);
  });

  it('lưu rồi chốt: lưu, đọc lại lấy version mới, chốt bằng version đó', () => {
    store.init(null);
    fill();
    store.addHouseholds([hh('a')]);
    service.get.mockReturnValue(of(plan({ version: '6' })));
    let xong = false;
    store.saveThenLock().subscribe(() => (xong = true));
    expect(service.create).toHaveBeenCalled();
    expect(service.lock).toHaveBeenCalledWith('p1', '6');
    expect(xong).toBe(true);
  });

  it('chốt hỏng sau khi đã lưu: form chuyển sang Sửa bản vừa lưu, không tạo bản trùng', () => {
    store.init(null);
    fill();
    store.addHouseholds([hh('a')]);
    service.lock.mockReturnValueOnce(throwError(() => new Error('lock')));
    let loi: unknown;
    store.saveThenLock().subscribe({ error: (e) => (loi = e) });
    expect(loi).toBeInstanceOf(Error);
    expect(store.isEdit()).toBe(true);
    expect(store.editing()?.id).toBe('p1');
    store.form.markAsDirty();
    store.save(vi.fn());
    expect(service.update).toHaveBeenCalledWith('p1', expect.objectContaining({ version: '5' }));
    expect(service.create).toHaveBeenCalledTimes(1);
  });
});
