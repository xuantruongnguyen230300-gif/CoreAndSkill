import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import type { CorePageSize } from './page-items';
import { CorePagination, type CorePageState } from './pagination.component';
import { PaginationHarness } from './pagination.harness';
import { giaTriToken } from '../../../core/theme/do-token.testing';

// Câu của bảng *Khoá i18n* ở Design/Components/Pagination.md.
const BAN_DICH: TranslationObject = {
  chung: {
    phanTrang: {
      khoang: '{{tu}}–{{den}} / {{tong}}',
      khoangTrong: '0 / 0',
      nhan: 'Phân trang',
      truoc: 'Trước',
      sau: 'Sau',
      trangSo: 'Trang {{trang}}',
      soDongMoiTrang: 'Số dòng mỗi trang',
      trangDau: 'Trang đầu',
      trangCuoi: 'Trang cuối',
      toiTrang: 'Tới trang',
    },
  },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({
  imports: [CorePagination],
  template: `
    <div [style.width]="rong()">
      <core-pagination
        [totalCount]="tong()"
        [(page)]="trang"
        [(pageSize)]="coTrang"
        [busy]="ban()"
        [disabled]="khoa()"
        [label]="nhan()"
        (pageStateChange)="suKien.push($event)"
        (pageChange)="doiTrang = doiTrang + 1"
        (pageSizeChange)="doiCo = doiCo + 1"
      />
    </div>
  `,
})
class Host {
  readonly rong = signal('1000px');
  readonly tong = signal(195);
  readonly trang = signal(1);
  readonly coTrang = signal<CorePageSize>(20);
  readonly ban = signal(false);
  readonly khoa = signal(false);
  readonly nhan = signal<string | null>(null);
  readonly suKien: CorePageState[] = [];
  doiTrang = 0;
  doiCo = 0;
}

describe('CorePagination', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let thanh: PaginationHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_ID, useValue: 'vi' },
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderGia),
        }),
      ],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
    thanh = await TestbedHarnessEnvironment.loader(fixture).getHarness(PaginationHarness);
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const nut = (key: string): HTMLElement =>
    goc().querySelector<HTMLElement>(`[data-key="${key}"]`)!;

  it('nav có tên mặc định từ khoá dịch; label ghi đè được', async () => {
    expect(await thanh.getLabel()).toBe('Phân trang');
    host.nhan.set('Phân trang danh sách');
    expect(await thanh.getLabel()).toBe('Phân trang danh sách');
  });

  it('dòng a–b / N theo locale, không mang aria-live', async () => {
    host.tong.set(12345);
    host.trang.set(3);
    expect(await thanh.getSummary()).toBe('41–60 / 12.345');
    expect(goc().querySelector('[aria-live]')).toBeNull();
  });

  it('từ tám trang: đúng bảy ô, trang hiện hành aria-current="page"', async () => {
    expect(await thanh.getPageItems()).toEqual([1, 2, 3, 4, 5, '…', 10]);
    expect(nut('p1').getAttribute('aria-current')).toBe('page');
    expect(nut('p1').getAttribute('aria-label')).toBe('Trang 1');
    expect(goc().querySelector('.o--luoc')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('bấm số trang: page đổi, phát MỘT pageStateChange; bấm lại trang đang đứng thì không phát', async () => {
    await thanh.goToPage(4);
    expect(host.trang()).toBe(4);
    expect(host.suKien).toEqual([{ page: 4, pageSize: 20 }]);
    await thanh.goToPage(4);
    expect(host.suKien.length).toBe(1);
  });

  it('nút biên dùng aria-disabled, không disabled gốc; bấm bị bỏ qua', async () => {
    expect(await thanh.isPreviousDisabled()).toBe(true);
    expect(nut('first').hasAttribute('disabled')).toBe(false);
    await thanh.previous();
    await thanh.first();
    expect(host.suKien).toEqual([]);
    await thanh.last();
    expect(host.trang()).toBe(10);
    expect(await thanh.isNextDisabled()).toBe(true);
    await thanh.next();
    expect(host.suKien).toEqual([{ page: 10, pageSize: 20 }]);
  });

  it('đổi cỡ trang về trang 1, một sự kiện gộp; model sinh hai sự kiện riêng', async () => {
    host.trang.set(5);
    await thanh.setPageSize(50);
    expect(host.coTrang()).toBe(50);
    expect(host.trang()).toBe(1);
    expect(host.suKien).toEqual([{ page: 1, pageSize: 50 }]);
    expect(host.doiTrang).toBe(1);
    expect(host.doiCo).toBe(1);
    expect(await thanh.getPageSize()).toBe(50);
  });

  it('busy: aria-busy, mọi thao tác bỏ qua, select trả về pageSize, chỉ số trang giữ', async () => {
    host.trang.set(2);
    host.ban.set(true);
    expect(await thanh.isBusy()).toBe(true);
    expect(await thanh.isPreviousDisabled()).toBe(true);
    expect(await thanh.isNextDisabled()).toBe(true);
    await thanh.next();
    await thanh.goToPage(3);
    await thanh.setPageSize(100);
    await thanh.jumpTo(7);
    expect(host.suKien).toEqual([]);
    expect(await thanh.getPageSize()).toBe(20);
    expect(await thanh.getCurrentPage()).toBe(2);
  });

  it('disabled: khoá như busy nhưng không aria-busy', async () => {
    host.khoa.set(true);
    expect(await thanh.isBusy()).toBe(false);
    await thanh.next();
    expect(host.suKien).toEqual([]);
  });

  it('totalCount = 0: giữ khung, dòng 0 / 0, mọi nút aria-disabled', async () => {
    const caoTruoc = goc().querySelector('nav')!.getBoundingClientRect().height;
    host.tong.set(0);
    await fixture.whenStable();
    expect(await thanh.getSummary()).toBe('0 / 0');
    for (const k of ['first', 'prev', 'next', 'last', 'p1'])
      expect(nut(k).getAttribute('aria-disabled')).toBe('true');
    expect(goc().querySelector('nav')!.getBoundingClientRect().height).toBe(caoTruoc);
  });

  it('Tới trang: Enter đi tới trang, kẹp trong 1…số trang', async () => {
    await thanh.jumpTo(999);
    expect(host.trang()).toBe(10);
    await thanh.jumpTo(3);
    expect(host.trang()).toBe(3);
    expect(host.suKien.map((s) => s.page)).toEqual([10, 3]);
  });

  it('không tự lùi trang khi totalCount giảm', async () => {
    host.trang.set(9);
    host.tong.set(30);
    await fixture.whenStable();
    expect(host.trang()).toBe(9);
    expect(host.suKien).toEqual([]);
  });

  it('focus ở lại nút số vừa bấm dù dãy dịch chỗ', async () => {
    host.trang.set(5);
    await fixture.whenStable();
    nut('p6').focus();
    nut('p6').click();
    await fixture.whenStable();
    expect(host.trang()).toBe(6);
    expect(document.activeElement).toBe(nut('p6'));
    expect(await thanh.isFocused()).toBe(true);
  });

  it('nút Sau vừa thành aria-disabled vẫn giữ focus', async () => {
    host.trang.set(9);
    await fixture.whenStable();
    nut('next').focus();
    nut('next').click();
    await fixture.whenStable();
    expect(nut('next').getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(nut('next'));
  });

  it('ổn định bố cục: đổi trang không đổi cao thanh, không đổi bề rộng dãy số', async () => {
    const hop = (s: string): DOMRect => goc().querySelector(s)!.getBoundingClientRect();
    const truoc = { thanh: hop('nav'), day: hop('.day') };
    for (const p of [5, 6, 10]) {
      await thanh.goToPage(p);
      await fixture.whenStable();
      expect(hop('nav').height).toBe(truoc.thanh.height);
      expect(hop('.day').width).toBe(truoc.day.width);
    }
  });

  it('vùng chứa hẹp (≤ 820px): ẩn dãy số, hiện "Trang X"; chiều cao không đổi', async () => {
    const cao = goc().querySelector('nav')!.getBoundingClientRect().height;
    host.rong.set('600px');
    host.trang.set(4);
    await fixture.whenStable();
    expect(getComputedStyle(goc().querySelector('.day')!).display).toBe('none');
    expect((goc().querySelector('.trang-hep') as HTMLElement).textContent?.trim()).toBe('Trang 4');
    expect(await thanh.getCurrentPage()).toBe(4);
    expect(goc().querySelector('nav')!.getBoundingClientRect().height).toBe(cao);
  });

  it('vùng bấm ≥ 24×24px', () => {
    for (const k of ['first', 'prev', 'p1', 'next', 'last']) {
      const r = nut(k).getBoundingClientRect();
      expect(r.width).toBeGreaterThanOrEqual(24);
      expect(r.height).toBeGreaterThanOrEqual(24);
    }
  });

  it('ô chọn cỡ trang: không mũi tên gốc; chevron của Core đúng cỡ, nằm trong ô sát mép, không chặn chuột', () => {
    const chon = goc().querySelector<HTMLElement>('select.chon')!;
    const mui = goc().querySelector<HTMLElement>('.co-trang core-icon.chon-mui')!;
    expect(getComputedStyle(chon).appearance).toBe('none');
    expect(mui).not.toBeNull();
    expect(getComputedStyle(mui).pointerEvents).toBe('none');
    const o = chon.getBoundingClientRect();
    const m = mui.getBoundingClientRect();
    // Cùng cỡ icon với Combobox, DatePicker (bậc `sm`).
    const cap = parseFloat(giaTriToken('width', '--core-size-icon-sm'));
    expect(m.width).toBeCloseTo(cap, 1);
    // Cách mép phải của ô đúng khoảng đệm ngang của ô (cùng đệm với chữ ở mép trái) và căn giữa theo chiều dọc.
    const dem = parseFloat(giaTriToken('paddingLeft', '--core-space-inset-md'));
    expect(o.right - m.right).toBeCloseTo(dem, 1);
    expect(m.top + m.height / 2).toBeCloseTo(o.top + o.height / 2, 0);
    // Chữ không chạy xuống dưới icon.
    expect(parseFloat(getComputedStyle(chon).paddingRight)).toBeGreaterThanOrEqual(dem + cap);
  });
});
