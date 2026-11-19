import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';

import { ApiFailureError } from '../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi, dichLoiChoMan } from '../../../core/http/dich-loi';
import type { CoreComboboxOption } from '../../../shared/components/combobox/public-api';
import type { DonViDangNhap } from '../models/don-vi-dang-nhap.model';
import { DonViDangNhapService } from '../services/don-vi-dang-nhap.service';

/** Ba trạng thái của lời gọi danh sách đơn vị (Design/Screens/01-dang-nhap.md mục *Trạng thái*). */
export type TrangThaiDonVi = 'dang-tai' | 'loi' | 'san-sang';

/** Mã `429` ở khu lỗi mang số giây chờ (contracts/auth.md §10); mọi mã khác dùng câu chung của danh sách. */
const MA_QUA_NHANH = 'CORE.RATE_LIMIT.EXCEEDED';

/**
 * Danh sách đơn vị của màn đăng nhập: tải khi vào màn, tải lại khi bấm "Thử lại", giữ trạng thái và câu lỗi (ADR-0162
 * quyết định 3, 6). Cấp ở `providers` của page — chết cùng màn (ADR-0049). Không biết form: page nối kết quả vào form
 * qua hàm `xong` của `tai()`.
 */
@Injectable()
export class DonViDangNhapStore {
  private readonly service = inject(DonViDangNhapService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _trangThai = signal<TrangThaiDonVi>('dang-tai');
  private readonly _donVi = signal<readonly DonViDangNhap[]>([]);
  private readonly _cauLoi = signal<string | null>(null);

  readonly trangThai = this._trangThai.asReadonly();
  readonly donVi = this._donVi.asReadonly();
  /** Câu hiện ở khu lỗi của khung: tải hỏng (theo bảng *Lời gọi danh sách đơn vị*) hay danh sách rỗng; `null` khi không có. */
  readonly cauLoi = this._cauLoi.asReadonly();

  /** Danh sách về, không mục nào — database chưa chạy lệnh cài đặt (quyết định 6). */
  readonly rong = computed(() => this._trangThai() === 'san-sang' && this._donVi().length === 0);
  /**
   * Đúng một mục — kể cả khi đó là đơn vị hệ thống: ô Đơn vị không có trong DOM, `tenantCode` là mã của mục đó
   * (quyết định 6: đếm MỌI mục của danh sách công khai).
   */
  readonly motMuc = computed(() => this._trangThai() === 'san-sang' && this._donVi().length === 1);
  /** Có ít nhất một đơn vị để chọn hay dùng — form dùng được. */
  readonly dungDuoc = computed(() => this._trangThai() === 'san-sang' && this._donVi().length > 0);

  /**
   * Mục của `Combobox`: nhãn là tên, dòng phụ là mã (cũng được tìm). Đơn vị hệ thống cuối cùng, trong một nhóm riêng
   * có tiêu đề — các mục của một nhóm phải đứng cạnh nhau, nên tách rồi nối lại thay vì tin thứ tự máy chủ.
   */
  readonly tuyChon = computed<readonly CoreComboboxOption[]>(() => {
    const ds = this._donVi();
    const nghiepVu = ds.filter((d) => !d.isSystem);
    const heThong = ds.filter((d) => d.isSystem);
    const nhomHeThong = this.translate.instant('xacThuc.dangNhap.nhomDonViHeThong');
    return [
      ...nghiepVu.map((d) => ({ key: d.code, label: d.name, description: d.code })),
      ...heThong.map((d) => ({
        key: d.code,
        label: d.name,
        description: d.code,
        group: nhomHeThong,
      })),
    ];
  });

  /**
   * Tải (hay tải lại) danh sách. Bắt đầu: `dang-tai`, câu lỗi cũ rời đi. Về: `san-sang`, rồi gọi `xong` — page nối
   * form và focus. Hỏng: `loi` kèm câu cho khu lỗi; `xong` không chạy.
   */
  tai(xong?: () => void): void {
    this._trangThai.set('dang-tai');
    this._cauLoi.set(null);
    this.service
      .danhSach()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (ds) => {
          this._donVi.set(ds);
          this._cauLoi.set(
            ds.length === 0 ? this.translate.instant('xacThuc.dangNhap.khongCoDonVi') : null,
          );
          this._trangThai.set('san-sang');
          xong?.();
        },
        error: (err: unknown) => {
          this._donVi.set([]);
          this._cauLoi.set(this.cauLoiTai(err));
          this._trangThai.set('loi');
        },
      });
  }

  /**
   * Bảng *Lời gọi danh sách đơn vị — trường hợp hỏng*: mất kết nối, hết giờ → câu mất kết nối; 429 → câu mang số giây
   * chờ; còn lại — 5xx, 403 `CORE.AUTH.*` (hộp thông báo của lớp xuyên suốt vẫn hiện riêng), mã khác, phản hồi không
   * hợp lệ — một câu chung: khu lỗi vẫn cần, vì không còn form nào dùng được.
   */
  private cauLoiTai(err: unknown): string {
    const chung = this.translate.instant('xacThuc.dangNhap.loiTaiDonVi');
    if (!(err instanceof ApiFailureError)) return cauLoiKhongPhaiApi(this.translate);
    const matKetNoi = err.status === 0 && err.body === null;
    const quaNhanh = err.body?.error.code === MA_QUA_NHANH;
    return matKetNoi || quaNhanh ? (dichLoiChoMan(this.translate, err) ?? chung) : chung;
  }
}
