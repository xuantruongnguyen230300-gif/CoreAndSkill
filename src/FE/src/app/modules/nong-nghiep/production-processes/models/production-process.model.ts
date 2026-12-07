/**
 * Model màn hình của quy trình sản xuất — spec màn 53, card `production-processes.md`. Một quy trình có MỘT bản đang soạn
 * (nội dung form đọc và sửa) và 0..n phiên bản đã xuất bản (bản chụp không đổi).
 */

/** `DRAFT` → `draft`, `ACTIVE` → `active`, `INACTIVE` → `stopped` (Dừng hoạt động) — khoá dịch `…status.<giá-trị>`. */
export type ProcessStatus = 'draft' | 'active' | 'stopped';

/** Số cấp của cấu trúc: 1 danh sách công việc · 2 công đoạn → công việc · 3 giai đoạn → công đoạn → công việc. */
export type StructureLevels = 1 | 2 | 3;

/** Loại nút của cây. Ở 2 cấp, công đoạn là tầng trên cùng; ở 1 cấp chỉ có công việc. */
export type NodeKind = 'stage' | 'phase' | 'task';

/** Một dòng vật tư của công việc mẫu. `norm` là định mức trên một đơn vị cơ sở (`null` — chưa nhập). */
export interface ProcessMaterial {
  readonly materialGroup: string;
  readonly materialId: string;
  readonly name: string;
  readonly unit: string | null;
  readonly norm: number | null;
  /** `false` — vật tư đã Ngừng hoạt động nhưng dòng cũ vẫn giữ (card §4). */
  readonly active: boolean;
}

/** Nội dung riêng của nút công việc. Ngày là "ngày thứ N" tương đối so với ngày bắt đầu mùa vụ. */
export interface ProcessTask {
  readonly instruction: string;
  readonly isRequired: boolean;
  readonly needsTechnicalCheck: boolean;
  readonly needsApproval: boolean;
  readonly isRecurring: boolean;
  readonly startDay: number | null;
  readonly endDay: number | null;
  readonly laborCostType: string;
  readonly laborNorm: number | null;
  readonly materials: readonly ProcessMaterial[];
}

/**
 * Một nút của cây ở dạng ĐỒNG NHẤT (giai đoạn, công đoạn, công việc cùng hình) để thêm, xoá, đổi chỗ chạy một hàm cho cả ba
 * loại. `key` do client sinh để `track`; `id` do máy chủ sinh (`null` — nút mới). `days` chỉ giai đoạn có (máy chủ tính, `null`
 * tới khi lưu — P2-Q19). `task` chỉ nút công việc có.
 */
export interface ProcessNode {
  readonly key: string;
  readonly id: string | null;
  readonly kind: NodeKind;
  readonly name: string;
  readonly days: number | null;
  readonly children: readonly ProcessNode[];
  readonly task: ProcessTask | null;
}

/** Cây của quy trình: `roots` mang loại nút của tầng trên cùng theo `levels`. */
export interface ProcessTree {
  readonly levels: StructureLevels;
  readonly roots: readonly ProcessNode[];
}

export interface ProcessProvince {
  readonly code: string;
  readonly name: string;
}

export interface ProductionProcess {
  readonly id: string;
  readonly name: string;
  /** Lĩnh vực viết thường (`crop`) để ghép khoá dịch `nongNghiep.chung.linhVuc.<giá-trị>`. */
  readonly field: string;
  readonly status: ProcessStatus;
  readonly publishedVersionNo: number;
  readonly hasUnpublishedChanges: boolean;
  /** Số phiên bản đang xem ở trang chỉ đọc của một phiên bản; `null` là bản đang soạn. */
  readonly versionNo: number | null;
  readonly cropSpeciesId: string;
  readonly cropSpeciesName: string;
  readonly cropSpeciesIsActive: boolean;
  readonly cropVarietyId: string | null;
  readonly cropVarietyName: string | null;
  readonly cropVarietyIsActive: boolean | null;
  readonly standard: string;
  readonly provinces: readonly ProcessProvince[];
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly baseUnit: string;
  readonly structureLevels: StructureLevels;
  readonly totalDays: number;
  readonly requireTaskApproval: boolean;
  readonly description: string | null;
  readonly stageCount: number;
  readonly stepCount: number;
  readonly taskCount: number;
  /** Chỉ chi tiết có; danh sách để `null`. */
  readonly tree: ProcessTree | null;
  readonly createdAt: string | null;
  readonly createdBy: string | null;
  readonly updatedAt: string | null;
  readonly updatedBy: string | null;
  readonly version: string;
}

export interface ProcessVersion {
  readonly versionNo: number;
  readonly publishedAt: string | null;
  readonly publishedBy: string | null;
  readonly totalDays: number;
  readonly taskCount: number;
}

/** Một mẫu của thư viện quy trình mẫu; `tree` chỉ có khi đã đọc một mẫu (card §13). */
export interface ProcessLibraryItem {
  readonly key: string;
  readonly name: string;
  readonly cropSpeciesName: string;
  readonly standard: string;
  readonly structureLevels: StructureLevels;
  readonly totalDays: number;
  readonly taskCount: number;
  readonly description: string | null;
  readonly tree: ProcessTree | null;
}

/** Trần độ dài khởi điểm theo card §4 (máy chủ phán quyết cuối). */
export const PROCESS_MAX = {
  name: 200,
  description: 1000,
  instruction: 1000,
  laborCostType: 100,
  taskName: 200,
  dayMax: 3650,
} as const;

/** Giới hạn cây trong MỘT quy trình (card §4, `MAX_ITEMS`); 50 vật tư trong một công việc. */
export const TREE_LIMITS = { stages: 50, phases: 200, tasks: 500, materials: 50 } as const;

/** Mã lỗi riêng của quy trình (card §3–§14); câu ở `loi.<mã>`. */
export const PROCESS_ERROR = {
  notFound: 'NONGNGHIEP.PRODUCTION_PROCESS.NOT_FOUND',
  versionNotFound: 'NONGNGHIEP.PRODUCTION_PROCESS.VERSION_NOT_FOUND',
  inUse: 'NONGNGHIEP.PRODUCTION_PROCESS.IN_USE',
  nameTaken: 'NONGNGHIEP.PRODUCTION_PROCESS.NAME_TAKEN',
  notActive: 'NONGNGHIEP.PRODUCTION_PROCESS.NOT_ACTIVE',
  nothingToPublish: 'NONGNGHIEP.PRODUCTION_PROCESS.NOTHING_TO_PUBLISH',
  noTasks: 'NONGNGHIEP.PRODUCTION_PROCESS.NO_TASKS',
  emptyBranch: 'NONGNGHIEP.PRODUCTION_PROCESS.EMPTY_BRANCH',
  nodeNameRequired: 'NONGNGHIEP.PRODUCTION_PROCESS.NODE_NAME_REQUIRED',
  taskDaysRequired: 'NONGNGHIEP.PRODUCTION_PROCESS.TASK_DAYS_REQUIRED',
  sampleNotFound: 'NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_NOT_FOUND',
  sampleSpeciesMissing: 'NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_MISSING',
  sampleSpeciesInactive: 'NONGNGHIEP.PRODUCTION_PROCESS.SAMPLE_SPECIES_INACTIVE',
} as const;

let sequence = 0;
/** Khoá `track` của nút do client sinh: ổn định suốt đời nút, không phụ thuộc vị trí. */
export function nextKey(): string {
  sequence += 1;
  return `n${sequence}`;
}

/** Nội dung công việc trống: ba cờ tắt, chưa ngày, chưa vật tư. */
export const EMPTY_TASK: ProcessTask = {
  instruction: '',
  isRequired: false,
  needsTechnicalCheck: false,
  needsApproval: false,
  isRecurring: false,
  startDay: null,
  endDay: null,
  laborCostType: '',
  laborNorm: null,
  materials: [],
};
