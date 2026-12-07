import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { SeasonsService } from '../../seasons/services/seasons.service';
import { todayIso } from '../../shared/models/date-text';
import type { PlotChoice } from '../../shared/models/plot-choice.model';
import { LookupOptionsService } from '../../shared/services/lookup-options.service';
import { HouseholdScopeStore } from '../../shared/state/household-scope.store';
import { DiseaseDiariesService } from '../services/disease-diaries.service';
import { DiseaseDiaryFormStore } from './disease-diary-form.store';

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

describe('DiseaseDiaryFormStore — hộp Ghi nhật ký (spec màn 58)', () => {
  const diaries = { create: vi.fn() };
  const scopeValue = signal<{ householdId: string; householdName: string } | null>(null);
  let store: DiseaseDiaryFormStore;

  beforeEach(() => {
    diaries.create.mockReset().mockReturnValue(of({ id: 'd1' }));
    scopeValue.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        DiseaseDiaryFormStore,
        { provide: DiseaseDiariesService, useValue: diaries },
        {
          provide: SeasonsService,
          useValue: {
            get: () =>
              of({
                id: 's1',
                startDate: '2026-03-01',
                plots: [plot('p1', 'h1'), plot('p2', 'h1'), plot('p3', 'h2')],
              }),
          },
        },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped: () => scopeValue() !== null, scope: scopeValue },
        },
      ],
    });
    store = TestBed.inject(DiseaseDiaryFormStore);
    store.openCreate({ saved: vi.fn() });
  });

  it('mở hộp: Nông hộ và Vườn khoá tới khi ô cha có giá trị (K7); Thời gian ghi nhận mặc định hôm nay', () => {
    expect(store.form.controls.householdId.disabled).toBe(true);
    expect(store.form.controls.plotId.disabled).toBe(true);
    expect(store.householdHint()).not.toBeNull();
    expect(store.form.controls.recordedDate.value).toBe(todayIso());
  });

  it('chuỗi Mùa vụ → Nông hộ → Vườn: hộ lấy từ vườn của mùa vụ, vườn theo hộ; đổi ô cha xoá ô con và đọc lên', () => {
    store.form.controls.seasonId.setValue('s1');
    expect(store.form.controls.householdId.enabled).toBe(true);
    expect(store.householdOptions().map((o) => o.key)).toEqual(['h1', 'h2']);
    store.form.controls.householdId.setValue('h1');
    expect(store.plotOptions().map((o) => o.key)).toEqual(['p1', 'p2']);
    store.form.controls.plotId.setValue('p1');
    store.form.controls.householdId.setValue('h2');
    expect(store.form.controls.plotId.value).toBeNull();
    expect(store.notice()).not.toBeNull();
    store.form.controls.seasonId.setValue('s1');
    expect(store.form.controls.householdId.value).toBeNull();
  });

  it('thời gian ghi nhận không sau hôm nay và không trước ngày bắt đầu mùa vụ', () => {
    store.form.controls.seasonId.setValue('s1');
    const c = store.form.controls.recordedDate;
    c.setValue('2999-01-01');
    expect(c.errors?.['nnRule']).toBeDefined();
    c.setValue('2026-02-01');
    expect(c.errors?.['nnRule']).toBeDefined();
    expect(store.minDate()).toBe('2026-03-01');
    c.setValue('2026-03-02');
    expect(c.errors).toBeNull();
  });

  it('hộ liên kết: ô Nông hộ cố định là hộ mình, chỉ còn chuỗi Mùa vụ → Vườn; vườn của hộ khác không có', () => {
    TestBed.resetTestingModule();
    scopeValue.set({ householdId: 'h2', householdName: 'Hộ h2' });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
        DiseaseDiaryFormStore,
        { provide: DiseaseDiariesService, useValue: diaries },
        {
          provide: SeasonsService,
          useValue: {
            get: () =>
              of({
                id: 's1',
                startDate: '2026-03-01',
                plots: [plot('p1', 'h1'), plot('p3', 'h2')],
              }),
          },
        },
        { provide: LookupOptionsService, useValue: { items: () => of([]) } },
        {
          provide: HouseholdScopeStore,
          useValue: { scoped: () => true, scope: scopeValue },
        },
      ],
    });
    const scoped = TestBed.inject(DiseaseDiaryFormStore);
    scoped.openCreate({ saved: vi.fn() });
    expect(scoped.householdFixed()).toBe(true);
    expect(scoped.form.controls.householdId.value).toBe('h2');
    scoped.form.controls.seasonId.setValue('s1');
    expect(scoped.form.controls.householdId.value).toBe('h2');
    expect(scoped.plotOptions().map((o) => o.key)).toEqual(['p3']);
  });

  it('Lưu hợp lệ gửi đủ sáu ô; [Lưu và tạo mới] giữ Mùa vụ và Nông hộ, làm trắng phần còn lại', () => {
    store.form.controls.seasonId.setValue('s1');
    store.form.controls.householdId.setValue('h1');
    store.form.patchValue({
      plotId: 'p1',
      diseaseId: 'x1',
      recordedDate: '2026-03-10',
      description: 'Lá đốm',
    });
    store.submitAndNew();
    expect(diaries.create).toHaveBeenCalledWith({
      seasonId: 's1',
      householdId: 'h1',
      plotId: 'p1',
      diseaseId: 'x1',
      recordedDate: '2026-03-10',
      description: 'Lá đốm',
    });
    expect(store.form.controls.seasonId.value).toBe('s1');
    expect(store.form.controls.householdId.value).toBe('h1');
    expect(store.form.controls.plotId.value).toBeNull();
    expect(store.form.controls.description.value).toBe('');
    expect(store.focusPlotTick()).toBe(1);
  });

  it('form trống: không gửi', () => {
    store.submit();
    expect(diaries.create).not.toHaveBeenCalled();
    expect(store.errors().seasonId).not.toBeNull();
  });
});
