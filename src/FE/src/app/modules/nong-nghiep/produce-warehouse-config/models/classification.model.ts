/**
 * Danh mục Phân loại sản phẩm hai cấp (card `produce-classifications.md`; spec màn 70, tab *Phân loại sản phẩm*): do đơn vị tự khai ở
 * màn cấu hình kho nông sản. Hình dạng MÀN HÌNH — hình trên dây ở `classification.dto.ts`, chỉ `services/` biết.
 */

/** Một nút của cây đã lưu ở máy chủ. */
export interface ClassificationNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly parentName: string | null;
  /** `1` gốc, `2` con (đúng hai cấp — `NSCH-BR-07`). */
  readonly level: 1 | 2;
  readonly name: string;
  readonly isActive: boolean;
  readonly sortOrder: number;
  readonly isLeaf: boolean;
  /** Đã được tồn, chứng từ dùng: không xoá được (`NSCH-AC-04.7`), chỉ chuyển Ngừng hoạt động. */
  readonly inUse: boolean;
  readonly version: string;
}

/** Nút của bản nháp trên màn hình: chưa lưu thì `id` là `null`. Thứ tự trong mảng là thứ tự hiển thị. */
export interface DraftNode {
  /** Khoá ổn định trên màn: id của nút đã lưu, hay khoá tạm `new-<n>` của nút mới. */
  readonly key: string;
  readonly id: string | null;
  readonly name: string;
  readonly isActive: boolean;
  readonly inUse: boolean;
  readonly children: readonly DraftNode[];
}

/** Trần độ dài tên (card §0). */
export const CLASSIFICATION_NAME_MAX = 200;

/** Mã lỗi của danh mục (card §3–§5; câu ở `loi.<mã>`). */
export const CLASSIFICATION_ERROR = {
  notFound: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.NOT_FOUND',
  inUse: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.IN_USE',
  nameDuplicate: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_DUPLICATE',
  tooDeep: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.TOO_DEEP',
  parentNotFound: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.PARENT_NOT_FOUND',
} as const;

/** Lỗi của một nút do máy chủ trả (hay do kiểm ở trình duyệt). */
export type ClassificationNodeError = 'nameRequired' | 'nameDuplicate' | 'tooDeep' | 'server';
