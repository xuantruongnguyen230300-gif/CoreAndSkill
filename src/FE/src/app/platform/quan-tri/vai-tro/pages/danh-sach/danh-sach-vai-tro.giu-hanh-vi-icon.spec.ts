import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList, PageQuery } from '../../../../../core/http/paged.model';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';
import { choHangGiuCho } from '../../../../../shared/components/data-grid/data-grid-host.testing';

/**
 * GHIM HÀNH VI ICON ở mức NƠI DÙNG (ADR-0152): màn Vai trò dùng IconButton ⋯ ở cột hành động, Menu hàng có icon,
 * DataGrid (icon sắp xếp, trạng thái tải lại), Toolbar (ô tìm, nút Thêm, nút "…" kèm liên kết ma trận), EmptyState
 * trong khe của lưới, hộp xác nhận (danger, ask) và FormField trong hộp thoại.
 *
 * Khẳng định theo `aria-hidden`, tên truy cập, `aria-sort`, `aria-busy`, `role`, `data-icon`, `animation-name` đã tính —
 * không theo lớp CSS bên trong component. Chữ hiển thị là khoá dịch (loader thử chỉ nạp vài khoá).
 */

const CHU: TranslationObject = {
  vaiTro: {
    menu: {
      moMenu: 'Mo menu {{ten}}',
      sua: 'Doi ten',
      xoa: 'Xoa',
      lyDoHeThong: 'Vai tro he thong khong sua duoc',
      lyDoDangDung: 'Dang co {{soNguoi}} nguoi dung',
    },
  },
};

class LoaderThu extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(CHU);
  }
}

const THUONG: VaiTro = {
  id: 'vt-thuong',
  name: 'Ke toan',
  description: null,
  isSystem: false,
  userCount: 0,
  createdAt: null,
  version: 'v1',
};
const HE_THONG: VaiTro = {
  id: 'vt-he-thong',
  name: 'Quan tri he thong',
  description: null,
  isSystem: true,
  userCount: 2,
  createdAt: null,
  version: 'v1',
};
const TRANG: PagedList<VaiTro> = {
  items: [THUONG, HE_THONG],
  page: 1,
  pageSize: 20,
  totalCount: 2,
};
const RONG: PagedList<VaiTro> = { items: [], page: 1, pageSize: 20, totalCount: 0 };

interface PageTest {
  moHopXoa(vt: VaiTro): void;
  hop: { onDismissAttempted(): void };
}

function loiMayChu(): ApiFailureError {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      error: { code: 'X', type: 'X', message: 'msg:X', messageParams: null, fieldErrors: null },
      traceId: 't',
    },
    500,
  );
}

/** Có phần tử nào trong cây (gồm chính nó) đang chạy animation CSS không. */
function dangQuay(goc: Element): boolean {
  return [goc, ...Array.from(goc.querySelectorAll('*'))].some((e) => {
    const ten = getComputedStyle(e).animationName;
    return ten !== 'none' && ten !== '';
  });
}

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DanhSachVaiTroPage — hành vi icon', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'xoa'>>;

  async function ve(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      await cho(0);
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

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

  async function dung(
    url = '/',
    be: (q: PageQuery) => Observable<PagedList<VaiTro>> = () => of(TRANG),
  ): Promise<void> {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), xoa: vi.fn<VaiTroService['xoa']>() };
    service.danhSach.mockImplementation(be);
    TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'x', tenantName: 'Cty A' }),
            coQuyen: () => true,
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderThu),
        }),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
  });

  const icon = (goc: Element): Element[] =>
    Array.from(goc.querySelectorAll('[aria-hidden="true"]'));
  const nutTheoChu = (goc: ParentNode, chu: string): HTMLButtonElement | undefined =>
    Array.from(goc.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );

  describe('nút ⋯ của hàng (IconButton chỉ có icon)', () => {
    const nutMenu = (ten: string): HTMLButtonElement =>
      el.querySelector<HTMLButtonElement>(
        `button[aria-haspopup="menu"][aria-label="Mo menu ${ten}"]`,
      )!;

    it('mỗi hàng có một nút ⋯: tên truy cập nêu tên hàng, không có chữ trong nút', async () => {
      await dung();

      for (const vt of [THUONG, HE_THONG]) {
        expect(nutMenu(vt.name), vt.name).not.toBeNull();
        expect(nutMenu(vt.name).textContent?.trim(), vt.name).toBe('');
      }
    });

    it('icon trong nút là trang trí: đúng một phần tử aria-hidden, là icon duy nhất của nút, nút không chữ', async () => {
      await dung();

      const nut = nutMenu(THUONG.name);
      expect(icon(nut).length).toBe(1);
      // [SỬA KHI THAY] icon nằm trong `core-icon` trong nội dung của nút (không còn là con trực tiếp).
      expect(nut.querySelectorAll('core-icon').length).toBe(1);
      expect(icon(nut)[0].closest('core-icon')).not.toBeNull();
      expect(nut.textContent?.trim()).toBe('');
    });
  });

  describe('menu hàng (icon của mục)', () => {
    const iconMuc = (muc: Element): Element[] => Array.from(muc.querySelectorAll('core-icon'));
    const tenMuc = (muc: Element): string | null =>
      muc.getAttribute('aria-label') ?? (muc.textContent ?? '').trim();

    async function moMenu(ten: string): Promise<HTMLElement[]> {
      el.querySelector<HTMLButtonElement>(
        `button[aria-haspopup="menu"][aria-label="Mo menu ${ten}"]`,
      )!.click();
      const menu = await choDen(
        () => document.querySelector<HTMLElement>('[role="menu"]'),
        `menu của hàng "${ten}" hiện`,
      );
      return Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    }

    it('cả hai mục (Sửa…, Xoá) đều có đúng một phần tử icon', async () => {
      await dung();

      const ds = await moMenu(THUONG.name);

      expect(ds.map(tenMuc)).toStrictEqual(['Doi ten', 'Xoa']);
      expect(ds.map((m) => iconMuc(m).length)).toStrictEqual([1, 1]);
    });

    it('icon không sinh chữ và không đổi tên truy cập: tên mục vẫn là nhãn', async () => {
      await dung();

      const ds = await moMenu(THUONG.name);

      expect(iconMuc(ds[0])[0].textContent?.trim()).toBe('');
      expect(tenMuc(ds[0])).toBe('Doi ten');
    });

    it('mục Xoá (danger) nằm cuối và giữ icon của nó', async () => {
      await dung();

      const ds = await moMenu(THUONG.name);

      expect(tenMuc(ds[ds.length - 1])).toBe('Xoa');
      expect(iconMuc(ds[ds.length - 1]).length).toBe(1);
    });

    it('vai trò hệ thống: chỉ "Xoá" bị khoá (aria-disabled) — "Sửa…" không khoá, mô tả đổi được (ADR-0159 quyết định 16) — cả hai vẫn giữ icon', async () => {
      await dung();

      const ds = await moMenu(HE_THONG.name);

      expect(ds.map((m) => m.getAttribute('aria-disabled'))).toStrictEqual([null, 'true']);
      expect(ds.map((m) => iconMuc(m).length)).toStrictEqual([1, 1]);
    });
  });

  describe('lưới (icon sắp xếp, trạng thái khi tải lại)', () => {
    const thSapXep = (): HTMLElement[] =>
      Array.from(el.querySelectorAll<HTMLElement>('thead th[aria-sort]'));
    const nutSapXep = (): HTMLButtonElement => thSapXep()[0].querySelector('button')!;
    const bang = (): HTMLTableElement =>
      el.querySelector<HTMLTableElement>('core-data-grid table')!;
    const thanDuLieu = (): HTMLElement =>
      el.querySelector<HTMLElement>('core-data-grid tbody.than')!;
    const tenIcon = (nut: Element): string | null =>
      nut.querySelector('core-icon')?.getAttribute('data-icon') ?? null;

    /** Bấm tiêu đề cột sắp xếp đầu: chưa sắp xếp → tăng dần → giảm dần → bỏ. */
    async function bamSapXep(): Promise<void> {
      nutSapXep().click();
      await ve();
    }

    /** Trả `Subject` giữ yên lần tải thứ hai (đổi sắp xếp) để lưới ở trạng thái tải lại trên dữ liệu cũ. */
    async function dungDeTaiLai(): Promise<Subject<PagedList<VaiTro>>> {
      const chua = new Subject<PagedList<VaiTro>>();
      await dung('/', (q) => (q.sortBy ? chua : of(TRANG)));
      await bamSapXep();
      return chua;
    }

    // DataGrid.md mục *Accessibility*: nút sắp xếp là chữ tiêu đề kèm MỘT icon trang trí — chưa sắp xếp thì icon mờ
    // `sort`, đang sắp xếp thì icon chiều `sort-ascending`/`sort-descending`.
    it('cột sắp xếp được: nút có chữ tiêu đề làm tên và đúng một icon trang trí không chữ; icon đổi theo chiều', async () => {
      await dung();

      expect(thSapXep().length).toBeGreaterThan(0);
      for (const th of thSapXep()) {
        const nut = th.querySelector('button')!;
        expect(nut.textContent?.trim()).toBeTruthy();
        expect(icon(nut).length).toBe(1);
        expect(icon(nut)[0].textContent?.trim()).toBe('');
      }
      expect(tenIcon(nutSapXep())).toBe('sort');
      await bamSapXep();
      expect(tenIcon(nutSapXep())).toBe('sort-ascending');
      await bamSapXep();
      expect(tenIcon(nutSapXep())).toBe('sort-descending');
      await bamSapXep();
      expect(tenIcon(nutSapXep())).toBe('sort');
    });

    it('cột không sắp xếp được (Loại): tiêu đề là chữ thuần, không nút, không icon', async () => {
      await dung();

      const th = el.querySelector<HTMLElement>('thead th[data-col="isSystem"]')!;
      expect(th.hasAttribute('aria-sort')).toBe(false);
      expect(th.querySelector('button')).toBeNull();
      expect(icon(th).length).toBe(0);
    });

    it('sắp xếp bằng tiêu đề: aria-sort đi none → ascending → descending, tên của nút không đổi', async () => {
      await dung();
      const ten = nutSapXep().textContent?.trim();
      expect(thSapXep()[0].getAttribute('aria-sort')).toBe('none');

      await bamSapXep();
      expect(thSapXep()[0].getAttribute('aria-sort')).toBe('ascending');
      expect(nutSapXep().textContent?.trim()).toBe(ten);

      await bamSapXep();
      expect(thSapXep()[0].getAttribute('aria-sort')).toBe('descending');
      expect(nutSapXep().textContent?.trim()).toBe(ten);
    });

    // DataGrid.md *Trạng thái* `loading`: dòng cũ GIỮ, mờ đi bằng `opacity` của thân (không skeleton, không lớp phủ
    // bận), `<table>` mang `aria-busy`; BusyIndicator đã rời bảng.
    it('đang tải lại (đã có dòng): <table> báo bận, dòng cũ GIỮ, thân đánh dấu `data-ban`, không lớp phủ bận', async () => {
      await dungDeTaiLai();

      expect(bang().getAttribute('aria-busy')).toBe('true');
      expect(thanDuLieu().hasAttribute('data-ban')).toBe(true);
      expect(el.querySelectorAll('tbody tr[data-row]').length).toBe(TRANG.items.length);
      expect(el.querySelector('core-busy-indicator')).toBeNull();
      expect(el.querySelector('tbody[data-core-loop]')).toBeNull();
    });

    it('đang tải lại: không phần tử nào trong vùng cuộn của lưới chạy animation (hết icon quay của lớp phủ)', async () => {
      await dungDeTaiLai();

      expect(dangQuay(el.querySelector('core-data-grid .vung-cuon')!)).toBe(false);
    });

    it('tải xong: hết aria-busy trên <table>, hết `data-ban`', async () => {
      const chua = await dungDeTaiLai();

      chua.next(TRANG);
      await ve();

      expect(bang().hasAttribute('aria-busy')).toBe(false);
      expect(thanDuLieu().hasAttribute('data-ban')).toBe(false);
    });

    it('đang tải lần đầu (chưa có dòng nào): hàng giữ chỗ trong vùng cuộn, ẩn khỏi trình đọc màn hình; không dòng dữ liệu', async () => {
      await dung('/', () => new Subject<PagedList<VaiTro>>());
      await choHangGiuCho(fixture);

      expect(el.querySelectorAll('tbody tr[data-row]').length).toBe(0);
      const giuCho = el.querySelector('core-data-grid tbody[data-core-loop]')!;
      expect(giuCho.getAttribute('aria-hidden')).toBe('true');
      expect(giuCho.querySelectorAll('tr').length).toBeGreaterThan(0);
      expect(bang().getAttribute('aria-busy')).toBe('true');
    });

    it('không tải: không phần tử nào trong lưới chạy animation', async () => {
      await dung();

      expect(dangQuay(el.querySelector('core-data-grid')!)).toBe(false);
    });
  });

  describe('thanh công cụ (icon tìm; không spinner riêng khi tải lại)', () => {
    const vungTim = (): HTMLElement => el.querySelector('core-toolbar core-search')!;

    // Kính lúp là icon trang trí đứng ĐẦU ô, trước ô nhập, không là nút (Search.md); Enter phát tìm.
    it('ô tìm: đúng một icon trang trí khi đứng yên, đứng TRƯỚC ô nhập, không là nút', async () => {
      await dung();

      expect(icon(vungTim()).length).toBe(1);
      // Thứ tự trong tài liệu, không phải chỉ số trong con trực tiếp: icon hay ô nhập lồng sâu hơn thì `indexOf` trả -1 và ca xanh giả.
      expect(vungTim().querySelector('input')!.compareDocumentPosition(icon(vungTim())[0])).toBe(
        Node.DOCUMENT_POSITION_PRECEDING,
      );
      expect(icon(vungTim())[0].closest('button')).toBeNull();
    });

    it('ô tìm có tên truy cập là nhãn (label gắn với input) không rỗng, không phải icon', async () => {
      await dung();

      const o = vungTim().querySelector('input')!;
      expect(o.labels?.length).toBe(1);
      expect(o.labels?.[0].textContent?.trim()).toBeTruthy();
    });

    // Chỉ báo chờ khi tải lại là lưới (`aria-busy`, dòng mờ) — không icon quay thứ hai trong ô tìm; ô tìm không bị khoá,
    // không đổi icon; tải xong thì không animation nào còn lại.
    it('đang tải lại: ô tìm giữ một icon và KHÔNG khoá; tải xong thì không animation nào', async () => {
      const chua = new Subject<PagedList<VaiTro>>();
      await dung('/', (q) => (q.sortBy ? chua : of(TRANG)));
      el.querySelector<HTMLButtonElement>('thead th[aria-sort] button')!.click();
      await ve();

      expect(
        el.querySelector('core-data-grid table')!.getAttribute('aria-busy'),
        'lưới báo bận ngay',
      ).toBe('true');
      expect(icon(vungTim()).length).toBe(1);
      expect(vungTim().querySelector('input')!.disabled).toBe(false);

      chua.next(TRANG);
      await ve();
      expect(icon(vungTim()).length).toBe(1);
      expect(dangQuay(vungTim())).toBe(false);
      expect(dangQuay(el.querySelector('core-data-grid')!)).toBe(false);
    });
  });

  describe('Button có icon (nút Thêm vai trò ở Toolbar) và liên kết ở menu "…"', () => {
    it('nút Thêm: tên truy cập là chữ, không aria-label, đúng một icon trang trí `add` đứng TRƯỚC chữ', async () => {
      await dung();

      const nut = el.querySelector<HTMLButtonElement>('core-toolbar button[data-role="primary"]')!;
      expect(nut, 'cần nút Thêm').not.toBeNull();
      expect(nut.textContent?.trim()).toBe('vaiTro.hanhDong.them');
      expect(nut.hasAttribute('aria-label')).toBe(false);
      expect(icon(nut).length).toBe(1);
      expect(nut.querySelector('core-icon')?.getAttribute('data-icon')).toBe('add');
      // Icon đứng trước chữ.
      expect(
        nut.querySelector('core-icon')!.compareDocumentPosition(nut.querySelector('.chu')!),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('Toolbar không còn nút "…" (không còn liên kết sang ma trận — ADR-0159)', async () => {
      await dung();

      expect(el.querySelector('core-toolbar button[data-role="overflow"]')).toBeNull();
    });
  });

  describe('PageHeader không có liên kết quay lại', () => {
    it('không liên kết nào, không icon nào trong tiêu đề trang', async () => {
      await dung();

      const dau = el.querySelector('core-page-header')!;
      expect(dau.querySelector('a')).toBeNull();
      expect(icon(dau).length).toBe(0);
    });
  });

  describe('EmptyState trong khe của lưới', () => {
    const khoiRong = (): HTMLElement => el.querySelector('core-data-grid core-empty-state')!;
    // Vùng ngoài cùng: `core-icon` vẽ `<svg aria-hidden>` bên trong vùng, không đếm lớp lồng nhau.
    const iconKhoi = (): Element[] =>
      icon(khoiRong()).filter(
        (i) =>
          i.closest('button') === null && i.parentElement?.closest('[aria-hidden="true"]') == null,
      );

    for (const ca of [
      { ten: 'lần đầu dùng (rỗng, không điều kiện)', url: '/', be: () => of(RONG) },
      {
        ten: 'không có kết quả (rỗng vì có từ khoá)',
        url: '/?searchText=khong-co',
        be: (q: PageQuery) => (q.searchText ? of(RONG) : of(TRANG)),
      },
      { ten: 'lỗi tải', url: '/', be: () => throwError(() => loiMayChu()) },
    ]) {
      it(`${ca.ten}: không còn vùng hình trang trí nào (EmptyState là khối chữ); tiêu đề nằm ngoài vùng ẩn`, async () => {
        await dung(ca.url, ca.be);

        const vung = iconKhoi();
        expect(vung.length).toBe(0);
        const tieuDe = khoiRong().querySelector('h3')!;
        expect(tieuDe.closest('[aria-hidden="true"]')).toBeNull();
        expect(tieuDe.textContent?.trim()).toBeTruthy();
      });
    }

    it('nút hành động của khối rỗng: tên là chữ nhãn, icon của khối không chen vào', async () => {
      await dung('/', () => of(RONG));

      const nut = khoiRong().querySelector('button')!;
      expect(nut.textContent?.trim()).toBeTruthy();
      expect(icon(nut).length).toBe(0);
    });
  });

  describe('ConfirmDialog', () => {
    const hop = (): HTMLElement | null =>
      document.querySelector<HTMLElement>('[role="alertdialog"]');
    /** Icon vòng của hộp: phần tử `aria-hidden` nằm TRONG hộp, không thuộc nút nào. */
    const vungIcon = (h: HTMLElement): Element[] =>
      icon(h).filter((i) => i.closest('button') === null);

    async function moHopXoa(): Promise<HTMLElement> {
      (fixture.componentInstance as unknown as PageTest).moHopXoa(THUONG);
      return choDen(hop, 'hộp xoá hiện');
    }

    it('hộp Xoá (danger): đúng một vùng icon trang trí có phần tử bên trong, không chữ', async () => {
      await dung();

      const h = await moHopXoa();

      expect(vungIcon(h).length).toBe(1);
      expect(vungIcon(h)[0].children.length).toBeGreaterThan(0);
      expect(vungIcon(h)[0].textContent?.trim()).toBe('');
    });

    it('tên của hộp là tiêu đề (aria-labelledby), tiêu đề nằm ngoài vùng ẩn', async () => {
      await dung();

      const h = await moHopXoa();

      const tieuDe = document.getElementById(h.getAttribute('aria-labelledby')!)!;
      expect(tieuDe.textContent?.trim()).toBeTruthy();
      expect(tieuDe.closest('[aria-hidden="true"]')).toBeNull();
    });

    it('đang xoá: hộp bận, nút xác nhận bận kèm một icon trang trí (spinner), nút huỷ bị khoá không icon', async () => {
      await dung();
      service.xoa.mockReturnValue(new Subject<undefined>());
      const h = await moHopXoa();

      nutTheoChu(h, 'vaiTro.xoa.xacNhan')!.click();
      await ve();

      expect(h.getAttribute('aria-busy')).toBe('true');
      expect(nutTheoChu(h, 'vaiTro.xoa.xacNhan')!.getAttribute('aria-busy')).toBe('true');
      expect(icon(nutTheoChu(h, 'vaiTro.xoa.xacNhan')!).length).toBe(1);
      expect(nutTheoChu(h, 'chung.huy')!.getAttribute('aria-disabled')).toBe('true');
      expect(icon(nutTheoChu(h, 'chung.huy')!).length).toBe(0);
    });

    it('đang xoá: vùng icon của hộp vẫn còn, đứng đầu hộp, trước tiêu đề', async () => {
      await dung();
      service.xoa.mockReturnValue(new Subject<undefined>());
      const h = await moHopXoa();

      nutTheoChu(h, 'vaiTro.xoa.xacNhan')!.click();
      await ve();

      const dau = vungIcon(h)[0];
      expect(dau.children.length).toBeGreaterThan(0);
      expect(
        dau.compareDocumentPosition(h.querySelector('h2')!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('hộp "rời trang?" (ask, mở khi đóng hộp form còn dở): cũng đúng một vùng icon trang trí không chữ', async () => {
      await dung();
      nutTheoChu(el, 'vaiTro.hanhDong.them')!.click();
      await choDen(() => document.querySelector('[role="dialog"]'), 'hộp form hiện');

      (fixture.componentInstance as unknown as PageTest).hop.onDismissAttempted();
      const h = await choDen(hop, 'hộp rời trang hiện');

      expect(vungIcon(h).length).toBe(1);
      expect(vungIcon(h)[0].textContent?.trim()).toBe('');
    });
  });

  describe('FormField trong hộp thêm vai trò', () => {
    const hopForm = (): HTMLElement => document.querySelector<HTMLElement>('[role="dialog"]')!;

    async function moHopForm(): Promise<void> {
      nutTheoChu(el, 'vaiTro.hanhDong.them')!.click();
      await choDen(() => document.querySelector('[role="dialog"]'), 'hộp form hiện');
    }

    // ĐỔI BỘ CHỌN theo FormField Fiori (FormField.md — thông điệp trạng thái `sap.m.InputBase` value state): lỗi là
    // thông điệp trạng thái `error` của ô, đọc lên qua `aria-describedby` của ô (`aria-invalid="true"`) và — vừa xuất
    // hiện — qua `role="alert"` của chính dòng đó (NL-472). Ý nghĩa giữ: lỗi mang một icon trang trí, chữ đọc lên là câu lỗi.
    const thongDiepLoi = (): HTMLElement | null =>
      hopForm().querySelector<HTMLElement>(
        'core-form-field .core-form-field__message[data-status="error"]',
      );

    it('lưu khi ô tên trống: thông điệp lỗi của ô mang một icon trang trí, chữ đọc lên (aria-describedby của ô) là câu lỗi', async () => {
      await dung();
      await moHopForm();

      nutTheoChu(hopForm(), 'chung.luu')!.click();
      const loi = await choDen(thongDiepLoi, 'thông điệp lỗi của ô tên');

      expect(icon(loi).length).toBe(1);
      expect(loi.textContent?.trim()).toBeTruthy();
      expect(loi.getAttribute('role')).toBe('alert');
      const o = hopForm().querySelector<HTMLInputElement>('input#vai-tro-ten')!;
      expect(o.getAttribute('aria-invalid')).toBe('true');
      expect((o.getAttribute('aria-describedby') ?? '').split(/\s+/)).toContain(loi.id);
    });

    it('gõ tên vào: thông điệp lỗi và icon của nó biến mất', async () => {
      await dung();
      await moHopForm();
      nutTheoChu(hopForm(), 'chung.luu')!.click();
      await choDen(thongDiepLoi, 'thông điệp lỗi hiện');

      const o = hopForm().querySelector<HTMLInputElement>('input#vai-tro-ten')!;
      o.value = 'Vai trò mới';
      o.dispatchEvent(new Event('input'));
      await ve();

      expect(thongDiepLoi()).toBeNull();
      expect(o.hasAttribute('aria-invalid')).toBe(false);
    });
  });

  describe('bộ dò dangQuay — tự kiểm', () => {
    it('cây có một con cháu mang animation CSS → quay; cây không có animation nào → đứng yên', () => {
      const coQuay = document.createElement('div');
      coQuay.innerHTML =
        '<span><i style="animation: khong-can-keyframes 1s linear infinite"></i></span>';
      const khongQuay = document.createElement('div');
      khongQuay.innerHTML = '<span><i></i></span>';
      document.body.append(coQuay, khongQuay);

      expect(dangQuay(coQuay)).toBe(true);
      expect(dangQuay(khongQuay)).toBe(false);

      coQuay.remove();
      khongQuay.remove();
    });
  });
});
