/**
 * Hình dạng trên dây của quy trình sản xuất — card `production-processes.md` §0–§1 (cùng shape cho `items[]` của danh sách và
 * `data` của chi tiết; danh sách để `stages`, `steps`, `tasks` là `null`). Chỉ `services/` được import tệp này (luật F10).
 */
export interface ProcessMaterialDto {
  readonly materialGroup: string;
  readonly materialId: string;
  readonly materialCode: string | null;
  readonly materialName: string;
  readonly materialIsActive: boolean;
  readonly unit: string | null;
  readonly norm: number;
}

export interface ProcessTaskDto {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly instruction: string | null;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly needsApproval: boolean;
  readonly isRecurring: boolean;
  readonly startDay: number | null;
  readonly endDay: number | null;
  readonly laborCostType: string | null;
  readonly laborNorm: number | null;
  readonly materials: readonly ProcessMaterialDto[] | null;
}

export interface ProcessStepDto {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly tasks: readonly ProcessTaskDto[];
}

export interface ProcessStageDto {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly days: number;
  readonly steps: readonly ProcessStepDto[];
}

export interface ProcessProvinceDto {
  readonly code: string;
  readonly name: string;
}

export interface ProductionProcessDto {
  readonly id: string;
  readonly name: string;
  readonly field: string;
  /** `DRAFT` · `ACTIVE` · `INACTIVE`. */
  readonly status: string;
  readonly publishedVersionNo: number;
  readonly hasUnpublishedChanges: boolean;
  /** Chỉ khác `null` ở bản chụp một phiên bản (§9). */
  readonly versionNo: number | null;
  readonly cropSpeciesId: string;
  readonly cropSpeciesCode: string | null;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropVarietyId: string | null;
  readonly cropVarietyCode: string | null;
  readonly cropVarietyName: string | null;
  readonly cropVarietyIsActive: boolean | null;
  readonly standard: string;
  readonly provinces: readonly ProcessProvinceDto[];
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly baseUnit: string;
  readonly structureLevels: number;
  readonly totalDays: number;
  readonly requireTaskApproval: boolean;
  readonly description: string | null;
  readonly stageCount: number;
  readonly stepCount: number;
  readonly taskCount: number;
  readonly stages: readonly ProcessStageDto[] | null;
  readonly steps: readonly ProcessStepDto[] | null;
  readonly tasks: readonly ProcessTaskDto[] | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

/** Một dòng vật tư của thân ghi (§4): chỉ nhóm, id, định mức. */
export interface ProcessMaterialPayload {
  readonly materialGroup: string;
  readonly materialId: string;
  readonly norm: number | null;
}

export interface ProcessTaskPayload {
  readonly id?: string;
  readonly name: string;
  readonly instruction: string | null;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly needsApproval: boolean;
  readonly isRecurring: boolean;
  readonly startDay: number | null;
  readonly endDay: number | null;
  readonly laborCostType: string | null;
  readonly laborNorm: number | null;
  readonly materials: readonly ProcessMaterialPayload[];
}

export interface ProcessStepPayload {
  readonly id?: string;
  readonly name: string;
  readonly tasks: readonly ProcessTaskPayload[];
}

export interface ProcessStagePayload {
  readonly id?: string;
  readonly name: string;
  readonly steps: readonly ProcessStepPayload[];
}

/** Thân `POST` (Lưu nháp) và `PUT` (cộng `version`) — card §4, §5. Đúng MỘT trong ba mảng cấu trúc khác `null`. */
export interface ProductionProcessPayload {
  readonly name: string;
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropVarietyId: string | null;
  readonly standard: string;
  readonly provinceCodes: readonly string[];
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly structureLevels: number;
  readonly requireTaskApproval: boolean;
  readonly description: string | null;
  readonly stages: readonly ProcessStagePayload[] | null;
  readonly steps: readonly ProcessStepPayload[] | null;
  readonly tasks: readonly ProcessTaskPayload[] | null;
  readonly version?: string;
}

/** Một dòng lịch sử phiên bản (§8). */
export interface ProcessVersionDto {
  readonly versionNo: number;
  readonly publishedAt: string | null;
  readonly publishedBy: string | null;
  readonly totalDays: number;
  readonly stageCount: number;
  readonly stepCount: number;
  readonly taskCount: number;
}

/** Một mẫu của thư viện (§12); §13 thêm cây `stages`/`steps`/`tasks`. */
export interface ProcessLibraryDto {
  readonly key: string;
  readonly name: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesLibraryKey: string;
  readonly standard: string;
  readonly structureLevels: number;
  readonly totalDays: number;
  readonly stageCount: number;
  readonly stepCount: number;
  readonly taskCount: number;
  readonly description: string | null;
  readonly stages?: readonly ProcessStageDto[] | null;
  readonly steps?: readonly ProcessStepDto[] | null;
  readonly tasks?: readonly ProcessTaskDto[] | null;
}
