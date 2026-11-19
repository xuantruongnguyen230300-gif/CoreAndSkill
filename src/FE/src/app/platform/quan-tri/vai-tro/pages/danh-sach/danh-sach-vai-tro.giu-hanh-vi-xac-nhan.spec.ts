import { provideZonelessChangeDetection, signal } from '@angular/core';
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

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';

/**
 * Bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17) — GHIM HÀNH VI của hộp xác nhận (`core-dialog-confirm`), ở
 * mức nơi dùng: hộp "Xoá vai trò" của màn danh sách vai trò (`severity=danger`, có `loading` và
 * `error`). Người dùng đã chốt GIỮ: focus nút Huỷ, bấm nền là huỷ, giữ hộp mở khi đang xử lý hay
 * lỗi để thử lại. Chỉ chạm vai trò ARIA, tên truy cập (khoá dịch), `aria-busy`, `disabled`, focus,
 * lời gọi service và phần tử tại một điểm ảnh.
 *
 * Chỗ DUY NHẤT chạm cấu trúc bên trong: mở hộp bằng `moHopXoa` (protected của page — đường thật là
 * mục "Xoá" của menu hàng, thuộc lượt Menu, không đụng vào đây).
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

interface PageTest {
  moHopXoa(vt: VaiTro): void;
}

function loiNghiepVu(code: string, message: string): ApiFailureError {
  return new ApiFailureError({
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message, messageParams: null, fieldErrors: null },
    traceId: 't',
  });
}

describe('DanhSachVaiTroPage — giữ hành vi ConfirmDialog (hộp "Xoá vai trò")', () => {
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'xoa'>>;
  let nutNen: HTMLButtonElement;

  async function nhip(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function choDen(dieuKien: () => boolean, moTa: string, toiDaMs = 3000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      await nhip();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  async function yenLang(ms = 300): Promise<void> {
    await new Promise((xong) => setTimeout(xong, ms));
    await nhip();
  }

  const hop = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="alertdialog"]');

  function nutTheoChu(chu: string): HTMLButtonElement {
    const nut = Array.from(hop()!.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );
    expect(nut, `không có nút "${chu}"`).toBeDefined();
    return nut as HTMLButtonElement;
  }
  const nutHuy = (): HTMLButtonElement => nutTheoChu('chung.huy');
  const nutXacNhan = (): HTMLButtonElement => nutTheoChu('vaiTro.xoa.xacNhan');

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

  function bamNen(): void {
    const nen = document.elementFromPoint(2, 2);
    expect(nen, 'không có phần tử nào ở góc khung nhìn').not.toBeNull();
    expect(hop()!.contains(nen), 'góc khung nhìn lại nằm trong hộp').toBe(false);
    for (const loai of ['mousedown', 'mouseup', 'click']) {
      nen!.dispatchEvent(new MouseEvent(loai, { bubbles: true, cancelable: true, button: 0 }));
    }
  }

  /** Mở hộp như khi bấm mục menu: nút đang giữ focus lúc mở là nơi focus phải về. */
  async function moHop(): Promise<void> {
    nutNen.focus();
    (fixture.componentInstance as unknown as PageTest).moHopXoa(VAI_TRO);
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');
  }

  beforeEach(async () => {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), xoa: vi.fn<VaiTroService['xoa']>() };
    service.danhSach.mockReturnValue(of(TRANG));
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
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
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    await nhip();
    // Nút nào cũng được, miễn là nút thật nhận focus được và còn trong DOM suốt ca.
    nutNen = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find(
      (b) => (b.textContent ?? '').trim() === 'vaiTro.hanhDong.them',
    ) as HTMLButtonElement;
    expect(nutNen, 'cần nút Thêm làm nơi mở').toBeDefined();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('mở: role=alertdialog có tên và mô tả; focus vào nút Huỷ, không vào nút xác nhận', async () => {
    await moHop();

    const h = hop()!;
    expect(document.getElementById(h.getAttribute('aria-labelledby')!)?.textContent?.trim()).toBe(
      'vaiTro.xoa.tieuDe',
    );
    expect(document.getElementById(h.getAttribute('aria-describedby')!)?.textContent?.trim()).toBe(
      'vaiTro.xoa.moTa',
    );
    await choDen(() => document.activeElement === nutHuy(), 'focus vào nút Huỷ');
    expect(document.activeElement).not.toBe(nutXacNhan());
  });

  // Screens/11 *Hộp xác nhận "Xoá vai trò"*: mức `danger` dùng nút `danger` nền đặc, đứng SAU Huỷ, ngoài cùng phải
  // (ADR-0143 quyết định 7, Dialog.md *Chân hộp*).
  it('chân hộp: nút xác nhận `danger` nền đặc đứng SAU nút Huỷ', async () => {
    await moHop();

    expect(nutXacNhan().getAttribute('data-variant')).toBe('danger');
    expect(
      nutHuy().compareDocumentPosition(nutXacNhan()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('mở: khoá cuộn nền; đóng: nhả khoá', async () => {
    // Khoá cuộn của CDK chỉ đặt lớp khi tài liệu cuộn được — dựng nền cao hơn khung nhìn để phép đo có nghĩa
    // (cùng cách của `dialog.service.spec.ts`, ca "khoá cuộn nền khi mở và nhả khi đóng").
    const dem = document.createElement('div');
    dem.style.blockSize = '300vh';
    document.body.appendChild(dem);
    try {
      await moHop();
      // Phép đo theo cơ chế khoá cuộn mới (Dialog.md hàng 13): CDK đặt lớp lên <html>.
      expect(document.documentElement.classList).toContain('cdk-global-scrollblock');

      nutHuy().click();
      await choDen(() => hop() === null, 'hộp đóng');

      expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
    } finally {
      dem.remove();
    }
  });

  it('Escape = huỷ: hộp đóng, API xoá không được gọi, focus về nơi đã mở', async () => {
    await moHop();

    nhanEscape();
    await choDen(() => hop() === null, 'hộp đóng');

    expect(service.xoa).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(nutNen);
  });

  // ĐỔI THEO FIORI (Dialog.md hàng 21, đoạn "Đợt Fiori 2026-11-11"): nền chặn không là đường ra — bấm nền không huỷ,
  // không đóng. Phần nghiệp vụ giữ: API xoá không được gọi; hộp vẫn trên cùng nên focus còn trong hộp.
  it('bấm nền KHÔNG huỷ (Fiori): hộp giữ mở, API xoá không được gọi, focus còn trong hộp', async () => {
    await moHop();

    bamNen();
    await yenLang();

    expect(hop()).not.toBeNull();
    expect(service.xoa).not.toHaveBeenCalled();
    expect(hop()!.contains(document.activeElement)).toBe(true);
  });

  it('nút Huỷ: hộp đóng, API xoá không được gọi, focus về nơi đã mở', async () => {
    await moHop();

    nutHuy().click();
    await choDen(() => hop() === null, 'hộp đóng');

    expect(service.xoa).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(nutNen);
  });

  it('xác nhận: gọi API xoá đúng vai trò, đúng một lần; xong thì hộp đóng và danh sách được tải lại', async () => {
    service.xoa.mockReturnValue(of(undefined));
    await moHop();

    nutXacNhan().click();
    await choDen(() => hop() === null, 'hộp đóng');

    expect(service.xoa.mock.calls).toStrictEqual([['vt-1']]);
    expect(service.danhSach).toHaveBeenCalledTimes(2);
  });

  describe('đang xử lý (loading)', () => {
    let dangXoa: Subject<void>;

    async function dangXuLy(): Promise<void> {
      dangXoa = new Subject<void>();
      service.xoa.mockReturnValue(dangXoa);
      await moHop();
      nutXacNhan().click();
      await choDen(() => hop()!.getAttribute('aria-busy') === 'true', 'hộp báo aria-busy');
    }

    it('hộp GIỮ MỞ và mang aria-busy="true"; nút Huỷ khoá, nút xác nhận báo bận', async () => {
      await dangXuLy();

      expect(hop()).not.toBeNull();
      // Nút khoá = `aria-disabled="true"` (Button.md hàng 6): không còn thuộc tính `disabled` native.
      expect(nutHuy().getAttribute('aria-disabled')).toBe('true');
      expect(nutXacNhan().getAttribute('aria-disabled')).toBe('true');
      expect(nutXacNhan().getAttribute('aria-busy')).toBe('true');
    });

    it('Escape không đóng hộp', async () => {
      await dangXuLy();
      // Nút Huỷ đang khoá nên focus có thể đã rơi về body; Escape vẫn phải bị bỏ qua.
      nhanEscape();
      await yenLang();
      expect(hop()).not.toBeNull();
    });

    it('bấm nền không đóng hộp', async () => {
      await dangXuLy();
      bamNen();
      await yenLang();
      expect(hop()).not.toBeNull();
    });

    it('bấm xác nhận lần nữa không gọi API lần hai', async () => {
      await dangXuLy();
      nutXacNhan().click();
      await yenLang(100);
      expect(service.xoa).toHaveBeenCalledTimes(1);
    });

    it('API xong: hộp đóng', async () => {
      await dangXuLy();
      dangXoa.next();
      dangXoa.complete();
      await choDen(() => hop() === null, 'hộp đóng');
    });
  });

  describe('lỗi từ máy chủ', () => {
    async function xoaLoi(): Promise<void> {
      service.xoa.mockReturnValueOnce(
        new Observable<void>((o) =>
          o.error(loiNghiepVu('CORE.ROLE.IN_USE', 'Vai trò đang được gán cho người dùng')),
        ),
      );
      await moHop();
      nutXacNhan().click();
      await choDen(
        () => (hop()?.textContent ?? '').includes('Vai trò đang được gán cho người dùng'),
        'hộp hiện câu lỗi',
      );
    }

    it('hộp GIỮ MỞ, hiện câu lỗi trong hộp, hết aria-busy, cả hai nút dùng lại được', async () => {
      await xoaLoi();

      expect(hop()).not.toBeNull();
      expect(hop()!.hasAttribute('aria-busy')).toBe(false);
      expect(nutHuy().getAttribute('aria-disabled')).not.toBe('true');
      expect(nutXacNhan().getAttribute('aria-disabled')).not.toBe('true');
    });

    it('thử lại ngay trong hộp: bấm xác nhận lần nữa gọi API lần hai, thành công thì đóng', async () => {
      await xoaLoi();
      service.xoa.mockReturnValueOnce(of(undefined));

      nutXacNhan().click();
      await choDen(() => hop() === null, 'hộp đóng');

      expect(service.xoa.mock.calls).toStrictEqual([['vt-1'], ['vt-1']]);
    });

    it('bấm Huỷ sau lỗi: hộp đóng; mở lại thì câu lỗi cũ đã biến mất', async () => {
      await xoaLoi();

      nutHuy().click();
      await choDen(() => hop() === null, 'hộp đóng');
      await moHop();

      expect(hop()!.textContent).not.toContain('Vai trò đang được gán cho người dùng');
    });

    it('Escape sau lỗi vẫn huỷ được (hộp không bị kẹt)', async () => {
      await xoaLoi();

      nhanEscape();
      await choDen(() => hop() === null, 'hộp đóng');
    });
  });
});
