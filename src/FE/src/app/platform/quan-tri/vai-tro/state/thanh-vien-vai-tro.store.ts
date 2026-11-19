import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';

import {
  CORE_DEFAULT_PAGE_SIZE,
  type CorePageSize,
} from '../../../../shared/components/pagination/public-api';
import type { DataGridState } from '../../../../shared/components/data-grid/public-api';
import type { NguoiDung } from '../../nguoi-dung/models/nguoi-dung.model';
import { NguoiDungService } from '../../nguoi-dung/services/nguoi-dung.service';

/**
 * Khu *Người dùng* của trang chi tiết vai trò (Design/Screens/11-vai-tro.md): người mang vai trò, đọc từ
 * `GET /users?roleId=`. Lưới có phân trang riêng của nó — trang và cỡ trang của khu này KHÔNG lên URL (khu phụ của một
 * trang chi tiết; tìm và lọc đầy đủ ở màn Người dùng qua liên kết "Mở trong màn Người dùng"). Cấp ở `providers` của page
 * (ADR-0049). Lời đọc chạy độc lập với hai phần trên: hỏng thì chỉ khu này vào trạng thái lỗi.
 */
@Injectable()
export class ThanhVienVaiTroStore {
  private readonly service = inject(NguoiDungService);
  private readonly destroyRef = inject(DestroyRef);

  private roleId = '';
  private dangDoc: Subscription | null = null;

  private readonly _rows = signal<readonly NguoiDung[]>([]);
  readonly rows = this._rows.asReadonly();
  private readonly _tong = signal(0);
  readonly tong = this._tong.asReadonly();
  readonly page = signal(1);
  readonly pageSize = signal<CorePageSize>(CORE_DEFAULT_PAGE_SIZE);
  private readonly _dangTai = signal(false);
  private readonly _loi = signal(false);
  private readonly _daCoDuLieu = signal(false);

  /** Trạng thái thân lưới: lần đầu `loading-first`, các lần sau `loading` (giữ dòng cũ), rỗng, lỗi. */
  readonly trangThai = computed<DataGridState>(() => {
    if (this._loi()) return 'error';
    if (this._dangTai()) return this._daCoDuLieu() ? 'loading' : 'loading-first';
    return this._rows().length === 0 ? 'empty' : 'ready';
  });

  /** Mở trang: tải trang 1 của vai trò. */
  khoiTao(roleId: string): void {
    this.roleId = roleId;
    this.tai();
  }

  /** Một thao tác gộp của `Pagination`: đổi trang hay đổi cỡ trang (đổi cỡ thì về trang 1 — `Pagination` đã gộp sẵn). */
  doiTrang(thayDoi: { readonly page: number; readonly pageSize: CorePageSize }): void {
    this.page.set(thayDoi.page);
    this.pageSize.set(thayDoi.pageSize);
    this.tai();
  }

  /** Nút "Thử lại" của khối lỗi: đúng truy vấn cũ. */
  thuLai(): void {
    this.tai();
  }

  private tai(): void {
    this.dangDoc?.unsubscribe();
    this._dangTai.set(true);
    this._loi.set(false);
    this.dangDoc = this.service
      .theoVaiTro(this.roleId, this.page(), this.pageSize())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (trang) => {
          this._rows.set(trang.items);
          this._tong.set(trang.totalCount);
          this._daCoDuLieu.set(true);
          this._dangTai.set(false);
        },
        // Câu lỗi của lớp xuyên suốt đã do interceptor hiện; khu này chỉ vào trạng thái `error` kèm "Thử lại".
        error: () => {
          this._loi.set(true);
          this._dangTai.set(false);
        },
      });
  }
}
