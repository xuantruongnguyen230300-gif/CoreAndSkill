import type { CatalogRecordDto } from '../../shared/models/catalog.dto';

/**
 * Hình dạng trên dây của doanh nghiệp vật tư đầu vào — card `input-suppliers.md` §1. `source`, `libraryKey` vẫn có mặt cho
 * đồng dạng nhưng màn không hiện (mọi bản là `ENTERPRISE`). Chỉ `services/` được import tệp này (luật F10).
 */
export interface InputSupplierDto extends CatalogRecordDto {
  readonly address: string | null;
  readonly phone: string | null;
  readonly taxCode: string | null;
}
