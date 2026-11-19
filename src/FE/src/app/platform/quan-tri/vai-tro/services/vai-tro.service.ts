import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { danhSachTrang } from '../../../../core/http/crud';
import { ApiResult, MAN_TU_HIEN_LOI } from '../../../../core/http/api-result.model';
import { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { unwrapData } from '../../../../core/http/unwrap';
import { LuuQuyenKetQuaDto, LuuQuyenPayload, QuyenVaiTroDto } from '../models/quyen-vai-tro.dto';
import { QuyenVaiTro } from '../models/quyen-vai-tro.model';
import { SuaVaiTroPayload, TaoVaiTroPayload, VaiTroDto } from '../models/vai-tro.dto';
import { VaiTro } from '../models/vai-tro.model';
import { mapQuyenVaiTro } from './quyen-vai-tro.mapper';
import { mapVaiTro } from './vai-tro.mapper';

/**
 * contracts/roles.md. `danhSach` KHÔNG mang `MAN_TU_HIEN_LOI` — màn danh sách (ListStateStore) không giữ
 * chi tiết lỗi, nên hộp thông báo lỗi của interceptor là nơi DUY NHẤT mang câu lỗi cụ thể kèm `traceId`
 * (fe-architecture.md §2.8 dòng "errorInterceptor đã hiển thị lỗi; ở đây chỉ đổi trạng thái").
 * Mọi lời gọi còn lại mang `MAN_TU_HIEN_LOI` (F43) — màn tự hiện lỗi theo card ở đúng nơi cần.
 */
@Injectable({ providedIn: 'root' })
export class VaiTroService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/core/roles';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  danhSach(q: PageQuery): Observable<PagedList<VaiTro>> {
    return danhSachTrang<VaiTroDto, VaiTro>(this.http, this.duongDan, q, mapVaiTro);
  }

  /**
   * Tra TÊN vai trò theo `roleId` trên URL (Design/Screens/10-nguoi-dung.md), và lấy `version` mới
   * cho hộp sửa sau `CORE.CONCURRENCY.CONFLICT` (roles.md §3, §5).
   */
  chiTiet(id: string): Observable<VaiTro> {
    return this.http
      .get<ApiResult<VaiTroDto>>(`${this.duongDan}/${id}`, { context: this.ctx })
      .pipe(map(unwrapData), map(mapVaiTro));
  }

  /** Ô chọn vai trò (Autocomplete) — lỗi hiện trong lớp nổi, màn tự hiện (Autocomplete.md §Trạng thái). */
  timKiem(searchText: string, pageSize = 20): Observable<PagedList<VaiTro>> {
    const params = new HttpParams()
      .set('page', 1)
      .set('pageSize', pageSize)
      .set('searchText', searchText);
    return this.http
      .get<ApiResult<PagedList<VaiTroDto>>>(this.duongDan, { params, context: this.ctx })
      .pipe(
        map(unwrapData),
        map((trang) => ({ ...trang, items: trang.items.map(mapVaiTro) })),
      );
  }

  /**
   * Tổng số vai trò của đơn vị — một dòng `GET /roles?pageSize=1`, đọc `totalCount`. Form Thêm người dùng dùng nó để biết
   * đơn vị chưa có vai trò nào (ADR-0159 quyết định 15).
   */
  demVaiTro(): Observable<number> {
    const params = new HttpParams().set('page', 1).set('pageSize', 1);
    return this.http
      .get<ApiResult<PagedList<VaiTroDto>>>(this.duongDan, { params, context: this.ctx })
      .pipe(
        map(unwrapData),
        map((trang) => trang.totalCount),
      );
  }

  tao(payload: TaoVaiTroPayload): Observable<{ id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(this.duongDan, payload, { context: this.ctx })
      .pipe(map(unwrapData));
  }

  /** `version` từ GET gần nhất; `data` là vai trò đã đổi, mang `version` MỚI (roles.md §3). Ghi cả tên lẫn mô tả. */
  sua(id: string, payload: SuaVaiTroPayload): Observable<VaiTro> {
    return this.http
      .put<ApiResult<VaiTroDto>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(map(unwrapData), map(mapVaiTro));
  }

  /** Bảng quyền của MỘT vai trò: mọi màn cấp được, kể cả ô chưa tick (permissions.md §4). Không phân trang. */
  quyen(id: string): Observable<QuyenVaiTro> {
    return this.http
      .get<ApiResult<QuyenVaiTroDto>>(`${this.duongDan}/${id}/permissions`, { context: this.ctx })
      .pipe(map(unwrapData), map(mapQuyenVaiTro));
  }

  /** Ghi đè toàn bộ tập quyền; trả `version` MỚI của vai trò (permissions.md §6). */
  luuQuyen(id: string, payload: LuuQuyenPayload): Observable<string> {
    return this.http
      .put<ApiResult<LuuQuyenKetQuaDto>>(`${this.duongDan}/${id}/permissions`, payload, {
        context: this.ctx,
      })
      .pipe(
        map(unwrapData),
        map((d) => d.version),
      );
  }

  /** Lỗi (`CORE.ROLE.IN_USE`) tự hiện trong `ConfirmDialog` — Design/Screens/11-vai-tro.md. */
  xoa(id: string): Observable<void> {
    return this.http
      .delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx })
      .pipe(map(() => undefined));
  }
}
