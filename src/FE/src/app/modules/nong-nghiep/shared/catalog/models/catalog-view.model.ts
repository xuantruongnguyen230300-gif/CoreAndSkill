import type { CoreTone } from '../../../../../shared/components/tag/public-api';
import type { CatalogRecord } from '../../models/catalog.model';

/** Một dòng của lưới: id, bản ghi gốc (cho nút hành động) và chữ của từng cột theo khoá cột. */
export type CatalogRowView = { readonly id: string; readonly record: CatalogRecord } & Readonly<
  Record<string, unknown>
>;

/** Một mục của hộp xem: nhãn, chữ đã định dạng ("—" khi trống), cờ `full`, `multiline`. */
export interface CatalogDetailItem {
  readonly label: string;
  readonly text: string;
  readonly full: boolean;
  readonly multiline: boolean;
  /** Mục hiện bằng `core-tag` (tình trạng kiểm soát); `null` là hiện chữ. */
  readonly tag: { readonly tone: CoreTone; readonly label: string } | null;
}

/** Bảng con của hộp xem: tiêu đề kèm số dòng, tên truy cập, tiêu đề cột và các dòng chữ. */
export interface CatalogDetailTable {
  readonly title: string;
  readonly caption: string;
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export interface CatalogDetailView {
  readonly items: readonly CatalogDetailItem[];
  readonly tables: readonly CatalogDetailTable[];
}
