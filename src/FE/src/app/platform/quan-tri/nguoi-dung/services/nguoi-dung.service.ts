import { HttpClient, HttpContext, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';

import { danhSachTrang } from '../../../../core/http/crud';
import {
  ApiResult,
  MAN_TU_HIEN_LOI,
  CO_TAC_DUNG_PHU,
} from '../../../../core/http/api-result.model';
import {
  type BulkItemRequest,
  type KetQuaHangLoat,
  guiHangLoat,
} from '../../../../core/http/hang-loat';
import { PagedList, PageQuery } from '../../../../core/http/paged.model';
import { TIMEOUT_MAC_DINH, TIMEOUT_XUAT_FILE } from '../../../../core/http/timeout';
import { unwrapData } from '../../../../core/http/unwrap';
import {
  CapNhatNguoiDungPayload,
  DatLaiMatKhauPayload,
  NguoiDungDto,
  TaoNguoiDungPayload,
  VersionedPayload,
} from '../models/nguoi-dung.dto';
import { NguoiDung } from '../models/nguoi-dung.model';
import { mapNguoiDung } from './nguoi-dung.mapper';

/**
 * contracts/users.md. `danhSach` KHÔNG mang `MAN_TU_HIEN_LOI` — cùng lý do ở `VaiTroService.danhSach`; `xuat` và ba
 * lời gọi hàng loạt cũng KHÔNG mang (Design/Screens/10-nguoi-dung.md, mục *Xuất theo cột* và đoạn *Lỗi của cả
 * request*: lỗi đi hộp thông báo lỗi của interceptor). Mọi lời gọi còn lại mang cờ — màn tự hiện lỗi theo card (F43).
 */
@Injectable({ providedIn: 'root' })
export class NguoiDungService {
  private readonly http = inject(HttpClient);
  private readonly duongDan = '/core/users';
  private readonly ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);

  danhSach(q: PageQuery): Observable<PagedList<NguoiDung>> {
    return danhSachTrang<NguoiDungDto, NguoiDung>(this.http, this.duongDan, q, mapNguoiDung);
  }

  /**
   * Thành viên của MỘT vai trò — khu *Người dùng* của trang chi tiết vai trò (Design/Screens/11-vai-tro.md; users.md §3
   * `roleId`). Khác `danhSach`: mang `MAN_TU_HIEN_LOI` — khu đó tự hiện lỗi trong lưới của nó (`errorTemplate`), hai phần
   * kia của trang không bị ảnh hưởng. Lớp lỗi xuyên suốt vẫn do interceptor mở hộp thông báo lỗi.
   */
  theoVaiTro(roleId: string, page: number, pageSize: number): Observable<PagedList<NguoiDung>> {
    const params = new HttpParams()
      .set('roleId', roleId)
      .set('page', page)
      .set('pageSize', pageSize);
    return this.http
      .get<ApiResult<PagedList<NguoiDungDto>>>(this.duongDan, { params, context: this.ctx })
      .pipe(
        map(unwrapData),
        map((trang) => ({ ...trang, items: trang.items.map(mapNguoiDung) })),
      );
  }

  /**
   * `GET /core/users/export` (users.md §12, exports.md §1): CÙNG truy vấn với danh sách, bỏ `page`,
   * `pageSize`, cộng `format=xlsx` và `columns` lặp khoá theo ĐÚNG thứ tự truyền vào. Có `ids` (dòng đã chọn theo
   * khoá) thì `ids` lặp khoá THAY `searchText` và tham số lọc — gửi cả hai là 400; `sortBy`, `sortDescending` vẫn đi.
   * Qua `HttpClient` thành blob (fe-api-client.md §6.4 luật 1), mang dấu `CO_TAC_DUNG_PHU` để interceptor gắn
   * `X-XSRF-TOKEN` (luật 2); tên tệp do `luuTepXuat` đọc từ `Content-Disposition`.
   */
  xuat(
    q: PageQuery,
    cot: readonly string[],
    ids?: readonly string[],
  ): Observable<HttpResponse<Blob>> {
    const thamSo: Record<string, string | number | boolean | undefined> = {
      ...(ids ? {} : { ...q.filters, searchText: q.searchText }),
      sortBy: q.sortBy,
      sortDescending: q.sortDescending,
    };
    let params = new HttpParams();
    for (const [ten, giaTri] of Object.entries(thamSo)) {
      if (giaTri !== undefined && giaTri !== '') {
        params = params.set(ten, String(giaTri));
      }
    }
    for (const id of ids ?? []) {
      params = params.append('ids', id);
    }
    params = params.set('format', 'xlsx');
    for (const khoa of cot) {
      params = params.append('columns', khoa);
    }
    return this.http
      .get(`${this.duongDan}/export`, {
        params,
        responseType: 'blob',
        observe: 'response',
        context: new HttpContext().set(CO_TAC_DUNG_PHU, true),
      })
      .pipe(timeout(TIMEOUT_XUAT_FILE));
  }

  /** Không qua `theoId` dùng chung — hàm đó không nhận `HttpContext`, và chi tiết PHẢI mang `MAN_TU_HIEN_LOI`
   *  (màn tự hiện `record-not-found` hoặc lỗi thẻ — Design/Screens/10-nguoi-dung.md §Trạng thái). */
  chiTiet(id: string): Observable<NguoiDung> {
    return this.http
      .get<ApiResult<NguoiDungDto>>(`${this.duongDan}/${id}`, { context: this.ctx })
      .pipe(map(unwrapData), map(mapNguoiDung));
  }

  tao(payload: TaoNguoiDungPayload): Observable<{ id: string }> {
    return this.http
      .post<ApiResult<{ id: string }>>(this.duongDan, payload, { context: this.ctx })
      .pipe(map(unwrapData));
  }

  suaThongTin(id: string, payload: CapNhatNguoiDungPayload): Observable<void> {
    return this.http
      .put<ApiResult<null>>(`${this.duongDan}/${id}`, payload, { context: this.ctx })
      .pipe(map(() => undefined));
  }

  /**
   * `POST /core/users/{id}/revoke-sessions` (users.md §14, ADR-0160): buộc một người đăng xuất khỏi mọi phiên. Không thân,
   * không `version` — nhưng thao tác ĐỔI `version` của tài khoản, nên nơi gọi tải lại trước thao tác ghi kế tiếp.
   */
  buocDangXuat(id: string): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${this.duongDan}/${id}/revoke-sessions`, null, { context: this.ctx })
      .pipe(map(() => undefined));
  }

  khoa(id: string, payload: VersionedPayload): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${this.duongDan}/${id}/lock`, payload, { context: this.ctx })
      .pipe(map(() => undefined));
  }

  moKhoa(id: string, payload: VersionedPayload): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${this.duongDan}/${id}/unlock`, payload, { context: this.ctx })
      .pipe(map(() => undefined));
  }

  datLaiMatKhau(id: string, payload: DatLaiMatKhauPayload): Observable<void> {
    return this.http
      .post<ApiResult<null>>(`${this.duongDan}/${id}/reset-password`, payload, {
        context: this.ctx,
      })
      .pipe(map(() => undefined));
  }

  /** `DELETE /core/users/{id}` (users.md §10): xoá mềm, không thân, không `version`. */
  xoa(id: string): Observable<void> {
    return this.http.delete<ApiResult<null>>(`${this.duongDan}/${id}`, { context: this.ctx }).pipe(
      timeout(TIMEOUT_MAC_DINH),
      map(() => undefined),
    );
  }

  /** `POST /core/users/bulk-lock` (users.md §13): mỗi mục mang `version` của ảnh chụp lúc chọn. */
  khoaHangLoat(items: readonly Required<BulkItemRequest>[]): Observable<KetQuaHangLoat> {
    return guiHangLoat(this.http, `${this.duongDan}/bulk-lock`, items);
  }

  /** `POST /core/users/bulk-unlock` (users.md §13). */
  moKhoaHangLoat(items: readonly Required<BulkItemRequest>[]): Observable<KetQuaHangLoat> {
    return guiHangLoat(this.http, `${this.duongDan}/bulk-unlock`, items);
  }

  /** `POST /core/users/bulk-delete` (users.md §13): mục không mang `version`, như §10. */
  xoaHangLoat(ids: readonly string[]): Observable<KetQuaHangLoat> {
    return guiHangLoat(
      this.http,
      `${this.duongDan}/bulk-delete`,
      ids.map((id) => ({ id })),
    );
  }
}
