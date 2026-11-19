import { HttpResponse } from '@angular/common/http';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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
import { ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import type { KetQuaHangLoat } from '../../../../../core/http/hang-loat';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { PagedList } from '../../../../../core/http/paged.model';
import type { ToolbarActionEvent } from '../../../../../shared/components/toolbar/public-api';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';
import { HanhDongDongNguoiDungComponent } from './hanh-dong-dong-nguoi-dung.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function nguoi(i: number, rieng: Partial<NguoiDung> = {}): NguoiDung {
  return {
    id: `u${i}`,
    userName: `nd.${i}`,
    email: null,
    fullName: `Người ${i}`,
    roles: [],
    isLocked: false,
    lockoutEnd: null,
    lockedByAdmin: false,
    mustChangePassword: false,
    hasPermissionBypass: false,
    createdAt: null,
    version: `v${i}`,
    ...rieng,
  };
}

const DONG = [nguoi(1), nguoi(2), nguoi(3)];
const TRANG: PagedList<NguoiDung> = { items: DONG, page: 1, pageSize: 20, totalCount: 45 };

function ketQua(rieng: Partial<KetQuaHangLoat>): KetQuaHangLoat {
  return {
    loai: 'het',
    tong: 2,
    soThanhCong: 2,
    soHong: 0,
    idThanhCong: ['u1', 'u2'],
    hong: [],
    traceId: 't',
    ...rieng,
  };
}

/** Bề mặt protected của page mà spec cần chạm. */
interface PageTest {
  onToolbar(e: ToolbarActionEvent): void;
  luaChon: { (): ReadonlyMap<string, unknown>; set(v: ReadonlyMap<string, unknown>): void };
}

interface HanhDongTest {
  mucMenu(nd: NguoiDung): { key: string; danger?: boolean }[];
  onChonMenu(khoa: string, nd: NguoiDung): void;
  xacNhanXoa(): void;
  huyXacNhanXoa(): void;
  hop: { hienThiXacNhanXoa(): boolean };
}

const DU_QUYEN = ['core.user.read', 'core.user.lock', 'core.user.delete', 'core.user.export'];

/**
 * Design/Screens/10-nguoi-dung.md *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn* (ADR-0154 quyết định 7–10): ba mục
 * `bulk` theo quyền, cột chọn khi có `bulk` hiện HOẶC Xuất theo dòng chọn, hộp xác nhận suy mức từ `variant`, kết quả
 * từng mục giữ id hỏng trong lựa chọn, *Xuất N* gửi `ids`, Xoá từ menu dòng.
 */
describe('DanhSachNguoiDungPage — hàng loạt, Xuất theo dòng chọn, Xoá dòng', () => {
  let service: Mocked<
    Pick<
      NguoiDungService,
      'danhSach' | 'xuat' | 'khoaHangLoat' | 'moKhoaHangLoat' | 'xoaHangLoat' | 'xoa'
    >
  >;
  let hopThoai: { confirm: ReturnType<typeof vi.spyOn>; notify: ReturnType<typeof vi.spyOn> };
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let el: HTMLElement;

  async function dung(quyen: readonly string[], tuId = 'nguoi-khac'): Promise<void> {
    service = {
      danhSach: vi.fn<NguoiDungService['danhSach']>().mockReturnValue(of(TRANG)),
      xuat: vi.fn<NguoiDungService['xuat']>(),
      khoaHangLoat: vi.fn<NguoiDungService['khoaHangLoat']>(),
      moKhoaHangLoat: vi.fn<NguoiDungService['moKhoaHangLoat']>(),
      xoaHangLoat: vi.fn<NguoiDungService['xoaHangLoat']>(),
      xoa: vi.fn<NguoiDungService['xoa']>(),
    };
    await TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideBenHienLoiGhiLai(),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: tuId, tenantName: 'Cty A' }),
            coQuyen: (ma: string) => quyen.includes(ma),
          },
        },
        {
          provide: VaiTroService,
          useValue: { timKiem: vi.fn<VaiTroService['timKiem']>(), chiTiet: vi.fn() },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    // Hộp hỏi và hộp kết quả: chặn ở `DialogService` thật (`core-dialog-confirm` của hộp Xoá dòng vẫn mở bằng `open`).
    const dv = TestBed.inject(DialogService);
    hopThoai = {
      confirm: vi.spyOn(dv, 'confirm').mockReturnValue(of('cancel')),
      notify: vi.spyOn(dv, 'notify').mockReturnValue(of('close')),
    };
    await TestBed.inject(Router).navigateByUrl('/');
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    await ve();
  }

  async function ve(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      await new Promise((xong) => setTimeout(xong));
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      fixture.detectChanges();
    }
  }

  afterEach(() => el?.remove());

  const page = (): PageTest => fixture.componentInstance as unknown as PageTest;
  const hanhDong = (): HanhDongTest =>
    fixture.debugElement.query(By.directive(HanhDongDongNguoiDungComponent))
      .componentInstance as HanhDongTest;
  const nutBulk = (): string[] =>
    Array.from(el.querySelectorAll<HTMLElement>('core-toolbar [data-role="bulk"]')).map(
      (b) => b.getAttribute('data-action') ?? '',
    );
  const chonDong = async (...i: number[]): Promise<void> => {
    const o = el.querySelectorAll<HTMLInputElement>('tbody tr[data-row] td.o-chon input');
    for (const k of i) o[k]!.click();
    await ve();
  };

  describe('cấu hình bulk và cột chọn theo quyền', () => {
    it('đủ quyền: ba nút hàng loạt Khoá · Mở khoá · Xoá đúng thứ tự; có cột chọn', async () => {
      await dung(DU_QUYEN);
      expect(nutBulk()).toStrictEqual(['khoa', 'mo-khoa', 'xoa']);
      expect(el.querySelector('core-data-grid thead th.o-chon')).not.toBeNull();
    });

    it('chỉ core.user.lock: Khoá, Mở khoá — không Xoá; chỉ core.user.delete: chỉ Xoá', async () => {
      await dung(['core.user.read', 'core.user.lock']);
      expect(nutBulk()).toStrictEqual(['khoa', 'mo-khoa']);
      el.remove();
      TestBed.resetTestingModule();
      await dung(['core.user.read', 'core.user.delete']);
      expect(nutBulk()).toStrictEqual(['xoa']);
    });

    it('chỉ core.user.export: CÓ cột chọn, không nút hàng loạt; chọn dòng → chế độ chọn chỉ còn "Xuất N"', async () => {
      await dung(['core.user.read', 'core.user.export']);
      expect(nutBulk()).toStrictEqual([]);
      expect(el.querySelector('core-data-grid thead th.o-chon')).not.toBeNull();
      await chonDong(0, 1);
      const nut = el.querySelector<HTMLElement>('core-toolbar [data-action="xuat"]');
      expect(nut?.textContent).toContain('chung.thanhCongCu.xuatN');
      expect(nutBulk()).toStrictEqual([]);
    });

    it('không khoá hàng loạt lẫn core.user.export: không cột chọn', async () => {
      await dung(['core.user.read', 'core.user.create', 'core.user.update']);
      expect(el.querySelector('core-data-grid thead th.o-chon')).toBeNull();
    });
  });

  describe('hộp xác nhận — mức suy từ `variant`, có mô tả hậu quả', () => {
    it('Xoá: hộp `danger`, tiêu đề và mô tả của Xoá hàng loạt; Khoá: hộp `warning`; Mở khoá gửi ngay không hỏi', async () => {
      await dung(DU_QUYEN);
      service.moKhoaHangLoat.mockReturnValue(of(ketQua({})));
      await chonDong(0, 1);
      const bam = async (id: string): Promise<void> => {
        el.querySelector<HTMLButtonElement>(
          `core-toolbar [data-role="bulk"][data-action="${id}"]`,
        )!.click();
        await ve();
      };

      await bam('xoa');
      expect(hopThoai.confirm).toHaveBeenLastCalledWith(
        expect.objectContaining({
          severity: 'danger',
          title: 'nguoiDung.hangLoat.xoa.tieuDe',
          message: 'nguoiDung.hangLoat.xoa.moTa',
        }),
      );
      expect(service.xoaHangLoat).not.toHaveBeenCalled();

      await bam('khoa');
      expect(hopThoai.confirm).toHaveBeenLastCalledWith(
        expect.objectContaining({ severity: 'warning', message: 'nguoiDung.hangLoat.khoa.moTa' }),
      );

      const soHoi = hopThoai.confirm.mock.calls.length;
      await bam('mo-khoa');
      expect(hopThoai.confirm.mock.calls.length).toBe(soHoi);
      expect(service.moKhoaHangLoat).toHaveBeenCalledExactlyOnceWith([
        { id: 'u1', version: 'v1' },
        { id: 'u2', version: 'v2' },
      ]);
    });
  });

  describe('kết quả', () => {
    it('một phần hỏng: id thành công rời lựa chọn, id hỏng ở lại; hộp kết quả; tải lại giữ trang', async () => {
      await dung(DU_QUYEN);
      await chonDong(0, 1, 2);
      service.xoaHangLoat.mockReturnValue(
        of(
          ketQua({
            loai: 'mot-phan',
            tong: 3,
            soThanhCong: 2,
            soHong: 1,
            idThanhCong: ['u1', 'u3'],
            hong: [
              {
                id: 'u2',
                error: {
                  code: 'CORE.USER.DELETE_FAILED',
                  type: 'x',
                  message: 'm',
                  messageParams: null,
                },
              },
            ],
          }),
        ),
      );
      const truoc = service.danhSach.mock.calls.length;
      page().onToolbar({ id: 'xoa', scope: { kind: 'keys', keys: ['u1', 'u2', 'u3'] } });
      await ve();
      expect([...page().luaChon().keys()]).toStrictEqual(['u2']);
      expect(hopThoai.notify).toHaveBeenCalledTimes(1);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
    });

    it('mất kết nối giữa lúc chạy: GIỮ lựa chọn, tải lại giữ trang', async () => {
      await dung(DU_QUYEN);
      await chonDong(0, 1);
      service.khoaHangLoat.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
      const truoc = service.danhSach.mock.calls.length;
      page().onToolbar({ id: 'khoa', scope: { kind: 'keys', keys: ['u1', 'u2'] } });
      await ve();
      expect([...page().luaChon().keys()]).toStrictEqual(['u1', 'u2']);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
    });

    it('thành công hết: chế độ chọn kết thúc', async () => {
      await dung(DU_QUYEN);
      await chonDong(0, 1);
      service.khoaHangLoat.mockReturnValue(of(ketQua({})));
      page().onToolbar({ id: 'khoa', scope: { kind: 'keys', keys: ['u1', 'u2'] } });
      await ve();
      expect(page().luaChon().size).toBe(0);
      expect(el.querySelector('core-toolbar [data-role="clear-selection"]')).toBeNull();
    });
  });

  describe('Xuất theo dòng đã chọn (ADR-0154 quyết định 10)', () => {
    const tep = (): Observable<HttpResponse<Blob>> => new Subject<HttpResponse<Blob>>();

    it('có dòng chọn: "Xuất N" gửi ids đúng các dòng đó', async () => {
      await dung(DU_QUYEN);
      service.xuat.mockReturnValue(tep());
      await chonDong(0, 2);
      el.querySelector<HTMLButtonElement>('core-toolbar [data-action="xuat"]')!.click();
      await ve();
      expect(service.xuat).toHaveBeenCalledTimes(1);
      expect(service.xuat.mock.calls[0]![2]).toStrictEqual(['u1', 'u3']);
    });

    it('*Chọn tất cả N kết quả* hay không chọn: xuất theo bộ lọc, KHÔNG ids', async () => {
      await dung(DU_QUYEN);
      service.xuat.mockReturnValue(tep());
      page().onToolbar({ id: 'xuat', scope: { kind: 'all-results' } });
      expect(service.xuat.mock.calls[0]![2]).toBeUndefined();
    });

    it('422 NO_SELECTED_ROWS: bỏ chọn tất cả, tải lại giữ trang', async () => {
      await dung(DU_QUYEN);
      await chonDong(0);
      const body: ApiFailure = {
        success: false,
        data: null,
        error: {
          code: 'CORE.EXPORT.NO_SELECTED_ROWS',
          type: 'BusinessRule',
          message: 'm',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 't',
      };
      service.xuat.mockReturnValue(throwError(() => new ApiFailureError(body, 422)));
      const truoc = service.danhSach.mock.calls.length;
      page().onToolbar({ id: 'xuat', scope: { kind: 'keys', keys: ['u1'] } });
      await ve();
      expect(page().luaChon().size).toBe(0);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
    });
  });

  describe('Xoá từ menu dòng', () => {
    it('"Xoá" là mục `danger` cuối menu, sau "Buộc đăng xuất" (cùng quyền Khoá — ADR-0160 quyết định 3); không vẽ cho chính mình; thiếu core.user.delete thì không có', async () => {
      await dung(['core.user.read', 'core.user.lock', 'core.user.delete'], 'u2');
      const muc = hanhDong().mucMenu(nguoi(1));
      expect(muc.map((m) => m.key)).toStrictEqual(['khoa', 'buoc-dang-xuat', 'xoa']);
      expect(muc.at(-1)?.danger).toBe(true);
      expect(
        hanhDong()
          .mucMenu(nguoi(2))
          .map((m) => m.key),
      ).not.toContain('xoa');
      el.remove();
      TestBed.resetTestingModule();
      await dung(['core.user.read', 'core.user.lock']);
      expect(
        hanhDong()
          .mucMenu(nguoi(1))
          .map((m) => m.key),
      ).not.toContain('xoa');
    });

    it('xác nhận xoá: DELETE đúng id; id rời lựa chọn; tải lại giữ trang', async () => {
      await dung(DU_QUYEN);
      await chonDong(0, 1);
      service.xoa.mockReturnValue(of(undefined));
      hanhDong().onChonMenu('xoa', DONG[0]!);
      expect(hanhDong().hop.hienThiXacNhanXoa()).toBe(true);
      const truoc = service.danhSach.mock.calls.length;
      hanhDong().xacNhanXoa();
      await ve();
      expect(service.xoa).toHaveBeenCalledExactlyOnceWith('u1');
      expect([...page().luaChon().keys()]).toStrictEqual(['u2']);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
    });

    it('NOT_FOUND rồi đóng hộp: coi như đã xoá — id rời lựa chọn, tải lại', async () => {
      await dung(DU_QUYEN);
      await chonDong(0);
      const body: ApiFailure = {
        success: false,
        data: null,
        error: {
          code: 'CORE.USER.NOT_FOUND',
          type: 'NotFound',
          message: 'm',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 't',
      };
      service.xoa.mockReturnValue(throwError(() => new ApiFailureError(body, 404)));
      hanhDong().onChonMenu('xoa', DONG[0]!);
      hanhDong().xacNhanXoa();
      await ve();
      expect(hanhDong().hop.hienThiXacNhanXoa()).toBe(true);
      const truoc = service.danhSach.mock.calls.length;
      hanhDong().huyXacNhanXoa();
      await ve();
      expect(page().luaChon().size).toBe(0);
      expect(service.danhSach.mock.calls.length).toBe(truoc + 1);
    });
  });
});
