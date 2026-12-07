import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CropSpeciesService } from '../../crop-species/services/crop-species.service';
import { SeasonsService } from '../../seasons/services/seasons.service';
import { CatalogLookupService } from '../../shared/catalog/services/catalog-lookup.service';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { TasksService } from '../services/tasks.service';
import { TaskFormStore } from './task-form.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const plot = (id: string, householdId: string): PlotChoice =>
  ({
    plotId: id,
    plotCode: id,
    plotName: `Vườn ${id}`,
    areaHa: 1,
    householdId,
    householdCode: householdId,
    householdName: `Hộ ${householdId}`,
    selectable: true,
    reason: null,
    heldBySeasonName: null,
    heldByEndDate: null,
  }) as PlotChoice;

describe('TaskFormStore — hộp công việc phát sinh (spec màn 57)', () => {
  const tasks = { create: vi.fn(), update: vi.fn() };
  const seasons = {
    get: vi.fn(() =>
      of({ id: 's1', cropSpeciesId: 'c1', plots: [plot('p1', 'h1'), plot('p2', 'h2')] }),
    ),
  };
  const scopeValue = signal<{ householdId: string } | null>(null);
  let store: TaskFormStore;

  function fill(overrides: Record<string, unknown> = {}): void {
    store.form.patchValue({
      seasonId: 's1',
      reason: 'WEATHER',
      name: 'Phun thuốc',
      plannedStartDate: '2027-04-10',
      plannedEndDate: '2027-04-12',
      ...overrides,
    });
  }

  beforeEach(() => {
    tasks.create.mockReset().mockReturnValue(of({ ids: ['t1'] }));
    scopeValue.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        TaskFormStore,
        { provide: TasksService, useValue: tasks },
        { provide: SeasonsService, useValue: seasons },
        { provide: CropSpeciesService, useValue: { get: () => of({ baseUnit: 'ha' }) } },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        { provide: CatalogLookupService, useValue: { materials: () => of([]) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped: () => scopeValue() !== null, scope: scopeValue },
        },
      ],
    });
    store = TestBed.inject(TaskFormStore);
    store.openCreate({ saved: vi.fn() });
  });

  it('chọn mùa vụ thì đọc vườn và đơn vị cơ sở theo loài; đổi mùa vụ xoá các vườn đã chọn', () => {
    store.form.controls.seasonId.setValue('s1');
    expect(store.plots().map((p) => p.plotId)).toEqual(['p1', 'p2']);
    expect(store.baseUnit()).toBe('ha');
    store.setPlotIds(['p1']);
    expect(store.selection()).toEqual({ plots: 1, households: 1 });
    store.form.controls.seasonId.setValue(null);
    expect(store.plotIds()).toEqual([]);
    expect(store.plots()).toEqual([]);
  });

  it('chưa chọn vườn thì [Lưu] không gửi, mở tab nông hộ và báo lỗi ở count của tab', () => {
    fill();
    store.submit();
    expect(tasks.create).not.toHaveBeenCalled();
    expect(store.tab()).toBe('households');
    expect(store.tabErrors().households).toBe(1);
  });

  it('lỗi ở tab Thông tin: mở tab đó trước; chọn "Khác" mà thiếu hướng dẫn là lỗi ở ô Hướng dẫn', () => {
    fill({ reason: 'OTHER' });
    store.setPlotIds(['p1']);
    store.setTab('households');
    store.submit();
    expect(tasks.create).not.toHaveBeenCalled();
    expect(store.tab()).toBe('info');
    expect(store.errors().instruction).not.toBeNull();
    fill({ reason: 'OTHER', instruction: 'Phun lại' });
    expect(store.form.controls.instruction.valid).toBe(true);
  });

  it('ngày kết thúc trước ngày bắt đầu là lỗi ở ô ngày kết thúc', () => {
    fill({ plannedEndDate: '2027-04-01' });
    store.submit();
    expect(store.form.controls.plannedEndDate.errors?.['nnRule']).toBeDefined();
  });

  it('Lưu hợp lệ: gửi mùa vụ, lý do, vườn đã chọn; hộ liên kết bị ép hai cờ về false', () => {
    scopeValue.set({ householdId: 'h1' });
    fill({ isRequired: true, needsTechnicalCheck: true });
    store.setPlotIds(['p1']);
    store.submit();
    expect(tasks.create).toHaveBeenCalledTimes(1);
    const body = tasks.create.mock.calls[0][0] as Record<string, unknown>;
    expect(body).toMatchObject({
      seasonId: 's1',
      reason: 'WEATHER',
      plotIds: ['p1'],
      isRequired: false,
      needsTechnicalCheck: false,
    });
    expect(store.flagsHidden()).toBe(true);
  });

  it('hộ liên kết chỉ thấy vườn của hộ mình trong mùa vụ', () => {
    scopeValue.set({ householdId: 'h2' });
    store.form.controls.seasonId.setValue('s1');
    expect(store.plots().map((p) => p.plotId)).toEqual(['p2']);
  });
});
