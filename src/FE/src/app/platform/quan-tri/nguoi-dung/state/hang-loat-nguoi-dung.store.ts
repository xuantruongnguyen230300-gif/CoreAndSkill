import { DestroyRef, Injectable, Injector, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { Observable, TimeoutError, finalize } from 'rxjs';

import { BEN_HIEN_LOI } from '../../../../core/hien-loi/ben-hien-loi';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import { cauLoiKhongPhaiApi } from '../../../../core/http/dich-loi';
import { type KetQuaHangLoat, type MucHong, cauLoiMuc } from '../../../../core/http/hang-loat';
import { ToastService } from '../../../../core/toast/toast.service';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ToolbarBulkAction } from '../../../../shared/components/toolbar/public-api';
import { NguoiDung } from '../models/nguoi-dung.model';
import { NguoiDungService } from '../services/nguoi-dung.service';

/** `id` trung tính của ba mục `toolbarConfig.bulk` (Screens/10 *Cấu hình `toolbarConfig.bulk`*). */
export type HanhDongHangLoat = 'khoa' | 'mo-khoa' | 'xoa';

export function laHanhDongHangLoat(id: string): id is HanhDongHangLoat {
  return id === 'khoa' || id === 'mo-khoa' || id === 'xoa';
}

/**
 * Ba mục `toolbarConfig.bulk`, đúng thứ tự hiện; mục thiếu khoá quyền mang `hidden`. Khoá `neutral` có `confirmKey` → hộp
 * `warning` như Khoá từng dòng (người dùng chốt 2026-11-17, lệch ADR-0154 qđ 8); Mở khoá gửi ngay; Xoá `danger` → hộp
 * `danger`. Nhãn dùng chung với menu dòng.
 */
export function mucHangLoat(quyen: {
  readonly khoa: boolean;
  readonly xoa: boolean;
}): readonly ToolbarBulkAction[] {
  return [
    {
      id: 'khoa',
      labelKey: 'nguoiDung.hanhDong.khoa',
      icon: 'locked',
      variant: 'neutral',
      hidden: !quyen.khoa,
      confirmKey: 'nguoiDung.hangLoat.khoa.tieuDe',
      confirmMessageKey: 'nguoiDung.hangLoat.khoa.moTa',
    },
    {
      id: 'mo-khoa',
      labelKey: 'nguoiDung.hanhDong.moKhoa',
      icon: 'unlocked',
      variant: 'neutral',
      hidden: !quyen.khoa,
    },
    {
      id: 'xoa',
      labelKey: 'nguoiDung.hanhDong.xoa',
      icon: 'delete',
      variant: 'danger',
      hidden: !quyen.xoa,
      confirmKey: 'nguoiDung.hangLoat.xoa.tieuDe',
      confirmMessageKey: 'nguoiDung.hangLoat.xoa.moTa',
    },
  ];
}

/** Ảnh chụp một dòng lúc chọn (`selectionSnapshot`): `version` cho khoá, mở khoá; tên đăng nhập cho hộp kết quả. */
export interface AnhChupNguoiDung {
  readonly version: string;
  readonly userName: string;
}

export function chupNguoiDung(nd: NguoiDung): AnhChupNguoiDung {
  return { version: nd.version, userName: nd.userName };
}

/** Việc màn làm sau một lượt: bỏ chọn id đã xong; tải lại danh sách giữ trang. */
export interface SauHangLoat {
  readonly boChon: (ids: readonly string[]) => void;
  readonly taiLai: () => void;
}

/** Khoá dịch của từ chỉ việc, điền vào `{{viec}}` của câu kết quả. */
const KHOA_VIEC: Readonly<Record<HanhDongHangLoat, string>> = {
  khoa: 'nguoiDung.hangLoat.viec.khoa',
  'mo-khoa': 'nguoiDung.hangLoat.viec.moKhoa',
  xoa: 'nguoiDung.hangLoat.viec.xoa',
};

/**
 * Ba hành động hàng loạt của danh sách người dùng (Screens/10 *Hành động hàng loạt, Xoá và Xuất theo dòng đã chọn*).
 * Kết quả đọc ở chỗ dùng chung `core/http/hang-loat.ts`; store chỉ dựng giao diện từ nó: toast khi không mục nào hỏng,
 * hộp thông báo kết quả khi có mục hỏng. Lựa chọn thuộc trang — store báo id nào đã xong qua `SauHangLoat.boChon`.
 */
@Injectable()
export class HangLoatNguoiDungStore {
  private readonly service = inject(NguoiDungService);
  private readonly translate = inject(TranslateService);
  private readonly toast = inject(ToastService);
  private readonly hopThoai = inject(DialogService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _dangChay = signal<HanhDongHangLoat | null>(null);
  /** `busy` theo `id` cho `toolbarBusy` — đúng nút đã bấm. */
  readonly ban = computed<Readonly<Record<string, boolean>>>(() => {
    const id = this._dangChay();
    return id ? { [id]: true } : {};
  });

  /**
   * Chạy một lượt trên các khoá đã chọn. Bấm lặp khi đang chạy bị bỏ qua (Toolbar cũng chặn). Lỗi của cả request đã ở
   * thông báo lỗi của interceptor (toast, hộp khi mất kết nối): lựa chọn giữ, không tải lại — trừ khi FE không nhận được kết quả (mất kết nối,
   * hết hạn chờ): request có thể đã chạy một phần, nên tải lại giữ trang để thấy trạng thái thật, vẫn giữ lựa chọn.
   */
  chay(
    id: HanhDongHangLoat,
    khoa: readonly string[],
    anhChup: ReadonlyMap<string, unknown>,
    sau: SauHangLoat,
  ): void {
    if (this._dangChay() !== null || khoa.length === 0) return;
    this._dangChay.set(id);
    this.goi(id, khoa, anhChup)
      .pipe(
        finalize(() => this._dangChay.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (kq) => this.baoKetQua(id, kq, anhChup, sau),
        error: (err: unknown) => {
          if (err instanceof TimeoutError) {
            this.injector
              .get(BEN_HIEN_LOI)
              .hien({ cau: cauLoiKhongPhaiApi(this.translate), ma: null, traceId: null });
            sau.taiLai();
          } else if (err instanceof ApiFailureError && err.body === null && err.status === 0) {
            sau.taiLai();
          }
        },
      });
  }

  private goi(
    id: HanhDongHangLoat,
    khoa: readonly string[],
    anhChup: ReadonlyMap<string, unknown>,
  ): Observable<KetQuaHangLoat> {
    if (id === 'xoa') return this.service.xoaHangLoat(khoa);
    // Thiếu `version` không là lỗi request: mục đó hỏng 409 như lệnh đơn lẻ (users.md §13).
    const items = khoa.map((k) => ({ id: k, version: anh(anhChup, k)?.version ?? '' }));
    return id === 'khoa' ? this.service.khoaHangLoat(items) : this.service.moKhoaHangLoat(items);
  }

  /** ADR-0145 quyết định 9: mục xong rời lựa chọn, mục hỏng ở lại; cả ba ca đều tải lại giữ trang. */
  private baoKetQua(
    id: HanhDongHangLoat,
    kq: KetQuaHangLoat,
    anhChup: ReadonlyMap<string, unknown>,
    sau: SauHangLoat,
  ): void {
    const viec = this.dich(KHOA_VIEC[id]);
    sau.boChon(kq.idThanhCong);
    if (kq.loai === 'het') {
      this.toast.thanhCong(this.dich('nguoiDung.hangLoat.thanhCong', { viec, n: kq.tong }));
      sau.taiLai();
      return;
    }
    this.hopThoai
      .notify({
        title:
          kq.loai === 'mot-phan'
            ? this.dich('nguoiDung.hangLoat.motPhan.tieuDe', {
                viec,
                thanhCong: kq.soThanhCong,
                tong: kq.tong,
              })
            : this.dich('nguoiDung.hangLoat.khongMuc.tieuDe', { viec }),
        message: this.thanHop(viec, kq),
        tone: kq.loai === 'mot-phan' ? 'warning' : 'danger',
        details: this.chiTiet(kq, anhChup),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => sau.taiLai());
  }

  /** Một nhóm mã → câu lý do ở thân; nhiều nhóm → thân nói số nhóm, từng nhóm ở chi tiết. */
  private thanHop(viec: string, kq: KetQuaHangLoat): string {
    const nhom = new Set(kq.hong.map((m) => m.error.code));
    const dau = kq.hong[0];
    if (nhom.size === 1 && dau) {
      return this.dich('nguoiDung.hangLoat.loi.motLyDo', {
        loi: kq.soHong,
        viec,
        lyDo: cauLoiMuc(this.translate, dau.error),
      });
    }
    return this.dich('nguoiDung.hangLoat.loi.nhieuLyDo', {
      loi: kq.soHong,
      viec,
      soLyDo: nhom.size,
    });
  }

  /** Mỗi dòng một tài khoản hỏng — tên đăng nhập từ ảnh chụp lúc chọn —, dòng cuối là mã theo dõi của request. */
  private chiTiet(kq: KetQuaHangLoat, anhChup: ReadonlyMap<string, unknown>): string {
    const dong = kq.hong.map((m: MucHong) =>
      this.dich('nguoiDung.hangLoat.loi.dong', {
        tenDangNhap: anh(anhChup, m.id)?.userName ?? m.id,
        lyDo: cauLoiMuc(this.translate, m.error),
      }),
    );
    return [...dong, this.dich('chung.thongBao.maTheoDoi', { traceId: kq.traceId })].join('\n');
  }

  private dich(khoa: string, tham?: object): string {
    return this.translate.instant(khoa, tham) as string;
  }
}

/** Ảnh chụp của một khoá — `selection` của lưới là `Map<khoá, unknown>`, giá trị do `selectionSnapshot` dựng. */
function anh(anhChup: ReadonlyMap<string, unknown>, khoa: string): AnhChupNguoiDung | undefined {
  return anhChup.get(khoa) as AnhChupNguoiDung | undefined;
}
