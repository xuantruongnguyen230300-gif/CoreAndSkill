import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import {
  enterTrongO,
  nutGuiMacDinh,
} from '../../../../../shared/components/dialog/dialog-enter.testing';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';

/**
 * Bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17) — GHIM HÀNH VI của Dialog, ở mức NƠI DÙNG: màn danh
 * sách vai trò dựng thật (page + store + `core-dialog` + `core-dialog-confirm`), `VaiTroService` là chỗ biên
 * duy nhất bị thay. Lượt chuyển nơi dùng 2026-11-10: bản mới đã sửa các lỗi cũ của PrimeNG nên mười hai ca
 * `it.fails` thành `it` (điều kiện ở cuối Dialog.md). Spec chỉ chạm:
 * vai trò ARIA (`dialog`, `alertdialog`), tên truy cập (khoá dịch — bảng dịch rỗng nên tên chính là
 * khoá), `aria-busy`, focus, lời gọi service, và phần tử tại một điểm ảnh (`elementFromPoint`) để
 * bấm "nền" mà không biết nền là phần tử nào.
 *
 * Đợt Fiori (Dialog.md mục *Danh sách hành vi*, đoạn "Đợt Fiori 2026-11-11"; ADR-0141 quyết định 42): đầu hộp KHÔNG
 * còn nút ✕, bấm nền KHÔNG là đường đóng, chân hộp là nút nhấn mạnh trước, Huỷ sau. Ca nào đi qua nút ✕ thì đổi sang
 * nút Huỷ ở chân — đường đóng bằng chuột còn lại, đi cùng bảng *Hành vi khi người dùng đóng*; ca bấm nền đổi thành
 * phép kiểm "không đóng". Phần nghiệp vụ giữ nguyên: không gọi API khi huỷ, hỏi trước khi bỏ chữ đã gõ, chặn đóng khi
 * đang ghi.
 */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const VAI_TRO: VaiTro = {
  id: 'vt-1',
  name: 'Kế toán',
  description: null,
  isSystem: false,
  userCount: 0,
  createdAt: null,
  version: 'v1',
};
const TRANG: PagedList<VaiTro> = { items: [VAI_TRO], page: 1, pageSize: 20, totalCount: 1 };

const TEN_NUT_THEM = 'vaiTro.hanhDong.them';
const TIEU_DE_HOP_TAO = 'vaiTro.form.tieuDeTao';
const TIEU_DE_HOI_ROI = 'chung.roiTrang.tieuDe';

@Component({ standalone: true, template: '<p>trang khác</p>' })
class TrangKhacComponent {}

@Component({ standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
class KhungComponent {}

describe('DanhSachVaiTroPage — giữ hành vi Dialog (hộp "Thêm vai trò")', () => {
  let fixture: ComponentFixture<KhungComponent>;
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'tao'>>;

  async function nhip(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Chờ điều kiện đúng, vẽ lại mỗi nhịp — lớp phủ vào/ra bằng hoạt ảnh thật nên không đo được ngay. */
  async function choDen(dieuKien: () => boolean, moTa: string, toiDaMs = 3000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      await nhip();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  /** Chờ qua mọi hoạt ảnh vào/ra — hộp "không đóng" phải còn đó SAU khi hoạt ảnh đóng (nếu có) đã chạy xong. */
  async function yenLang(ms = 500): Promise<void> {
    await new Promise((xong) => setTimeout(xong, ms));
    await nhip();
  }

  const hopThoai = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="dialog"]');
  const hopXacNhan = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('[role="alertdialog"]');

  function nutTheoChu(goc: ParentNode, chu: string): HTMLButtonElement {
    const nut = Array.from(goc.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );
    expect(nut, `không có nút "${chu}"`).toBeDefined();
    return nut as HTMLButtonElement;
  }

  const nutThem = (): HTMLButtonElement => nutTheoChu(document.body, TEN_NUT_THEM);
  /** Nút ✕ ở đầu hộp — theo Fiori không còn; `null` là đúng. */
  const nutDong = (): HTMLButtonElement | null =>
    hopThoai()!.querySelector<HTMLButtonElement>('button[aria-label="chung.dong"]');
  /** Nút Huỷ ở chân — đường đóng bằng chuột của người dùng (Dialog.md *Hành vi khi người dùng đóng*). */
  const nutHuyChan = (): HTMLButtonElement => nutTheoChu(hopThoai()!, 'chung.huy');
  const formHop = (): HTMLFormElement =>
    document.querySelector<HTMLFormElement>('form#hop-vai-tro-form')!;
  const oTen = (): HTMLInputElement =>
    document.querySelector<HTMLInputElement>('input#vai-tro-ten')!;

  function nhanEscape(): void {
    // CDK đọc `keyCode` (27) của sự kiện; sự kiện tự dựng phải mang nó.
    const su = new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      keyCode: 27,
      bubbles: true,
      cancelable: true,
    });
    (document.activeElement ?? document.body).dispatchEvent(su);
  }

  /** Bấm ra ngoài hộp: phần tử trên cùng ở góc khung nhìn là nền, dù nền là phần tử nào. */
  function bamNen(): void {
    const nen = document.elementFromPoint(2, 2);
    expect(nen, 'không có phần tử nào ở góc khung nhìn').not.toBeNull();
    expect(hopThoai()!.contains(nen), 'góc khung nhìn lại nằm trong hộp').toBe(false);
    for (const loai of ['mousedown', 'mouseup', 'click']) {
      nen!.dispatchEvent(new MouseEvent(loai, { bubbles: true, cancelable: true, button: 0 }));
    }
  }

  function go(o: HTMLInputElement, chu: string): void {
    o.value = chu;
    o.dispatchEvent(new Event('input', { bubbles: true }));
  }

  async function moHop(): Promise<void> {
    // Cho trạng thái "đã đóng" của lần trước kịp tới `[open]` của hộp trước khi đặt lại `true` (hai lần đặt
    // liền một nhịp vẽ thì hộp chỉ thấy `true` → `true`, không mở lại).
    await nhip();
    nutThem().focus();
    nutThem().click();
    await choDen(
      () => hopThoai() !== null && document.activeElement === oTen(),
      'hộp mở, focus vào ô',
    );
  }

  async function moHopVaGo(chu = 'Thu ngân'): Promise<void> {
    await moHop();
    go(oTen(), chu);
    await nhip();
  }

  beforeEach(async () => {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), tao: vi.fn<VaiTroService['tao']>() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [KhungComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideLocationMocks(),
        provideRouter([
          { path: '', component: TrangKhacComponent },
          { path: 'khac', component: TrangKhacComponent },
          { path: 'vai-tro', component: DanhSachVaiTroPage },
          // Tạo xong mở trang chi tiết của vai trò vừa tạo (ADR-0159 quyết định 11).
          { path: 'vai-tro/:id', component: TrangKhacComponent },
        ]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: 'u', tenantName: 'Cty A' }), coQuyen: () => true },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(KhungComponent);
    const router = TestBed.inject(Router);
    // Không có initialNavigation thì Router không nghe popstate — Location.back() sẽ không làm gì.
    router.initialNavigation();
    await router.navigateByUrl('/vai-tro');
    await nhip();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('bấm nút Thêm: hộp role=dialog, aria-modal, focus vào ô nhập đầu tiên, không vào nút nào; đầu hộp không nút ✕ (Fiori)', async () => {
    expect(hopThoai()).toBeNull();
    await moHop();

    expect(hopThoai()!.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(oTen());
    expect(document.activeElement?.closest('button')).toBeNull();
    expect(nutDong(), 'đầu hộp không còn nút ✕').toBeNull();
  });

  it('chân hộp (Fiori, Dialog.md *Chân hộp*): nút Huỷ kiểu mặc định đứng TRƯỚC, nút nhấn mạnh "Lưu" đứng SAU', async () => {
    await moHop();

    const luu = nutTheoChu(hopThoai()!, 'chung.luu');
    const huy = nutHuyChan();
    expect(huy.compareDocumentPosition(luu) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(luu.getAttribute('data-variant')).toBe('primary');
    expect(huy.getAttribute('data-variant')).toBe('secondary');
  });

  /** Lỗi cũ của PrimeNG (đo 2026-11-10: `aria-labelledby` trỏ vào phần tử không tồn tại) — đã sửa ở bản mới. */
  it('hộp có tên truy cập là tiêu đề (aria-labelledby trỏ vào phần tử có thật)', async () => {
    await moHop();

    const idTen = hopThoai()!.getAttribute('aria-labelledby');
    expect(document.getElementById(idTen ?? '')?.textContent?.trim()).toBe(TIEU_DE_HOP_TAO);
  });

  describe('chưa gõ gì (không dirty)', () => {
    it('Escape đóng hộp, không hỏi xác nhận', async () => {
      await moHop();
      nhanEscape();
      await choDen(() => hopThoai() === null, 'hộp đóng');
      expect(hopXacNhan()).toBeNull();
    });

    // ĐỔI THEO FIORI: nền chặn không là đường đóng — bấm nền không đóng, không hỏi, không gọi API.
    it('bấm nền KHÔNG đóng hộp (Fiori), không hỏi xác nhận', async () => {
      await moHop();
      bamNen();
      await yenLang();
      expect(hopThoai()).not.toBeNull();
      expect(hopXacNhan()).toBeNull();
      expect(service.tao).not.toHaveBeenCalled();
    });

    // ĐỔI THEO FIORI: không còn nút ✕ — nút Huỷ ở chân giữ vai của nó: đóng hộp, không hỏi.
    it('không nút Đóng (X); nút Huỷ ở chân đóng hộp, không hỏi xác nhận', async () => {
      await moHop();
      expect(nutDong()).toBeNull();
      nutHuyChan().click();
      await choDen(() => hopThoai() === null, 'hộp đóng');
      expect(hopXacNhan()).toBeNull();
    });

    it('nút Huỷ ở chân hộp đóng hộp', async () => {
      await moHop();
      nutTheoChu(hopThoai()!, 'chung.huy').click();
      await choDen(() => hopThoai() === null, 'hộp đóng');
    });

    it('đóng rồi mở lại: ô tên về trống (không nhớ lần trước)', async () => {
      await moHop();
      nhanEscape();
      await choDen(() => hopThoai() === null, 'hộp đóng');

      await moHop();

      expect(oTen().value).toBe('');
    });

    /**
     * Lỗi cũ của PrimeNG, đã sửa ở bản mới: Dialog.md §Accessibility ("Trả focus về nơi mở khi đóng") và chú thích
     * `closed` của `dialog.component.ts` khẳng định có, nhưng không dòng mã nào của lớp bọc hay của
     * thư viện hộp thoại cũ làm việc đó — sau khi đóng focus rơi về <body>.
     */
    for (const [cach, dong] of [
      ['Escape', () => nhanEscape()],
      ['nút Huỷ ở chân hộp', () => nutTheoChu(hopThoai()!, 'chung.huy').click()],
    ] as const) {
      it(`đóng bằng ${cach}: focus về nút Thêm (nơi đã mở)`, async () => {
        await moHop();
        dong();
        await choDen(() => hopThoai() === null, 'hộp đóng');
        expect(document.activeElement).toBe(nutThem());
      });
    }
  });

  describe('có thay đổi chưa lưu (dirty)', () => {
    // ĐỔI THEO FIORI: hai đường đóng của người dùng là Escape và nút Huỷ ở chân (nút ✕ đã bỏ); bấm nền có ca riêng dưới.
    const cachThoat = [
      ['Escape', (): void => nhanEscape()],
      ['nút Huỷ ở chân hộp', (): void => nutHuyChan().click()],
    ] as const;

    for (const [cach, thoat] of cachThoat) {
      it(`${cach}: hiện hộp hỏi "rời trang" (role=alertdialog), API tạo không được gọi`, async () => {
        await moHopVaGo('Thu ngân');

        thoat();
        await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');

        const idTen = hopXacNhan()!.getAttribute('aria-labelledby');
        expect(document.getElementById(idTen!)?.textContent?.trim()).toBe(TIEU_DE_HOI_ROI);
        expect(service.tao).not.toHaveBeenCalled();
      });

      /**
       * Lỗi cũ của PrimeNG, đã sửa ở bản mới: lớp bọc đặt lại `hienThi` về `true` để "giữ hộp mở", nhưng `hienThi` vốn
       * ĐÃ là `true` nên không có gì để đẩy xuống — `p-dialog` đã tự coi mình đóng và hộp biến mất sau hoạt
       * ảnh, trong khi trang vẫn nghĩ nó mở. Chữ đã gõ mất mà hộp hỏi vẫn hiện. Người dùng thấy: hộp hỏi
       * "rời trang?" nằm trên một màn không còn hộp nào.
       */
      it(`${cach}: hộp KHÔNG đóng, chữ đã gõ còn nguyên sau khi hoạt ảnh đóng (nếu có) chạy xong`, async () => {
        await moHopVaGo('Thu ngân');

        thoat();
        await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');
        await yenLang();

        expect(hopThoai()).not.toBeNull();
        expect(oTen().value).toBe('Thu ngân');
      });
    }

    it('bấm nền: KHÔNG hỏi, hộp KHÔNG đóng, chữ đã gõ còn nguyên, API tạo không được gọi (Fiori)', async () => {
      await moHopVaGo('Thu ngân');

      bamNen();
      await yenLang();

      expect(hopXacNhan()).toBeNull();
      expect(hopThoai()).not.toBeNull();
      expect(oTen().value).toBe('Thu ngân');
      expect(service.tao).not.toHaveBeenCalled();
    });

    it('hộp hỏi: Huỷ giữ nguyên hộp bên dưới với chữ đã gõ, focus trở lại trong hộp bên dưới (cùng lỗi hộp tự đóng ở trên)', async () => {
      await moHopVaGo();
      nhanEscape();
      await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');

      nutTheoChu(hopXacNhan()!, 'chung.huy').click();
      await choDen(() => hopXacNhan() === null, 'hộp xác nhận đóng');
      await yenLang();

      expect(hopThoai()).not.toBeNull();
      expect(oTen().value).toBe('Thu ngân');
      expect(hopThoai()!.contains(document.activeElement), 'focus phải về hộp bên dưới').toBe(true);
    });

    it('hộp hỏi: xác nhận rời đi đóng cả hai hộp và không gọi API tạo', async () => {
      await moHopVaGo();
      nhanEscape();
      await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');

      nutTheoChu(hopXacNhan()!, 'chung.roiTrang.xacNhan').click();
      await choDen(() => hopThoai() === null && hopXacNhan() === null, 'cả hai hộp đóng');

      expect(service.tao).not.toHaveBeenCalled();
    });

    it('hộp hỏi: nút Huỷ đóng hộp hỏi', async () => {
      await moHopVaGo();
      nhanEscape();
      await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');

      nutTheoChu(hopXacNhan()!, 'chung.huy').click();

      await choDen(() => hopXacNhan() === null, 'hộp xác nhận đóng');
    });

    /**
     * Lỗi cũ của PrimeNG, đã sửa ở bản mới: Escape trong lúc hộp hỏi đang trên cùng vẫn lọt tới bộ nghe Escape cấp
     * `document` của `p-dialog` bên dưới → hộp bên dưới phát lại `dismissAttempted` và hộp hỏi hiện lại ngay
     * sau khi vừa đóng. Hành vi đúng: Escape chỉ đóng lớp TRÊN CÙNG (hộp hỏi).
     */
    it('hộp hỏi đang trên cùng: Escape đóng hộp hỏi và nó KHÔNG hiện lại', async () => {
      await moHopVaGo();
      nhanEscape();
      await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');
      await choDen(
        () => document.activeElement === nutTheoChu(hopXacNhan()!, 'chung.huy'),
        'focus vào nút Huỷ của hộp hỏi',
      );

      nhanEscape();
      await yenLang();

      expect(hopXacNhan()).toBeNull();
    });
  });

  describe('Enter gửi form (Dialog.md, Hộp thoại có form)', () => {
    it('luật 1, 2, 6: form có id khuôn <tên hộp>-form; nút chính ở chân là submit gắn form, Huỷ giữ type=button', async () => {
      await moHop();

      const huy = nutTheoChu(hopThoai()!, 'chung.huy');
      const chinh = nutTheoChu(hopThoai()!, 'chung.luu');
      expect(chinh.type).toBe('submit');
      expect(chinh.form).toBe(formHop());
      expect(chinh.closest('form')).toBeNull();
      expect(huy.type).toBe('button');
      expect(nutGuiMacDinh(formHop())).toBe(chinh);
    });

    it('luật 3, 4: Enter trong ô tên gửi form — API tạo được gọi đúng một lần với tên đã gõ', async () => {
      service.tao.mockReturnValue(new Subject<{ id: string }>());
      await moHopVaGo('Thu ngân');

      enterTrongO(formHop());
      await choDen(() => service.tao.mock.calls.length === 1, 'đã gọi API tạo');

      expect(service.tao.mock.calls).toStrictEqual([
        [{ name: 'Thu ngân', description: undefined }],
      ]);
    });

    it('bấm nút Lưu cũng chỉ gọi API tạo một lần (một đường gửi)', async () => {
      service.tao.mockReturnValue(new Subject<{ id: string }>());
      await moHopVaGo('Thu ngân');

      nutTheoChu(hopThoai()!, 'chung.luu').click();
      await yenLang(50);

      expect(service.tao).toHaveBeenCalledTimes(1);
    });

    it('Enter ở ô trống: form không hợp lệ → không gọi API, hộp giữ mở', async () => {
      await moHop();

      enterTrongO(formHop());
      await yenLang(50);

      expect(service.tao).not.toHaveBeenCalled();
      expect(hopThoai()).not.toBeNull();
    });
  });

  describe('đang ghi (loading + loadingBlocksClose)', () => {
    let dangTao: Subject<{ id: string }>;

    async function dangGhi(): Promise<void> {
      dangTao = new Subject<{ id: string }>();
      service.tao.mockReturnValue(dangTao);
      await moHopVaGo();
      nutTheoChu(hopThoai()!, 'chung.luu').click();
      await choDen(() => service.tao.mock.calls.length === 1, 'đã gọi API tạo');
      await nhip();
    }

    const dangBan = (): boolean =>
      document.querySelector('[aria-busy="true"]') !== null &&
      (hopThoai()!.closest('[aria-busy="true"]') !== null ||
        hopThoai()!.querySelector('[aria-busy="true"]') !== null);

    it('gửi: API tạo được gọi đúng một lần với tên đã gõ', async () => {
      await dangGhi();
      expect(service.tao.mock.calls).toStrictEqual([
        [{ name: 'Thu ngân', description: undefined }],
      ]);
    });

    // Dialog.md, mục *Hộp thoại có form* (người dùng chốt 2026-11-11): Enter gửi form, một đường gửi.
    it('luật 5: đang ghi (nút chính loading) → Enter không gửi lần hai', async () => {
      await dangGhi();

      enterTrongO(formHop());
      await yenLang(50);

      expect(service.tao).toHaveBeenCalledTimes(1);
    });

    it('trong lúc gửi: hộp mang aria-busy="true"', async () => {
      await dangGhi();
      expect(dangBan()).toBe(true);
    });

    // ĐỔI THEO FIORI: nút ✕ đã bỏ — nút Huỷ ở chân thay chỗ nó trong bộ ba đường thử đóng.
    const cachThoat = [
      ['Escape', (): void => nhanEscape()],
      ['bấm nền', (): void => bamNen()],
      ['nút Huỷ ở chân hộp', (): void => nutHuyChan().click()],
    ] as const;

    for (const [cach, thoat] of cachThoat) {
      it(`trong lúc gửi: ${cach} không hỏi xác nhận và không gọi API lần hai`, async () => {
        await dangGhi();

        thoat();
        await yenLang();

        expect(hopXacNhan()).toBeNull();
        expect(service.tao).toHaveBeenCalledTimes(1);
      });

      /**
       * Lỗi cũ của PrimeNG, đã sửa ở bản mới, cùng gốc với ca dirty: Dialog.md §Trạng thái ("đang gửi — Escape/backdrop
       * không đóng được") không giữ được vì `hienThi.set(true)` không đẩy gì xuống `p-dialog` khi nó vốn
       * đã `true`. Hộp biến mất khi lệnh ghi còn chạy; lỗi trả về sau đó không còn chỗ để hiện.
       */
      it(`trong lúc gửi: ${cach} KHÔNG đóng hộp`, async () => {
        await dangGhi();

        thoat();
        await yenLang();

        expect(hopThoai()).not.toBeNull();
      });
    }

    it('gửi lỗi: hộp GIỮ MỞ, aria-busy gỡ, chữ đã gõ còn nguyên; Escape sau đó lại hỏi xác nhận (vẫn dirty)', async () => {
      await dangGhi();

      dangTao.error(new Error('mất mạng'));
      await choDen(() => !dangBan(), 'aria-busy gỡ');

      expect(hopThoai()).not.toBeNull();
      expect(oTen().value).toBe('Thu ngân');
      nhanEscape();
      await choDen(() => hopXacNhan() !== null, 'hộp xác nhận hiện');
    });

    it('lỗi nghiệp vụ từ máy chủ (tên trùng): hộp giữ mở và hiện lỗi ở ô, không đóng', async () => {
      await dangGhi();

      dangTao.error(
        new ApiFailureError({
          success: false,
          data: null,
          error: {
            code: 'CORE.ROLE.NAME_DUPLICATE',
            type: 'BusinessRule',
            message: 'trùng',
            messageParams: null,
            fieldErrors: null,
          },
          traceId: 't',
        }),
      );
      await choDen(() => !dangBan(), 'aria-busy gỡ');

      expect(hopThoai()).not.toBeNull();
      expect(oTen().getAttribute('aria-invalid')).toBe('true');
    });

    it('gửi xong: hộp đóng', async () => {
      await dangGhi();

      dangTao.next({ id: 'vt-2' });
      dangTao.complete();
      await choDen(() => hopThoai() === null, 'hộp đóng');
    });

    // ADR-0159 quyết định 11: vai trò mới chưa có quyền nào, nên tạo xong là MỞ TRANG CHI TIẾT của nó (không ở lại danh sách).
    it('gửi xong: mở trang chi tiết của vai trò vừa tạo (/vai-tro/<id>)', async () => {
      await dangGhi();

      dangTao.next({ id: 'vt-2' });
      dangTao.complete();
      await choDen(() => hopThoai() === null, 'hộp đóng');
      await choDen(
        () => TestBed.inject(Router).url === '/vai-tro/vt-2',
        'Router mở trang chi tiết',
      );
    });
  });

  describe('điều hướng khi hộp đang mở', () => {
    it('bấm Back khi hộp đang mở: màn rời đi và không còn hộp, lớp phủ hay khoá cuộn nền nào ở lại', async () => {
      // Dựng lịch sử: /khac → /vai-tro, mở hộp rồi bấm Back về /khac.
      const router = TestBed.inject(Router);
      await router.navigateByUrl('/khac');
      await router.navigateByUrl('/vai-tro');
      await nhip();
      // Khoá cuộn của CDK chỉ đặt lớp khi tài liệu cuộn được — dựng nền cao hơn khung nhìn để phép đo có nghĩa
      // (cùng cách của `dialog.service.spec.ts`, ca "khoá cuộn nền khi mở và nhả khi đóng").
      const dem = document.createElement('div');
      dem.style.blockSize = '300vh';
      document.body.appendChild(dem);
      try {
        await moHop();
        // Phép đo theo cơ chế khoá cuộn mới (Dialog.md hàng 10): CDK đặt lớp lên <html>, không đặt `overflow` lên <body>.
        expect(
          document.documentElement.classList.contains('cdk-global-scrollblock'),
          'hộp đang mở khoá cuộn nền',
        ).toBe(true);

        TestBed.inject(Location).back();
        await choDen(() => router.url === '/khac', 'Router về /khac');
        await choDen(() => hopThoai() === null, 'hộp biến mất cùng màn');

        expect(document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length).toBe(0);
        expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
      } finally {
        dem.remove();
      }
    });

    it('bấm Back khi hộp đang mở VÀ dirty: màn vẫn rời đi (route không có guard), không hộp nào sót lại', async () => {
      const router = TestBed.inject(Router);
      await router.navigateByUrl('/khac');
      await router.navigateByUrl('/vai-tro');
      await nhip();
      await moHopVaGo();

      TestBed.inject(Location).back();
      await choDen(() => router.url === '/khac', 'Router về /khac');
      await choDen(() => hopThoai() === null && hopXacNhan() === null, 'không còn hộp nào');

      expect(service.tao).not.toHaveBeenCalled();
    });
  });
});
