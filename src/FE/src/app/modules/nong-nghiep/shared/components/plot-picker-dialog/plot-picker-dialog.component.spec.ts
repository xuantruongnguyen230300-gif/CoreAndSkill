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

import type { PagedList } from '../../../../../core/http/paged.model';
import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import { SegmentedHarness } from '../../../../../shared/components/segmented/segmented.harness';
import { provideFormat } from '../../../../../shared/pipes/format/format-pipes';
import type { PlotChoice, PlotChoiceQuery } from '../../models/plot-choice.model';
import { PlotPickerStore } from '../../state/plot-picker.store';
import { PlotPickerDialogComponent } from './plot-picker-dialog.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const plot = (id: string, extra: Partial<PlotChoice> = {}): PlotChoice => ({
  plotId: id,
  plotCode: id,
  plotName: `Vườn ${id}`,
  areaHa: 1.5,
  address: {
    provinceCode: '80',
    provinceName: 'Tỉnh Tây Ninh',
    wardCode: '1',
    wardName: 'Xã Phước Lý',
    detail: null,
    inCatalog: true,
  },
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Hộ Nguyễn',
  selectable: true,
  reason: null,
  heldBySeasonName: null,
  heldByEndDate: null,
  ...extra,
});
const page = (items: PlotChoice[], total = items.length): PagedList<PlotChoice> => ({
  items,
  page: 1,
  pageSize: 200,
  totalCount: total,
});

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('PlotPickerDialogComponent — hộp chọn nhiều vườn (spec màn 52, C7)', () => {
  let fixture: ComponentFixture<PlotPickerDialogComponent>;
  let store: PlotPickerStore;
  let root: HarnessLoader;
  const picked = vi.fn();

  const loader = (q: PlotChoiceQuery) =>
    of(
      q.selectable
        ? page([plot('a'), plot('b')])
        : page(
            [
              plot('c', {
                selectable: false,
                reason: 'plotHeld',
                heldBySeasonName: 'Tía tô vụ đông',
                heldByEndDate: '2027-02-28',
              }),
              plot('d', { selectable: false, reason: 'householdInactive' }),
            ],
            2,
          ),
    );

  beforeEach(async () => {
    picked.mockReset();
    await TestBed.configureTestingModule({
      imports: [PlotPickerDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideFormat({ locale: 'vi-VN' }),
        PlotPickerStore,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    store = TestBed.inject(PlotPickerStore);
    fixture = TestBed.createComponent(PlotPickerDialogComponent);
    fixture.componentRef.setInput('store', store);
    root = TestbedHarnessEnvironment.documentRootLoader(fixture);
    fixture.detectChanges();
  });

  async function mo(initial: PlotChoice[] = []): Promise<DialogHarness> {
    store.openFor({ loader, initial, picked });
    fixture.detectChanges();
    await fixture.whenStable();
    return root.getHarness(DialogHarness.with({ title: 'nongNghiep.chung.chonVuon.tieuDe' }));
  }

  const body = (): HTMLElement => document.body;

  it('mở hộp: Segmented hai mục, bảng các vườn chọn được, [Chọn] vô hiệu khi chọn 0', async () => {
    const dialog = await mo();
    expect(body().querySelectorAll('core-value-help [data-row]')).toHaveLength(2);
    expect(body().textContent).toContain('Vườn a');
    const segmented = await root.getHarness(SegmentedHarness);
    expect((await segmented.getOptions()).map((o) => o.value)).toEqual(['selectable', 'blocked']);
    expect((await segmented.getOptions()).map((o) => o.label)).toEqual([
      'nongNghiep.chung.chonVuon.coThe',
      'nongNghiep.chung.chonVuon.khongThe',
    ]);
    const [huy, chon] = await dialog.getFooterButtons();
    expect(await huy.getText()).toBe('chung.huy');
    expect(await chon.isDisabled()).toBe(true);
  });

  it('đánh dấu một vườn thì [Chọn] dùng được; bấm thì trả đúng vườn về màn gọi và đóng hộp', async () => {
    const dialog = await mo();
    body()
      .querySelector<HTMLInputElement>('core-value-help [data-row] input[type="checkbox"]')
      ?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const [, chon] = await dialog.getFooterButtons();
    expect(await chon.isDisabled()).toBe(false);
    await chon.click();
    expect(picked).toHaveBeenCalledTimes(1);
    expect((picked.mock.calls[0][0] as PlotChoice[]).map((p) => p.plotId)).toEqual(['a']);
    expect(store.open()).toBe(false);
  });

  it('tập đã chọn từ trước được đánh dấu sẵn khi mở hộp', async () => {
    await mo([plot('b')]);
    const checked = Array.from(
      body().querySelectorAll<HTMLInputElement>(
        'core-value-help [data-row] input[type="checkbox"]',
      ),
    ).map((c) => c.checked);
    expect(checked).toEqual([false, true]);
  });

  it('chuyển sang "Không chọn được": bảng chỉ đọc không ô đánh dấu, cột "Đang thuộc mùa vụ" nêu mùa vụ và ngày kết thúc', async () => {
    await mo();
    const segmented = await root.getHarness(SegmentedHarness);
    await segmented.select({ value: 'blocked' });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(body().querySelector('core-value-help')).toBeNull();
    expect(body().querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
    expect(body().textContent).toContain('nongNghiep.chung.chonVuon.cotMuaVu');
    expect(body().textContent).toContain('nongNghiep.chung.chonVuon.giu');
    expect(body().textContent).toContain('nongNghiep.chung.chonVuon.lyDo.householdInactive');
  });

  it('nhóm không có vườn nào: EmptyState "Nhóm chưa có vườn nào để chọn."', async () => {
    store.openFor({ loader: () => of(page([])), initial: [], picked });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(body().textContent).toContain('nongNghiep.chung.chonVuon.trong');
    expect(body().querySelector('core-value-help')).toBeNull();
  });
});
