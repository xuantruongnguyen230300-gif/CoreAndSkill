import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của nhóm nuôi trồng — spec màn 45, mục *Danh sách nhóm nuôi trồng*. */
export interface CropGroup extends CatalogRecord {
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  /** Mã đơn vị sản lượng trên dây (`kg`, `ta`, `tan`, `yen`); nhãn là `nongNghiep.chung.donVi.<mã>`. */
  readonly yieldUnit: string;
  /** Mã đơn vị cơ sở trên dây (`cay`, `cong`, `goc`, `ha`, `m2`). */
  readonly baseUnit: string;
  readonly description: string | null;
}

/** Trần độ dài theo card (`NNT-BR` §5): chặn sớm, máy chủ vẫn phán quyết cuối. */
export const CROP_GROUP_MAX = { code: 50, name: 200, description: 1000 } as const;
