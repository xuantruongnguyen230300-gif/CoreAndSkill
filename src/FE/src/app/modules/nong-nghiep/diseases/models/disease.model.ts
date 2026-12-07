import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Một loài nuôi trồng mắc bệnh. */
export interface DiseaseSpecies {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}

/** Model màn hình của dịch bệnh, dịch hại — spec màn 47, mục *Danh sách dịch bệnh, dịch hại*. */
export interface Disease extends CatalogRecord {
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  readonly scientificName: string | null;
  readonly pathogenId: string | null;
  readonly pathogenName: string | null;
  readonly pathogenIsActive: boolean | null;
  readonly diseaseLocationId: string | null;
  readonly diseaseLocationName: string | null;
  readonly diseaseLocationIsActive: boolean | null;
  /** Mã danh mục pháp lý (DBH-BR-03) hay `null`. */
  readonly legalCategory: string | null;
  readonly citation: string | null;
  readonly description: string | null;
  /** Tên các loài nối bằng dấu phẩy cho cột *Loài nuôi trồng mắc bệnh*; `null` (hiện "—") khi chưa có. */
  readonly speciesText: string | null;
  /** Chỉ chi tiết có; danh sách là mảng rỗng. */
  readonly species: readonly DiseaseSpecies[];
  /** Id các loài (chi tiết) — giá trị đầu của ô chọn nhiều ở form Sửa. */
  readonly speciesIds: readonly string[];
}

/** Trần độ dài khởi điểm (`DBH-BR` §5): chặn sớm, máy chủ phán quyết cuối. */
export const DISEASE_MAX = {
  code: 50,
  name: 200,
  scientificName: 200,
  citation: 500,
  description: 1000,
} as const;
