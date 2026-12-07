import type { CatalogRecord } from '../../shared/models/catalog.model';

/** Model màn hình của doanh nghiệp vật tư đầu vào — spec màn 46, mục *Danh sách doanh nghiệp vật tư đầu vào*. */
export interface InputSupplier extends CatalogRecord {
  readonly address: string | null;
  readonly phone: string | null;
  /** Mã số thuế: chữ tự do, không kiểm số học (DNV-BR-01). */
  readonly taxCode: string | null;
}

/** Trần độ dài theo card `input-suppliers.md` §3 và `catalog.md` §3. */
export const INPUT_SUPPLIER_MAX = {
  code: 50,
  name: 200,
  address: 300,
  phone: 20,
  taxCode: 20,
} as const;
