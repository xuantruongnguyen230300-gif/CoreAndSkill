import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { thayDuongNapBieuDo } from '../../../../../shared/components/chart/chart.testing';
import type { HomeChartBlock } from '../../models/home-chart.model';
import type { HomeBlockView } from '../../models/home.model';
import { HomeChartCardComponent } from './home-chart-card.component';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: { thuLai: 'Thử lại', chart: { chuGiai: { nhan: 'Chú giải' } } },
      trungTam: { trangChu: { error: { block: 'Không tải được số liệu của khối này.' } } },
    });
  }
}

function khoi(over: Partial<HomeChartBlock> = {}): HomeChartBlock {
  return {
    id: 'by-class',
    label: 'Doanh thu theo lớp',
    summary: 'Lớp thu nhiều nhất là IELTS.',
    categories: [{ id: 'c1', label: 'IELTS' }],
    series: [{ id: 'paid', label: 'Đã thu', kind: 'bar', tone: 'series-1', values: [1] }],
    horizontal: true,
    legend: 'none',
    valueFormat: String,
    axisFormat: String,
    legendValues: null,
    tooltipRows: () => [],
    highlightIndex: null,
    highlightLabel: null,
    center: null,
    subjectLegend: [],
    empty: false,
    emptyText: 'Tháng này chưa thu khoản nào.',
    ...over,
  };
}

@Component({
  imports: [HomeChartCardComponent],
  template: `<app-home-chart-card
    title="Doanh thu theo lớp"
    subtitle="10 lớp đã thu cao nhất"
    [block]="block()"
    [view]="view()"
    [busy]="busy()"
    (retry)="retry()"
  />`,
})
class Host {
  readonly block = signal<HomeChartBlock | null>(khoi());
  readonly view = signal<HomeBlockView>('ready');
  readonly busy = signal(false);
  readonly retry = vi.fn();
}

/** Bộ vẽ giả: không nạp ECharts thật, không vẽ — chỉ kiểm việc nối trang vào `core-chart`. */
function napGia(): void {
  thayDuongNapBieuDo(async () => ({
    create: () => ({
      setOption: () => undefined,
      resize: () => undefined,
      dispose: () => undefined,
    }),
  }));
}

describe('HomeChartCardComponent — một khối biểu đồ của trang chủ (Screens/43)', () => {
  afterEach(() => thayDuongNapBieuDo());

  async function dung(truoc?: (h: Host) => void) {
    napGia();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCALE_ID, useValue: 'vi' },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DichGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    truoc?.(fixture.componentInstance);
    const ve = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    };
    await ve();
    const root = fixture.nativeElement as HTMLElement;
    return { host: fixture.componentInstance, root, ve, the: root.querySelector('core-card')! };
  }

  it('sẵn sàng: thẻ ready có tiêu đề h2, phụ đề và biểu đồ', async () => {
    const { root, the } = await dung();
    expect(the.getAttribute('data-state')).toBe('ready');
    expect(root.querySelector('h2')!.textContent!.trim()).toBe('Doanh thu theo lớp');
    expect(root.querySelector('.core-card__subtitle')!.textContent!.trim()).toBe(
      '10 lớp đã thu cao nhất',
    );
    expect(root.querySelector('core-chart')).not.toBeNull();
  });

  it('chưa có số (lần đầu): thẻ loading nhưng ĐẦU THẺ hiện ngay; chưa dựng biểu đồ', async () => {
    const { root, the } = await dung((h) => {
      h.block.set(null);
      h.view.set('loading');
    });
    expect(the.getAttribute('data-state')).toBe('loading');
    expect(root.querySelector('h2')!.textContent!.trim()).toBe('Doanh thu theo lớp');
    expect(root.querySelector('core-chart')).toBeNull();
  });

  it('khối rỗng: thẻ empty kèm câu "chưa có dữ liệu", KHÔNG biểu đồ rỗng không giải thích (TC-AC-05.6)', async () => {
    const { root, the } = await dung((h) => h.block.set(khoi({ empty: true })));
    expect(the.getAttribute('data-state')).toBe('empty');
    expect(root.textContent).toContain('Tháng này chưa thu khoản nào.');
    expect(root.querySelector('core-chart')).toBeNull();
  });

  it('lỗi: thẻ error kèm câu lỗi của khối; "Thử lại" phát retry', async () => {
    const { root, host, the } = await dung((h) => {
      h.block.set(null);
      h.view.set('error');
    });
    expect(the.getAttribute('data-state')).toBe('error');
    expect(root.textContent).toContain('Không tải được số liệu của khối này.');
    root.querySelector<HTMLButtonElement>('core-card button')!.click();
    expect(host.retry).toHaveBeenCalledTimes(1);
  });

  it('đổi tháng: giữ biểu đồ cũ, host mờ và aria-busy; hết bận thì gỡ (TC-AC-02.2)', async () => {
    const { root, host, ve } = await dung();
    const chu = root.querySelector('app-home-chart-card')!;
    expect(chu.hasAttribute('aria-busy')).toBe(false);

    host.busy.set(true);
    await ve();
    expect(chu.getAttribute('aria-busy')).toBe('true');
    expect(chu.hasAttribute('data-busy')).toBe(true);
    expect(root.querySelector('core-chart')).not.toBeNull();

    host.busy.set(false);
    await ve();
    expect(chu.hasAttribute('aria-busy')).toBe(false);
  });

  it('chú giải môn của khối theo lớp: mỗi môn một mục kèm tên; nhãn giữa vòng khi có', async () => {
    const { root } = await dung((h) =>
      h.block.set(
        khoi({
          subjectLegend: [
            { name: 'Toán', tone: 'series-1' },
            { name: 'Tiếng Anh', tone: 'series-2' },
          ],
          center: '4,0 triệu ₫',
        }),
      ),
    );
    expect(
      Array.from(root.querySelectorAll('app-home-subject-legend li')).map((l) =>
        l.textContent!.trim(),
      ),
    ).toEqual(['Toán', 'Tiếng Anh']);
    expect(root.querySelector('[coreChartCenter]')!.textContent!.trim()).toBe('4,0 triệu ₫');
  });
});
