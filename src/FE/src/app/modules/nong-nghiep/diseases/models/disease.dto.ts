import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/** Một loài mắc bệnh ở chi tiết (`species[]`, card `diseases.md` §1 — field chỉ có ở response). */
export interface DiseaseSpeciesDto {
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropGroupId?: string;
  readonly cropGroupCode?: string;
  readonly cropGroupName?: string;
}

/**
 * Hình dạng trên dây của dịch bệnh, dịch hại — card `diseases.md` §1. Request gửi `speciesIds` (mảng id); response danh sách
 * mang `speciesNames`, chi tiết mang `species`. Nhóm tác nhân và nhóm nuôi trồng ở form chỉ để lọc, không lưu (response có
 * `pathogenGroup` của tác nhân đang chọn). Chỉ `services/` được import tệp này (luật F10).
 */
export interface DiseaseDto extends CatalogRecordDto {
  readonly field: string;
  readonly scientificName: string | null;
  readonly pathogenId: string | null;
  readonly pathogenCode?: string | null;
  readonly pathogenName: string | null;
  readonly pathogenGroup?: string | null;
  readonly pathogenIsActive: boolean | null;
  readonly diseaseLocationId: string | null;
  readonly diseaseLocationName: string | null;
  readonly diseaseLocationIsActive: boolean | null;
  readonly legalCategory: string | null;
  readonly citation: string | null;
  readonly description: string | null;
  readonly speciesNames?: readonly string[];
  readonly species?: readonly DiseaseSpeciesDto[];
}
