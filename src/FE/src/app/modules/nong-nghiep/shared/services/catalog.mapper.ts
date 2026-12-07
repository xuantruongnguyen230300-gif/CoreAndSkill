import type { CatalogRecordDto, CatalogSourceDto } from '../models/catalog.dto';
import type { CatalogRecord, CatalogSource, CatalogStatus } from '../models/catalog.model';

/** `ENTERPRISE` → `enterprise`, `INHERITED` → `inherited`: model dùng giá trị chữ thường cho khoá dịch và tông. */
export function mapCatalogSource(dto: CatalogSourceDto): CatalogSource {
  return dto === 'INHERITED' ? 'inherited' : 'enterprise';
}

/** `isActive` của dây → trạng thái của model. */
export function mapCatalogStatus(isActive: boolean): CatalogStatus {
  return isActive ? 'active' : 'inactive';
}

/** Phần chung của một dòng; màn của tài nguyên trải `...mapCatalogRecord(dto)` rồi thêm cột riêng. */
export function mapCatalogRecord(dto: CatalogRecordDto): CatalogRecord {
  return {
    id: dto.id,
    code: dto.code,
    name: dto.name,
    source: mapCatalogSource(dto.source),
    status: mapCatalogStatus(dto.isActive),
    libraryKey: dto.libraryKey,
    createdAt: dto.createdAt,
    createdBy: dto.createdBy,
    updatedAt: dto.updatedAt,
    updatedBy: dto.updatedBy,
    version: dto.version,
  };
}
