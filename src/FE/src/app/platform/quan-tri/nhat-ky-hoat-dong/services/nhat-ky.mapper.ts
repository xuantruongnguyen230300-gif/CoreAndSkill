import type { ChiTietNhatKyDto, NhatKyHoatDongDto } from '../models/nhat-ky.dto';
import type { ChiTietNhatKy, NhatKyHoatDong } from '../models/nhat-ky.model';

/** Tên trường DTO theo contracts/audit-logs.md §1; ngày thành `Date` (fe-api-client.md §4.2). */
export function mapNhatKy(dto: NhatKyHoatDongDto): NhatKyHoatDong {
  return {
    id: dto.id,
    occurredAt: new Date(dto.occurredAt),
    actorDisplay: dto.actorDisplay,
    isCrossTenant: dto.isCrossTenant,
    actionCode: dto.actionCode,
    targetType: dto.targetType,
    targetId: dto.targetId,
    targetDisplay: dto.targetDisplay,
  };
}

/** contracts/audit-logs.md §2. `beforeValue`, `afterValue` đi nguyên — không che, không đổi (ADR-0161 quyết định 5). */
export function mapChiTietNhatKy(dto: ChiTietNhatKyDto): ChiTietNhatKy {
  return {
    ...mapNhatKy(dto),
    beforeValue: dto.beforeValue ?? null,
    afterValue: dto.afterValue ?? null,
    ipAddress: dto.ipAddress,
    traceId: dto.traceId,
  };
}
