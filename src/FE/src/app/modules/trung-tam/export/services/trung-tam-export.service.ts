import { HttpClient, HttpContext, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';

import { CO_TAC_DUNG_PHU } from '../../../../core/http/api-result.model';
import { TIMEOUT_XUAT_FILE } from '../../../../core/http/timeout';

/** Đường dẫn danh sách của ba tài nguyên có nút Xuất — endpoint xuất là `<đường dẫn>/export`. */
export const EXPORT_PATH = {
  students: '/trung-tam/students',
  classes: '/trung-tam/classes',
  receivables: '/trung-tam/receivables',
} as const;

/** Phần của truy vấn danh sách mà endpoint xuất nhận lại — mọi thứ trừ `page`, `pageSize` (xuất là xuất cả tập). */
export interface ExportQuery {
  readonly sortBy?: string;
  readonly sortDescending?: boolean;
  readonly searchText?: string;
  /** Bộ lọc riêng của danh sách — mỗi khoá một tham số rời, tên trên dây giống endpoint danh sách. */
  readonly filters?: Readonly<Record<string, string>>;
}

/**
 * `GET /trung-tam/<tài nguyên>/export` (docs/contracts/exports.md §1) cho Học sinh, Lớp học và Học phí: CÙNG
 * bộ lọc, từ khoá, sắp xếp với danh sách đang xem, bỏ `page`, `pageSize`, cộng `format=xlsx`. Không gửi `columns` — các
 * màn này không có Cài đặt cột, máy chủ xuất đủ cột theo thứ tự lưới; không gửi `ids` — không màn nào chọn dòng để xuất.
 * Qua `HttpClient` thành blob (fe-api-client.md §6.4 luật 1), mang `CO_TAC_DUNG_PHU` để interceptor gắn
 * `X-XSRF-TOKEN` (luật 2); tên tệp do `luuTepXuat` đọc từ `Content-Disposition`. Không mang `MAN_TU_HIEN_LOI`: lỗi của
 * máy chủ đi hộp thông báo lỗi của interceptor.
 */
@Injectable({ providedIn: 'root' })
export class TrungTamExportService {
  private readonly http = inject(HttpClient);

  export(duongDan: string, q: ExportQuery): Observable<HttpResponse<Blob>> {
    const thamSo: Record<string, string | boolean | undefined> = {
      ...q.filters,
      searchText: q.searchText,
      sortBy: q.sortBy,
      sortDescending: q.sortDescending,
    };
    let params = new HttpParams();
    for (const [ten, giaTri] of Object.entries(thamSo)) {
      if (giaTri !== undefined && giaTri !== '') params = params.set(ten, String(giaTri));
    }
    params = params.set('format', 'xlsx');
    return this.http
      .get(`${duongDan}/export`, {
        params,
        responseType: 'blob',
        observe: 'response',
        context: new HttpContext().set(CO_TAC_DUNG_PHU, true),
      })
      .pipe(timeout(TIMEOUT_XUAT_FILE));
  }
}
