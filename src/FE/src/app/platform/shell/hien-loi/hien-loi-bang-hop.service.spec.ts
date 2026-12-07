import { Dialog } from '@angular/cdk/dialog';
import { ApplicationRef, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslateService,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, Subject, of } from 'rxjs';

import type { LoiCanHien } from '../../../core/hien-loi/ben-hien-loi';
import { choChuyenDongXong, laDangRa } from '../../../shared/components/chuyen-dong.testing';
import { DialogService } from '../../../shared/components/dialog-host/dialog.service';
import type { DialogNotifyConfig } from '../../../shared/components/dialog-host/dialog.types';
import { OverlayStackService } from '../../../shared/components/dialog-host/overlay-stack.service';
import { HienLoiBangHopService } from './hien-loi-bang-hop.service';

const LOI_500: LoiCanHien = {
  cau: 'Hệ thống gặp sự cố.',
  ma: 'CORE.SYSTEM.UNEXPECTED',
  traceId: 'trace-1',
};

describe('HienLoiBangHopService — xếp hàng, gộp, nội dung hộp (ADR-0142)', () => {
  /** Mỗi lần `notify` một Subject: test tự đóng hộp bằng cách phát kết quả. */
  let moRa: { cauHinh: DialogNotifyConfig; dong: Subject<string> }[];
  let ben: HienLoiBangHopService;

  beforeEach(() => {
    moRa = [];
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: DialogService,
          useValue: {
            notify: (cauHinh: DialogNotifyConfig): Observable<string> => {
              const dong = new Subject<string>();
              moRa.push({ cauHinh, dong });
              return dong;
            },
          },
        },
        {
          provide: TranslateService,
          useValue: {
            instant: (khoa: string, ts?: Record<string, string>) =>
              ts ? `[${khoa}|${JSON.stringify(ts)}]` : `[${khoa}]`,
          },
        },
      ],
    });
    ben = TestBed.inject(HienLoiBangHopService);
  });

  function dong(i: number, ketQua = 'close'): void {
    moRa[i].dong.next(ketQua);
    moRa[i].dong.complete();
  }

  it('một lỗi → một hộp tone danger, tiêu đề "Lỗi", câu giữ nguyên, traceId vào vùng chi tiết kèm nhãn', () => {
    ben.hien(LOI_500);

    expect(moRa.length).toBe(1);
    expect(moRa[0].cauHinh).toEqual({
      title: '[chung.thongBao.loi]',
      message: 'Hệ thống gặp sự cố.',
      tone: 'danger',
      details: '[chung.thongBao.maTheoDoi|{"traceId":"trace-1"}]',
      actions: [],
    });
  });

  it('không traceId → không vùng chi tiết', () => {
    ben.hien({ cau: 'Không kết nối được tới máy chủ.', ma: null, traceId: null });

    expect(moRa[0].cauHinh.details).toBeUndefined();
  });

  it('tin mức canh-bao → hộp tone warning, tiêu đề "Cảnh báo" (MessageBox.warning), câu giữ nguyên', () => {
    ben.hien({ cau: 'Người khác vừa đổi bản ghi này.', ma: null, traceId: null, muc: 'canh-bao' });

    expect(moRa[0].cauHinh).toEqual({
      title: '[chung.thongBao.canhBao]',
      message: 'Người khác vừa đổi bản ghi này.',
      tone: 'warning',
      details: undefined,
      actions: [],
    });
  });

  it('hành động kèm lỗi → một nút hành động; bấm nó thì chạy hành động đúng một lần', () => {
    const chay = vi.fn();
    ben.hien({
      cau: 'Không tải được phần ứng dụng.',
      ma: 'CORE.CLIENT.RESOURCE_LOAD_FAILED',
      traceId: null,
      hanhDong: { nhan: 'Tải lại trang', chay },
    });

    expect(moRa[0].cauHinh.actions).toEqual([{ id: 'hanh-dong', label: 'Tải lại trang' }]);
    dong(0, 'hanh-dong');
    expect(chay).toHaveBeenCalledTimes(1);
  });

  it('đóng bằng nút Đóng / Escape → KHÔNG chạy hành động', () => {
    const chay = vi.fn();
    ben.hien({ cau: 'x', ma: 'A', traceId: null, hanhDong: { nhan: 'Tải lại trang', chay } });

    dong(0, 'close');
    expect(chay).not.toHaveBeenCalled();
  });

  it('mỗi lúc MỘT hộp: lỗi thứ hai chờ, mở khi hộp đầu đóng', () => {
    ben.hien(LOI_500);
    ben.hien({ cau: 'Bạn không có quyền.', ma: 'CORE.AUTH.FORBIDDEN', traceId: 'trace-2' });

    expect(moRa.length).toBe(1);
    dong(0);
    expect(moRa.length).toBe(2);
    expect(moRa[1].cauHinh.message).toBe('Bạn không có quyền.');
  });

  it('trùng mã với hộp ĐANG MỞ → không thêm hộp (traceId của lỗi sau không hiện — cái giá đã chấp nhận)', () => {
    ben.hien(LOI_500);
    ben.hien({ ...LOI_500, traceId: 'trace-khac' });

    dong(0);
    expect(moRa.length).toBe(1);
  });

  it('trùng mã với hộp ĐANG CHỜ → không thêm lần hai', () => {
    ben.hien(LOI_500);
    ben.hien({ cau: 'Bạn không có quyền.', ma: 'CORE.AUTH.FORBIDDEN', traceId: null });
    ben.hien({ cau: 'Bạn không có quyền.', ma: 'CORE.AUTH.FORBIDDEN', traceId: null });

    dong(0);
    dong(1);
    expect(moRa.length).toBe(2);
  });

  it('lỗi không mã gộp theo câu: cùng câu thì gộp, khác câu thì xếp hàng', () => {
    ben.hien({ cau: 'Không kết nối được tới máy chủ.', ma: null, traceId: null });
    ben.hien({ cau: 'Không kết nối được tới máy chủ.', ma: null, traceId: null });
    ben.hien({ cau: 'Máy chủ tạm thời không phản hồi.', ma: null, traceId: null });

    dong(0);
    expect(moRa.map((m) => m.cauHinh.message)).toEqual([
      'Không kết nối được tới máy chủ.',
      'Máy chủ tạm thời không phản hồi.',
    ]);
  });

  it('cùng mã lại tới SAU khi hộp trước đã đóng → mở hộp mới', () => {
    ben.hien(LOI_500);
    dong(0);
    ben.hien(LOI_500);

    expect(moRa.length).toBe(2);
  });
});

// Bản dịch inline — khoá của hộp lỗi và của hộp thông báo (Dialog.md mục *Khoá i18n*).
const BAN_DICH: TranslationObject = {
  chung: {
    dong: 'Đóng',
    xemChiTiet: 'Xem chi tiết',
    thongBao: { loi: 'Lỗi', maTheoDoi: 'Mã theo dõi: {{traceId}}' },
  },
};

class BanDichInline extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

describe('HienLoiBangHopService — hộp thật qua DialogService.notify', () => {
  async function nhip(): Promise<void> {
    TestBed.tick();
    await TestBed.inject(ApplicationRef).whenStable();
    await new Promise((xong) => setTimeout(xong));
    TestBed.tick();
  }

  /** Sau một lệnh đóng: chờ hết chiều ra của hộp (hộp gỡ, `closed` phát) rồi cho Angular dọn. */
  async function nhipSauDong(): Promise<void> {
    await nhip();
    await choChuyenDongXong();
    await nhip();
  }

  function hop(): HTMLElement | null {
    return document.querySelector<HTMLElement>('.cdk-dialog-container');
  }

  function nutChan(): HTMLButtonElement[] {
    return [...hop()!.querySelectorAll<HTMLButtonElement>('.core-dialog__footer button')];
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BanDichInline),
        }),
      ],
    });
    // Nạp bản dịch trước khi dịch đồng bộ bằng `instant`.
    await new Promise((xong) =>
      TestBed.inject(TranslateService)
        .use('vi')
        .subscribe(() => xong(undefined)),
    );
  });

  afterEach(() => {
    const stack = TestBed.inject(OverlayStackService);
    for (const ref of [...TestBed.inject(Dialog).openDialogs]) stack.forceClose(ref);
  });

  it('alertdialog tên "Lỗi", mô tả là câu lỗi; mã theo dõi chép được trong vùng chi tiết', async () => {
    TestBed.inject(HienLoiBangHopService).hien(LOI_500);
    await nhip();

    const h = hop()!;
    expect(h.getAttribute('role')).toBe('alertdialog');
    expect(document.getElementById(h.getAttribute('aria-labelledby')!)!.textContent).toBe('Lỗi');
    expect(document.getElementById(h.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Hệ thống gặp sự cố.',
    );
    expect(h.querySelector('.core-dialog__details')!.textContent).toBe('Mã theo dõi: trace-1');
    // Đầu hộp không nút ✕ (Fiori); chân chỉ một nút Đóng, nhận focus lúc mở.
    expect(h.querySelector('.core-dialog__header button')).toBeNull();
    expect(nutChan().map((n) => n.textContent!.trim())).toEqual(['Đóng']);
    expect(document.activeElement).toBe(nutChan()[0]);
  });

  it('có hành động: nút hành động chính đứng SAU Đóng (ngoài cùng phải); focus vào Đóng; Escape đóng không chạy hành động', async () => {
    const chay = vi.fn();
    TestBed.inject(HienLoiBangHopService).hien({
      cau: 'Không tải được phần ứng dụng.',
      ma: 'CORE.CLIENT.RESOURCE_LOAD_FAILED',
      traceId: null,
      hanhDong: { nhan: 'Tải lại trang', chay },
    });
    await nhip();

    const [dong, hanhDong] = nutChan();
    expect(hanhDong.textContent!.trim()).toBe('Tải lại trang');
    expect(hanhDong.getAttribute('data-variant')).toBe('primary');
    expect(dong.textContent!.trim()).toBe('Đóng');
    expect(document.activeElement).toBe(dong);
    expect(hop()!.querySelector('.core-dialog__details')).toBeNull();

    // Escape gõ trên phần tử đang giữ focus (nút trong hộp) — nội dung hộp bắt nó và ra 'close'.
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await nhip();
    expect(laDangRa(hop()!.parentElement), 'hộp ra có chiều ra, mang inert').toBe(true);
    await nhipSauDong();
    expect(hop()).toBeNull();
    expect(chay).not.toHaveBeenCalled();
  });

  it('bấm nút hành động → hộp đóng, hành động chạy đúng một lần; lỗi đang chờ mở tiếp', async () => {
    const chay = vi.fn();
    const ben = TestBed.inject(HienLoiBangHopService);
    ben.hien({
      cau: 'Không tải được phần ứng dụng.',
      ma: 'X',
      traceId: null,
      hanhDong: { nhan: 'Tải lại trang', chay },
    });
    ben.hien(LOI_500);
    await nhip();
    expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);

    nutChan().at(-1)!.click();
    // Hành động chạy khi hộp phát `closed` — sau chiều ra; lỗi chờ mở tiếp cũng sau đó.
    await nhipSauDong();
    expect(chay).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('.cdk-dialog-container').length).toBe(1);
    expect(document.getElementById(hop()!.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Hệ thống gặp sự cố.',
    );
  });
});
