import { Component, LOCALE_ID, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { HomeBlockView, HomeDebtor } from '../../models/home.model';
import { HomeDebtBlockComponent } from './home-debt-block.component';

class DichGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      trungTam: {
        trangChu: {
          debt: {
            title: 'Học sinh còn nợ nhiều nhất',
            subtitle: 'Cộng dồn mọi tháng',
            viewAll: 'Xem tất cả',
            multiClass: 'Nhiều lớp',
            col: {
              student: 'Học sinh',
              class: 'Lớp',
              since: 'Nợ từ tháng',
              months: 'Số tháng nợ',
              amount: 'Còn nợ',
            },
          },
          empty: { debt: 'Không có khoản nợ' },
          error: { block: 'Không tải được số liệu của khối này.' },
        },
      },
      chung: { thuLai: 'Thử lại' },
    });
  }
}

const AN: HomeDebtor = {
  studentId: 'h1',
  studentName: 'Nguyễn Văn An',
  classCount: 2,
  className: null,
  oldestMonth: '2026-09-01',
  monthCount: 2,
  remaining: 1_400_000,
};
const BAO: HomeDebtor = {
  studentId: 'h2',
  studentName: 'Trần Gia Bảo',
  classCount: 1,
  className: 'Toán 9A',
  oldestMonth: '2026-10-01',
  monthCount: 1,
  remaining: 800_000,
};

@Component({
  imports: [HomeDebtBlockComponent],
  template: `<app-home-debt-block
    [debtors]="debtors()"
    [view]="view()"
    label="Học sinh còn nợ nhiều nhất"
    (retry)="retry()"
  />`,
})
class Host {
  readonly debtors = signal<readonly HomeDebtor[]>([AN, BAO]);
  readonly view = signal<HomeBlockView>('ready');
  readonly retry = vi.fn();
}

describe('HomeDebtBlockComponent — học sinh còn nợ nhiều nhất (TC-US-06, Screens/43)', () => {
  async function dung(truoc?: (h: Host) => void) {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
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
    return {
      fixture,
      host: fixture.componentInstance,
      root: fixture.nativeElement as HTMLElement,
      ve,
    };
  }

  const text = (e: Element | null) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it('đúng năm cột theo thứ tự, không cột "Quá hạn" (TC-AC-06.7, Q-64)', async () => {
    const { root } = await dung();
    expect(Array.from(root.querySelectorAll('thead th')).map((th) => text(th))).toEqual([
      'Học sinh',
      'Lớp',
      'Nợ từ tháng',
      'Số tháng nợ',
      'Còn nợ',
    ]);
  });

  it('mỗi học sinh một dòng; còn nợ ở hai lớp thì "Nhiều lớp"; nợ từ tháng MM/yyyy; còn nợ đủ đồng (TC-AC-06.9, 06.10, 01.12)', async () => {
    const { root } = await dung();
    const dong = Array.from(root.querySelectorAll('tbody tr[data-row]'));
    expect(dong).toHaveLength(2);
    const an = Array.from(dong[0].querySelectorAll('th, td')).map((c) => text(c));
    expect(an).toEqual([
      'Nguyễn Văn An',
      'Nhiều lớp',
      '09/2026',
      '2',
      expect.stringMatching(/^1\.400\.000\s₫$/),
    ]);
    expect(text(dong[1].querySelectorAll('th, td')[1])).toBe('Toán 9A');
  });

  it('có dòng: liên kết "Xem tất cả" ở hàng đầu khối, sang danh sách nợ của Học phí, lọc còn nợ (TC-AC-06.12)', async () => {
    const { root } = await dung();
    const lienKet = root.querySelector<HTMLAnchorElement>('a');
    expect(text(lienKet)).toBe('Xem tất cả');
    expect(lienKet!.getAttribute('href')).toMatch(/^\/trung-tam\/receivables\?status=unpaid/);
    expect(root.querySelector('h2')!.textContent!.trim()).toBe('Học sinh còn nợ nhiều nhất');
  });

  it('không có Toolbar, không cột chọn: lưới chỉ có tiêu đề cột và dòng (TC-AC-02.6)', async () => {
    const { root } = await dung();
    expect(root.querySelector('core-toolbar')).toBeNull();
    expect(root.querySelector('thead input[type="checkbox"]')).toBeNull();
  });

  it('không ai nợ: trạng thái rỗng kèm câu, liên kết "Xem tất cả" ẩn (TC-AC-06.5)', async () => {
    const { root } = await dung((h) => h.debtors.set([]));
    expect(root.textContent).toContain('Không có khoản nợ');
    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('tbody tr[data-row]')).toBeNull();
  });

  it('tải hỏng: câu lỗi của khối kèm "Thử lại" phát retry; không liên kết', async () => {
    const { root, host } = await dung((h) => h.view.set('error'));
    expect(root.textContent).toContain('Không tải được số liệu của khối này.');
    expect(root.querySelector('a')).toBeNull();
    const nut = Array.from(root.querySelectorAll('button')).find((b) =>
      text(b).includes('Thử lại'),
    )!;
    nut.click();
    expect(host.retry).toHaveBeenCalledTimes(1);
  });

  it('đang tải lần đầu: chưa liên kết, chưa dòng thật', async () => {
    const { root } = await dung((h) => h.view.set('loading'));
    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('tbody tr[data-row]')).toBeNull();
  });
});
