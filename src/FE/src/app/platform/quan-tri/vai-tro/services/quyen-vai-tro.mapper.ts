import type { QuyenVaiTroDto } from '../models/quyen-vai-tro.dto';
import type { QuyenVaiTro } from '../models/quyen-vai-tro.model';

/** Tên trường theo contracts/permissions.md §4 — không đổi tên ở đây (fe-api-client.md §4.2). */
export function mapQuyenVaiTro(dto: QuyenVaiTroDto): QuyenVaiTro {
  return {
    roleId: dto.roleId,
    version: dto.version,
    screens: dto.screens.map((s) => ({
      resourceKey: s.resourceKey,
      nameKey: s.nameKey,
      moduleKey: s.moduleKey,
      displayOrder: s.displayOrder,
      actions: s.actions.map((a) => ({ ...a })),
    })),
  };
}
