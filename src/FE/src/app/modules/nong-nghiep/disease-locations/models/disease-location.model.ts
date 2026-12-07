import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của vị trí gây bệnh — spec màn 47, mục *Danh sách vị trí gây bệnh*. */
export interface DiseaseLocation extends CatalogRecord {
  /** Lĩnh vực viết thường: một giá trị `crop`, máy chủ không lưu (VTG-BR-01) — chỉ để cột và hộp xem hiện chữ cố định. */
  readonly field: string;
  readonly description: string | null;
}

/** Trần độ dài khởi điểm (`VTG-BR` §5): chặn sớm, máy chủ phán quyết cuối. */
export const DISEASE_LOCATION_MAX = { code: 50, name: 200, description: 1000 } as const;
