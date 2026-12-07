/**
 * Hình dạng trên dây của thư viện danh mục mẫu — card `library.md` §1–§2 (ADR-0178 quyết định 6–9). Chỉ `services/` được
 * import tệp này (luật F10).
 */
export interface LibraryItemDto {
  /** Khoá ổn định của bản mẫu — không bao giờ đổi hay dùng lại; là thứ FE gửi lại ở lệnh sao chép. */
  readonly key: string;
  readonly code: string;
  readonly name: string;
  /** Các cột hiển thị riêng của hộp — tên và nghĩa ở card của tài nguyên; mọi giá trị là chuỗi hoặc `null`. */
  readonly fields: Readonly<Record<string, string | null>>;
  readonly added: boolean;
}

export interface LibraryCopyRequest {
  readonly keys: readonly string[];
}

export interface LibraryCopiedItemDto {
  readonly key: string;
  readonly id: string;
}

export interface LibraryCopyResultDto {
  readonly addedCount: number;
  readonly items: readonly LibraryCopiedItemDto[];
}
