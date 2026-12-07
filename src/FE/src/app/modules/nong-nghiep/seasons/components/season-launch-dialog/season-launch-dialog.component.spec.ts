import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import type { LaunchPreview } from '../../models/season.model';
import { SeasonsService } from '../../services/seasons.service';
import { SeasonLaunchStore, type LaunchOutcome } from '../../state/season-launch.store';
import { SeasonLaunchDialogComponent } from './season-launch-dialog.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const OUTCOME: LaunchOutcome = {
  id: 's1',
  result: { taskCount: 42, plotCount: 3, householdCount: 2, missingPriceItemCount: 0 },
};

const PREVIEW: LaunchPreview = {
  canLaunch: true,
  blockers: [],
  processName: 'Quy trình tía tô',
  processVersionNo: 2,
  taskCount: 42,
  plotCount: 3,
  householdCount: 2,
  missingPriceItemCount: 3,
};

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('SeasonLaunchDialogComponent — hộp Khởi chạy mùa vụ (spec màn 55)', () => {
  let fixture: ComponentFixture<SeasonLaunchDialogComponent>;
  let store: SeasonLaunchStore;
  let root: HarnessLoader;
  let preview: Observable<LaunchPreview>;
  const run = vi.fn(() => of(OUTCOME));
  const done = vi.fn();

  beforeEach(async () => {
    run.mockClear();
    done.mockClear();
    preview = of(PREVIEW);
    await TestBed.configureTestingModule({
      imports: [SeasonLaunchDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        SeasonLaunchStore,
        { provide: SeasonsService, useValue: { launchPreview: () => preview } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    store = TestBed.inject(SeasonLaunchStore);
    fixture = TestBed.createComponent(SeasonLaunchDialogComponent);
    fixture.componentRef.setInput('store', store);
    root = TestbedHarnessEnvironment.documentRootLoader(fixture);
    fixture.detectChanges();
  });

  async function mo(
    previewId: string | null = 's1',
    localBlockers = [] as never[],
  ): Promise<DialogHarness> {
    store.ask({ name: 'Tía tô', previewId, localBlockers, run, done });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return root.getHarness(DialogHarness.with());
  }

  const body = (): HTMLElement => document.body;
  const items = (): string[] =>
    Array.from(body().querySelectorAll('.season-launch__list li')).map(
      (li) => li.textContent?.trim() ?? '',
    );

  it('đủ điều kiện: bốn dòng "hệ thống sẽ" dạng danh sách thật, cảnh báo thiếu đơn giá, lưu ý không hoàn tác; [Huỷ] rồi [Khởi chạy]', async () => {
    const dialog = await mo();
    expect(await dialog.getTitle()).toBe('nongNghiep.seasons.launch.title');
    expect(items()).toEqual([
      'nongNghiep.seasons.launch.step.status',
      'nongNghiep.seasons.launch.step.process',
      'nongNghiep.seasons.launch.step.tasks',
      'nongNghiep.seasons.launch.step.plans',
    ]);
    expect(body().querySelector('core-alert[data-tone="warning"]')?.textContent).toContain(
      'nongNghiep.seasons.launch.missingPrice',
    );
    expect(body().textContent).toContain('nongNghiep.seasons.launch.afterNotice');
    const [huy, khoiChay] = await dialog.getFooterButtons();
    expect(await huy.getText()).toBe('chung.huy');
    expect(await khoiChay.getText()).toContain('nongNghiep.seasons.launch.confirmAction');
    expect(await khoiChay.isDisabled()).toBe(false);
  });

  it('mùa vụ chưa lưu (form): bốn dòng không số, không cảnh báo thiếu đơn giá', async () => {
    await mo(null);
    expect(items()).toEqual([
      'nongNghiep.seasons.launch.step.status',
      'nongNghiep.seasons.launch.step.processNoNumber',
      'nongNghiep.seasons.launch.step.tasksNoNumber',
      'nongNghiep.seasons.launch.step.plans',
    ]);
    expect(body().querySelector('core-alert[data-tone="warning"]')).toBeNull();
  });

  it('đang đọc xem trước: nút [Khởi chạy] khoá, hộp có `aria-busy`; lời đọc về thì mở', async () => {
    const pending = new Observable<LaunchPreview>();
    preview = pending;
    const dialog = await mo();
    const [, khoiChay] = await dialog.getFooterButtons();
    expect(await khoiChay.isDisabled()).toBe(true);
    expect(body().querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it('chưa đủ điều kiện: tiêu đề "Chưa thể khởi chạy", liệt kê từng điều còn thiếu, chân chỉ [Đã hiểu]', async () => {
    const dialog = await mo(null, [
      { code: 'noPlots', params: {} },
      { code: 'deadlinePassed', params: { Deadline: '2027-03-10' } },
    ] as never[]);
    expect(await dialog.getTitle()).toBe('nongNghiep.seasons.launch.blockedTitle');
    expect(items()).toEqual([
      'nongNghiep.seasons.launch.blocked.noPlots',
      'nongNghiep.seasons.launch.blocked.deadlinePassed',
    ]);
    const buttons = await dialog.getFooterButtons();
    expect(buttons).toHaveLength(1);
    expect(await buttons[0].getText()).toBe('nongNghiep.chung.daHieu');
    await buttons[0].click();
    expect(store.open()).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });

  it('bấm [Khởi chạy]: chạy lệnh một lần, đóng hộp, nơi dùng nhận kết quả', async () => {
    const dialog = await mo();
    const [, khoiChay] = await dialog.getFooterButtons();
    await khoiChay.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(run).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith(OUTCOME);
    expect(store.open()).toBe(false);
  });
});
