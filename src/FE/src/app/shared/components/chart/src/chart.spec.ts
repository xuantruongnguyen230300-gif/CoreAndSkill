import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { ChartHarness } from '../chart.harness';
import { type ChartEngine, type ChartInstance, thayDuongNapBieuDo } from '../chart.testing';
import { CoreChart } from './chart';
import { readChartTokens } from './chart-tokens';
import type { ChartLegendMode, ChartSeries } from './chart.model';

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: {
        thuLai: 'Thử lại',
        chart: {
          loi: 'Không tải được biểu đồ.',
          chuaCoDuLieu: 'Chưa có dữ liệu',
          chuGiai: { nhan: 'Chú giải' },
          bang: {
            xem: 'Xem bảng số',
            cotDau: 'Mục',
            tomTat:
              '{{ten}}: {{soDiem}} điểm; nhỏ nhất {{nhoNhat}}; lớn nhất {{lonNhat}}; đầu {{dau}}; cuối {{cuoi}}.',
          },
        },
      },
    });
  }
}

/** Thể hiện giả — ghi lại mọi lần gọi; spec này không nạp ECharts thật. */
class FakeInstance implements ChartInstance {
  readonly options: { option: Record<string, unknown>; replace: boolean }[] = [];
  disposed = false;
  resized = 0;
  setOption(option: Record<string, unknown>, replace: boolean): void {
    this.options.push({ option, replace });
  }
  resize(): void {
    this.resized++;
  }
  dispose(): void {
    this.disposed = true;
  }
}

function fakeEngine() {
  const instances: FakeInstance[] = [];
  const engine: ChartEngine = {
    create: () => {
      const instance = new FakeInstance();
      instances.push(instance);
      return instance;
    },
  };
  return { engine, instances };
}

const MONTHS = [1, 2, 3].map((n) => ({ id: `m${n}`, label: `Tháng ${n}` }));

const paid = (values: (number | null)[]): ChartSeries => ({
  id: 'paid',
  label: 'Đã thu',
  kind: 'bar',
  tone: 'series-1',
  values,
});
const due = (values: (number | null)[]): ChartSeries => ({
  id: 'due',
  label: 'Phải thu',
  kind: 'bar',
  tone: 'neutral',
  values,
});

@Component({
  imports: [CoreChart],
  template: `
    <ng-template #mauTrong><span class="trong-tuy-chinh">Không có doanh thu</span></ng-template>
    @if (hien()) {
      <core-chart
        label="Doanh thu theo tháng"
        [summary]="summary()"
        [categories]="categories()"
        [series]="series()"
        [legend]="legend()"
        [loading]="loading()"
        [highlightIndex]="1"
        highlightLabel="Tháng đang chọn"
        [tooltipRows]="tooltipRows"
        [emptyTemplate]="tuyChinh() ? mauTrong : null"
        (retry)="thuLai = thuLai + 1"
      />
    }
  `,
})
class Host {
  readonly hien = signal(true);
  readonly summary = signal<string | null>('Doanh thu tăng đều trong ba tháng');
  readonly categories = signal(MONTHS);
  readonly series = signal<readonly ChartSeries[]>([paid([10, null, 30]), due([20, 25, 40])]);
  readonly legend = signal<ChartLegendMode>('toggle');
  readonly tooltipRows = vi.fn<(index: number) => { label: string; value: string }[]>(() => []);
  readonly loading = signal(false);
  readonly tuyChinh = signal(false);
  thuLai = 0;
}

describe('CoreChart', () => {
  afterEach(() => thayDuongNapBieuDo());

  /**
   * `chuaDoc`: không lấy harness ngay — harness chờ `whenStable()`, mà thư viện đang nạp mang một việc chờ
   * (`PendingTasks`), nên ca nạp treo sẽ đợi mãi. Ca đó đọc DOM trực tiếp.
   */
  async function dung(loader?: () => Promise<ChartEngine>, chuaDoc = false) {
    const { engine, instances } = fakeEngine();
    thayDuongNapBieuDo(loader ?? (() => Promise.resolve(engine)));
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    const loaderH = TestbedHarnessEnvironment.loader(fixture);
    const chart = chuaDoc ? null : await loaderH.getHarness(ChartHarness);
    return { fixture, host: fixture.componentInstance, chart: chart!, instances, engine };
  }

  it('khung role="figure" có tên và mô tả; canvas và đầu dò aria-hidden', async () => {
    const { fixture } = await dung();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement.querySelector('core-chart');
    expect(el.getAttribute('role')).toBe('figure');
    const name = el.ownerDocument.getElementById(el.getAttribute('aria-labelledby') ?? '');
    const desc = el.ownerDocument.getElementById(el.getAttribute('aria-describedby') ?? '');
    expect(name?.textContent).toBe('Doanh thu theo tháng');
    expect(desc?.textContent).toBe('Doanh thu tăng đều trong ba tháng');
    expect(el.querySelector('.core-chart__canvas')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.core-chart__probe')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('summary null (biểu đồ trang trí) thì không có aria-describedby', async () => {
    const { fixture, host } = await dung();
    host.summary.set(null);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement.querySelector('core-chart');
    expect(el.hasAttribute('aria-describedby')).toBe(false);
  });

  it('chờ thư viện: loading + aria-busy, giữ chiều cao; xong thì init đúng một lần và vẽ', async () => {
    let xong!: (e: ChartEngine) => void;
    const cho = new Promise<ChartEngine>((r) => (xong = r));
    const { fixture } = await dung(() => cho, true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('core-chart');
    expect(el.getAttribute('data-state')).toBe('loading');
    expect(el.getAttribute('aria-busy')).toBe('true');
    const cao = el.querySelector('.core-chart__plot')!.getBoundingClientRect().height;

    const { engine, instances } = fakeEngine();
    xong(engine);
    await fixture.whenStable();
    expect(el.getAttribute('data-state')).toBe('ready');
    expect(el.hasAttribute('aria-busy')).toBe(false);
    expect(instances.length).toBe(1);
    expect(instances[0]?.options.length).toBe(1);
    expect(instances[0]?.options[0]?.replace).toBe(true);
    expect(el.querySelector('.core-chart__plot')!.getBoundingClientRect().height).toBe(cao);
  });

  it('đổi giá trị thì gộp (replace=false); đổi cấu trúc thì thay toàn bộ (replace=true)', async () => {
    const { fixture, host, instances } = await dung();
    await fixture.whenStable();
    const i = instances[0]!;
    host.series.set([paid([11, 12, 13]), due([20, 25, 40])]);
    await fixture.whenStable();
    expect(i.options.at(-1)?.replace).toBe(false);
    host.series.set([paid([11, 12, 13])]);
    await fixture.whenStable();
    expect(i.options.at(-1)?.replace).toBe(true);
  });

  it('bảng số ẩn thị giác: một hàng mỗi nhóm; null là "Chưa có dữ liệu", không phải 0', async () => {
    const { fixture, chart } = await dung();
    await fixture.whenStable();
    const rows = await chart.getTableRows();
    expect(rows.map((r) => r[0])).toEqual(['Tháng 1', 'Tháng 2 (Tháng đang chọn)', 'Tháng 3']);
    expect(rows[1]?.[1]).toBe('Chưa có dữ liệu');
    expect(rows[1]?.[1]).not.toContain('0');
    const el: HTMLElement = fixture.nativeElement.querySelector('.core-chart__table');
    expect(getComputedStyle(el).display).not.toBe('none');
  });

  it('chú giải bật tắt: aria-pressed; ẩn chuỗi dựng lại cấu hình không có chuỗi đó và bảng số cập nhật theo', async () => {
    const { fixture, chart, instances } = await dung();
    await fixture.whenStable();
    expect((await chart.getLegend()).map((l) => [l.label, l.pressed])).toEqual([
      ['Đã thu', true],
      ['Phải thu', true],
    ]);
    await chart.toggleLegend('Phải thu');
    await fixture.whenStable();
    expect((await chart.getLegend())[1]?.pressed).toBe(false);
    const last = instances[0]?.options.at(-1);
    expect((last?.option['series'] as { id: string }[]).map((s) => s.id)).not.toContain('due');
    expect((await chart.getTableRows())[0]).toEqual(['Tháng 1', '10']);
  });

  it('chú giải "list" là danh sách thường, không có nút bật tắt', async () => {
    const { fixture, host, chart } = await dung();
    host.legend.set('list');
    await fixture.whenStable();
    expect((await chart.getLegend()).every((l) => l.pressed === null)).toBe(true);
    expect(fixture.nativeElement.querySelector('ul.core-chart__legend')).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('.core-chart__legend-item[aria-pressed]'),
    ).toBeNull();
  });

  it('"Xem bảng số" mở bảng nhìn thấy trong hộp thoại, cùng số liệu; đóng thì trả focus về nút', async () => {
    const { fixture, chart } = await dung();
    await fixture.whenStable();
    const nut: HTMLElement = fixture.nativeElement.querySelector('.core-chart__footer button');
    nut.focus();
    const rows = await chart.openTable();
    expect(rows[0]).toEqual(['Tháng 1', '10', '20']);
    await chart.closeTable();
    await fixture.whenStable();
    expect(document.activeElement).toBe(nut);
  });

  it('nạp thư viện hỏng: khối lỗi trong khung, "Thử lại" phát retry và nạp lại', async () => {
    const { engine } = fakeEngine();
    let lan = 0;
    const { fixture, host, chart } = await dung(() =>
      ++lan === 1 ? Promise.reject(new Error('chunk')) : Promise.resolve(engine),
    );
    await fixture.whenStable();
    expect(await chart.getState()).toBe('error');
    await chart.clickRetry();
    await fixture.whenStable();
    expect(host.thuLai).toBe(1);
    expect(await chart.getState()).toBe('ready');
  });

  it('rỗng (mọi giá trị null): emptyTemplate thay vùng vẽ, không chú giải, không bảng, không nút xem bảng', async () => {
    const { fixture, host, chart } = await dung();
    host.series.set([paid([null, null, null])]);
    host.tuyChinh.set(true);
    await fixture.whenStable();
    expect(await chart.getState()).toBe('empty');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.trong-tuy-chinh')).not.toBeNull();
    expect(el.querySelector('.core-chart__legend')).toBeNull();
    expect(el.querySelector('.core-chart__table')).toBeNull();
    expect(el.querySelector('.core-chart__footer')).toBeNull();
  });

  it('vài giá trị null KHÔNG là rỗng', async () => {
    const { fixture, chart } = await dung();
    await fixture.whenStable();
    expect(await chart.getState()).toBe('ready');
  });

  it('loading=true: trạng thái loading dù đã có dữ liệu', async () => {
    const { fixture, host, chart } = await dung();
    host.loading.set(true);
    await fixture.whenStable();
    expect(await chart.getState()).toBe('loading');
  });

  it('hơn 100 nhóm: bảng tóm tắt mỗi chuỗi thay cho 100+ hàng', async () => {
    const { fixture, host, chart } = await dung();
    const many = Array.from({ length: 101 }, (_, i) => ({ id: `c${i}`, label: `N${i}` }));
    host.categories.set(many);
    host.series.set([paid(many.map((_, i) => i))]);
    await fixture.whenStable();
    const rows = await chart.getTableRows();
    expect(rows.length).toBe(1);
    expect(rows[0]?.[0]).toBe('Đã thu: 101 điểm; nhỏ nhất 0; lớn nhất 100; đầu 0; cuối 100.');
  });

  it('pie kèm toggle: ẩn phần đầu thì màu lát và chỉ số tooltipRows vẫn theo chỉ số gốc, khớp chú giải', async () => {
    const { fixture, host, chart, instances } = await dung();
    host.categories.set(['Toán', 'Lý', 'Hoá'].map((label, i) => ({ id: `p${i}`, label })));
    host.series.set([
      { id: 'mon', label: 'Cơ cấu', kind: 'pie', tone: 'series-1', values: [30, 20, 10] },
    ]);
    await fixture.whenStable();
    await chart.toggleLegend('Toán');
    await fixture.whenStable();

    const probe: HTMLElement = fixture.nativeElement.querySelector('.core-chart__probe');
    const tones = readChartTokens(probe).tones;
    const option = instances[0]?.options.at(-1)?.option as {
      series: { data: { name: string; itemStyle: { color: string } }[] }[];
      tooltip: { formatter: (p: unknown) => string };
    };
    const data = option.series[0]?.data ?? [];
    expect(data.map((d) => d.name)).toEqual(['Lý', 'Hoá']);
    expect(data[0]?.itemStyle.color).toBe(tones['series-2']);
    expect(data[1]?.itemStyle.color).toBe(tones['series-3']);

    option.tooltip.formatter({ data: { categoryIndex: 0 } });
    expect(host.tooltipRows).toHaveBeenLastCalledWith(1);
  });

  it('đổi theme (data-core-theme-switching ép transition: none) không làm token chuyển động về 0', async () => {
    const { fixture } = await dung();
    await fixture.whenStable();
    const probe: HTMLElement = fixture.nativeElement.querySelector('.core-chart__probe');
    const html = document.documentElement;
    html.setAttribute('data-core-theme-switching', '');
    try {
      const { motion } = readChartTokens(probe);
      expect(motion.enterMs).toBeGreaterThan(0);
      expect(motion.updateMs).toBeGreaterThan(0);
      expect(motion.staggerMs).toBeGreaterThan(0);
      expect(motion.easing).toContain('cubic-bezier');
    } finally {
      html.removeAttribute('data-core-theme-switching');
    }
  });

  it('giảm chuyển động (transition-duration: 0.01ms lên mọi phần tử) không làm các tông về cùng một màu', async () => {
    const { fixture } = await dung();
    await fixture.whenStable();
    const probe: HTMLElement = fixture.nativeElement.querySelector('.core-chart__probe');
    const chuan = readChartTokens(probe);
    // Mô phỏng khối F63 của styles.scss: chỉ đặt thời lượng, không đụng `transition-property`.
    const style = document.createElement('style');
    style.textContent = '*, *::before, *::after { transition-duration: 0.01ms !important; }';
    document.head.append(style);
    try {
      void getComputedStyle(probe).color; // chốt kiểu đã tính trước khi đổi `data-probe`, như lúc trang đã dựng xong
      const { tones } = readChartTokens(probe);
      const chuoi = (
        ['series-1', 'series-2', 'series-3', 'series-4', 'series-5', 'series-6'] as const
      ).map((t) => tones[t]);
      expect(new Set(chuoi).size).toBeGreaterThan(1);
      expect(tones).toEqual(chuan.tones);
    } finally {
      style.remove();
    }
  });

  it('huỷ: dispose thể hiện; huỷ trước khi thư viện về thì không init', async () => {
    const { fixture, host, instances } = await dung();
    await fixture.whenStable();
    host.hien.set(false);
    await fixture.whenStable();
    expect(instances[0]?.disposed).toBe(true);

    let xong!: (e: ChartEngine) => void;
    const cho = new Promise<ChartEngine>((r) => (xong = r));
    TestBed.resetTestingModule();
    const sau = await dung(() => cho, true);
    sau.fixture.detectChanges();
    sau.host.hien.set(false);
    sau.fixture.detectChanges();
    const { engine, instances: muon } = fakeEngine();
    xong(engine);
    await sau.fixture.whenStable();
    expect(muon.length).toBe(0);
  });
});
