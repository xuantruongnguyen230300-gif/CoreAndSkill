import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { CardHarness } from '../card.harness';
import { CoreCard, CoreCardState } from './card';

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: {
        dangTai: 'Đang tải dữ liệu',
        card: {
          xemTatCa: 'Xem tất cả',
          demChu: 'Hiển thị {{count}} trên {{total}} mục',
          trong: 'Chưa có dữ liệu',
          loi: 'Không tải được dữ liệu. Hãy thử lại sau.',
        },
      },
    });
  }
}

@Component({
  imports: [CoreCard],
  template: `
    <core-card
      title="Đơn chờ duyệt"
      subtitle="Tháng 10"
      [headingLevel]="3"
      [state]="state()"
      [count]="5"
      [total]="12"
      link="/don"
      style="--core-card-body-min-height: 8rem"
    >
      <button coreCardActions type="button">Lọc</button>
      <p>Danh sách đơn</p>
      <button coreCardStateAction type="button">Thử lại</button>
    </core-card>
    <core-card title="Thẻ khác" clickable link="/khac">Nội dung</core-card>
    <core-card title="Giữ chỗ" [state]="state()" style="--core-card-body-min-height: 8rem">
      <p>Nội dung ngắn</p>
    </core-card>
  `,
})
class Host {
  readonly state = signal<CoreCardState>('ready');
}

describe('CardHarness', () => {
  async function dung() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const card = await loader.getHarness(CardHarness.with({ heading: 'Đơn chờ duyệt' }));
    const doi = async (s: CoreCardState) => {
      fixture.componentInstance.state.set(s);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, loader, card, doi };
  }

  it('đọc tiêu đề, cấp heading, phụ đề, bộ đếm, liên kết "Xem tất cả", nút hành động', async () => {
    const { card } = await dung();
    expect(await card.getHeading()).toBe('Đơn chờ duyệt');
    expect(await card.getHeadingLevel()).toBe(3);
    expect(await card.getSubtitle()).toBe('Tháng 10');
    expect(await card.getCount()).toBe('5/12');
    expect(await card.getViewAllLink()).toEqual({ href: '/don', name: 'Xem tất cả' });
    expect(await card.getActionLabels()).toEqual(['Lọc']);
    expect(await card.hasFooter()).toBe(false);
    expect(await card.isClickable()).toBe(false);
  });

  it('with({ state }) và isClickable tìm đúng thẻ', async () => {
    const { loader } = await dung();
    expect(
      await loader.getHarness(CardHarness.with({ state: 'ready', heading: 'Thẻ khác' })),
    ).toBeTruthy();
    const khac = await loader.getHarness(CardHarness.with({ heading: 'Thẻ khác' }));
    expect(await khac.isClickable()).toBe(true);
    expect(await khac.getViewAllLink()).toBeNull();
  });

  it('trạng thái dữ liệu: ready, không chữ trạng thái, không busy', async () => {
    const { card } = await dung();
    expect(await card.getState()).toBe('ready');
    expect(await card.getStateText()).toBeNull();
    expect(await card.isBusy()).toBe(false);
  });

  it('trạng thái tải: busy, bộ đếm ẩn, chữ ẩn "Đang tải dữ liệu"', async () => {
    const { card, doi } = await dung();
    await doi('loading');
    expect(await card.getState()).toBe('loading');
    expect(await card.isBusy()).toBe(true);
    expect(await card.getCount()).toBeNull();
    expect(await card.getStateText()).toBe('Đang tải dữ liệu');
  });

  it('trạng thái rỗng: chữ rỗng, nút hành động trạng thái, bộ đếm và "Xem tất cả" ẩn', async () => {
    const { card, doi } = await dung();
    await doi('empty');
    expect(await card.getState()).toBe('empty');
    expect(await card.getStateText()).toBe('Chưa có dữ liệu');
    expect(await card.getActionLabels()).toEqual(['Lọc', 'Thử lại']);
    expect(await card.getCount()).toBeNull();
    expect(await card.getViewAllLink()).toBeNull();
  });

  it('trạng thái lỗi: chữ lỗi, "Xem tất cả" vẫn có', async () => {
    const { card, doi } = await dung();
    await doi('error');
    expect(await card.getState()).toBe('error');
    expect(await card.getStateText()).toBe('Không tải được dữ liệu. Hãy thử lại sau.');
    expect(await card.getViewAllLink()).not.toBeNull();
  });

  // Thẻ có `link`: chân "Xem tất cả" ẩn ở `empty` nhưng giữ chỗ nên chiều cao thẻ không đổi.
  it('chiều cao thẻ KHÔNG đổi giữa ready, loading, empty, error (thân giữ chỗ)', async () => {
    const { loader, doi } = await dung();
    const card = await loader.getHarness(CardHarness.with({ heading: 'Giữ chỗ' }));
    const ready = await card.getHeight();
    expect(ready).toBeGreaterThan(0);
    for (const s of ['loading', 'empty', 'error'] as const) {
      await doi(s);
      expect(await card.getHeight(), `state=${s}`).toBeCloseTo(ready, 1);
    }
  });
});
