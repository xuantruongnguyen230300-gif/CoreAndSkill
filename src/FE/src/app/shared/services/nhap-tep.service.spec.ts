import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ApiFailureError } from '../../core/http/api-result.model';
import {
  BenHienLoiGhiLai,
  provideBenHienLoiGhiLai,
} from '../../core/hien-loi/ben-hien-loi.testing';
import type { KetQuaNhap, NguonNhapTep, SuKienNhap } from '../../core/nhap-tep/nhap-tep.model';
import { ToastService } from '../../core/toast/toast.service';
import { choChuyenDongXong } from '../components/chuyen-dong.testing';
import type { ToolbarActionEvent } from '../components/toolbar/public-api';
import { type CauHinhLuongNhap, NhapTepService } from './nhap-tep.service';

const BAN_DICH: TranslationObject = {
  chung: {
    huy: 'Huỷ',
    nhapTep: {
      tieuDe: 'Nhập từ tệp',
      nhanTep: 'Tệp',
      luatDuoi: 'Nhận tệp {{duoi}}.',
      chonTep: 'Chọn tệp…',
      taiMau: 'Tải tệp mẫu',
      nhap: 'Nhập',
      dangXuLy: 'Đang xử lý',
      daThem: 'Đã thêm {{n}} dòng.',
      ketQua: 'Đã thêm {{n}} dòng · {{m}} dòng lỗi',
      cotBoQua: 'Bỏ qua các cột không nhận ra: {{cot}}.',
      taiDongLoi: 'Tải dòng lỗi',
    },
  },
  loi: { CORE: { CLIENT: { UNKNOWN_ERROR_CODE: 'Lỗi không rõ.', NO_CONNECTION: 'Mất kết nối.' } } },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({ template: '', providers: [NhapTepService] })
class Trang {
  readonly nhap = inject(NhapTepService);
}

const ID = 'nhap';
const SU_KIEN_NHAP: ToolbarActionEvent = { id: ID, scope: { kind: 'none' } };

const ketQua = (rieng: Partial<KetQuaNhap> = {}): KetQuaNhap => ({
  totalRows: 5,
  succeeded: 5,
  failedCount: 0,
  ignoredColumns: [],
  resultFileId: null,
  ...rieng,
});

const tep = (ten = 'hoc-sinh.xlsx'): File => new File([new Uint8Array(10)], ten);

describe('NhapTepService — luồng nhập tệp bằng form (ADR-0158 quyết định 19–25)', () => {
  let fixture: ComponentFixture<Trang>;
  let nhap: NhapTepService;
  let toast: ToastService;
  let hien: BenHienLoiGhiLai;
  let sk$: Subject<SuKienNhap>;
  let reload: Mock<() => void>;
  let execute: Mock<(file: File) => Observable<SuKienNhap>>;

  const hop = (): HTMLElement | null => document.querySelector('core-import-dialog');
  const ve = async (): Promise<void> => {
    TestBed.tick();
    await fixture.whenStable();
    TestBed.tick();
  };

  /** Sau một lệnh đóng form: `closed` (nên tải lại lưới, báo toast) phát SAU chiều ra của hộp — chờ hoạt cảnh xong rồi vẽ lại. */
  const veSauDong = async (): Promise<void> => {
    await ve();
    await choChuyenDongXong();
    await ve();
  };

  function dung(rieng: Partial<NguonNhapTep> = {}, titleKey?: string): void {
    sk$ = new Subject<SuKienNhap>();
    execute = vi.fn(() => sk$.asObservable());
    reload = vi.fn();
    const source = {
      downloadTemplate: vi.fn(() => of(new HttpResponse<Blob>({ body: new Blob(['x']) }))),
      execute,
      ...rieng,
    } as NguonNhapTep;
    const cfg: CauHinhLuongNhap = {
      importId: ID,
      source,
      extensions: ['.xlsx', '.csv'],
      reload,
      ...(titleKey === undefined ? {} : { titleKey }),
    };
    nhap.connect(cfg);
  }

  /** Mở form, chọn tệp, bấm Nhập — rồi nguồn phát sự kiện. */
  async function nhapTep(file: File = tep()): Promise<void> {
    nhap.xuLy(SU_KIEN_NHAP);
    await ve();
    const o = hop()!.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(o, 'files', {
      configurable: true,
      value: { item: (i: number) => (i === 0 ? file : null) },
    });
    o.dispatchEvent(new Event('change'));
    await ve();
    hop()!.querySelector<HTMLButtonElement>('[data-role="import"]')!.click();
    await ve();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideBenHienLoiGhiLai(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderGia),
        }),
      ],
    });
    fixture = TestBed.createComponent(Trang);
    nhap = fixture.componentInstance.nhap;
    toast = TestBed.inject(ToastService);
    hien = TestBed.inject(BenHienLoiGhiLai);
    dung();
    await fixture.whenStable();
  });

  afterEach(() => {
    toast.clear();
    document
      .querySelectorAll('core-import-dialog')
      .forEach((e) => e.closest('.cdk-dialog-container')?.remove());
  });

  describe('mở form', () => {
    it('sự kiện của hành động khác bị bỏ qua', async () => {
      nhap.xuLy({ id: 'xuat', scope: { kind: 'none' }, format: 'csv' });
      await ve();
      expect(hop()).toBeNull();
    });

    it('sự kiện Nhập mở form; bấm lần hai khi form đang mở không mở form thứ hai', async () => {
      nhap.xuLy(SU_KIEN_NHAP);
      nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      expect(document.querySelectorAll('core-import-dialog')).toHaveLength(1);
      expect(nhap.dangChay()).toBe(true);
    });

    it('titleKey của cấu hình thành tiêu đề form', async () => {
      dung({}, 'chung.nhapTep.nhanTep');
      nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      expect(document.querySelector('.core-dialog__title')?.textContent?.trim()).toBe('Tệp');
    });

    it('nút Nhập của thanh công cụ không có trạng thái busy (form giữ trạng thái đang xử lý)', async () => {
      expect(nhap.busy()).toEqual({ [ID]: false });
      nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      expect(nhap.busy()).toEqual({ [ID]: false });
    });

    it('chưa connect thì bỏ qua mọi sự kiện, busy rỗng', async () => {
      const f2 = TestBed.createComponent(Trang);
      f2.componentInstance.nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      expect(hop()).toBeNull();
      expect(f2.componentInstance.nhap.busy()).toEqual({});
    });
  });

  describe('Huỷ và rời màn', () => {
    it('Huỷ: form đóng, không tải lại lưới, không toast; mở lại được', async () => {
      nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      hop()!.querySelector<HTMLButtonElement>('[data-role="cancel"]')!.click();
      await veSauDong();
      expect(hop()).toBeNull();
      expect(reload).not.toHaveBeenCalled();
      expect(toast.danhSach()).toEqual([]);
      expect(nhap.dangChay()).toBe(false);
      nhap.xuLy(SU_KIEN_NHAP);
      await ve();
      expect(hop()).not.toBeNull();
    });

    it('rời màn lúc đang nhập: form gỡ, ngừng đăng ký nguồn (ngừng hỏi việc nền), không báo gì thêm', async () => {
      await nhapTep();
      expect(sk$.observed).toBe(true);
      fixture.destroy();
      await new Promise((r) => setTimeout(r));
      expect(hop()).toBeNull();
      expect(sk$.observed).toBe(false);
      expect(hien.daHien).toEqual([]);
      expect(toast.danhSach()).toEqual([]);
    });
  });

  describe('xong — form đóng, lưới tải lại, toast kết quả', () => {
    it('không dòng lỗi, không cột bỏ qua: tải lại lưới, toast thường "Đã thêm N"; không còn toast nào khác', async () => {
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ succeeded: 1234 }) });
      await veSauDong();
      expect(hop()).toBeNull();
      expect(reload).toHaveBeenCalledTimes(1);
      expect(toast.danhSach()).toHaveLength(1);
      const t = toast.danhSach()[0];
      expect(t.summary).toMatch(/^Đã thêm .*1.*234 dòng\.$/);
      expect(t.tone).toBe('thanhCong');
    });

    it('không dòng nào được thêm: không tải lại lưới', async () => {
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ succeeded: 0, failedCount: 5 }) });
      await veSauDong();
      expect(reload).not.toHaveBeenCalled();
    });

    it('có dòng lỗi + resultFileId + nguồn có downloadResultFile: toast CẢNH BÁO kèm nút; bấm gọi nguồn, toast không đóng', async () => {
      const tai = vi.fn(() =>
        of(
          new HttpResponse<Blob>({
            body: new Blob(['x']),
            headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="loi.xlsx"' }),
          }),
        ),
      );
      dung({ downloadResultFile: tai });
      // `vi.spyOn`, không gán thẳng: gán đè `URL.*` không được `restoreMocks` gỡ và rò sang spec khác chạy sau cùng trình duyệt
      // (`tai-tep.spec.ts` thấy lời gọi của ca này).
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
      const click = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => undefined);

      await nhapTep();
      sk$.next({
        type: 'result',
        result: ketQua({ succeeded: 3, failedCount: 2, resultFileId: 'f-1' }),
      });
      await veSauDong();

      expect(reload).toHaveBeenCalledTimes(1);
      const t = toast.danhSach().at(-1)!;
      expect(t).toMatchObject({
        tone: 'canhBao',
        summary: 'Đã thêm 3 dòng · 2 dòng lỗi',
        action: { id: 'tai-dong-loi', label: 'Tải dòng lỗi' },
      });
      toast.kichHoat(t.id, 'tai-dong-loi');
      expect(tai).toHaveBeenCalledExactlyOnceWith('f-1');
      expect(click).toHaveBeenCalledTimes(1);
      expect(toast.danhSach()).toContain(t);
    });

    it('lỗi khi tải tệp dòng lỗi (ngoài HTTP): hiện qua hộp lỗi chuẩn', async () => {
      const tai = vi.fn(() => of(new HttpResponse<Blob>({ body: new Blob(['x']) })));
      dung({ downloadResultFile: tai });
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ failedCount: 1, resultFileId: 'f-1' }) });
      await veSauDong();
      toast.kichHoat(toast.danhSach().at(-1)!.id, 'tai-dong-loi');
      expect(hien.daHien).toHaveLength(1);
    });

    it('lỗi tải tệp dòng lỗi đã được interceptor hiện (ApiFailureError từ HTTP): không hiện lần hai', async () => {
      const tai = vi.fn(() => throwError(() => new ApiFailureError(null, 503)));
      dung({ downloadResultFile: tai });
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ failedCount: 1, resultFileId: 'f-1' }) });
      await veSauDong();
      toast.kichHoat(toast.danhSach().at(-1)!.id, 'tai-dong-loi');
      expect(hien.daHien).toEqual([]);
    });

    it('có dòng lỗi nhưng thiếu resultFileId hay downloadResultFile: toast cảnh báo, KHÔNG nút', async () => {
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ failedCount: 2, resultFileId: 'f-1' }) });
      await veSauDong();
      const t = toast.danhSach().at(-1)!;
      expect(t.tone).toBe('canhBao');
      expect(t.action).toBeUndefined();
    });

    it('chỉ có cột bị bỏ qua: toast thông tin, summary "Đã thêm N", details nêu tên cột đúng chữ, không nút', async () => {
      await nhapTep();
      sk$.next({ type: 'result', result: ketQua({ ignoredColumns: ['Khối', 'Ngày tạo'] }) });
      await veSauDong();
      const t = toast.danhSach().at(-1)!;
      expect(t.tone).toBe('thongTin');
      expect(t.summary).toBe('Đã thêm 5 dòng.');
      expect(t.details).toMatch(/^Bỏ qua các cột không nhận ra: Khối.*Ngày tạo.*\.$/);
      expect(t.action).toBeUndefined();
    });

    it('vừa dòng lỗi vừa cột bị bỏ qua: summary có số dòng lỗi, details có tên cột', async () => {
      await nhapTep();
      sk$.next({
        type: 'result',
        result: ketQua({ succeeded: 1, failedCount: 4, ignoredColumns: ['Khối'] }),
      });
      await veSauDong();
      const t = toast.danhSach().at(-1)!;
      expect(t.tone).toBe('canhBao');
      expect(t.summary).toBe('Đã thêm 1 dòng · 4 dòng lỗi');
      expect(t.details).toBe('Bỏ qua các cột không nhận ra: Khối.');
    });
  });

  describe('lỗi hiện TRONG form, không qua service', () => {
    it('lỗi cả tệp: form ở lại, không toast, không hộp lỗi riêng, không tải lại lưới', async () => {
      await nhapTep();
      sk$.error(new ApiFailureError(null, 0));
      await ve();
      expect(hop()).not.toBeNull();
      expect(hien.daHien).toEqual([]);
      expect(toast.danhSach()).toEqual([]);
      expect(reload).not.toHaveBeenCalled();
      expect(nhap.dangChay()).toBe(true);
    });
  });
});
