/** Một bản mẫu của thư viện, để hộp *Thêm từ hệ thống* hiện và chọn. */
export interface LibraryItem {
  /** Hộp chọn nhiều giữ `key`, không giữ `code`: `code` có thể đổi ở bản phát hành sau, `key` thì không. */
  readonly key: string;
  readonly code: string;
  readonly name: string;
  readonly fields: Readonly<Record<string, string | null>>;
  /** Đơn vị đã kế thừa bản mẫu này (có một bản chưa xoá mang `libraryKey` đó). */
  readonly added: boolean;
}

/** Truy vấn một trang bản mẫu. Thứ tự cố định theo mã ở máy chủ, nên không có `sortBy`. */
export interface LibraryQuery {
  readonly search: string;
  /** `false` — *Dữ liệu chưa thêm* (mặc định, `CH-BR-03`); `true` — *đã thêm*. */
  readonly added: boolean;
  /** Bộ lọc riêng của tài nguyên (ví dụ nhóm cây của loài): tên tham số và giá trị theo card của tài nguyên. */
  readonly filters: Readonly<Record<string, string>>;
  readonly page: number;
  readonly pageSize: number;
}

export interface LibraryCopyResult {
  readonly addedCount: number;
  /** Bản mới thêm, gồm cả bản cha được sao kèm: khoá bản mẫu → `id` bản ghi vừa tạo. */
  readonly items: readonly { readonly key: string; readonly id: string }[];
}

/** Trần số khoá một lần sao chép (card §2: 1–100). */
export const LIBRARY_COPY_MAX_KEYS = 100;

/** Cỡ trang hộp tải một lần: trần của card (200), khớp `limit` mặc định của `ValueHelp`. */
export const LIBRARY_PAGE_SIZE = 200;

/** Trần độ dài ô tìm của card (§1: `search` tối đa 100 ký tự). */
export const LIBRARY_SEARCH_MAX = 100;
