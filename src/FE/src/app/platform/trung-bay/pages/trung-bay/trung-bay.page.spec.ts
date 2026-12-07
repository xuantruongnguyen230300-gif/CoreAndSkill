import { provideZonelessChangeDetection } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { ThemeService } from '../../../../core/theme/theme.service';
import { ToastService } from '../../../../core/toast/toast.service';
import { choChuyenDongXong } from '../../../../shared/components/chuyen-dong.testing';
import { DialogHarness } from '../../../../shared/components/dialog/dialog.harness';
import { SegmentedHarness } from '../../../../shared/components/segmented/segmented.harness';
import { NHOM_TRUNG_BAY } from '../../models/trung-bay.model';
import { TrungBayPage } from './trung-bay.page';

/** Bảng dịch chỉ có nhãn công tắc giao diện (khoá chung `khung.theme.*`): chữ của trang trưng bày viết thẳng, không qua i18n (ADR-0131 quyết định 15). */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ khung: { theme: { nhan: 'Giao diện', sang: 'Sáng', toi: 'Tối' } } });
  }
}

const GOC = document.documentElement;

function xoaDauVetTheme(): void {
  localStorage.removeItem('theme');
  GOC.removeAttribute('data-core-color');
}

/**
 * Trang trưng bày (ADR-0131 quyết định 15): khung của trang, không phải từng component — mỗi component
 * đã có spec riêng. Kiểm hành vi của khung: mỗi component một `<section>` có `h2` và id ổn định, mục lục
 * khớp section, công tắc sáng/tối đổi theme thật, mục lục cuộn tới neo.
 */
describe('TrungBayPage', () => {
  let harness: RouterTestingHarness;
  let goc: HTMLElement;

  beforeEach(async () => {
    xoaDauVetTheme();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'trung-bay', component: TrungBayPage }]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/trung-bay', TrungBayPage);
    goc = harness.routeNativeElement as HTMLElement;
  });

  afterEach(() => {
    xoaDauVetTheme();
  });

  /** Công tắc sáng/tối của đầu trang — trang còn nhiều `core-segmented` của mục Segmented, nên chọn theo tên nhóm. */
  const congTacGiaoDien = (): Promise<SegmentedHarness> =>
    TestbedHarnessEnvironment.loader(harness.fixture).getHarness(
      SegmentedHarness.with({ label: 'Giao diện' }),
    );
  const cacSection = (): HTMLElement[] =>
    Array.from(goc.querySelectorAll<HTMLElement>('main section.muc[id]'));
  const idTheoMucLuc = NHOM_TRUNG_BAY.flatMap((n) => n.muc.map((m) => m.id));

  it('có một h1 duy nhất', () => {
    expect(goc.querySelectorAll('h1')).toHaveLength(1);
  });

  it('mỗi component một section, đúng tập và đúng thứ tự của mục lục', () => {
    expect(cacSection().map((s) => s.id)).toEqual(idTheoMucLuc);
  });

  it('mỗi section có đúng một h2 tiêu đề có chữ với id <id section>-tieu-de, và section gán nhãn bằng h2 đó', () => {
    // Component được trưng bày có thể tự vẽ h2 của nó (phần của khuôn trang chi tiết, đầu trang): h2 tiêu đề
    // của section là h2 mang id theo quy ước, nên chỉ đếm theo id.
    for (const s of cacSection()) {
      const tieuDe = s.querySelectorAll(`h2[id="${s.id}-tieu-de"]`);
      expect(tieuDe, s.id).toHaveLength(1);
      expect((tieuDe[0].textContent ?? '').trim(), s.id).not.toBe('');
      expect(s.getAttribute('aria-labelledby'), s.id).toBe(tieuDe[0].id);
    }
  });

  it('không id nào trong trang bị trùng — ca lưới nhắm theo id phải trúng đúng một phần tử', () => {
    const cacId = Array.from(goc.querySelectorAll('[id]')).map((e) => e.id);
    const trung = cacId.filter((id, i) => cacId.indexOf(id) !== i);
    expect(trung).toEqual([]);
  });

  it('mục lục có một liên kết cho mỗi section, chữ của nó là chữ của h2, neo bằng fragment', () => {
    const lienKet = Array.from(goc.querySelectorAll<HTMLAnchorElement>('nav.trang__muc-luc a'));
    expect(lienKet.map((a) => a.hash.slice(1))).toEqual(idTheoMucLuc);
    for (const a of lienKet) {
      const h2 = goc.querySelector(`#${a.hash.slice(1)}-tieu-de`);
      expect((a.textContent ?? '').trim(), a.hash).toBe((h2?.textContent ?? '').trim());
    }
  });

  it('mỗi nhóm của mục lục có tên và có ít nhất một mục', () => {
    expect(NHOM_TRUNG_BAY.length).toBeGreaterThan(0);
    for (const n of NHOM_TRUNG_BAY) {
      expect(n.ten).not.toBe('');
      expect(n.muc.length, n.ten).toBeGreaterThan(0);
    }
  });

  describe('công tắc sáng/tối', () => {
    it('chọn tối: ThemeService nhận "dark", <html> mang data-core-color="dark" và color-scheme đổi sang dark', async () => {
      const congTac = await congTacGiaoDien();

      await congTac.select({ value: 'dark' });

      expect(TestBed.inject(ThemeService).preference()).toBe('dark');
      expect(GOC.getAttribute('data-core-color')).toBe('dark');
      expect(getComputedStyle(GOC).colorScheme).toBe('dark');
    });

    it('chọn lại sáng: color-scheme về light, và công tắc hiện "Sáng" là mục đang chọn', async () => {
      const congTac = await congTacGiaoDien();
      await congTac.select({ value: 'dark' });

      await congTac.select({ value: 'light' });

      expect(GOC.getAttribute('data-core-color')).toBe('light');
      expect(getComputedStyle(GOC).colorScheme).toBe('light');
      expect(await congTac.getSelectedLabel()).toBe('Sáng');
    });

    it('lựa chọn được nhớ ở khoá `theme` của Core — cùng khoá với phần còn lại của app', async () => {
      const congTac = await congTacGiaoDien();

      await congTac.select({ value: 'dark' });

      expect(localStorage.getItem('theme')).toBe('dark');
    });
  });

  describe('section lớp nổi và dữ liệu', () => {
    const nutTrong = (id: string, chi: number): HTMLButtonElement => {
      const nut = goc.querySelectorAll<HTMLButtonElement>(`#${id} button`)[chi];
      if (!nut) throw new Error(`không có nút thứ ${chi} trong #${id}`);
      return nut;
    };
    const boDocTaiLieu = () => TestbedHarnessEnvironment.documentRootLoader(harness.fixture);

    it('dialog: nút mở dựng hộp thật trong lớp nổi, Escape đóng nó', async () => {
      nutTrong('dialog', 0).click();
      const loader = boDocTaiLieu();

      const hop = await loader.getHarness(DialogHarness);
      expect(await hop.getRole()).toBe('dialog');
      await hop.pressEscape();
      // Hộp ra có chiều ra: còn trong DOM (inert) tới hết hoạt cảnh rồi mới gỡ.
      await choChuyenDongXong();

      expect(await loader.getAllHarnesses(DialogHarness)).toHaveLength(0);
    });

    it('toast: nút "Hiện bốn toast" đẩy bốn toast — mỗi tone một — vào ToastService', () => {
      const toast = TestBed.inject(ToastService);

      nutTrong('toast', 4).click();

      expect(toast.danhSach().map((t) => t.tone)).toStrictEqual([
        'thanhCong',
        'thongTin',
        'canhBao',
        'loi',
      ]);
      toast.clear();
    });

    it('value-help: có đúng một hàng giá trị hiện tại mang aria-current="true" và dấu ✓', () => {
      const hang = goc.querySelectorAll('#value-help tr[aria-current="true"]');

      expect(hang).toHaveLength(1);
      expect(hang[0].textContent).toContain('Nhân sự');
      expect(hang[0].querySelector('.core-value-help__current')).not.toBeNull();
    });

    it('table: bảng native có hàng đang mở aria-current và đủ bốn dấu hiệu tô sáng', () => {
      const bang = goc.querySelector('#table');

      expect(bang?.querySelectorAll('tr[aria-current="true"]').length).toBeGreaterThanOrEqual(1);
      for (const dauHieu of ['danger', 'warning', 'success', 'info']) {
        expect(bang?.querySelector(`tr[data-highlight="${dauHieu}"]`), dauHieu).not.toBeNull();
      }
    });
  });
});

describe('TrungBayPage — neo của mục lục', () => {
  beforeEach(() => {
    xoaDauVetTheme();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'trung-bay', component: TrungBayPage }]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
  });

  afterEach(() => {
    xoaDauVetTheme();
  });

  it('mở /trung-bay#<id> thì cuộn tới đúng section có id đó', async () => {
    const cuon = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/trung-bay#switch', TrungBayPage);
    await harness.fixture.whenStable();

    const dich = cuon.mock.contexts.map((c) => (c as HTMLElement).id);
    expect(dich).toContain('switch');
  });

  it('mở /trung-bay không neo thì không cuộn', async () => {
    const cuon = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/trung-bay', TrungBayPage);
    await harness.fixture.whenStable();

    expect(cuon).not.toHaveBeenCalled();
  });
});
