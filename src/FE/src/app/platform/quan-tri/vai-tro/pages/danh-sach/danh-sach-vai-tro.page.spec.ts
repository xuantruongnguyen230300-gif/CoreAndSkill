import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { PagedList } from '../../../../../core/http/paged.model';
import { ScreenExtColumn, provideCoreScreenExt } from '../../../../config/core-screen-ext';
import { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { HopVaiTroStore, type KetThucHopVaiTro } from '../../state/hop-vai-tro.store';
import { DanhSachVaiTroPage } from './danh-sach-vai-tro.page';
import { LIST_VIEWS_GIA } from './danh-sach-vai-tro.testing';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    // Chỉ khoá tên truy cập của nút mở menu hàng: ca nhận ra menu đang mở thuộc hàng nào qua tên đó.
    return of({ vaiTro: { menu: { moMenu: 'Mo menu {{ten}}' } } });
  }
}

/**
 * Menu hàng: mở hàng A rồi hàng B thì chỉ còn menu của B, và nó ở lại. Bản PrimeNG cũ cần một ca riêng cho
 * `openChange(false)` muộn của hàng A (trạng thái `mucMoMenuId` của page); bản CDK mới không còn trạng thái đó
 * — `[coreMenuTriggerFor]` tự giữ một menu mở — nên cùng ý được ghim ở mức DOM với menu thật (lượt chuyển
 * nơi dùng 2026-11-10). Hai ca và số khẳng định giữ nguyên.
 */
describe('DanhSachVaiTroPage — menu hàng: đóng muộn của hàng A không được xoá menu của hàng B', () => {
  const A = {
    id: 'vt-1',
    name: 'Ke toan',
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version: 'v',
  };
  const B = {
    id: 'vt-2',
    name: 'Thu kho',
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version: 'v',
  };
  let fixture: ComponentFixture<DanhSachVaiTroPage>;
  let el: HTMLElement;

  const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));
  const nutHang = (): HTMLButtonElement[] =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('tbody td.o-hanh-dong button'));
  const dsMenu = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));
  /**
   * Hàng của một menu đang mở — tên truy cập của nút mở điều khiển nó (`aria-controls`). Menu hàng không có tiêu đề
   * (Fiori `sap.m.Menu`), nên "menu của B" đọc từ nút ⋯ của hàng B, nhãn "Mo menu <tên>".
   */
  const tenMenu = (m: HTMLElement): string | null =>
    nutHang()
      .find((b) => b.getAttribute('aria-controls') === m.id)
      ?.getAttribute('aria-label') ?? null;
  async function ve(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }
  async function choDen(dieuKien: () => boolean, moTa: string): Promise<void> {
    const han = Date.now() + 3000;
    while (!dieuKien() && Date.now() < han) {
      await cho(20);
      await ve();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        {
          provide: VaiTroService,
          useValue: {
            danhSach: vi
              .fn<VaiTroService['danhSach']>()
              .mockReturnValue(of({ items: [A, B], page: 1, pageSize: 20, totalCount: 2 })),
          },
        },
        {
          provide: AuthService,
          useValue: { coQuyen: () => true, nguoiDung: () => null },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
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

  it('mở A, mở B, rồi đóng muộn của A → menu B vẫn mở', async () => {
    nutHang()[0].click();
    await choDen(() => dsMenu().length === 1, 'menu của A hiện');

    nutHang()[1].click();
    await choDen(
      () => dsMenu().length === 1 && tenMenu(dsMenu()[0]) === `Mo menu ${B.name}`,
      'menu B thay A',
    );
    await cho(600);
    await ve();

    expect(dsMenu().map(tenMenu)).toStrictEqual([`Mo menu ${B.name}`]);
    expect(nutHang()[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('đóng của CHÍNH menu đang mở → đóng', async () => {
    nutHang()[0].click();
    await choDen(() => dsMenu().length === 1, 'menu của A hiện');

    nutHang()[0].click();
    await choDen(() => dsMenu().length === 0, 'menu đóng');

    expect(dsMenu()).toHaveLength(0);
  });
});

/**
 * `VaiTroService` tắt toast (MAN_TU_HIEN_LOI) nên hộp là nơi DUY NHẤT hiện lỗi tạo/đổi tên vai trò:
 * 422 mà không có `fieldErrors` dùng được mà hộp im lặng thì người dùng chỉ thấy nút quay xong rồi thôi.
 */
describe('DanhSachVaiTroPage — lỗi 422 của hộp tạo vai trò không gắn được vào ô nào vẫn phải HIỆN', () => {
  interface FormTest {
    hop: HopVaiTroStore;
    ketThucHop: KetThucHopVaiTro;
  }
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'tao'>>;
  let page: FormTest;

  function loiApi(code: string, fieldErrors: ApiFailure['error']['fieldErrors']): ApiFailureError {
    return new ApiFailureError({
      success: false,
      data: null,
      error: { code, type: 'Validation', message: `msg:${code}`, messageParams: null, fieldErrors },
      traceId: 't',
    });
  }

  beforeEach(async () => {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), tao: vi.fn<VaiTroService['tao']>() };
    service.danhSach.mockReturnValue(
      of({ items: [], page: 1, pageSize: 20, totalCount: 0 } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        { provide: AuthService, useValue: { coQuyen: () => true } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    page = TestBed.createComponent(DanhSachVaiTroPage).componentInstance as unknown as FormTest;
    page.hop.moHopTao();
    page.hop.form.setValue({ name: 'Kế toán', description: '' });
  });

  // Hộp này chỉ có MỘT ô nhập, nút gửi nằm ngoài <form> → Enter gửi ngầm, Button không chặn được.
  // Enter hai lần → hai POST tạo cùng tên: lần hai nhận NAME_DUPLICATE giả dù lần một đã thành công.
  it('chống gửi hai lần: guiForm() lần hai khi lần một chưa xong → chỉ MỘT request', () => {
    service.tao.mockReturnValue(new Subject<{ id: string }>());

    page.hop.gui(page.ketThucHop);
    page.hop.gui(page.ketThucHop);

    expect(service.tao).toHaveBeenCalledTimes(1);
  });

  for (const fieldErrors of [null, {}]) {
    it(`VALIDATION.FAILED với fieldErrors = ${JSON.stringify(fieldErrors)} → banner của hộp mang câu của mã`, () => {
      service.tao.mockReturnValue(throwError(() => loiApi('CORE.VALIDATION.FAILED', fieldErrors)));

      page.hop.gui(page.ketThucHop);

      expect(page.hop.loi()).toBe('msg:CORE.VALIDATION.FAILED');
    });
  }
});

/**
 * roles.md §3: PUT mang `version` của lần GET gần nhất, trả vai trò đã đổi kèm `version` MỚI.
 * 409 có hai mã — rẽ nhánh theo `code`, không theo HTTP status. Khuôn xung đột theo màn người dùng và
 * hồ sơ: banner `warning` trong hộp + nút Tải lại, không tự gửi lại; ô giữ tên đang nhập cho tới
 * khi bấm Tải lại, bấm rồi thì nạp tên mới từ máy chủ (Screens/11 §Trạng thái).
 */
describe('DanhSachVaiTroPage — đổi tên vai trò mang token đồng thời', () => {
  interface DoiTenTest {
    rows(): readonly VaiTro[];
    hop: HopVaiTroStore;
    ketThucHop: KetThucHopVaiTro;
    taiLaiDanhSach: () => void;
  }
  const CU: VaiTro = {
    id: 'r1',
    name: 'Kế toán',
    description: null,
    isSystem: false,
    userCount: 2,
    createdAt: null,
    version: 'v-cu',
  };
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'sua' | 'chiTiet'>>;
  let page: DoiTenTest;
  let fixture: ComponentFixture<DanhSachVaiTroPage>;

  function loi409(code: string): ApiFailureError {
    return new ApiFailureError({
      success: false,
      data: null,
      error: {
        code,
        type: 'Conflict',
        message: `msg:${code}`,
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 't',
    });
  }

  beforeEach(async () => {
    service = {
      danhSach: vi.fn<VaiTroService['danhSach']>(),
      sua: vi.fn<VaiTroService['sua']>(),
      chiTiet: vi.fn<VaiTroService['chiTiet']>(),
    };
    service.danhSach.mockReturnValue(
      of({ items: [CU], page: 1, pageSize: 20, totalCount: 1 } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        { provide: AuthService, useValue: { coQuyen: () => true, nguoiDung: () => null } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    page = fixture.componentInstance as unknown as DoiTenTest;
    await fixture.whenStable();
    page.hop.moHopSua(CU);
    // Mô phỏng người dùng gõ: giá trị đổi VÀ form bẩn.
    page.hop.form.setValue({ name: 'Kế toán trưởng', description: '' });
    page.hop.form.markAsDirty();
  });

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    TestBed.tick();
  }

  it('gửi PUT kèm version của dòng đang mở', () => {
    service.sua.mockReturnValue(new Subject<VaiTro>());
    page.hop.gui(page.ketThucHop);
    expect(service.sua).toHaveBeenCalledExactlyOnceWith('r1', {
      name: 'Kế toán trưởng',
      description: undefined,
      version: 'v-cu',
    });
  });

  it('thành công → dòng trong danh sách mang version MỚI ngay, không chờ GET lại', () => {
    const moi: VaiTro = { ...CU, name: 'Kế toán trưởng', version: 'v-moi' };
    service.sua.mockReturnValue(of(moi));
    // Lần tải lại sau khi đổi chưa về — dòng cũ vẫn nằm trong danh sách của store.
    service.danhSach.mockReturnValue(new Subject<PagedList<VaiTro>>());

    page.hop.gui(page.ketThucHop);

    expect(page.hop.hienThi()).toBe(false);
    expect(page.rows()).toStrictEqual([moi]);
  });

  it('409 CORE.CONCURRENCY.CONFLICT → bật xung đột, KHÔNG tự gửi lại, giữ tên đang nhập, hộp giữ mở', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));

    page.hop.gui(page.ketThucHop);

    expect(page.hop.xungDot()).toBe(true);
    expect(page.hop.loi()).toBeNull();
    expect(service.sua).toHaveBeenCalledTimes(1);
    expect(page.hop.hienThi()).toBe(true);
    expect(page.hop.form.getRawValue()).toStrictEqual({ name: 'Kế toán trưởng', description: '' });
  });

  it('409 CORE.ROLE.NAME_DUPLICATE → lỗi ở ô tên, KHÔNG phải xung đột (rẽ theo code, không theo status)', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.ROLE.NAME_DUPLICATE')));

    page.hop.gui(page.ketThucHop);

    expect(page.hop.xungDot()).toBe(false);
    expect(page.hop.form.controls.name.errors?.['server']).toBeDefined();
  });

  // Screens/11 §Trạng thái, dòng xung đột: Tải lại NẠP tên mới từ máy chủ, bỏ tên đang nhập — giữ tên
  // cũ kèm `version` mới thì một cú Lưu ghi đè thay đổi của người kia mà người dùng chưa từng thấy.
  it('Tải lại sau xung đột → GET lấy bản mới, ô nhận tên từ máy chủ, form hết dirty; lần Lưu kế gửi version mới', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);
    service.chiTiet.mockReturnValue(
      of({ ...CU, name: 'Kế toán (người khác đổi)', version: 'v-2' }),
    );

    page.hop.taiLaiSauXungDot(page.taiLaiDanhSach);

    expect(service.chiTiet).toHaveBeenCalledExactlyOnceWith('r1');
    expect(page.hop.xungDot()).toBe(false);
    expect(page.hop.dangSua()?.version).toBe('v-2');
    expect(page.hop.form.getRawValue()).toStrictEqual({
      name: 'Kế toán (người khác đổi)',
      description: '',
    });
    expect(page.hop.form.dirty, 'form về trạng thái chưa sửa').toBe(false);

    page.hop.form.setValue({ name: 'Kế toán tổng hợp', description: '' });
    service.sua.mockReturnValue(new Subject<VaiTro>());
    page.hop.gui(page.ketThucHop);
    expect(service.sua).toHaveBeenCalledWith('r1', {
      name: 'Kế toán tổng hợp',
      description: undefined,
      version: 'v-2',
    });
  });

  it('Tải lại xong → focus về ô "Tên vai trò" (nút Tải lại đã rời đi cùng banner)', async () => {
    await veLai();
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);
    await veLai();
    (document.activeElement as HTMLElement | null)?.blur();
    service.chiTiet.mockReturnValue(of({ ...CU, name: 'Kế toán mới', version: 'v-2' }));

    page.hop.taiLaiSauXungDot(page.taiLaiDanhSach);
    await veLai();

    const o = document.activeElement as HTMLInputElement | null;
    expect(o?.tagName).toBe('INPUT');
    expect(o?.id).toBe('vai-tro-ten');
    expect(o?.value).toBe('Kế toán mới');
  });

  it('Tải lại hỏng → ô giữ nguyên giá trị đang có, lỗi hiện ở banner hộp', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);
    service.chiTiet.mockReturnValue(throwError(() => new Error('mất mạng')));

    page.hop.taiLaiSauXungDot(page.taiLaiDanhSach);

    expect(page.hop.form.getRawValue()).toStrictEqual({ name: 'Kế toán trưởng', description: '' });
    expect(page.hop.form.dirty, 'vẫn là thay đổi chưa lưu').toBe(true);
    expect(page.hop.dangSua()?.version, 'không có bản mới').toBe('v-cu');
    expect(page.hop.loi()).toBe('loi.CORE.CLIENT.NO_CONNECTION');
  });

  it('Tải lại hỏng → câu lỗi của mã vào banner hộp, xung đột tắt', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);
    service.chiTiet.mockReturnValue(throwError(() => loi409('CORE.ROLE.NOT_FOUND')));

    page.hop.taiLaiSauXungDot(page.taiLaiDanhSach);

    expect(page.hop.xungDot()).toBe(false);
    expect(page.hop.loi()).toBe('msg:CORE.ROLE.NOT_FOUND');
  });

  it('mở lại hộp sau xung đột → không mang dấu xung đột cũ', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);

    page.hop.moHopSua(CU);

    expect(page.hop.xungDot()).toBe(false);
  });

  // fe-api-client.md §6.1: lượt ĐỌC của màn chết cùng màn. `HopVaiTroStore` cấp ở `providers` của
  // page nên chết cùng page — GET của nút Tải lại không được sống tiếp.
  it('rời màn khi GET của nút Tải lại đang chạy → request bị huỷ', () => {
    service.sua.mockReturnValue(throwError(() => loi409('CORE.CONCURRENCY.CONFLICT')));
    page.hop.gui(page.ketThucHop);
    const nguon = new Subject<VaiTro>();
    service.chiTiet.mockReturnValue(nguon);
    page.hop.taiLaiSauXungDot(page.taiLaiDanhSach);
    expect(nguon.observed).toBe(true);

    fixture.destroy();

    expect(nguon.observed).toBe(false);
  });
});

/**
 * fe-ui-conventions.md §6.2 — hộp xác nhận xoá không có form: banner `danger` trong `ConfirmDialog`
 * (Screens/11, bảng mã lỗi) lấy câu từ `fieldErrorsText`, page không tự chọn câu của mã gốc. roles.md
 * §4 không khai `fieldErrors` cho DELETE, nên ca mã con ở đây ghim LUẬT của khu lỗi chung, không phải
 * một ca hợp đồng; ca không `fieldErrors` là đường đi thật (IN_USE mang `Count`).
 */
describe('DanhSachVaiTroPage — câu của banner lỗi trong hộp xoá (fe-ui-conventions.md §6.2)', () => {
  const CAU_GOC_VALIDATION = 'Kiểm tra lại các trường được đánh dấu.';
  const CAU_REQUIRED = 'Trường này là bắt buộc.';
  const VT: VaiTro = {
    id: 'r1',
    name: 'Kế toán',
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version: 'v1',
  };

  class CauLoiLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({
        loi: {
          CORE: {
            VALIDATION: { FAILED: CAU_GOC_VALIDATION, REQUIRED: CAU_REQUIRED },
            ROLE: { IN_USE: 'Vai trò còn {{Count}} người dùng.' },
          },
        },
      });
    }
  }

  interface XoaTest {
    moHopXoa(vt: VaiTro): void;
    xacNhanXoa(): void;
  }
  let service: Mocked<Pick<VaiTroService, 'danhSach' | 'xoa'>>;
  let fixture: ComponentFixture<DanhSachVaiTroPage>;

  beforeEach(async () => {
    service = { danhSach: vi.fn<VaiTroService['danhSach']>(), xoa: vi.fn<VaiTroService['xoa']>() };
    service.danhSach.mockReturnValue(
      of({ items: [VT], page: 1, pageSize: 20, totalCount: 1 } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        { provide: AuthService, useValue: { coQuyen: () => true, nguoiDung: () => null } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(CauLoiLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachVaiTroPage);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
  });

  /** Xác nhận xoá với lỗi cho trước, rồi đọc thân banner trong hộp xác nhận — thứ người dùng thấy. */
  async function xoaHong(loi: ApiFailureError): Promise<string | undefined> {
    service.xoa.mockReturnValue(throwError(() => loi));
    const page = fixture.componentInstance as unknown as XoaTest;
    page.moHopXoa(VT);
    page.xacNhanXoa();
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    // Hộp xác nhận dựng ở lớp phủ, ngoài cây của màn.
    const tim = (): Element | null =>
      document.querySelector('[role="alertdialog"] .core-dialog__error-text');
    for (let i = 0; i < 100 && !tim(); i++) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
    return tim()?.textContent?.trim();
  }

  function loi(
    code: string,
    fieldErrors: ApiFailure['error']['fieldErrors'],
    messageParams: Record<string, string> | null = null,
  ): ApiFailureError {
    return new ApiFailureError({
      success: false,
      data: null,
      error: { code, type: 'Validation', message: `msg:${code}`, messageParams, fieldErrors },
      traceId: 't',
    });
  }

  it('fieldErrors mang mã con → banner trong hộp hiện câu của MÃ CON, không phải câu mã gốc', async () => {
    const cau = await xoaHong(
      loi('CORE.VALIDATION.FAILED', {
        Id: [{ code: 'CORE.VALIDATION.REQUIRED', messageParams: null }],
      }),
    );

    expect(cau).toBe(CAU_REQUIRED);
    expect(cau).not.toContain(CAU_GOC_VALIDATION);
  });

  it('không kèm fieldErrors (IN_USE) → câu của mã gốc như cũ, kèm messageParams của máy chủ', async () => {
    expect(await xoaHong(loi('CORE.ROLE.IN_USE', null, { Count: '3' }))).toBe(
      'Vai trò còn 3 người dùng.',
    );
  });
});

/**
 * fe-architecture.md §2.7 luật 2, 6 + DataGrid.md mục *API*: cột dự án nối sau cột dữ liệu của Core và đứng trước
 * cột hành động (ghim phải, do lưới vẽ); ô là một mẫu `coreDataGridCell` lặp theo danh sách, in `value(row)`.
 */
describe('DanhSachVaiTroPage — seam CORE_SCREEN_EXT khoá "roles"', () => {
  class DuAnTranslateLoader extends TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
      return of({ duAn: { cot: { maRieng: 'Mã riêng' } } });
    }
  }

  async function cauHinh(cot: readonly ScreenExtColumn<VaiTro>[]): Promise<void> {
    const service = { danhSach: vi.fn<VaiTroService['danhSach']>() };
    service.danhSach.mockReturnValue(
      of({
        items: [
          {
            id: 'r1',
            name: 'Kế toán',
            description: null,
            isSystem: false,
            userCount: 0,
            createdAt: null,
            version: 'v',
          },
        ],
        page: 1,
        pageSize: 20,
        totalCount: 1,
      } as PagedList<VaiTro>),
    );
    await TestBed.configureTestingModule({
      imports: [DanhSachVaiTroPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: VaiTroService, useValue: service },
        LIST_VIEWS_GIA,
        { provide: AuthService, useValue: { nguoiDung: () => null, coQuyen: () => true } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(DuAnTranslateLoader),
        }),
        provideCoreScreenExt(() => ({ roles: { columns: cot } })),
      ],
    }).compileComponents();
  }

  it('dự án khai cột → cột hiện sau "vaiTro.cot.ngayTao", trước cột hành động; tiêu đề đã dịch, ô là value(row)', async () => {
    await cauHinh([{ key: 'maRieng', headerKey: 'duAn.cot.maRieng', value: (r) => `EXT-${r.id}` }]);

    const fixture = TestBed.createComponent(DanhSachVaiTroPage);
    fixture.detectChanges();
    // Lần tải đầu chờ chế độ xem mặc định áp xong (`ViewSet.ready`) — thêm một nhịp.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const cot = Array.from(el.querySelectorAll('thead th')).map((th) => th.textContent?.trim());
    // Cột hành động do lưới vẽ: tên ẩn thị giác là khoá `chung.luoi.thaoTac` (chưa dịch trong loader thử).
    expect(cot.slice(-3)).toStrictEqual(['vaiTro.cot.ngayTao', 'Mã riêng', 'chung.luoi.thaoTac']);
    expect(el.querySelector('tbody td[data-col="maRieng"]')?.textContent?.trim()).toBe('EXT-r1');
  });

  it('cột dự án không sắp xếp được và không phải cột định danh', async () => {
    await cauHinh([{ key: 'maRieng', headerKey: 'duAn.cot.maRieng', value: (r) => r.id }]);
    const fixture = TestBed.createComponent(DanhSachVaiTroPage);
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    fixture.detectChanges();
    const th = (fixture.nativeElement as HTMLElement).querySelector(
      'thead th[data-col="maRieng"]',
    )!;
    expect(th.hasAttribute('aria-sort')).toBe(false);
    expect(th.querySelector('button')).toBeNull();
  });

  // V-03 — fe-architecture.md §2.7 luật 6 (ADR-0084). Tập khoá lấy từ chính danh sách cột đã dựng (cột hành động
  // không nằm trong `columns`), không chép tay: Core thêm cột mà quên đưa vào phép kiểm thì đỏ.
  it('V-03: cột dự án trùng BẤT KỲ khoá cột Core nào đang vẽ → dựng màn ném Error nêu "roles" và khoá', async () => {
    await cauHinh([]);
    const goc = TestBed.createComponent(DanhSachVaiTroPage);
    goc.detectChanges();
    const cacKhoa = (
      goc.componentInstance as unknown as { columns: readonly { key: string }[] }
    ).columns.map((c) => c.key);
    // Cột hành động là `rowActionsTemplate` của lưới, không phải một khoá trong `columns`.
    expect(cacKhoa).not.toContain('hanhDong');
    expect(cacKhoa.length).toBeGreaterThan(0);

    for (const khoa of cacKhoa) {
      TestBed.resetTestingModule();
      await cauHinh([{ key: khoa, headerKey: 'duAn.cot.maRieng', value: () => 'x' }]);
      let loi: unknown;
      try {
        TestBed.createComponent(DanhSachVaiTroPage);
      } catch (e) {
        loi = e;
      }
      expect(loi, khoa).toBeInstanceOf(Error);
      expect((loi as Error).message, khoa).toContain('"roles"');
      expect((loi as Error).message, khoa).toContain(`"${khoa}"`);
    }
  });
});
