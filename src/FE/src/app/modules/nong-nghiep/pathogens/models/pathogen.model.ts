import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của tác nhân gây hại — spec màn 47, mục *Danh sách tác nhân gây hại*. */
export interface Pathogen extends CatalogRecord {
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  readonly scientificName: string | null;
  /** Mã nhóm tác nhân trên dây (`FUNGUS`…, TNH-BR-01); nhãn là `nongNghiep.chung.nhomTacNhan.<mã>`. */
  readonly pathogenGroup: string;
  readonly citation: string | null;
  readonly description: string | null;
}

/** Trần độ dài khởi điểm (`TNH-BR` §5): chặn sớm, máy chủ phán quyết cuối. */
export const PATHOGEN_MAX = {
  code: 50,
  name: 200,
  scientificName: 200,
  citation: 500,
  description: 1000,
} as const;
