import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  TestRequest,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { EMPTY, Observable, firstValueFrom, from, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { TaoNguoiDungStore } from '../../state/tao-nguoi-dung.store';
import { HopTaoNguoiDungComponent } from './hop-tao-nguoi-dung.component';

/**
 * GIỮ HÀNH VI NHẬP LIỆU khi gỡ PrimeNG (ADR-0131 quyết định 17 — ngang chức năng).
 *
 * Đo ở mức NƠI DÙNG: hộp "Thêm người dùng" ráp đúng như trang danh sách ráp nó (store thật + component hộp +
 * `VaiTroService` thật trên `HttpTestingController`), nên ô "Vai trò" ở đây là combobox đa chọn thật mà
 * người dùng nhìn thấy. Khẳng định đi qua (1) lời gọi API — số lần, tham số; (2) giá trị `FormControl`;
 * (3) vai trò ARIA. Mọi chỗ chạm cấu trúc DOM của Combobox gom vào khối truy vấn ngay dưới.
 *
 * Đã chuyển sang `core-combobox` (lượt chuyển nơi dùng 2): các ca giữ nguyên giá trị mong đợi nghiệp vụ; chỉ khối truy
 * vấn DOM ở đầu `describe` đổi theo cấu trúc của Combobox.
 */

/** Ngưỡng chờ "chắc chắn quá debounce của ô tìm" (250 ms) mà vẫn chưa thấy request. */
const CHO_QUA_DEBOUNCE_MS = 700;

class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

@Component({
  standalone: true,
  imports: [HopTaoNguoiDungComponent],
  providers: [TaoNguoiDungStore],
  // Ráp y hệt `danh-sach-nguoi-dung.page.html` — `<app-hop-tao-nguoi-dung …>`.
  template: `
    <app-hop-tao-nguoi-dung
      [hienThi]="tao.hienThi()"
      [form]="tao.form"
      [loiTruong]="tao.loiTruong()"
      [loiChung]="tao.loiChung()"
      [dangLuu]="tao.dangLuu()"
      [chuaCoVaiTro]="tao.chuaCoVaiTro()"
      [coQuyenTaoVaiTro]="true"
      [vaiTro]="tao.vaiTroChon()"
      [lanGuiSai]="tao.lanGuiSai()"
      [hienThiXacNhanHuy]="tao.hienThiXacNhanHuy()"
      (submitted)="tao.gui(noop)"
      (closed)="tao.dongHop()"
      (dismissAttempted)="tao.onDismissAttempted()"
      (discardConfirmed)="tao.xacNhanHuy()"
      (discardCancelled)="tao.huyXacNhanHuy()"
      (timKiem)="tao.timVaiTro.timKiem($event)"
      (chon)="tao.chonVaiTro($event)"
    />
  `,
})
class HostComponent {
  readonly tao = inject(TaoNguoiDungStore);
  readonly noop = (): void => undefined;
}

const choMs = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

function envelope<T>(data: T): { success: true; data: T; error: null; traceId: string } {
  return { success: true, data, error: null, traceId: 't' };
}

function trangVaiTro(
  vaiTros: readonly { id: string; name: string; isSystem?: boolean }[],
): ReturnType<typeof envelope> {
  return envelope({
    items: vaiTros.map((v) => ({
      id: v.id,
      name: v.name,
      isSystem: v.isSystem ?? false,
      userCount: 0,
      createdAt: null,
      version: 'v',
    })),
    page: 1,
    pageSize: 20,
    totalCount: vaiTros.length,
  });
}

describe('HopTaoNguoiDungComponent — giữ hành vi nhập liệu (combobox Vai trò, form, fieldErrors)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let httpMock: HttpTestingController;
  let nguoiDung: Mocked<Pick<NguoiDungService, 'tao'>>;
  let goBodyTruoc: Set<Node>;

  // ---------------------------------------------------------------------------------------------
  // Mọi truy vấn chạm cấu trúc DOM riêng của Combobox nằm ở đây, không rải trong ca.
  // ---------------------------------------------------------------------------------------------

  /** Ô nhập của combobox — vai trò ARIA `combobox`. Hộp này chỉ có MỘT combobox. */
  const oCombobox = (): HTMLInputElement =>
    document.querySelector<HTMLInputElement>('[role="combobox"]')!;

  /**
   * Danh sách gợi ý — phần tử mà combobox trỏ tới bằng `aria-controls` (đúng chuẩn APG).
   * `null` khi combobox chưa trỏ tới phần tử nào đang có.
   */
  const danhSachGoiY = (): HTMLElement | null => {
    const id = oCombobox().getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };

  const luaChonGoiY = (): HTMLElement[] => [
    ...(danhSachGoiY()?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
  ];

  /** Nhãn của một lựa chọn — chữ của dòng nhãn, không kèm dòng phụ (`description`) cùng hàng. */
  const tenLuaChon = (e: HTMLElement): string =>
    e.querySelector('.core-combobox__option-label')?.textContent?.trim() ??
    e.textContent?.trim() ??
    '';

  /** Nhãn các mục ĐÃ CHỌN đang hiện trong ô — token của Combobox, theo thứ tự chọn. */
  const nhanDaChon = (): string[] =>
    [
      ...(oCombobox()
        .closest('core-combobox')
        ?.querySelectorAll<HTMLElement>('.core-combobox__token-text') ?? []),
    ].map((e) => e.textContent?.trim() ?? '');

  // Phím: Combobox đọc `event.key`; gửi thêm `code` như trình duyệt thật.
  const nhanPhim = (o: HTMLElement, code: string): void => {
    o.dispatchEvent(
      new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }),
    );
  };
  // ---------------------------------------------------------------------------------------------

  function go(chu: string): void {
    const o = oCombobox();
    o.focus();
    o.value = chu;
    o.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const yeuCauTim = (): TestRequest[] =>
    httpMock.match((r) => r.url === '/core/roles' && r.method === 'GET');

  /** Lời tìm mang chuỗi RỖNG — ô vai trò mở ra, hoặc vừa chọn xong ở chế độ đa chọn (ngưỡng 0, Screens/10 *Ô chọn vai trò*). */
  const yeuCauTimRong = (): TestRequest[] =>
    httpMock.match(
      (r) => r.url === '/core/roles' && r.method === 'GET' && r.params.get('searchText') === '',
    );

  /** Lời tìm mang chữ người dùng gõ (khác rỗng) — tách khỏi lời tìm rỗng phát lúc mở ô / chọn xong. */
  const yeuCauTimCoChu = (): TestRequest[] =>
    httpMock.match(
      (r) => r.url === '/core/roles' && r.method === 'GET' && r.params.get('searchText') !== '',
    );

  async function choDen(dieuKien: () => boolean, toiDaMs = 3000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await choMs(20);
      fixture.detectChanges();
    }
  }

  /** Gõ rồi chờ request tìm xuất hiện; trả về nó (đúng MỘT) để ca khẳng định tham số và `flush`. */
  async function goVaChoRequest(chu: string): Promise<TestRequest> {
    go(chu);
    let thay: TestRequest[] = [];
    await choDen(() => {
      thay = yeuCauTimCoChu();
      return thay.length > 0;
    });
    expect(thay.length, `gõ "${chu}" phải ra đúng một request tìm`).toBe(1);
    return thay[0]!;
  }

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    goBodyTruoc = new Set(Array.from(document.body.childNodes));
    nguoiDung = { tao: vi.fn<NguoiDungService['tao']>() };
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NguoiDungService, useValue: nguoiDung },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(ViJsonThatLoader),
        }),
      ],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    host.tao.moHop();
    // Mở hộp thì store hỏi một dòng `GET /roles?pageSize=1` để biết đơn vị đã có vai trò chưa (ADR-0159 quyết định 15):
    // trả lời "đã có" để lời đó không lẫn vào các ca đếm request tìm.
    httpMock
      .expectOne((r) => r.url === '/core/roles' && r.params.get('pageSize') === '1')
      .flush({
        success: true,
        data: { items: [], page: 1, pageSize: 1, totalCount: 5 },
        error: null,
        traceId: 't',
      });
    await veLai();
    await choDen(() => document.querySelector('[role="combobox"]') !== null);
  });

  afterEach(() => {
    // Chọn một gợi ý ở chế độ đa chọn khiến combobox phát lại lời tìm RỖNG (danh sách về đầy đủ) — ca không trả lời thì
    // dọn ở đây; ca nào cần khẳng định về lời đó thì tự lấy trước (`yeuCauTimRong`).
    yeuCauTimRong();
    httpMock.verify();
    fixture.destroy();
    // Lớp phủ do thư viện gắn vào <body> có thể ở lại sau hoạt ảnh thoát — dọn để ca sau không thấy dấu vết.
    for (const n of Array.from(document.body.childNodes)) {
      if (!goBodyTruoc.has(n)) n.remove();
    }
  });

  describe('combobox: khi nào gọi API (ngưỡng 0 — mở ô cũng gọi)', () => {
    it('gõ 1 ký tự → đúng MỘT lần GET /core/roles với searchText đúng ký tự đó', async () => {
      const req = await goVaChoRequest('k');

      expect(req.request.params.get('searchText')).toBe('k');
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('20');
      req.flush(trangVaiTro([]));
    });

    it('gõ đủ 2 ký tự → đúng MỘT lần GET /core/roles với page=1, pageSize=20, searchText đúng chuỗi gõ', async () => {
      const req = await goVaChoRequest('ke');

      expect(req.request.params.get('searchText')).toBe('ke');
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('20');
      req.flush(trangVaiTro([]));
    });

    it('mở combobox bằng nhấp khi chuỗi rỗng → đúng MỘT lần GET /core/roles với searchText rỗng, page=1, pageSize=20', async () => {
      const o = oCombobox();
      o.focus();
      o.click();
      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTimRong();
        return thay.length > 0;
      });
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(o.value).toBe('');
      expect(thay.length, 'mở ô phát đúng một lời tìm').toBe(1);
      expect(thay[0]!.request.params.get('searchText')).toBe('');
      expect(thay[0]!.request.params.get('page')).toBe('1');
      expect(thay[0]!.request.params.get('pageSize')).toBe('20');
      expect(yeuCauTim().length, 'không còn lời tìm nào đến muộn').toBe(0);
      thay[0]!.flush(trangVaiTro([]));
    });

    it('mở combobox bằng mũi tên xuống khi chuỗi rỗng → đúng MỘT lần GET /core/roles với searchText rỗng', async () => {
      const o = oCombobox();
      o.focus();
      nhanPhim(o, 'ArrowDown');
      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTimRong();
        return thay.length > 0;
      });
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(thay.length).toBe(1);
      expect(yeuCauTim().length, 'không còn lời tìm nào đến muộn').toBe(0);
      thay[0]!.flush(trangVaiTro([]));
    });

    it('chỉ focus vào ô (chưa mở danh sách, chưa gõ) → CHƯA gọi API', async () => {
      oCombobox().focus();
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(yeuCauTim().length).toBe(0);
    });

    it('mở ô (lời tìm rỗng đang bay) rồi gõ tiếp "k" → lời tìm rỗng bị HUỶ, lời tìm mới mang "k"', async () => {
      const o = oCombobox();
      o.focus();
      o.click();
      let rong: TestRequest[] = [];
      await choDen(() => {
        rong = yeuCauTimRong();
        return rong.length > 0;
      });
      expect(rong.length, 'mở ô phát đúng một lời tìm rỗng').toBe(1);
      expect(rong[0]!.cancelled, 'chưa gõ thì chưa bị huỷ').toBe(false);

      const moi = await goVaChoRequest('k');

      expect(rong[0]!.cancelled, 'lời tìm cũ bị huỷ thật, không chỉ bỏ kết quả').toBe(true);
      expect(moi.request.params.get('searchText')).toBe('k');
      moi.flush(trangVaiTro([]));
    });

    it('gõ liền k → ke → ket trong một nhịp → chỉ MỘT request, mang chuỗi cuối "ket" (debounce)', async () => {
      go('k');
      go('ke');
      go('ket');
      expect(yeuCauTim().length, 'chưa request nào ngay lúc gõ').toBe(0);

      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTim();
        return thay.length > 0;
      });
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(thay.length).toBe(1);
      expect(thay[0]!.request.params.get('searchText')).toBe('ket');
      expect(yeuCauTim().length, 'không còn request nào đến muộn').toBe(0);
      thay[0]!.flush(trangVaiTro([]));
    });

    it('gõ "ke" rồi xoá về "k" trước khi hết debounce → chỉ MỘT request, mang chuỗi cuối "k"', async () => {
      go('ke');
      go('k');
      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTim();
        return thay.length > 0;
      });
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(thay.length).toBe(1);
      expect(thay[0]!.request.params.get('searchText')).toBe('k');
      expect(yeuCauTim().length, 'không còn request nào đến muộn').toBe(0);
      thay[0]!.flush(trangVaiTro([]));
    });

    it('gõ "ke" rồi xoá hết về rỗng trước khi hết debounce → chỉ MỘT request, mang searchText rỗng', async () => {
      go('ke');
      go('');
      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTim();
        return thay.length > 0;
      });
      await choMs(CHO_QUA_DEBOUNCE_MS);

      expect(thay.length).toBe(1);
      expect(thay[0]!.request.params.get('searchText')).toBe('');
      expect(yeuCauTim().length, 'không còn request nào đến muộn').toBe(0);
      thay[0]!.flush(trangVaiTro([]));
    });
  });

  describe('combobox: gợi ý lấy từ máy chủ — FE không tự lọc lại, không chuẩn hoá chữ gõ', () => {
    it('gõ không dấu "ke toan" → chuỗi đi lên NGUYÊN VĂN; gợi ý máy chủ trả (có dấu, kể cả mục không khớp chữ gõ) hiện đủ', async () => {
      const req = await goVaChoRequest('ke toan');
      expect(
        req.request.params.get('searchText'),
        'không bỏ dấu, không đổi hoa/thường, không cắt',
      ).toBe('ke toan');

      req.flush(
        trangVaiTro([
          { id: 'r1', name: 'Kế toán' },
          { id: 'r2', name: 'Quản trị hệ thống', isSystem: true },
        ]),
      );
      await choDen(() => luaChonGoiY().length === 2);

      expect(oCombobox().getAttribute('aria-expanded')).toBe('true');
      expect(luaChonGoiY().map(tenLuaChon)).toStrictEqual(['Kế toán', 'Quản trị hệ thống']);
    });

    it('chữ gõ hoa/thường lẫn khoảng trắng đầu-cuối vẫn đi lên đúng như người dùng gõ', async () => {
      const req = await goVaChoRequest(' KẾ ');

      expect(req.request.params.get('searchText')).toBe(' KẾ ');
      req.flush(trangVaiTro([]));
    });

    it('vai trò hệ thống có chú thích "Vai trò hệ thống" trong dòng gợi ý; vai trò thường thì không', async () => {
      const req = await goVaChoRequest('qu');
      req.flush(
        trangVaiTro([
          { id: 'r1', name: 'Kế toán' },
          { id: 'r2', name: 'Quản trị hệ thống', isSystem: true },
        ]),
      );
      await choDen(() => luaChonGoiY().length === 2);

      const [thuong, heThong] = luaChonGoiY();
      expect(thuong!.textContent).not.toContain('Vai trò hệ thống');
      expect(heThong!.textContent).toContain('Vai trò hệ thống');
    });
  });

  describe('combobox: chọn, bỏ chọn, giá trị', () => {
    async function timRaHaiVaiTro(): Promise<void> {
      const req = await goVaChoRequest('ke');
      req.flush(
        trangVaiTro([
          { id: 'r1', name: 'Kế toán' },
          { id: 'r2', name: 'Nhân sự' },
        ]),
      );
      await choDen(() => luaChonGoiY().length === 2);
    }

    it('bấm một gợi ý → form.roleIds mang KHOÁ của nó, mục hiện thành chip có đúng nhãn', async () => {
      await timRaHaiVaiTro();

      luaChonGoiY()
        .find((e) => tenLuaChon(e) === 'Nhân sự')!
        .click();
      await choDen(() => nhanDaChon().length === 1);

      expect(host.tao.form.controls.roleIds.value).toStrictEqual(['r2']);
      expect(nhanDaChon()).toStrictEqual(['Nhân sự']);
    });

    it('chọn một gợi ý (đa chọn) → combobox phát lại lời tìm RỖNG ngay, đúng một lần; chữ gõ dở được xoá', async () => {
      await timRaHaiVaiTro();

      luaChonGoiY()
        .find((e) => tenLuaChon(e) === 'Nhân sự')!
        .click();
      let thay: TestRequest[] = [];
      await choDen(() => {
        thay = yeuCauTimRong();
        return thay.length > 0;
      });

      expect(thay.length).toBe(1);
      expect(thay[0]!.request.params.get('page')).toBe('1');
      expect(thay[0]!.request.params.get('pageSize')).toBe('20');
      // Lời tìm rỗng phát cùng lúc ô đặt lại chữ về rỗng; DOM theo tín hiệu ở lần vẽ kế — vẽ xong rồi mới đọc ô.
      await veLai();
      expect(oCombobox().value).toBe('');
      thay[0]!.flush(trangVaiTro([]));
    });

    it('chọn bằng bàn phím (mũi tên xuống rồi Enter) → chọn đúng mục đang sáng', async () => {
      await timRaHaiVaiTro();
      const o = oCombobox();

      nhanPhim(o, 'ArrowDown');
      await choMs(50);
      nhanPhim(o, 'Enter');
      await choDen(() => host.tao.form.controls.roleIds.value.length === 1);

      expect(host.tao.form.controls.roleIds.value).toStrictEqual(['r1']);
    });

    it('chọn hai mục lần lượt → roleIds giữ cả hai theo thứ tự chọn', async () => {
      await timRaHaiVaiTro();
      luaChonGoiY()
        .find((e) => tenLuaChon(e) === 'Nhân sự')!
        .click();
      await choDen(() => host.tao.form.controls.roleIds.value.length === 1);

      const req = await goVaChoRequest('ke');
      req.flush(
        trangVaiTro([
          { id: 'r1', name: 'Kế toán' },
          { id: 'r2', name: 'Nhân sự' },
        ]),
      );
      await choDen(() => luaChonGoiY().length > 0);
      luaChonGoiY()
        .find((e) => tenLuaChon(e) === 'Kế toán')!
        .click();
      await choDen(() => host.tao.form.controls.roleIds.value.length === 2);
      await choDen(() => nhanDaChon().length === 2);

      expect(host.tao.form.controls.roleIds.value).toStrictEqual(['r2', 'r1']);
      expect(nhanDaChon()).toStrictEqual(['Nhân sự', 'Kế toán']);
    });

    /**
     * V-01 (Combobox.md hàng 14) — lỗi của bản cũ: chọn lại một mục đã chọn SINH khoá trùng
     * (`['r-kt','r-ns','r-kt']`) và danh sách gửi lên mang khoá trùng. Bản mới: chọn lại là BỎ CHỌN.
     */
    it('V-01: chọn lại một mục đã chọn KHÔNG sinh khoá trùng — là bỏ chọn nó; danh sách gửi đi không trùng', async () => {
      const haiVaiTro = trangVaiTro([
        { id: 'r1', name: 'Kế toán' },
        { id: 'r2', name: 'Nhân sự' },
      ]);
      const roleIds = (): readonly string[] => host.tao.form.controls.roleIds.value;
      const khongTrung = (): boolean => new Set(roleIds()).size === roleIds().length;
      /** Gõ để mở lại gợi ý (mỗi lần chọn xong ô đóng danh sách), rồi bấm mục có nhãn `ten`. */
      async function chon(tuKhoa: string, ten: string, soKhoaSau: number): Promise<void> {
        const req = await goVaChoRequest(tuKhoa);
        req.flush(haiVaiTro);
        await choDen(() => luaChonGoiY().length === 2);
        luaChonGoiY()
          .find((e) => tenLuaChon(e) === ten)!
          .click();
        await choDen(() => roleIds().length === soKhoaSau);
        await choDen(() => nhanDaChon().length === soKhoaSau);
      }

      await chon('ke', 'Kế toán', 1);
      await chon('ka', 'Nhân sự', 2);
      expect(roleIds()).toStrictEqual(['r1', 'r2']);

      await chon('ko', 'Kế toán', 1);
      expect(roleIds(), 'chọn lại Kế toán = bỏ chọn, không thêm lần hai').toStrictEqual(['r2']);
      expect(nhanDaChon()).toStrictEqual(['Nhân sự']);
      expect(khongTrung()).toBe(true);

      await chon('ki', 'Kế toán', 2);
      expect(roleIds()).toStrictEqual(['r2', 'r1']);
      expect(khongTrung()).toBe(true);

      host.tao.form.patchValue({
        userName: 'an.nguyen',
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        tempPassword: 'Tam-Pass-1',
      });
      nguoiDung.tao.mockReturnValue(EMPTY);
      host.tao.gui(host.noop);

      expect(nguoiDung.tao).toHaveBeenCalledTimes(1);
      const guiDi = nguoiDung.tao.mock.calls[0]![0].roleIds;
      expect(guiDi, 'danh sách gửi lên máy chủ không mang khoá trùng').toStrictEqual(['r2', 'r1']);
    });

    it('Backspace khi ô nhập trống → gỡ mục chọn cuối, roleIds ngắn đi một', async () => {
      host.tao.timVaiTro.seed([
        { id: 'r1', name: 'Kế toán', isSystem: false },
        { id: 'r2', name: 'Nhân sự', isSystem: false },
      ]);
      host.tao.chonVaiTro(['r1', 'r2']);
      await veLai();
      await choDen(() => nhanDaChon().length === 2);
      const o = oCombobox();
      o.focus();

      nhanPhim(o, 'Backspace');
      await choDen(() => host.tao.form.controls.roleIds.value.length === 1);
      await choDen(() => nhanDaChon().length === 1);

      expect(host.tao.form.controls.roleIds.value).toStrictEqual(['r1']);
      expect(nhanDaChon()).toStrictEqual(['Kế toán']);
    });

    it('mục đã chọn giữ NHÃN khi kết quả tìm đổi sang tập khác không còn chứa nó', async () => {
      host.tao.timVaiTro.seed([{ id: 'r1', name: 'Kế toán', isSystem: false }]);
      host.tao.chonVaiTro(['r1']);
      await veLai();
      await choDen(() => nhanDaChon().length === 1);
      expect(nhanDaChon()).toStrictEqual(['Kế toán']);

      const req = await goVaChoRequest('nh');
      req.flush(trangVaiTro([{ id: 'r2', name: 'Nhân sự' }]));
      await choDen(() => luaChonGoiY().length === 1);

      expect(nhanDaChon(), 'không rơi về khoá "r1"').toStrictEqual(['Kế toán']);
    });

    it('forceSelection: gõ chữ không khớp gợi ý nào rồi rời ô → roleIds KHÔNG nhận chữ tự do (không thành khoá, không thành chip)', async () => {
      const req = await goVaChoRequest('zzzz');
      req.flush(trangVaiTro([]));
      await veLai();
      const o = oCombobox();

      // Trình duyệt thật bắn `change` rồi `blur` khi người dùng gõ xong và rời ô — phát lại đúng hai sự kiện đó.
      o.dispatchEvent(new Event('change', { bubbles: true }));
      o.dispatchEvent(new Event('blur'));
      await choMs(300);

      expect(host.tao.form.controls.roleIds.value).toStrictEqual([]);
      expect(nhanDaChon()).toStrictEqual([]);
      // Đổi theo Combobox.md hàng 12 (chờ duyệt → đã duyệt gom): ở chế độ đa chọn, chữ gõ dở bị bỏ khi rời ô.
      expect(oCombobox().value).toBe('');
    });
  });

  describe('combobox: khe lỗi của lần tìm', () => {
    it('tìm hỏng (mất kết nối) → câu lỗi hiện cạnh ô; tìm lại thành công → câu lỗi biến mất', async () => {
      const cauMatKetNoi = TestBed.inject(TranslateService).instant(
        'loi.CORE.CLIENT.NO_CONNECTION',
      );
      expect(cauMatKetNoi, 'bảng dịch thật đã nạp').toContain('Không kết nối');

      const hong = await goVaChoRequest('ke');
      hong.error(new ProgressEvent('error'));
      await choDen(() => document.body.textContent!.includes(cauMatKetNoi));
      expect(document.body.textContent).toContain(cauMatKetNoi);

      const lai = await goVaChoRequest('ket');
      lai.flush(trangVaiTro([{ id: 'r1', name: 'Kế toán' }]));
      await choDen(() => !document.body.textContent!.includes(cauMatKetNoi));

      expect(document.body.textContent).not.toContain(cauMatKetNoi);
    });

    it('tìm hỏng rồi hộp mở lại (moHop) → câu lỗi cũ bị xoá, không mang sang lần mở sau', async () => {
      const cauMatKetNoi = TestBed.inject(TranslateService).instant(
        'loi.CORE.CLIENT.NO_CONNECTION',
      );
      const hong = await goVaChoRequest('ke');
      hong.error(new ProgressEvent('error'));
      await choDen(() => document.body.textContent!.includes(cauMatKetNoi));

      host.tao.moHop();
      // Mở lại hộp hỏi lại một dòng `GET /roles?pageSize=1` (ADR-0159 quyết định 15) — trả lời để `verify()` ở `afterEach` sạch.
      httpMock
        .expectOne((r) => r.url === '/core/roles' && r.params.get('pageSize') === '1')
        .flush({
          success: true,
          data: { items: [], page: 1, pageSize: 1, totalCount: 5 },
          error: null,
          traceId: 't',
        });
      await veLai();

      expect(document.body.textContent).not.toContain(cauMatKetNoi);
    });
  });

  describe('lỗi fieldErrors từ BE gắn đúng ô (fe-ui-conventions.md §6.2)', () => {
    const o = (id: string): HTMLInputElement =>
      document.querySelector<HTMLInputElement>(`input#${id}`)!;
    // Mọi ô nằm trong `core-form-field`: dòng lỗi là thông điệp trạng thái `error` của field chứa ô (FormField.md, danh sách
    // hành vi hàng 10 — đã duyệt), không còn `id` `<id>-error`. Ô "Vai trò" là combobox (chỉ có một trong hộp):
    // `id` của ô do field sinh nên tìm field qua combobox.
    const dongLoi = (id: string): HTMLElement | null => {
      const o =
        id === 'nd-tao-vai-tro'
          ? document.querySelector('[role="combobox"]')
          : document.querySelector(`input#${id}`);
      return (
        o
          ?.closest('core-form-field')
          ?.querySelector<HTMLElement>('.core-form-field__message[data-status="error"]') ?? null
      );
    };

    function dienFormHopLe(): void {
      host.tao.form.setValue({
        userName: 'an.nguyen',
        email: 'an@b.vn',
        fullName: 'Nguyễn An',
        tempPassword: 'Tam-Pass-1',
        // Ô "Vai trò" bắt buộc ít nhất một (luật S34): rỗng thì form không hợp lệ, `gui` không gọi service.
        roleIds: ['r1'],
      });
    }

    function bamTao(): void {
      const nut = [...document.querySelectorAll<HTMLButtonElement>('button')].find(
        (b) => b.textContent?.trim() === 'Tạo người dùng',
      );
      expect(nut, 'nút xác nhận tạo').toBeDefined();
      nut!.click();
    }

    function loi400(fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
      return new ApiFailureError(
        {
          success: false,
          data: null,
          error: {
            code: 'CORE.VALIDATION.FAILED',
            type: 'Validation',
            message: 'Validation failed.',
            messageParams: null,
            fieldErrors,
          },
          traceId: 't',
        },
        400,
      );
    }

    it('fieldErrors.Email → dòng lỗi CHỈ dưới ô Email: câu dịch, role=alert, aria-invalid + aria-describedby trỏ đúng; ô khác sạch', async () => {
      dienFormHopLe();
      nguoiDung.tao.mockReturnValue(
        throwError(() =>
          loi400({ Email: [{ code: 'CORE.VALIDATION.FORMAT', messageParams: null }] }),
        ),
      );

      bamTao();
      await veLai();

      const loi = dongLoi('nd-tao-email');
      expect(loi?.textContent).toContain('Không đúng định dạng.');
      // Thông điệp trạng thái của Fiori: ô báo lỗi bằng `aria-invalid` và trỏ tới câu bằng `aria-describedby`
      // (FormField.md, Accessibility); dòng lỗi vừa xuất hiện được đọc lên một lần qua `role="alert"` (FormField.md,
      // ngoại lệ so với Fiori hàng 1 — NL-472), như các form khác.
      expect(loi?.getAttribute('data-status')).toBe('error');
      expect(loi?.getAttribute('role')).toBe('alert');
      expect(o('nd-tao-email').getAttribute('aria-invalid')).toBe('true');
      expect(loi?.id, 'dòng lỗi có id để ô trỏ tới').toBeTruthy();
      expect(o('nd-tao-email').getAttribute('aria-describedby')).toBe(loi?.id);
      for (const id of ['nd-tao-ten', 'nd-tao-ho-ten', 'nd-tao-mk']) {
        expect(dongLoi(id), `ô ${id} không có dòng lỗi`).toBeNull();
        expect(o(id).getAttribute('aria-invalid'), `ô ${id} không aria-invalid`).toBeNull();
      }
    });

    it('nhiều khoá cùng lúc: mỗi ô nhận ĐÚNG câu của mình (tham số lỗi được điền), kể cả ô combobox Vai trò', async () => {
      dienFormHopLe();
      nguoiDung.tao.mockReturnValue(
        throwError(() =>
          loi400({
            UserName: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
            FullName: [{ code: 'CORE.VALIDATION.MAX_LENGTH', messageParams: { MaxLength: '200' } }],
            RoleIds: [{ code: 'CORE.VALIDATION.MAX_ITEMS', messageParams: { MaxItems: '50' } }],
          }),
        ),
      );

      bamTao();
      await veLai();

      expect(dongLoi('nd-tao-ten')?.textContent).toContain('Trường này là bắt buộc.');
      expect(dongLoi('nd-tao-ho-ten')?.textContent).toContain('Vượt quá 200 ký tự.');
      expect(dongLoi('nd-tao-vai-tro')?.textContent).toContain('Tối đa 50 phần tử.');
      expect(dongLoi('nd-tao-vai-tro')?.getAttribute('data-status')).toBe('error');
      expect(
        document.querySelector('[role="combobox"]')?.getAttribute('aria-describedby') ?? '',
        'ô Vai trò trỏ tới câu lỗi của nó',
      ).toContain(dongLoi('nd-tao-vai-tro')!.id);
      expect(dongLoi('nd-tao-email'), 'Email không bị gắn lỗi của ô khác').toBeNull();
      expect(o('nd-tao-ten').getAttribute('aria-invalid')).toBe('true');
      expect(o('nd-tao-ho-ten').getAttribute('aria-invalid')).toBe('true');
    });

    it('gõ lại vào ô đang có lỗi máy chủ → lỗi của ô đó biến mất (control hợp lệ trở lại), ô khác giữ lỗi', async () => {
      dienFormHopLe();
      nguoiDung.tao.mockReturnValue(
        throwError(() =>
          loi400({
            Email: [{ code: 'CORE.VALIDATION.FORMAT', messageParams: null }],
            FullName: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
          }),
        ),
      );
      bamTao();
      await veLai();
      expect(dongLoi('nd-tao-email')).not.toBeNull();

      const email = o('nd-tao-email');
      email.value = 'an@b.com';
      email.dispatchEvent(new Event('input', { bubbles: true }));
      await veLai();

      expect(dongLoi('nd-tao-email'), 'sửa ô nào thì lỗi ô đó hết').toBeNull();
      expect(email.getAttribute('aria-invalid')).toBeNull();
      expect(dongLoi('nd-tao-ho-ten')).not.toBeNull();
    });
  });
});
