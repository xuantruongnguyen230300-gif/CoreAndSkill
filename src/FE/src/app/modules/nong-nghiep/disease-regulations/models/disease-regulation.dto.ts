/**
 * Hình dạng trên dây của quy định xử lý dịch bệnh, dịch hại — card `disease-regulations.md` §0. KHÔNG có `code`, `source`,
 * `libraryKey` (không theo khuôn danh mục) và chưa có `attachments` (hợp đồng tệp chưa có). Chỉ `services/` được import
 * tệp này (luật F10).
 */
export interface DiseaseRegulationDto {
  readonly id: string;
  readonly name: string;
  /** `CROP`. */
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly diseaseId: string | null;
  readonly diseaseCode: string | null;
  readonly diseaseName: string | null;
  readonly diseaseIsActive: boolean | null;
  /** Một trong hai mươi hai mã tiêu chuẩn của nhóm sản xuất, hay `null`. */
  readonly standard: string | null;
  readonly description: string;
  readonly isActive: boolean;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Thân `PUT …/status` (card §5): cả hai trường bắt buộc. */
export interface DiseaseRegulationStatusPayload {
  readonly isActive: boolean;
  readonly version: string;
}
