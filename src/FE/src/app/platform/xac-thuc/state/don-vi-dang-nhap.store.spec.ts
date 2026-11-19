import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import { ApiFailureError } from '../../../core/http/api-result.model';
import type { DonViDangNhap } from '../models/don-vi-dang-nhap.model';
import { DonViDangNhapService } from '../services/don-vi-dang-nhap.service';
import { DonViDangNhapStore } from './don-vi-dang-nhap.store';

const NGHIEP_VU_B: DonViDangNhap = { code: 'B', name: 'Bộ B', isSystem: false };
const NGHIEP_VU_A: DonViDangNhap = { code: 'A', name: 'Sở A', isSystem: false };
const HE_THONG: DonViDangNhap = { code: 'HE-THONG', name: 'Quản trị hệ thống', isSystem: true };

function loiApi(code: string, status: number): ApiFailureError {
  return new ApiFailureError(
    {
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
    },
    status,
  );
}

describe('DonViDangNhapStore', () => {
  let danhSach: ReturnType<typeof vi.fn>;
  let store: DonViDangNhapStore;

  function dung(): void {
    const dich = {
      instant: (khoa: string) => khoa,
    } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        DonViDangNhapStore,
        { provide: DonViDangNhapService, useValue: { danhSach } },
        { provide: TranslateService, useValue: dich },
      ],
    });
    store = TestBed.inject(DonViDangNhapStore);
  }

  beforeEach(() => {
    danhSach = vi.fn();
  });

  it('chưa tải: đang tải, chưa dùng được', () => {
    dung();
    expect(store.trangThai()).toBe('dang-tai');
    expect(store.dungDuoc()).toBe(false);
  });

  it('tải: đang tải trong lúc chờ, về thì sẵn sàng và gọi `xong` đúng một lần', () => {
    const cho = new Subject<readonly DonViDangNhap[]>();
    danhSach.mockReturnValue(cho);
    dung();
    const xong = vi.fn();

    store.tai(xong);
    expect(store.trangThai()).toBe('dang-tai');
    expect(xong).not.toHaveBeenCalled();

    cho.next([NGHIEP_VU_A, HE_THONG]);
    expect(store.trangThai()).toBe('san-sang');
    expect(store.dungDuoc()).toBe(true);
    expect(xong).toHaveBeenCalledTimes(1);
  });

  describe('đếm mục — ADR-0162 quyết định 6: đếm mọi mục, kể cả đơn vị hệ thống', () => {
    it('từ hai mục: không phải một mục, không rỗng', () => {
      danhSach.mockReturnValue(of([NGHIEP_VU_A, HE_THONG]));
      dung();
      store.tai();
      expect(store.motMuc()).toBe(false);
      expect(store.rong()).toBe(false);
      expect(store.cauLoi()).toBeNull();
    });

    it('đúng một mục nghiệp vụ → một mục', () => {
      danhSach.mockReturnValue(of([NGHIEP_VU_A]));
      dung();
      store.tai();
      expect(store.motMuc()).toBe(true);
    });

    it('đúng một mục là đơn vị hệ thống cũng là một mục', () => {
      danhSach.mockReturnValue(of([HE_THONG]));
      dung();
      store.tai();
      expect(store.motMuc()).toBe(true);
    });

    it('không mục nào → rỗng, khu lỗi mang câu "chưa có đơn vị", không dùng được', () => {
      danhSach.mockReturnValue(of([]));
      dung();
      store.tai();
      expect(store.rong()).toBe(true);
      expect(store.dungDuoc()).toBe(false);
      expect(store.cauLoi()).toBe('xacThuc.dangNhap.khongCoDonVi');
    });
  });

  describe('tuyChon — mục của Combobox', () => {
    it('nhãn là tên, dòng phụ là mã; đơn vị hệ thống cuối cùng, trong một nhóm riêng có tiêu đề — kể cả khi máy chủ trả sai thứ tự', () => {
      danhSach.mockReturnValue(of([HE_THONG, NGHIEP_VU_B, NGHIEP_VU_A]));
      dung();
      store.tai();

      expect(store.tuyChon()).toEqual([
        { key: 'B', label: 'Bộ B', description: 'B' },
        { key: 'A', label: 'Sở A', description: 'A' },
        {
          key: 'HE-THONG',
          label: 'Quản trị hệ thống',
          description: 'HE-THONG',
          group: 'xacThuc.dangNhap.nhomDonViHeThong',
        },
      ]);
    });
  });

  describe('tải hỏng — bảng "Lời gọi danh sách đơn vị"', () => {
    function hong(err: unknown): void {
      danhSach.mockReturnValue(throwError(() => err));
      dung();
      store.tai();
    }

    it('trạng thái loi, không dùng được, `xong` không chạy', () => {
      danhSach.mockReturnValue(throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500)));
      dung();
      const xong = vi.fn();
      store.tai(xong);
      expect(store.trangThai()).toBe('loi');
      expect(store.dungDuoc()).toBe(false);
      expect(xong).not.toHaveBeenCalled();
    });

    it.each([
      ['5xx — lớp xuyên suốt', loiApi('CORE.SYSTEM.UNEXPECTED', 500)],
      ['403 CORE.AUTH.* — lớp xuyên suốt', loiApi('CORE.AUTH.ORIGIN_REJECTED', 403)],
      ['mã khác', loiApi('CORE.KHONG.BIET', 422)],
    ])('%s → câu chung của danh sách', (_ten, err) => {
      hong(err);
      expect(store.cauLoi()).toBe('xacThuc.dangNhap.loiTaiDonVi');
    });

    it('429 → câu của mã RATE_LIMIT qua lớp dịch (ở đây lùi về câu máy chủ gửi kèm vì bảng dịch giả rỗng), không phải câu chung', () => {
      hong(loiApi('CORE.RATE_LIMIT.EXCEEDED', 429));
      expect(store.cauLoi()).toBe('msg:CORE.RATE_LIMIT.EXCEEDED');
    });

    it('mất kết nối (không phản hồi, không envelope) → câu mất kết nối, không phải câu chung', () => {
      hong(new ApiFailureError(null, 0));
      expect(store.cauLoi()).not.toBeNull();
      expect(store.cauLoi()).not.toBe('xacThuc.dangNhap.loiTaiDonVi');
    });

    it('lỗi không phải ApiFailureError (timeout, lỗi JS) → câu mất kết nối', () => {
      hong(new Error('timeout'));
      expect(store.cauLoi()).not.toBeNull();
      expect(store.cauLoi()).not.toBe('xacThuc.dangNhap.loiTaiDonVi');
    });

    it('tải lại sau khi hỏng: về đang tải, khu lỗi rời đi; về được thì sẵn sàng', () => {
      danhSach.mockReturnValueOnce(throwError(() => loiApi('CORE.SYSTEM.UNEXPECTED', 500)));
      dung();
      store.tai();
      expect(store.cauLoi()).not.toBeNull();

      const cho = new Subject<readonly DonViDangNhap[]>();
      danhSach.mockReturnValueOnce(cho);
      store.tai();
      expect(store.trangThai()).toBe('dang-tai');
      expect(store.cauLoi()).toBeNull();

      cho.next([NGHIEP_VU_A, HE_THONG]);
      expect(store.trangThai()).toBe('san-sang');
      expect(danhSach).toHaveBeenCalledTimes(2);
    });
  });
});
