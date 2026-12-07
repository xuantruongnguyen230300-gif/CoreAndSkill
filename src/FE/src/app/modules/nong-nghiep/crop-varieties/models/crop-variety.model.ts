import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của giống cây trồng — spec màn 45, mục *Danh sách giống cây trồng*. */
export interface CropVariety extends CatalogRecord {
  /** Mã đơn vị tính trên dây (`kg`, `ta`, `tan`, `yen`); nhãn là `nongNghiep.chung.donVi.<mã>`. */
  readonly unit: string;
  readonly description: string | null;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  readonly cropGroupIsActive: boolean;
}

/** Trần độ dài theo card `crop-varieties.md` §3. */
export const CROP_VARIETY_MAX = { code: 50, name: 200, description: 1000 } as const;
