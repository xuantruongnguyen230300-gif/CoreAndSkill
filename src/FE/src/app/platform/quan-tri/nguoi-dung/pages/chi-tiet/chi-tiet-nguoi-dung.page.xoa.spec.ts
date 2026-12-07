import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { ToastService } from '../../../../../core/toast/toast.service';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { ChiTietNguoiDungPage } from './chi-tiet-nguoi-dung.page';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: 'an@b.vn',
  fullName: 'Nguyễn An',
  roles: [],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};

function loiApi(code: string): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'BusinessRule',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

/** Bề mặt protected của page mà spec cần chạm. */
interface PageTest {
  mucMenu(nd: NguoiDung): { key: string; danger?: boolean }[];
}

/**
 * Design/Screens/10-nguoi-dung.md *Xoá một người dùng* (ADR-0154 quyết định 9): mục "Xoá" `danger` cuối menu ⋯ đầu trang,
 * không vẽ khi xem chính mình; hộp xác nhận mức `danger`; xoá xong về danh sách GIỮ truy vấn — không ở lại trang.
 */
describe('ChiTietNguoiDungPage — Xoá ở menu đầu trang', () => {
  let fixture: ComponentFixture<ChiTietNguoiDungPage>;
  let service: Mocked<Pick<NguoiDungService, 'chiTiet' | 'xoa'>>;
  let dieuHuong: ReturnType<typeof vi.spyOn>;

  async function dung(quyen: readonly string[], tuId = 'nguoi-khac'): Promise<void> {
    service = {
      chiTiet: vi.fn<NguoiDungService['chiTiet']>(),
      xoa: vi.fn<NguoiDungService['xoa']>(),
    };
    service.chiTiet.mockReturnValue(of(NGUOI_DUNG));
    const route = { snapshot: { paramMap: convertToParamMap({ id: 'u1' }) } };
    await TestBed.configureTestingModule({
      imports: [ChiTietNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideBenHienLoiGhiLai(),
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: { nguoiDung: signal({ id: tuId }), coQuyen: (m: string) => quyen.includes(m) },
        },
        { provide: VaiTroService, useValue: { timKiem: vi.fn<VaiTroService['timKiem']>() } },
        { provide: ActivatedRoute, useValue: route },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    dieuHuong = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ChiTietNguoiDungPage);
    await veLai();
  }

  async function veLai(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function choDen(dieuKien: () => boolean, toiDaMs = 2000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      fixture.detectChanges();
    }
  }

  function nut(nhan: string, goc: ParentNode = document): HTMLButtonElement {
    const thay = Array.from(goc.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === nhan,
    );
    if (!thay) throw new Error(`Không có nút "${nhan}" trong DOM`);
    return thay;
  }

  /** Hộp xác nhận ĐANG MỞ: hộp đang ở chiều ra (pane mang `data-ra`, `inert`) coi như đã đóng — chỉ còn chờ hoạt cảnh gỡ. */
  const hopXacNhan = (): HTMLElement | null =>
    document.querySelector('.cdk-overlay-pane:not([data-ra]) [role="alertdialog"]');
  const page = (): PageTest => fixture.componentInstance as unknown as PageTest;

  async function chonXoa(): Promise<void> {
    const nutMenu = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'core-page-header button[aria-haspopup="menu"]',
    );
    nutMenu!.click();
    await choDen(() => document.querySelector('[role="menu"]') !== null);
    nut('nguoiDung.hanhDong.xoa', document.querySelector<HTMLElement>('[role="menu"]')!).click();
    await veLai();
  }

  afterEach(() => fixture?.destroy());

  it('có core.user.delete, người khác: "Xoá" là mục `danger` cuối menu; xem CHÍNH MÌNH thì không có', async () => {
    await dung(['core.user.read', 'core.user.lock', 'core.user.delete']);
    const muc = page().mucMenu(NGUOI_DUNG);
    expect(muc.map((m) => m.key)).toStrictEqual(['khoa', 'buoc-dang-xuat', 'xoa']);
    expect(muc.at(-1)?.danger).toBe(true);

    fixture.destroy();
    TestBed.resetTestingModule();
    await dung(['core.user.read', 'core.user.lock', 'core.user.delete'], NGUOI_DUNG.id);
    expect(
      page()
        .mucMenu(NGUOI_DUNG)
        .map((m) => m.key),
    ).not.toContain('xoa');
  });

  it('thiếu core.user.delete → không mục "Xoá"', async () => {
    await dung(['core.user.read', 'core.user.lock']);
    expect(
      page()
        .mucMenu(NGUOI_DUNG)
        .map((m) => m.key),
    ).not.toContain('xoa');
  });

  it('chọn "Xoá": hộp xác nhận mô tả hậu quả, nút `danger`; xác nhận → DELETE, toast, về danh sách GIỮ truy vấn', async () => {
    await dung(['core.user.read', 'core.user.delete']);
    service.xoa.mockReturnValue(of(undefined));
    await chonXoa();
    const hop = hopXacNhan();
    expect(hop?.textContent).toContain('nguoiDung.xoa.tieuDe');
    expect(hop?.textContent).toContain('nguoiDung.xoa.moTa');
    const xacNhan = nut('nguoiDung.xoa.xacNhan', hop!);
    expect(xacNhan.getAttribute('data-variant')).toBe('danger');

    xacNhan.click();
    await veLai();

    expect(service.xoa).toHaveBeenCalledExactlyOnceWith('u1');
    expect(TestBed.inject(ToastService).danhSach().at(-1)?.summary).toBe(
      'nguoiDung.thongBao.xoaThanhCong',
    );
    expect(dieuHuong).toHaveBeenCalledExactlyOnceWith(['..'], {
      relativeTo: TestBed.inject(ActivatedRoute),
      queryParamsHandling: 'preserve',
    });
    expect(hopXacNhan()).toBeNull();
  });

  it('lỗi luật 6 → câu lỗi trong chính hộp, hộp không tự đóng, không điều hướng', async () => {
    await dung(['core.user.read', 'core.user.delete']);
    service.xoa.mockReturnValue(throwError(() => loiApi('CORE.USER.DELETE_TARGET_FORBIDDEN')));
    await chonXoa();
    nut('nguoiDung.xoa.xacNhan', hopXacNhan()!).click();
    await veLai();
    expect(hopXacNhan()?.textContent).toContain('msg:CORE.USER.DELETE_TARGET_FORBIDDEN');
    expect(dieuHuong).not.toHaveBeenCalled();
  });

  it('NOT_FOUND → lỗi trong hộp; đóng hộp thì tải lại chi tiết (ra record-not-found)', async () => {
    await dung(['core.user.read', 'core.user.delete']);
    service.xoa.mockReturnValue(throwError(() => loiApi('CORE.USER.NOT_FOUND')));
    await chonXoa();
    nut('nguoiDung.xoa.xacNhan', hopXacNhan()!).click();
    await veLai();
    expect(hopXacNhan()?.textContent).toContain('msg:CORE.USER.NOT_FOUND');

    nut('chung.huy', hopXacNhan()!).click();
    await veLai();
    expect(service.chiTiet).toHaveBeenCalledTimes(2);
    expect(dieuHuong).not.toHaveBeenCalled();
  });

  it('409 → toast cảnh báo, hộp xác nhận đóng, tải lại chi tiết', async () => {
    await dung(['core.user.read', 'core.user.delete']);
    service.xoa.mockReturnValue(throwError(() => loiApi('CORE.CONCURRENCY.CONFLICT')));
    await chonXoa();
    nut('nguoiDung.xoa.xacNhan', hopXacNhan()!).click();
    await veLai();
    expect(TestBed.inject(ToastService).danhSach().at(-1)).toMatchObject({ tone: 'canhBao' });
    expect(hopXacNhan()).toBeNull();
    expect(service.chiTiet).toHaveBeenCalledTimes(2);
  });
});
