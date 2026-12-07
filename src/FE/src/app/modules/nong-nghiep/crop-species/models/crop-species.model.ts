import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Một giai đoạn sinh trưởng; thứ tự trong mảng là thứ tự thêm (`LCT-BR-05`). */
export interface CropStage {
  readonly name: string;
  readonly description: string | null;
}

/** Model màn hình của loài cây trồng — spec màn 45, mục *Danh sách loài cây trồng*. */
export interface CropSpecies extends CatalogRecord {
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  /** Nhóm còn *Hoạt động* — để form Sửa hiện chữ "Ngừng hoạt động" cạnh nhóm đã ngừng (K7). */
  readonly cropGroupIsActive: boolean;
  readonly scientificName: string | null;
  readonly yieldUnit: string;
  readonly baseUnit: string;
  /** Số ngày; `null` là chưa nhập (hiện "—"). */
  readonly growthDays: number | null;
  readonly harvestDays: number | null;
  readonly restDays: number | null;
  readonly citation: string | null;
  readonly description: string | null;
  /** Số giai đoạn — chỉ danh sách có; chi tiết lấy từ độ dài `stages`. */
  readonly stageCount: number;
  /** Danh sách giai đoạn — chỉ chi tiết có, danh sách là mảng rỗng. */
  readonly stages: readonly CropStage[];
}

/** Trần độ dài theo card `crop-species.md` §1, §3 và số dòng giai đoạn tối đa (50). */
export const CROP_SPECIES_MAX = {
  code: 50,
  name: 200,
  scientificName: 200,
  citation: 500,
  description: 1000,
  stageName: 200,
  stageDescription: 1000,
  stages: 50,
} as const;
