import type { DiseaseDiaryDto, DiseaseDiaryPayload } from '../models/disease-diary.dto';
import type { DiseaseDiary, RequisitionStatus } from '../models/disease-diary.model';

const REQUISITION: Readonly<Record<string, RequisitionStatus>> = {
  NONE: 'none',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export function mapDiseaseDiary(dto: DiseaseDiaryDto): DiseaseDiary {
  return {
    id: dto.id,
    seasonId: dto.seasonId,
    seasonName: dto.seasonName,
    householdId: dto.householdId,
    householdName: dto.householdName,
    plotId: dto.plotId,
    plotName: dto.plotName,
    diseaseId: dto.diseaseId,
    diseaseName: dto.diseaseName,
    recordedDate: dto.recordedDate,
    description: dto.description,
    requisitionStatus: REQUISITION[dto.requisitionStatus] ?? 'none',
    requisitionRequestedBy: dto.requisitionRequestedBy,
    requisitionRequestedAt: dto.requisitionRequestedAt,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    regulation: dto.regulation
      ? {
          id: dto.regulation.id,
          name: dto.regulation.name,
          description: dto.regulation.description,
        }
      : null,
  };
}

/** Giá trị form đã đọc xong, sẵn để dựng thân lệnh Ghi nhật ký. */
export interface DiaryFormValue {
  readonly seasonId: string;
  readonly householdId: string;
  readonly plotId: string;
  readonly diseaseId: string;
  readonly recordedDate: string;
  readonly description: string;
}

export function toDiaryPayload(v: DiaryFormValue): DiseaseDiaryPayload {
  const description = v.description.trim();
  return {
    seasonId: v.seasonId,
    householdId: v.householdId,
    plotId: v.plotId,
    diseaseId: v.diseaseId,
    recordedDate: v.recordedDate,
    description: description === '' ? null : description,
  };
}
