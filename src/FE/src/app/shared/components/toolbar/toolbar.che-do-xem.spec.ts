import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { CoreViewManager, CoreViews } from '../view-manager/public-api';
import { CoreToolbar } from './toolbar.component';
import type { ToolbarConfig } from './toolbar.types';

/**
 * Toolbar.md, vùng chế độ xem: tên ngắn hiển thị ĐỦ chữ; tên dài mới cắt `…`, trần theo token
 * `--core-toolbar-view-max-width`; hàng không đổi cao, ô tìm không bị đẩy khi đổi tên. Số đo là hộp thật trong Chromium
 * — lỗi cũ chỉ lộ khi ViewManager nằm trong `.vung-xem` của Toolbar (phần trăm vòng của `max-inline-size`).
 */
const BAN_DICH: TranslationObject = {
  chung: { timKiem: { goiY: 'Tìm kiếm' }, cheDoXem: { nut: 'Chế độ xem' } },
  k: { tim: 'Mã hoặc tên' },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

const CAU_HINH: ToolbarConfig = { search: { placeholderKey: 'k.tim' }, views: true };

@Component({
  imports: [CoreToolbar, CoreViewManager],
  template: `
    <ng-template #xem><core-view-manager [views]="cheDo()" /></ng-template>
    <div [style.width]="rong()">
      <core-toolbar [config]="cauHinh" [viewsTemplate]="xem" />
    </div>
  `,
})
class Host {
  readonly rong = signal('1200px');
  readonly cauHinh = CAU_HINH;
  readonly cheDo = signal(taoCheDoXem('Tiêu chuẩn'));
}

function taoCheDoXem(ten: string): CoreViews {
  return new CoreViews({
    current: () => ({ query: '', filters: {}, sort: { active: '', direction: '' } }),
    apply: () => undefined,
    standardName: ten,
  });
}

describe('CoreToolbar — vùng chế độ xem', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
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
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const ten = (): HTMLElement => goc().querySelector<HTMLElement>('.core-view-manager__name')!;
  const hop = (s: string): DOMRect => goc().querySelector(s)!.getBoundingClientRect();
  const doiTen = async (t: string): Promise<void> => {
    host.cheDo.set(taoCheDoXem(t));
    await fixture.whenStable();
  };
  const docTran = (): number => {
    const vung = goc().querySelector<HTMLElement>('.vung-xem')!;
    return parseFloat(getComputedStyle(vung).maxWidth);
  };

  it('tên ngắn "Tiêu chuẩn" hiển thị đủ chữ, không bị cắt', () => {
    expect(ten().scrollWidth).toBeLessThanOrEqual(ten().clientWidth);
  });

  it('tên ngắn khác độ dài vẫn đủ chữ ở cả khung rộng lẫn khung hẹp 700px', async () => {
    for (const rong of ['1200px', '700px']) {
      host.rong.set(rong);
      for (const t of ['Tiêu chuẩn', 'Đang dùng', 'Khối Kinh doanh']) {
        await doiTen(t);
        expect(ten().scrollWidth, `${t} ở ${rong}`).toBeLessThanOrEqual(ten().clientWidth);
      }
    }
  });

  it('tên dài cắt "…" một dòng, vùng chế độ xem không vượt trần token, hàng không đổi cao, ô tìm không dời', async () => {
    const caoTruoc = hop('.khung').height;
    const timTruoc = hop('.vung-tim').left;
    await doiTen('Khối Kinh doanh · đang sử dụng · cập nhật 90 ngày trước · phạm vi toàn tập đoàn');
    expect(ten().scrollWidth).toBeGreaterThan(ten().clientWidth);
    expect(getComputedStyle(ten()).textOverflow).toBe('ellipsis');
    expect(hop('.vung-xem').width).toBeLessThanOrEqual(docTran() + 1);
    expect(hop('.khung').height).toBe(caoTruoc);
    expect(hop('.vung-tim').left).toBe(timTruoc);
  });
});
