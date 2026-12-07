import type { CatalogScreenDef } from '../models/catalog-screen.model';

/** Khoá dịch riêng của một màn: `nongNghiep.<tn>.<đường dẫn>` (spec màn 44, *Tên không gian dịch*). */
export function catalogKey(screen: Pick<CatalogScreenDef, 'i18n'>, path: string): string {
  return `nongNghiep.${screen.i18n}.${path}`;
}
