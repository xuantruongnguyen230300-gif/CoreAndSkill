import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của sản phẩm nông nghiệp — spec màn 45, mục *Danh sách sản phẩm nông nghiệp*. */
export interface AgriProduct extends CatalogRecord {
  /** Mã đơn vị tính trên dây (`kg`, `ta`, `tan`, `yen`); nhãn là `nongNghiep.chung.donVi.<mã>`. */
  readonly unit: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  readonly cropGroupIsActive: boolean;
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
}

/** Trần độ dài theo card `agri-products.md` §3 và số dòng tối đa của một lần thêm (1–50). */
export const AGRI_PRODUCT_MAX = { code: 50, name: 200, items: 50 } as const;
