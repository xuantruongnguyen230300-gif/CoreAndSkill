/**
 * Bộ lọc BẬT SẴN của màn danh sách (spec màn 74, 77: chip *Hoạt động*). Giá trị mặc định KHÔNG lên URL (K1); muốn gỡ chip
 * thì URL phải mang một dấu riêng — `all` — để phân biệt "chưa chọn gì → dùng mặc định" với "đã bỏ chip → không lọc".
 *
 *   URL vắng khoá  → áp giá trị mặc định (chip bật)
 *   URL `all`       → không lọc (chip gỡ)
 *   URL giá trị khác → lọc theo giá trị đó
 *
 * `ListStateStore` không biết mặc định (Core): màn đổi truy vấn của URL thành truy vấn gửi máy chủ bằng `withDefaultFilters`.
 */
export type DefaultFilters = Readonly<Record<string, string>>;

/** Dấu trên URL của "không lọc" ở một bộ lọc có mặc định. */
export const FILTER_ALL = 'all';

/** Giá trị URL → điều kiện đang áp (`''` = không lọc). Bộ lọc không có mặc định thì giữ nguyên. */
export function filterFromUrl(url: string | undefined, def: string | undefined): string {
  if (def === undefined) return url ?? '';
  if (url === undefined || url === '') return def;
  return url === FILTER_ALL ? '' : url;
}

/** Điều kiện đang áp → giá trị URL (`''` = gỡ khỏi URL). Bằng mặc định thì không lên URL; không lọc thì mang dấu `all`. */
export function filterToUrl(applied: string, def: string | undefined): string {
  if (def === undefined) return applied;
  if (applied === def) return '';
  return applied === '' ? FILTER_ALL : applied;
}

/** Tập tham số URL cho "xoá tìm kiếm và bộ lọc": mọi bộ lọc có mặc định mang dấu `all` (xoá luôn chip mặc định). */
export function clearedFilters(defaults: DefaultFilters | undefined): Record<string, string> {
  return Object.fromEntries(Object.keys(defaults ?? {}).map((key) => [key, FILTER_ALL]));
}

/**
 * Truy vấn của URL → truy vấn gửi máy chủ: khoá vắng hay rỗng nhận giá trị mặc định; khoá mang `all` bị bỏ. Không có mặc định
 * nào thì trả đúng đối tượng nhận vào.
 */
export function withDefaultFilters<
  Q extends { readonly filters?: Readonly<Record<string, string>> },
>(query: Q, defaults: DefaultFilters | undefined): Q {
  if (defaults === undefined || Object.keys(defaults).length === 0) return query;
  const filters: Record<string, string> = { ...query.filters };
  for (const [key, def] of Object.entries(defaults)) {
    const value = filters[key];
    if (value === undefined || value === '') filters[key] = def;
    else if (value === FILTER_ALL) delete filters[key];
  }
  return { ...query, filters };
}
