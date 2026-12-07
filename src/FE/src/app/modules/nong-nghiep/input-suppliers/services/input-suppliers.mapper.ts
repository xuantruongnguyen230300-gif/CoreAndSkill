import { mapCatalogRecord } from '../../shared/services/catalog.mapper';
import type { InputSupplierDto } from '../models/input-supplier.dto';
import type { InputSupplier } from '../models/input-supplier.model';

/** Tên trường theo card Doanh nghiệp vật tư đầu vào. */
export function mapInputSupplier(dto: InputSupplierDto): InputSupplier {
  return {
    ...mapCatalogRecord(dto),
    address: dto.address,
    phone: dto.phone,
    taxCode: dto.taxCode,
  };
}
