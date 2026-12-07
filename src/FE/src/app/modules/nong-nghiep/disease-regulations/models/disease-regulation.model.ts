import type { CatalogRecord } from '../../shared/models/catalog.model';

/**
 * Model màn hình của quy định xử lý dịch bệnh, dịch hại — spec màn 54. Mang hình `CatalogRecord` để dùng khuôn danh mục
 * (`shared/catalog`): `code` luôn rỗng, `source` luôn `enterprise`, `libraryKey` luôn `null` — màn khai `hasSource: false`
 * nên không cột, không dòng nào hiện ba trường đó.
 */
export interface DiseaseRegulation extends CatalogRecord {
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly diseaseId: string | null;
  readonly diseaseName: string | null;
  readonly diseaseIsActive: boolean | null;
  readonly standard: string | null;
  readonly description: string;
}

/** Trần độ dài khởi điểm theo card §3 (máy chủ phán quyết cuối). */
export const DISEASE_REGULATION_MAX = { name: 200, description: 1000 } as const;
