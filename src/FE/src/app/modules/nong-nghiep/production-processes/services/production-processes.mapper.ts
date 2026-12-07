import type {
  ProcessLibraryDto,
  ProcessMaterialDto,
  ProcessMaterialPayload,
  ProcessStageDto,
  ProcessStepDto,
  ProcessTaskDto,
  ProcessTaskPayload,
  ProcessVersionDto,
  ProductionProcessDto,
  ProductionProcessPayload,
} from '../models/production-process.dto';
import {
  EMPTY_TASK,
  type ProcessLibraryItem,
  type ProcessMaterial,
  type ProcessNode,
  type ProcessStatus,
  type ProcessTree,
  type ProcessVersion,
  type ProductionProcess,
  type StructureLevels,
  nextKey,
} from '../models/production-process.model';

const STATUS: Readonly<Record<string, ProcessStatus>> = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  INACTIVE: 'stopped',
};

/** Số cấp ngoài miền 1–3 (máy chủ trả sai) được kéo về 3: cấu trúc đầy đủ là cách hiện nhiều nhất. */
function levelsOf(raw: number): StructureLevels {
  return raw === 1 || raw === 2 ? raw : 3;
}

function mapMaterial(dto: ProcessMaterialDto): ProcessMaterial {
  return {
    materialGroup: dto.materialGroup,
    materialId: dto.materialId,
    name: dto.materialName,
    unit: dto.unit,
    norm: dto.norm,
    active: dto.materialIsActive,
  };
}

function mapTaskNode(dto: ProcessTaskDto): ProcessNode {
  return {
    key: nextKey(),
    id: dto.id,
    kind: 'task',
    name: dto.name,
    days: null,
    children: [],
    task: {
      ...EMPTY_TASK,
      instruction: dto.instruction ?? '',
      isRequired: dto.isRequired,
      needsTechnicalCheck: dto.needsTechnicalCheck,
      needsApproval: dto.needsApproval,
      isRecurring: dto.isRecurring,
      startDay: dto.startDay,
      endDay: dto.endDay,
      laborCostType: dto.laborCostType ?? '',
      laborNorm: dto.laborNorm,
      materials: (dto.materials ?? []).map(mapMaterial),
    },
  };
}

function mapStepNode(dto: ProcessStepDto): ProcessNode {
  return {
    key: nextKey(),
    id: dto.id,
    kind: 'phase',
    name: dto.name,
    days: null,
    children: dto.tasks.map(mapTaskNode),
    task: null,
  };
}

function mapStageNode(dto: ProcessStageDto): ProcessNode {
  return {
    key: nextKey(),
    id: dto.id,
    kind: 'stage',
    name: dto.name,
    days: dto.days,
    children: dto.steps.map(mapStepNode),
    task: null,
  };
}

/** Đúng MỘT trong ba mảng của dây khác `null` theo `structureLevels` (card §1). */
export function mapTree(
  levels: StructureLevels,
  dto: {
    readonly stages?: readonly ProcessStageDto[] | null;
    readonly steps?: readonly ProcessStepDto[] | null;
    readonly tasks?: readonly ProcessTaskDto[] | null;
  },
): ProcessTree | null {
  if (levels === 3) return dto.stages ? { levels, roots: dto.stages.map(mapStageNode) } : null;
  if (levels === 2) return dto.steps ? { levels, roots: dto.steps.map(mapStepNode) } : null;
  return dto.tasks ? { levels, roots: dto.tasks.map(mapTaskNode) } : null;
}

export function mapProductionProcess(dto: ProductionProcessDto): ProductionProcess {
  const levels = levelsOf(dto.structureLevels);
  return {
    id: dto.id,
    name: dto.name,
    field: dto.field.toLowerCase(),
    status: STATUS[dto.status] ?? 'draft',
    publishedVersionNo: dto.publishedVersionNo,
    hasUnpublishedChanges: dto.hasUnpublishedChanges,
    versionNo: dto.versionNo,
    cropSpeciesId: dto.cropSpeciesId,
    cropSpeciesName: dto.cropSpeciesName,
    cropSpeciesIsActive: dto.cropSpeciesIsActive,
    cropVarietyId: dto.cropVarietyId,
    cropVarietyName: dto.cropVarietyName,
    cropVarietyIsActive: dto.cropVarietyIsActive,
    standard: dto.standard,
    provinces: dto.provinces.map((p) => ({ code: p.code, name: p.name })),
    expectedYield: dto.expectedYield,
    yieldUnit: dto.yieldUnit,
    baseUnit: dto.baseUnit,
    structureLevels: levels,
    totalDays: dto.totalDays,
    requireTaskApproval: dto.requireTaskApproval,
    description: dto.description,
    stageCount: dto.stageCount,
    stepCount: dto.stepCount,
    taskCount: dto.taskCount,
    tree: mapTree(levels, dto),
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
  };
}

export function mapProcessVersion(dto: ProcessVersionDto): ProcessVersion {
  return {
    versionNo: dto.versionNo,
    publishedAt: dto.publishedAt,
    publishedBy: dto.publishedBy,
    totalDays: dto.totalDays,
    taskCount: dto.taskCount,
  };
}

export function mapLibraryItem(dto: ProcessLibraryDto): ProcessLibraryItem {
  const levels = levelsOf(dto.structureLevels);
  return {
    key: dto.key,
    name: dto.name,
    cropSpeciesName: dto.cropSpeciesName,
    standard: dto.standard,
    structureLevels: levels,
    totalDays: dto.totalDays,
    taskCount: dto.taskCount,
    description: dto.description,
    tree: mapTree(levels, dto),
  };
}

// ---- Ghi: form → thân request (card §4, §5) ----

/** Chữ cắt khoảng trắng hai đầu; trống thành `null` (ô tuỳ chọn). */
function textOrNull(value: string): string | null {
  const t = value.trim();
  return t === '' ? null : t;
}

function materialPayload(m: ProcessMaterial): ProcessMaterialPayload {
  return { materialGroup: m.materialGroup, materialId: m.materialId, norm: m.norm };
}

function taskPayload(node: ProcessNode): ProcessTaskPayload {
  const t = node.task ?? EMPTY_TASK;
  return {
    ...(node.id === null ? {} : { id: node.id }),
    name: node.name.trim(),
    instruction: textOrNull(t.instruction),
    isRequired: t.isRequired,
    needsTechnicalCheck: t.needsTechnicalCheck,
    needsApproval: t.needsApproval,
    isRecurring: t.isRecurring,
    startDay: t.startDay,
    endDay: t.endDay,
    laborCostType: textOrNull(t.laborCostType),
    laborNorm: t.laborNorm,
    materials: t.materials.map(materialPayload),
  };
}

function stepPayload(node: ProcessNode): ProductionProcessPayloadStep {
  return {
    ...(node.id === null ? {} : { id: node.id }),
    name: node.name.trim(),
    tasks: node.children.map(taskPayload),
  };
}

type ProductionProcessPayloadStep = NonNullable<ProductionProcessPayload['steps']>[number];
type ProductionProcessPayloadStage = NonNullable<ProductionProcessPayload['stages']>[number];

function stagePayload(node: ProcessNode): ProductionProcessPayloadStage {
  return {
    ...(node.id === null ? {} : { id: node.id }),
    name: node.name.trim(),
    steps: node.children.map(stepPayload),
  };
}

/** Giá trị của bốn nhóm ô cơ bản; do store dựng từ form. */
export interface ProcessFormValue {
  readonly name: string;
  readonly field: string;
  readonly cropSpeciesId: string;
  readonly cropVarietyId: string | null;
  readonly standard: string;
  readonly provinceCodes: readonly string[];
  readonly expectedYield: number | null;
  readonly yieldUnit: string | null;
  readonly requireTaskApproval: boolean;
  readonly description: string;
}

/**
 * Thân Lưu nháp (`POST`) hay Sửa (`PUT` kèm `version`): đúng MỘT trong `stages`/`steps`/`tasks` khác `null` theo số cấp; nút đã
 * có `id` thì gửi lại để máy chủ giữ dòng đó. Bản nháp được rỗng, được để trống tên và ngày (card §4).
 */
export function toProcessPayload(
  v: ProcessFormValue,
  tree: ProcessTree,
  version?: string,
): ProductionProcessPayload {
  return {
    name: v.name.trim(),
    field: v.field,
    cropSpeciesId: v.cropSpeciesId,
    cropVarietyId: v.cropVarietyId,
    standard: v.standard,
    provinceCodes: v.provinceCodes,
    expectedYield: v.expectedYield,
    yieldUnit: v.expectedYield === null ? null : v.yieldUnit,
    structureLevels: tree.levels,
    requireTaskApproval: v.requireTaskApproval,
    description: textOrNull(v.description),
    stages: tree.levels === 3 ? tree.roots.map(stagePayload) : null,
    steps: tree.levels === 2 ? tree.roots.map(stepPayload) : null,
    tasks: tree.levels === 1 ? tree.roots.map(taskPayload) : null,
    ...(version === undefined ? {} : { version }),
  };
}
