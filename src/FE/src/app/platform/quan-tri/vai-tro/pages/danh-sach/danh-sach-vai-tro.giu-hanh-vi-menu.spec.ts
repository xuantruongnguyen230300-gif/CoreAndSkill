import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';

/**
 * GIỮ HÀNH VI TRƯỚC KHI GỠ PRIMENG — ADR-0131 quyết định 17, bước 2.0b, lượt B/6 (Menu).
 *
 * Màn "Vai trò" là nơi dùng `app-menu` có đủ ba thứ mà call site dựa vào: menu theo dữ liệu, mục
 * khoá kèm lý do (vai trò hệ thống, vai trò đang được dùng), mục `danger` ở cuối. Spec mở menu THẬT
 * trong Chromium và chỉ truy vấn theo vai trò (`menu`, `menuitem`, `separator`, `tooltip`), tên truy
 * cập, `aria-*`, output và trạng thái — để chạy lại nguyên vẹn sau lượt thay component.
 *
 * Lượt chuyển nơi dùng (2026-11-10): `app-menu` thành `[coreMenuTriggerFor]` + `core-menu-list`. Ba ca `it.fails`
 * (hai lời chú lý do khoá, `↓` tới mục khoá) thành `it` — điều kiện ở cuối Menu.md; ca `↓` đo bằng
 * `document.activeElement` thay `aria-activedescendant` (CDK dùng focus thật). Mục "tên truy cập của mục
 * menu" đọc `aria-label` rồi mới tới chữ hiển thị.
 *
 * Chuỗi dịch: loader thử dưới đây mang đúng khoá thật của màn nhưng chữ là chữ thử; khẳng định theo
 * chữ thử, không theo bản dịch tiếng Việt thật (06-testing-strategy.md §2.4).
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
const DANG_DUNG: VaiTro = {
  id: 'vt-dang-dung',
  name: 'Nhan su',
  description: null,
  isSystem: false,
  userCount: 3,
  createdAt: null,
  version: 'v1',
};

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('DanhSachVaiTroPage — giữ hành vi Menu (menu hàng, mục khoá, mục danger)', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;

  beforeEach(async () => {
    const service = { danhSach: vi.fn<VaiTroService['danhSach']>() };
    service.danhSach.mockReturnValue(
      of({
        items: [THUONG, HE_THONG, DANG_DUNG],
        page: 1,
        pageSize: 20,
        totalCount: 3,
      } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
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
            coQuyen: (ma: string) => ma.startsWith('core.role.'),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderThu),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
  });

  async function ve(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Chờ `dieuKien` đúng, vẽ lại giữa các lần thử; quá hạn thì ném với lời mô tả. */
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

  /** Nút ⋯ của một hàng, tìm theo tên truy cập (nhãn "Mo menu <tên vai trò>"). */
  function nutMenu(tenVaiTro: string): HTMLButtonElement {
    const nut = el.querySelector<HTMLButtonElement>(
      `button[aria-haspopup="menu"][aria-label="Mo menu ${tenVaiTro}"]`,
    );
    if (!nut) throw new Error(`Không thấy nút menu của hàng "${tenVaiTro}"`);
    return nut;
  }

  const dsMenu = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));
  const tenTruyCap = (e: Element): string =>
    e.getAttribute('aria-label') ?? (e.textContent ?? '').trim();

  async function moMenu(tenVaiTro: string): Promise<HTMLElement> {
    nutMenu(tenVaiTro).click();
    return choDen(() => dsMenu()[0], `menu của hàng "${tenVaiTro}" hiện`);
  }

  function muc(menu: HTMLElement, ten: string): HTMLElement {
    const m = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
      (e) => tenTruyCap(e) === ten,
    );
    if (!m) throw new Error(`Menu không có mục "${ten}"`);
    return m;
  }

  /**
   * Bấm như người dùng: tại tâm hình chữ nhật của phần tử, vào đúng phần tử đang nằm trên cùng ở đó.
   * Bấm thẳng vào `<li>` bỏ qua phần tử con mà thư viện gắn bộ nghe (PrimeNG nghe ở khối nội dung
   * bên trong), nên một ca "chọn mục" xanh sai nếu chỉ gọi `li.click()`.
   */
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

  /** Mọi cách bấm vào một mục: chính nó và từng phần tử con của nó. */
  function bamMoiCho(e: Element): void {
    // Phần tử con của mục gồm cả `<svg>` của icon (không có `click()`): bắn `click` bằng sự kiện.
    [e, ...Array.from(e.querySelectorAll('*'))].forEach((n) =>
      n.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })),
    );
  }

  /**
   * Rê chuột như trình duyệt thật: `mouseenter` không nổi bọt nhưng bắn trên MỌI tổ tiên mới được vào,
   * nên bắn lần lượt từ phần tử tới `body`. Không bám phần tử nào mà một hiện thực cụ thể chọn làm host.
   */
  function reChuot(e: Element): void {
    for (let n: Element | null = e; n && n !== document.documentElement; n = n.parentElement) {
      n.dispatchEvent(new MouseEvent('pointerenter', { bubbles: false }));
      n.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    }
    e.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    e.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
  }

  /** Hộp lời chú NHÌN THẤY được (không tính phần tử `sr-only` 1px của kênh nghe). */
  function loiChuNhinThay(noiDung: string): Element | undefined {
    return Array.from(document.querySelectorAll('[role="tooltip"]')).find((e) => {
      const r = e.getBoundingClientRect();
      return (
        (e.textContent ?? '').trim() === noiDung &&
        r.width >= 8 &&
        r.height >= 8 &&
        getComputedStyle(e).visibility !== 'hidden'
      );
    });
  }

  it('bấm nút ⋯ → đúng MỘT menu; menu có tên truy cập mang tên vai trò; nút báo aria-expanded=true', async () => {
    expect(nutMenu(THUONG.name).getAttribute('aria-expanded')).toBe('false');

    const menu = await moMenu(THUONG.name);

    expect(dsMenu().length).toBe(1);
    expect(menu.getAttribute('aria-label')).toBe(`Mo menu ${THUONG.name}`);
    expect(nutMenu(THUONG.name).getAttribute('aria-expanded')).toBe('true');
  });

  it('mục menu sinh từ dữ liệu của màn: vai trò thường có "Sửa…" rồi "Xoá", cả hai bật', async () => {
    const menu = await moMenu(THUONG.name);

    const mucs = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    expect(mucs.map(tenTruyCap)).toStrictEqual(['Doi ten', 'Xoa']);
    expect(mucs.map((m) => m.getAttribute('aria-disabled') ?? 'false')).toStrictEqual([
      'false',
      'false',
    ]);
  });

  // Fiori `sap.m.Menu` không có tiêu đề (Menu.md, lô 2): người dùng biết menu đang mở thuộc hàng nào qua tên truy cập
  // của nút mở và của chính hộp menu — cả hai mang tên đối tượng của hàng — không qua một dòng tiêu đề trong hộp.
  it('menu biết thuộc hàng nào: nút mở đang mở và hộp menu cùng mang tên đối tượng của hàng; hộp không có dòng tiêu đề', async () => {
    const menu = await moMenu(THUONG.name);

    const nut = nutMenu(THUONG.name);
    expect(nut.getAttribute('aria-expanded')).toBe('true');
    expect(nut.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.getAttribute('aria-label')).toBe(`Mo menu ${THUONG.name}`);
    expect(menu.querySelector('[data-menu-header]')).toBeNull();
    expect(el.contains(menu)).toBe(false);
  });

  it('lớp nổi nằm NGOÀI vùng của màn (không bị khung cuộn của bảng cắt hay cuộn theo)', async () => {
    const menu = await moMenu(THUONG.name);

    expect(el.contains(menu)).toBe(false);
  });

  // ADR-0159 quyết định 16: mô tả của vai trò hệ thống đổi được nên "Sửa…" KHÔNG khoá; chỉ "Xoá" khoá, vẫn hiện.
  it('vai trò hệ thống: "Sửa…" bật, "Xoá" aria-disabled=true và vẫn hiện trong menu', async () => {
    const menu = await moMenu(HE_THONG.name);

    const mucs = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    expect(mucs.map(tenTruyCap)).toStrictEqual(['Doi ten', 'Xoa']);
    expect(mucs.map((m) => m.getAttribute('aria-disabled') ?? 'false')).toStrictEqual([
      'false',
      'true',
    ]);
  });

  it('vai trò đang có người dùng: "Sửa…" bật, "Xoá" khoá', async () => {
    const menu = await moMenu(DANG_DUNG.name);

    expect(muc(menu, 'Doi ten').getAttribute('aria-disabled') ?? 'false').toBe('false');
    expect(muc(menu, 'Xoa').getAttribute('aria-disabled')).toBe('true');
  });

  it('đối chứng cách bấm: cùng `bamMoiCho` vào mục BẬT → mở hộp thoại (ca "bấm mục khoá" dưới đây không xanh vì bấm trượt)', async () => {
    const menu = await moMenu(THUONG.name);

    bamMoiCho(muc(menu, 'Doi ten'));

    await choDen(() => document.querySelector('[role="dialog"]'), 'hộp thoại hiện khi bấm mục bật');
  });

  it('bấm mục khoá → không mở hộp thoại nào (output `selected` không phát cho mục khoá)', async () => {
    const menu = await moMenu(HE_THONG.name);

    bamMoiCho(muc(menu, 'Xoa'));
    await cho(300);
    fixture.detectChanges();

    expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
  });

  it('bấm mục bật "Sửa…" → menu đóng, nút ⋯ aria-expanded=false, mở hộp thoại của đúng vai trò', async () => {
    const menu = await moMenu(THUONG.name);

    bam(muc(menu, 'Doi ten'));

    await choDen(
      () => document.querySelector('[role="dialog"]'),
      'hộp thoại sửa hiện sau khi chọn mục',
    );
    await choDen(() => dsMenu().length === 0, 'menu đóng sau khi chọn mục');
    expect(nutMenu(THUONG.name).getAttribute('aria-expanded')).toBe('false');
  });

  /**
   * Lý do khoá hiện bằng lời chú của `Tooltip` (Menu.md hàng 5). Bản PrimeNG cũ không hiện được (lỗi đo
   * 2026-11-10) — ca đã đổi từ `it.fails` sang `it` ở lượt chuyển nơi dùng.
   */
  it('mục khoá của vai trò hệ thống: rê chuột lên mục → lời chú hiện đúng lý do hệ thống', async () => {
    const menu = await moMenu(HE_THONG.name);

    reChuot(muc(menu, 'Xoa'));

    await choDen(
      () => loiChuNhinThay('Vai tro he thong khong sua duoc'),
      'lời chú lý do khoá của vai trò hệ thống',
    );
  });

  it('mục khoá vì đang có người dùng: lời chú có SỐ người dùng của hàng (tham số dịch đi qua)', async () => {
    const menu = await moMenu(DANG_DUNG.name);

    reChuot(muc(menu, 'Xoa'));

    await choDen(() => loiChuNhinThay('Dang co 3 nguoi dung'), 'lời chú "đang dùng" kèm số người');
  });

  // Có nghĩa vì lời chú của mục khoá chạy (hai ca trên): ca này canh việc mục bật không sinh lời chú thừa.
  it('mục đang bật: rê chuột KHÔNG sinh lời chú nào', async () => {
    const menu = await moMenu(THUONG.name);

    reChuot(muc(menu, 'Doi ten'));
    await cho(700);
    fixture.detectChanges();

    const nhinThay = Array.from(document.querySelectorAll('[role="tooltip"]')).filter(
      (e) => e.getBoundingClientRect().width >= 8,
    );
    expect(nhinThay).toStrictEqual([]);
  });

  it('mở menu hàng A rồi bấm nút hàng B → còn ĐÚNG MỘT menu, là của B, và nó ở lại (không "mở xong đóng ngay")', async () => {
    await moMenu(THUONG.name);

    nutMenu(DANG_DUNG.name).click();
    await choDen(
      () =>
        dsMenu().length === 1 &&
        dsMenu()[0].getAttribute('aria-label') === `Mo menu ${DANG_DUNG.name}`,
      'menu của hàng B thay menu của hàng A',
    );
    await cho(600);
    fixture.detectChanges();

    expect(dsMenu().map((m) => m.getAttribute('aria-label'))).toStrictEqual([
      `Mo menu ${DANG_DUNG.name}`,
    ]);
    expect(nutMenu(DANG_DUNG.name).getAttribute('aria-expanded')).toBe('true');
    expect(nutMenu(THUONG.name).getAttribute('aria-expanded')).toBe('false');
  });

  it('bấm lại đúng nút đang mở menu → menu đóng, nút aria-expanded=false', async () => {
    await moMenu(THUONG.name);

    nutMenu(THUONG.name).click();

    await choDen(() => dsMenu().length === 0, 'menu đóng khi bấm lại nút');
    expect(nutMenu(THUONG.name).getAttribute('aria-expanded')).toBe('false');
  });

  /**
   * Menu.md §Accessibility: mục khoá "vẫn nằm trong thứ tự di chuyển của ↑ ↓". Bản PrimeNG cũ bỏ qua mục
   * `aria-disabled` (đo 2026-11-10); bản CDK mới không. Phép đo: phần tử đang giữ focus thật.
   */
  it('phím ↓ đi tới được cả mục khoá (mục khoá vẫn nằm trong thứ tự di chuyển)', async () => {
    const menu = await moMenu(DANG_DUNG.name);
    const dangTro = (): string | undefined => {
      const dang = document.activeElement;
      return dang && menu.contains(dang) ? tenTruyCap(dang) : undefined;
    };
    const daTro = new Set<string | undefined>();
    for (let i = 0; i < 4; i++) {
      (document.activeElement ?? document.body).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          code: 'ArrowDown',
          keyCode: 40,
          bubbles: true,
        }),
      );
      await cho(50);
      fixture.detectChanges();
      daTro.add(dangTro());
    }

    expect(daTro.has('Xoa')).toBe(true);
  });

  it('Escape đóng menu, nút aria-expanded=false và focus trở về nút đã mở', async () => {
    const nut = nutMenu(THUONG.name);
    nut.focus();
    await moMenu(THUONG.name);

    const dangFocus = (document.activeElement as HTMLElement | null) ?? document.body;
    dangFocus.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }),
    );

    await choDen(() => dsMenu().length === 0, 'menu đóng sau Escape');
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(nut);
  });
});
