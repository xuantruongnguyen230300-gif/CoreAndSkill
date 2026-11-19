import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { PagedList } from '../../../../../core/http/paged.model';
import { DonVi } from '../../models/don-vi.model';
import { DonViService } from '../../services/don-vi.service';
import { DanhSachDonViPage } from './danh-sach-don-vi.page';
import { LIST_VIEWS_GIA, PHIEN_GIA } from './danh-sach-don-vi.testing';

/**
 * GIỮ HÀNH VI TRƯỚC KHI GỠ PRIMENG — ADR-0131 quyết định 17, bước 2.0b, lượt B/6 (Menu).
 *
 * Màn "Đơn vị" là nơi duy nhất mà dữ liệu menu để mục `danger` ("Ngưng") đứng ĐẦU danh sách và menu
 * phải tự dồn nó xuống cuối, kèm vạch ngăn. Cũng là nơi mục menu khoá lại (không kèm lý do) khi đang
 * có một thao tác ngưng/bật gửi dở. Mở menu THẬT; chỉ truy vấn theo vai trò, tên truy cập, `aria-*`,
 * output và trạng thái — không lớp `.p-*`.
 *
 * Khẳng định theo chữ thử của loader dưới đây (cùng khoá thật của màn), không theo bản dịch tiếng
 * Việt thật (06-testing-strategy.md §2.4).
 */

const CHU: TranslationObject = {
  donVi: {
    menu: {
      moMenu: 'Mo menu {{ten}}',
      ngung: 'Ngung',
      batLai: 'Bat lai',
      khoiPhuc: 'Khoi phuc',
      taoQuanTri: 'Tao quan tri',
    },
  },
};

class LoaderThu extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(CHU);
  }
}

const DANG_HOAT_DONG: DonVi = {
  id: 'dv-hoat-dong',
  code: 'HD',
  name: 'Don vi hoat dong',
  isActive: true,
  createdAt: null,
};
const DA_NGUNG: DonVi = {
  id: 'dv-da-ngung',
  code: 'DN',
  name: 'Don vi da ngung',
  isActive: false,
  createdAt: null,
};

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DanhSachDonViPage — giữ hành vi Menu (mục danger dồn cuối, mục khoá khi đang xử lý)', () => {
  let fixture: ComponentFixture<DanhSachDonViPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<DonViService, 'danhSach' | 'datTrangThai'>>;

  beforeEach(async () => {
    service = { danhSach: vi.fn(), datTrangThai: vi.fn() };
    service.danhSach.mockReturnValue(
      of({
        items: [DANG_HOAT_DONG, DA_NGUNG],
        page: 1,
        pageSize: 20,
        totalCount: 2,
      } as PagedList<DonVi>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachDonViPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: DonViService, useValue: service },
        LIST_VIEWS_GIA,
        PHIEN_GIA,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderThu),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachDonViPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
  });

  /** Chờ điều kiện đúng, vẽ lại giữa các lần thử; quá hạn thì ném kèm lời mô tả. */
  async function choDen<T>(
    layGiaTri: () => T | null | undefined | false,
    moTa: string,
    hanMs = 3000,
  ): Promise<T> {
    const han = Date.now() + hanMs;
    for (;;) {
      fixture.detectChanges();
      const v = layGiaTri();
      if (v) return v;
      if (Date.now() > han) throw new Error(`Hết ${hanMs}ms chờ: ${moTa}`);
      await cho(20);
    }
  }

  function nutMenu(tenDonVi: string): HTMLButtonElement {
    const nut = el.querySelector<HTMLButtonElement>(
      `button[aria-haspopup="menu"][aria-label="Mo menu ${tenDonVi}"]`,
    );
    if (!nut) throw new Error(`Không thấy nút menu của hàng "${tenDonVi}"`);
    return nut;
  }

  const dsMenu = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));
  const tenTruyCap = (e: Element): string =>
    e.getAttribute('aria-label') ?? (e.textContent ?? '').trim();

  async function moMenu(tenDonVi: string): Promise<HTMLElement> {
    nutMenu(tenDonVi).click();
    return choDen(
      () => dsMenu().find((m) => m.getAttribute('aria-label') === `Mo menu ${tenDonVi}`),
      `menu của hàng "${tenDonVi}" hiện`,
    );
  }

  function muc(menu: HTMLElement, ten: string): HTMLElement {
    const m = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
      (e) => tenTruyCap(e) === ten,
    );
    if (!m) throw new Error(`Menu không có mục "${ten}"`);
    return m;
  }

  /** Bấm như người dùng: tại tâm phần tử, vào đúng phần tử nằm trên cùng ở đó (xem spec Vai trò). */
  function bam(e: Element): void {
    const r = e.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const dich = document.elementFromPoint(x, y);
    if (!dich || !e.contains(dich)) {
      throw new Error('Không bấm được: phần tử bị che hoặc nằm ngoài khung nhìn');
    }
    dich.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }),
    );
  }

  /** Mục và vạch ngăn theo đúng thứ tự trong DOM, vạch ngăn ghi là `—`. */
  const thuTu = (menu: HTMLElement): string[] =>
    Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="separator"]')).map(
      (e) => (e.getAttribute('role') === 'separator' ? '—' : tenTruyCap(e)),
    );

  const hopThoai = (): Element | null =>
    document.querySelector('[role="dialog"], [role="alertdialog"]');

  it('đơn vị đang hoạt động: dữ liệu để "Ngưng" (danger) ĐẦU, menu dồn nó xuống CUỐI sau một vạch ngăn', async () => {
    const menu = await moMenu(DANG_HOAT_DONG.name);

    expect(thuTu(menu)).toStrictEqual(['Khoi phuc', 'Tao quan tri', '—', 'Ngung']);
  });

  it('đơn vị đã ngưng: không có mục danger nên không có vạch ngăn; "Bật lại" đứng đầu', async () => {
    const menu = await moMenu(DA_NGUNG.name);

    expect(thuTu(menu)).toStrictEqual(['Bat lai', 'Khoi phuc', 'Tao quan tri']);
  });

  // Screens/20-don-vi.md bảng Quyết định, dòng hai icon: ngưng và bật lại là HAI icon SAP (Q4).
  const iconCua = (menu: HTMLElement, ten: string): string | null =>
    muc(menu, ten).querySelector('core-icon')?.getAttribute('data-icon') ?? null;

  it('icon của mục, đơn vị đang hoạt động: "Ngưng" media-pause, "Khôi phục" key, "Tạo quản trị" add', async () => {
    const menu = await moMenu(DANG_HOAT_DONG.name);

    expect(iconCua(menu, 'Ngung')).toBe('media-pause');
    expect(iconCua(menu, 'Khoi phuc')).toBe('key');
    expect(iconCua(menu, 'Tao quan tri')).toBe('add');
  });

  it('icon của mục, đơn vị đã ngưng: "Bật lại" media-play — KHÁC icon của "Ngưng"', async () => {
    const menu = await moMenu(DA_NGUNG.name);

    expect(iconCua(menu, 'Bat lai')).toBe('media-play');
  });

  it('bấm "Ngưng" (danger) → mở hộp xác nhận, CHƯA gọi API; menu đóng, nút ⋯ aria-expanded=false', async () => {
    const menu = await moMenu(DANG_HOAT_DONG.name);

    bam(muc(menu, 'Ngung'));

    await choDen(hopThoai, 'hộp xác nhận ngưng hiện');
    expect(service.datTrangThai).not.toHaveBeenCalled();
    await choDen(() => dsMenu().length === 0, 'menu đóng sau khi chọn mục');
    expect(nutMenu(DANG_HOAT_DONG.name).getAttribute('aria-expanded')).toBe('false');
  });

  it('bấm "Bật lại" trên đơn vị đã ngưng → gọi API với (id, true) NGAY, không hộp xác nhận', async () => {
    service.datTrangThai.mockReturnValue(of(void 0));
    const menu = await moMenu(DA_NGUNG.name);

    bam(muc(menu, 'Bat lai'));

    await choDen(() => service.datTrangThai.mock.calls.length > 0, 'API đặt trạng thái được gọi');
    expect(service.datTrangThai).toHaveBeenCalledExactlyOnceWith(DA_NGUNG.id, true);
    expect(hopThoai()).toBeNull();
  });

  it('bấm "Khôi phục" → mở hộp của đúng thao tác, menu đóng', async () => {
    const menu = await moMenu(DANG_HOAT_DONG.name);

    bam(muc(menu, 'Khoi phuc'));

    await choDen(() => document.querySelector('[role="dialog"]'), 'hộp khôi phục hiện');
    await choDen(() => dsMenu().length === 0, 'menu đóng sau khi chọn mục');
  });

  it('đang có thao tác gửi dở trên một hàng → mọi mục menu CỦA HÀNG ĐÓ khoá lại (aria-disabled), hàng khác vẫn bật', async () => {
    const guiDo = new Subject<void>();
    service.datTrangThai.mockReturnValue(guiDo);
    const menuDaNgung = await moMenu(DA_NGUNG.name);
    bam(muc(menuDaNgung, 'Bat lai'));
    await choDen(() => dsMenu().length === 0, 'menu đóng sau khi chọn mục');

    const menuLai = await moMenu(DA_NGUNG.name);
    const trangThai = Array.from(menuLai.querySelectorAll<HTMLElement>('[role="menuitem"]')).map(
      (m) => m.getAttribute('aria-disabled'),
    );
    expect(trangThai).toStrictEqual(['true', 'true', 'true']);

    nutMenu(DANG_HOAT_DONG.name).click();
    const menuHangKhac = await choDen(
      () => dsMenu().find((m) => m.getAttribute('aria-label') === `Mo menu ${DANG_HOAT_DONG.name}`),
      'menu của hàng khác hiện',
    );
    const khac = Array.from(menuHangKhac.querySelectorAll<HTMLElement>('[role="menuitem"]')).map(
      (m) => m.getAttribute('aria-disabled') ?? 'false',
    );
    expect(khac).toStrictEqual(['false', 'false', 'false']);
    guiDo.complete();
  });
});
