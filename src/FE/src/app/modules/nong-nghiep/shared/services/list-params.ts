import { HttpParams } from '@angular/common/http';

import type { PageQuery } from '../../../../core/http/paged.model';

/** Cách gửi truy vấn danh sách của một màn Pha 2. */
export interface ListParamsOptions {
  /** Khi URL chưa chọn cột sắp xếp: gửi cột này (mới nhất trước thì `descending`) — màn Pha 2 mặc định theo ngày bắt đầu giảm dần. */
  readonly defaultSort?: { readonly sortBy: string; readonly descending: boolean };
  /** Bộ lọc nhiều giá trị: URL giữ chuỗi nối dấu phẩy, dây là tham số lặp (`status=A&status=B`, card `seasons.md` §2). */
  readonly multi?: readonly string[];
}

/**
 * Truy vấn danh sách → tham số dây: tên giữ nguyên, bộ lọc thành tham số rời, ô trống bị bỏ; bộ lọc `multi` tách dấu phẩy thành
 * tham số lặp. Dùng cho danh sách và dải tổng (`page`, `pageSize` không có ở dải thì truyền `summary: true`).
 */
export function listParams(
  query: PageQuery,
  options: ListParamsOptions = {},
  summary = false,
): HttpParams {
  let params = new HttpParams();
  const { filters = {}, ...chung } = query;
  for (const [ten, giaTri] of Object.entries(filters)) {
    if (giaTri === undefined || giaTri === '') continue;
    if (options.multi?.includes(ten)) {
      for (const v of giaTri.split(',')) if (v !== '') params = params.append(ten, v);
    } else {
      params = params.set(ten, giaTri);
    }
  }
  if (query.searchText) params = params.set('searchText', query.searchText);
  if (summary) return params;
  params = params.set('page', chung.page).set('pageSize', chung.pageSize);
  if (chung.sortBy) {
    params = params.set('sortBy', chung.sortBy);
    if (chung.sortDescending) params = params.set('sortDescending', true);
  } else if (options.defaultSort) {
    params = params.set('sortBy', options.defaultSort.sortBy);
    if (options.defaultSort.descending) params = params.set('sortDescending', true);
  }
  return params;
}
