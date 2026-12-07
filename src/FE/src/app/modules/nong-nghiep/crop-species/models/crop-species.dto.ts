import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/** Một giai đoạn ở chi tiết loài (`GET …/{id}`): `sortOrder` bắt đầu từ 1 và liên tục (card `crop-species.md` §1). */
export interface CropStageDto {
  readonly sortOrder: number;
  readonly name: string;
  readonly description: string | null;
}

/**
 * Hình dạng trên dây của loài cây trồng — card `crop-species.md` §1. `stageCount` chỉ có ở danh sách, `stages` chỉ có ở chi
 * tiết; field đọc ghép của nhóm đi cùng. Chỉ `services/` được import tệp này (luật F10).
 */
export interface CropSpeciesDto extends CatalogRecordDto {
  readonly cropGroupId: string;
  readonly cropGroupCode: string;
  readonly cropGroupName: string;
  readonly cropGroupIsActive: boolean;
  readonly scientificName: string | null;
  readonly yieldUnit: string;
  readonly baseUnit: string;
  readonly growthDays: number | null;
  readonly harvestDays: number | null;
  readonly restDays: number | null;
  readonly citation: string | null;
  readonly description: string | null;
  readonly stageCount?: number;
  readonly stages?: readonly CropStageDto[];
}
