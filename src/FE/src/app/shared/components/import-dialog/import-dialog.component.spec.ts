import type { DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, Subject, TimeoutError, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ApiFailureError } from '../../../core/http/api-result.model';
import { ViecNenBiHuyError } from '../../../core/jobs/theo-doi-viec-nen';
import type { KetQuaNhap, NguonNhapTep, SuKienNhap } from '../../../core/nhap-tep/nhap-tep.model';
import { choChuyenDongXong } from '../chuyen-dong.testing';
import { DialogService } from '../dialog-host/dialog.service';
import { CoreImportDialog, type DuLieuHopNhap } from './import-dialog.component';
import { ImportDialogHarness } from './import-dialog.harness';

const BAN_DICH: TranslationObject = {
  chung: {
    huy: 'Huỷ',
    nhapTep: {
      tieuDe: 'Nhập từ tệp',
      nhanTep: 'Tệp',
      luatDuoi: 'Nhận tệp {{duoi}}.',
      luatGioiHan: 'Tối đa {{dungLuong}} và {{soDong}} dòng.',
      luatDungLuong: 'Tối đa {{dungLuong}}.',
      luatSoDong: 'Tối đa {{soDong}} dòng.',
      keoTha: 'Kéo tệp vào đây, hoặc',
      chonTep: 'Chọn tệp…',
      daChon: 'Đã chọn tệp {{ten}}.',
      boTep: 'Bỏ tệp {{ten}}',
      taiMau: 'Tải tệp mẫu',
      nhap: 'Nhập',
      dangXuLy: 'Đang xử lý',
      chuaChonTep: 'Chọn một tệp trước.',
      saiDuoi: 'Chỉ nhận tệp {{duoi}}.',
      loiTaiMau: 'Không tải được tệp mẫu.',
      matTheoDoi: 'Mất kết nối với việc nhập.',
      viecHong: 'Việc nhập đã bị huỷ.',
    },
  },
  loi: {
    CORE: {
      FILE: { TOO_LARGE: 'Tệp vượt {{MaxBytes}} byte.' },
      IMPORT: {
        COLUMNS_MISMATCH:
          'Tệp không khớp mẫu.[[ Thiếu: {{MissingColumns}}.]][[ Lặp: {{DuplicateColumns}}.]]',
      },
      JOB: { INTERRUPTED: 'Việc bị gián đoạn.' },
      CLIENT: { NO_CONNECTION: 'Mất kết nối.', UNKNOWN_ERROR_CODE: 'Lỗi không rõ.' },
    },
  },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

@Component({ template: '' })
class Host {}

const ketQua = (rieng: Partial<KetQuaNhap> = {}): KetQuaNhap => ({
  totalRows: 3,
  succeeded: 3,
  failedCount: 0,
  ignoredColumns: [],
  resultFileId: null,
  ...rieng,
});

const tep = (ten = 'hoc-sinh.xlsx', byte = 10): File => new File([new Uint8Array(byte)], ten);

function loiApi(status: number, code: string, params: Record<string, string> | null = null) {
  return new ApiFailureError(
    {
      success: false,
      data: null,
      traceId: 'tr',
      error: { code, type: 'T', message: 'm', messageParams: params, fieldErrors: null },
    },
    status,
  );
}

describe('CoreImportDialog — form nhập tệp (ImportDialog.md, ADR-0158 quyết định 19–25)', () => {
  let fixture: ComponentFixture<Host>;
  let sk$: Subject<SuKienNhap>;
  let execute: Mock<(file: File) => Observable<SuKienNhap>>;
  let downloadTemplate: Mock<() => Observable<HttpResponse<Blob>>>;
  let ref: DialogRef<KetQuaNhap | null, CoreImportDialog>;
  let dong: (KetQuaNhap | null | undefined)[];

  const q = <T extends HTMLElement>(s: string): T =>
    document.querySelector<T>(`core-import-dialog ${s}`)!;
  const nut = (vai: string): HTMLButtonElement => q<HTMLButtonElement>(`[data-role="${vai}"]`);
  const loiHienThi = (): string =>
    (
      document.querySelector('core-import-dialog .core-form-field__error')?.textContent ?? ''
    ).trim();
  const ve = async (): Promise<void> => {
    TestBed.tick();
    await fixture.whenStable();
    TestBed.tick();
  };

  function mo(rieng: Partial<NguonNhapTep> = {}, du: Partial<DuLieuHopNhap> = {}): void {
    sk$ = new Subject<SuKienNhap>();
    execute = vi.fn(() => sk$.asObservable());
    downloadTemplate = vi.fn(() => of(new HttpResponse<Blob>({ body: new Blob(['x']) })));
    const source = { downloadTemplate, execute, ...rieng } as NguonNhapTep;
    ref = TestBed.inject(DialogService).open<KetQuaNhap | null, DuLieuHopNhap, CoreImportDialog>(
      CoreImportDialog,
      {
        size: 'md',
        data: { source, extensions: ['.xlsx', '.csv'], ...du },
        disableClose: true,
        initialFocus: '[data-role="choose-file"]',
      },
    );
    dong = [];
    ref.closed.subscribe((kq) => dong.push(kq));
  }

  /** Chọn tệp như hộp chọn tệp của hệ điều hành: sự kiện `change` của ô thật. */
  async function chon(file: File): Promise<void> {
    const o = q<HTMLInputElement>('input[type="file"]');
    Object.defineProperty(o, 'files', {
      configurable: true,
      value: { item: (i: number) => (i === 0 ? file : null) },
    });
    o.dispatchEvent(new Event('change'));
    await ve();
  }

  async function bamNhap(): Promise<void> {
    nut('import').click();
    await ve();
  }

  const nhanDangHien = (): string => (q('.nhan-nhap .nhan:not(.an)').textContent ?? '').trim();

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderGia),
        }),
      ],
    });
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
  });

  afterEach(() => {
    ref?.close(null);
    vi.restoreAllMocks();
  });

  describe('lúc mở', () => {
    it('tiêu đề mặc định; hướng dẫn nói đuôi nhận TRƯỚC khi chọn; ô trống; Nhập vô hiệu kèm lý do', async () => {
      mo();
      await ve();
      expect(document.querySelector('.core-dialog__title')?.textContent?.trim()).toBe(
        'Nhập từ tệp',
      );
      expect(q('.core-form-field__hint').textContent).toMatch(/^Nhận tệp .*\.xlsx.*\.csv.*\.$/);
      expect(q('[data-role="choose-file"]').textContent?.trim()).toBe('Chọn tệp…');
      expect(nut('import').getAttribute('aria-disabled')).toBe('true');
      expect(q('input[type="file"]').getAttribute('accept')).toBe('.xlsx,.csv');
      expect(q('input[type="file"]').getAttribute('tabindex')).toBe('-1');
    });

    it('titleKey của màn đổi tiêu đề', async () => {
      mo({}, { titleKey: 'chung.nhapTep.nhanTep' });
      await ve();
      expect(document.querySelector('.core-dialog__title')?.textContent?.trim()).toBe('Tệp');
    });

    it('hướng dẫn thêm giới hạn khi nguồn có limits; thiếu một khoá thì câu riêng', async () => {
      mo({ limits: { maxFileBytes: 20 * 1024 * 1024, maxRows: 50000 } });
      await ve();
      expect(q('.core-form-field__hint').textContent).toMatch(/Tối đa .*MB.* và .*50.*000 dòng\./);
      ref.close(null);
      // Hộp cũ còn ở chiều ra (còn trong DOM, inert): chờ gỡ rồi mới mở hộp mới, không thì `q()` đọc nhầm hộp cũ.
      await choChuyenDongXong();
      mo({ limits: { maxRows: 100 } });
      await ve();
      expect(q('.core-form-field__hint').textContent).toContain('Tối đa 100 dòng.');
    });

    it('focus vào nút Chọn tệp…', async () => {
      mo();
      await ve();
      expect(document.activeElement).toBe(q('[data-role="choose-file"]'));
    });
  });

  describe('chọn tệp', () => {
    it('tệp hợp lệ hiện trong vùng thả (tên, cỡ), Nhập dùng được, không lỗi; vùng đọc báo đã chọn', async () => {
      mo();
      await ve();
      await chon(tep('a.xlsx', 2048));
      expect(q('.ten-tep').textContent?.trim()).toBe('a.xlsx');
      expect(q('.co-tep').textContent?.trim()).not.toBe('');
      expect(nut('import').getAttribute('aria-disabled')).toBeNull();
      expect(loiHienThi()).toBe('');
      expect(q('[aria-live="polite"]').textContent?.trim()).toBe('Đã chọn tệp a.xlsx.');
      expect(q('[data-role="remove-file"]').getAttribute('aria-label')).toBe('Bỏ tệp a.xlsx');
    });

    it('sai đuôi: lỗi dưới ô, tệp vẫn hiện, Nhập vô hiệu; chọn tệp hợp lệ khác thì xoá lỗi', async () => {
      mo();
      await ve();
      await chon(tep('a.pdf'));
      expect(loiHienThi()).toMatch(/^Chỉ nhận tệp .*\.xlsx.*\.csv.*\.$/);
      expect(q('.ten-tep').textContent?.trim()).toBe('a.pdf');
      expect(nut('import').getAttribute('aria-disabled')).toBe('true');
      await chon(tep('b.csv'));
      expect(loiHienThi()).toBe('');
      expect(nut('import').getAttribute('aria-disabled')).toBeNull();
    });

    it('đuôi so không phân biệt hoa thường', async () => {
      mo();
      await ve();
      await chon(tep('A.XLSX'));
      expect(loiHienThi()).toBe('');
    });

    it('quá limits.maxFileBytes: lỗi dưới ô, Nhập vô hiệu', async () => {
      mo({ limits: { maxFileBytes: 5 } });
      await ve();
      await chon(tep('a.xlsx', 6));
      expect(loiHienThi()).toBe('Tệp vượt 5 byte.');
      expect(nut('import').getAttribute('aria-disabled')).toBe('true');
    });

    it('Bỏ tệp: về ô trống, xoá lỗi, focus về Chọn tệp…', async () => {
      mo();
      await ve();
      await chon(tep('a.pdf'));
      nut('remove-file').click();
      await ve();
      await Promise.resolve();
      expect(q('[data-role="choose-file"]')).not.toBeNull();
      expect(loiHienThi()).toBe('');
      expect(document.activeElement).toBe(q('[data-role="choose-file"]'));
    });

    it('thả tệp vào vùng thả như chọn; thả lúc đang nhập thì bỏ qua', async () => {
      mo();
      await ve();
      const f = tep('t.xlsx');
      const sk = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(sk, 'dataTransfer', { value: { files: { item: () => f } } });
      q('.vung-tha').dispatchEvent(sk);
      await ve();
      expect(q('.ten-tep').textContent?.trim()).toBe('t.xlsx');

      await bamNhap();
      const sk2 = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(sk2, 'dataTransfer', {
        value: { files: { item: () => tep('khac.xlsx') } },
      });
      q('.vung-tha').dispatchEvent(sk2);
      await ve();
      expect(q('.ten-tep').textContent?.trim()).toBe('t.xlsx');
    });
  });

  describe('Tải tệp mẫu', () => {
    it('gọi downloadTemplate của nguồn; không đổi trạng thái nhập', async () => {
      // `vi.spyOn`, không gán thẳng: gán đè `URL.*` không được `restoreMocks` gỡ và rò sang spec khác chạy sau cùng trình duyệt
      // (`tai-tep.spec.ts` thấy lời gọi của ca này).
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
      mo();
      downloadTemplate.mockReturnValue(
        of(
          new HttpResponse<Blob>({
            body: new Blob(['x']),
            headers: new HttpHeaders({ 'Content-Disposition': 'attachment; filename="mau.xlsx"' }),
          }),
        ),
      );
      await ve();
      nut('template').click();
      await ve();
      expect(downloadTemplate).toHaveBeenCalledTimes(1);
      expect(loiHienThi()).toBe('');
      expect(nut('template').getAttribute('aria-busy')).toBeNull();
    });

    it('lỗi có mã hiện dưới ô; lỗi không phải phản hồi HTTP thì câu riêng loiTaiMau', async () => {
      mo();
      downloadTemplate.mockReturnValue(
        throwError(() => loiApi(400, 'CORE.FILE.TOO_LARGE', { MaxBytes: '9' })),
      );
      await ve();
      nut('template').click();
      await ve();
      expect(loiHienThi()).toBe('Tệp vượt 9 byte.');
      downloadTemplate.mockReturnValue(throwError(() => new TimeoutError()));
      nut('template').click();
      await ve();
      expect(loiHienThi()).toBe('Không tải được tệp mẫu.');
    });
  });

  describe('Nhập', () => {
    it('bấm Nhập: execute với đúng tệp; nút đổi chữ "Đang xử lý" (không …), hộp busy; Huỷ, Tải mẫu, Bỏ tệp khoá', async () => {
      mo();
      await ve();
      const f = tep();
      await chon(f);
      expect(nhanDangHien()).toBe('Nhập');
      await bamNhap();
      expect(execute).toHaveBeenCalledExactlyOnceWith(f);
      expect(nhanDangHien()).toBe('Đang xử lý');
      expect(nhanDangHien()).not.toContain('…');
      expect(q('.nhan-nhap').textContent).toContain('Nhập');
      expect(nut('import').getAttribute('aria-busy')).toBe('true');
      expect(
        document.querySelector('core-import-dialog')?.getAttribute('data-busy'),
      ).not.toBeNull();
      expect(nut('cancel').getAttribute('aria-disabled')).toBe('true');
      expect(nut('template').getAttribute('aria-disabled')).toBe('true');
      expect(q<HTMLButtonElement>('[data-role="remove-file"]').getAttribute('aria-disabled')).toBe(
        'true',
      );
    });

    it('đang nhập: chữ "Đang xử lý" hiện rõ, nút không mờ — luật của hộp thắng luật `[data-loading]` của Button ở mọi thứ tự nạp style', async () => {
      // Fixture chưa dựng nút nào trước hộp: style của hộp nạp trước style của Button, nên nếu hai bên hoà độ ưu tiên
      // thì luật của Button (nạp sau) thắng và chữ bị ẩn.
      expect(document.querySelector('[coreButton]')).toBeNull();
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      expect(nut('import').getAttribute('data-loading')).not.toBeNull();
      // Nút vừa từ vô hiệu sang dùng được nên còn một chuyển tiếp `opacity` dở: chạy cho xong rồi mới đo.
      nut('import')
        .getAnimations()
        .forEach((a) => a.finish());
      expect(getComputedStyle(nut('import')).opacity).toBe('1');
      expect(getComputedStyle(q('.nut-nhap .core-button__content')).opacity).toBe('1');
    });

    it('bề rộng nút không đổi khi đổi chữ', async () => {
      mo();
      await ve();
      await chon(tep());
      const truoc = nut('import').getBoundingClientRect().width;
      await bamNhap();
      expect(nut('import').getBoundingClientRect().width).toBe(truoc);
    });

    it('trong lúc nhập Esc và Huỷ không đóng', async () => {
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      q('.vung-tha').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      nut('cancel').click();
      await ve();
      expect(dong).toEqual([]);
    });

    it('xong: đóng và trả kết quả, kể cả khi có dòng lỗi', async () => {
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      sk$.next({ type: 'progress', status: 'running', percent: 30 });
      const kq = ketQua({ failedCount: 2, resultFileId: 'f1', ignoredColumns: ['Khối'] });
      sk$.next({ type: 'result', result: kq });
      await ve();
      // `closed` phát SAU chiều ra của hộp.
      await choChuyenDongXong();
      expect(dong).toEqual([kq]);
      expect(document.querySelector('core-import-dialog')).toBeNull();
    });

    it('Enter trong form (gửi) khi chưa có tệp thì không làm gì', async () => {
      mo();
      await ve();
      q<HTMLFormElement>('form').dispatchEvent(new Event('submit', { cancelable: true }));
      await ve();
      expect(execute).not.toHaveBeenCalled();
    });
  });

  describe('lỗi cả tệp và lỗi việc nền hiện DƯỚI Ô, hộp ở lại', () => {
    async function nhapRoiLoi(tao: () => unknown, truocLoi?: () => void): Promise<void> {
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      truocLoi?.();
      sk$.error(tao());
      await ve();
    }

    it('COLUMNS_MISMATCH: hai phần, phần rỗng không hiện', async () => {
      await nhapRoiLoi(() =>
        loiApi(400, 'CORE.IMPORT.COLUMNS_MISMATCH', { MissingColumns: 'code, name' }),
      );
      expect(loiHienThi()).toBe('Tệp không khớp mẫu. Thiếu: code, name.');
      expect(dong).toEqual([]);
      expect(nhanDangHien()).toBe('Nhập');
      expect(nut('import').getAttribute('aria-busy')).toBeNull();
      expect(nut('cancel').getAttribute('aria-disabled')).toBeNull();
    });

    it('COLUMNS_MISMATCH đủ hai phần', async () => {
      await nhapRoiLoi(() =>
        loiApi(400, 'CORE.IMPORT.COLUMNS_MISMATCH', { MissingColumns: 'a', DuplicateColumns: 'b' }),
      );
      expect(loiHienThi()).toBe('Tệp không khớp mẫu. Thiếu: a. Lặp: b.');
    });

    it('việc nền failed: câu của mã', async () => {
      await nhapRoiLoi(
        () => loiApi(0, 'CORE.JOB.INTERRUPTED'),
        () => sk$.next({ type: 'progress', status: 'running', percent: 5 }),
      );
      expect(loiHienThi()).toBe('Việc bị gián đoạn.');
    });

    it('việc cancelled: viecHong', async () => {
      await nhapRoiLoi(
        () => new ViecNenBiHuyError(),
        () => sk$.next({ type: 'progress', status: 'running', percent: 5 }),
      );
      expect(loiHienThi()).toBe('Việc nhập đã bị huỷ.');
    });

    it('lỗi mạng SAU khi đã có việc: matTheoDoi', async () => {
      await nhapRoiLoi(
        () => new HttpErrorResponse({ status: 503 }),
        () => sk$.next({ type: 'progress', status: 'running', percent: 5 }),
      );
      expect(loiHienThi()).toBe('Mất kết nối với việc nhập.');
    });

    it('mất kết nối TRƯỚC khi có việc (không envelope): câu của mã client', async () => {
      await nhapRoiLoi(() => new ApiFailureError(null, 0));
      expect(loiHienThi()).toBe('Mất kết nối.');
    });

    it('lớp lỗi xuyên suốt (500): interceptor đã mở hộp, form không hiện lần hai nhưng hết trạng thái chạy', async () => {
      await nhapRoiLoi(() => loiApi(500, 'CORE.SYSTEM.UNEXPECTED'));
      expect(loiHienThi()).toBe('');
      expect(nhanDangHien()).toBe('Nhập');
    });

    it('nguồn hoàn tất mà không có kết quả: matTheoDoi, nút về Nhập', async () => {
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      sk$.complete();
      await ve();
      expect(loiHienThi()).toBe('Mất kết nối với việc nhập.');
      expect(nhanDangHien()).toBe('Nhập');
    });

    it('chọn tệp khác thì xoá lỗi; bấm Nhập lại được', async () => {
      await nhapRoiLoi(() => loiApi(400, 'CORE.IMPORT.COLUMNS_MISMATCH', { MissingColumns: 'a' }));
      await chon(tep('khac.xlsx'));
      expect(loiHienThi()).toBe('');
      execute.mockClear();
      sk$ = new Subject<SuKienNhap>();
      execute.mockReturnValue(sk$.asObservable());
      await bamNhap();
      expect(execute).toHaveBeenCalledTimes(1);
    });
  });

  describe('đóng', () => {
    it('Huỷ và Esc lúc rảnh đóng, trả null', async () => {
      mo();
      await ve();
      nut('cancel').click();
      await ve();
      await choChuyenDongXong();
      expect(dong).toEqual([null]);
      mo();
      await ve();
      q('.vung-tha').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await ve();
      await choChuyenDongXong();
      expect(dong).toEqual([null]);
    });

    it('đóng hộp (rời màn) lúc đang nhập thì huỷ đăng ký nguồn: ngừng hỏi việc nền', async () => {
      mo();
      await ve();
      await chon(tep());
      await bamNhap();
      expect(sk$.observed).toBe(true);
      ref.close(null);
      await ve();
      // Nguồn nền thôi được hỏi khi hộp bị gỡ thật — sau chiều ra.
      await choChuyenDongXong();
      expect(sk$.observed).toBe(false);
    });
  });

  describe('ImportDialogHarness', () => {
    it('đi hết một lượt như người dùng: hướng dẫn, chọn tệp, Nhập, nhãn đổi, lỗi, Huỷ', async () => {
      mo();
      await ve();
      const h =
        await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(ImportDialogHarness);
      expect(await h.getHint()).toMatch(/^Nhận tệp/);
      expect(await h.isImportDisabled()).toBe(true);
      expect(await h.getFileName()).toBeNull();
      await h.chooseFile(tep('x.xlsx'));
      expect(await h.getFileName()).toBe('x.xlsx');
      expect(await h.isImportDisabled()).toBe(false);
      expect(await h.getImportLabel()).toBe('Nhập');
      await h.clickImport();
      expect(await h.getImportLabel()).toBe('Đang xử lý');
      expect(await h.isBusy()).toBe(true);
      sk$.error(loiApi(400, 'CORE.IMPORT.COLUMNS_MISMATCH', { MissingColumns: 'a' }));
      await ve();
      expect(await h.getError()).toBe('Tệp không khớp mẫu. Thiếu: a.');
      expect(await h.isBusy()).toBe(false);
      await h.removeFile();
      expect(await h.getError()).toBeNull();
      await h.clickCancel();
      await choChuyenDongXong();
      expect(dong).toEqual([null]);
    });
  });
});
