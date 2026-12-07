import type { WarehouseConfigDto } from '../../shared/stock/models/stock.dto';
import {
  type DocNumberingItem,
  type LockedSwitch,
  WAREHOUSE_DOC_TYPES,
  type WarehouseConfig,
  type WarehouseDocType,
  formatCodePreview,
} from '../models/warehouse-config.model';

const LOCKED: readonly string[] = ['trackByLot', 'trackBySeason', 'companyWarehouseType'];

export function mapWarehouseConfig(dto: WarehouseConfigDto): WarehouseConfig {
  const n = dto.numbering;
  const period: 'MONTH' | 'YEAR' = n.resetPeriod === 'YEAR' ? 'YEAR' : 'MONTH';
  const yearFormat: 'yyyy' | 'yy' = n.yearFormat === 'yy' ? 'yy' : 'yyyy';
  const items: DocNumberingItem[] = WAREHOUSE_DOC_TYPES.map((docType) => {
    const own = n.items.find((i) => i.docType === docType);
    return {
      docType,
      displayName: own?.displayName ?? '',
      prefix: own?.prefix ?? '',
      preview:
        own?.preview ??
        formatCodePreview({
          prefix: own?.prefix ?? '',
          separator: n.separator,
          digits: n.digits,
          resetEnabled: n.resetEnabled,
          resetPeriod: period,
          cycleSeparator: n.cycleSeparator ?? '',
          yearFormat,
        }),
    };
  });
  return {
    companyWarehouseType: dto.companyWarehouseType === 'VIRTUAL' ? 'VIRTUAL' : 'PHYSICAL',
    warehouseCodeMode: dto.warehouseCodeMode === 'MANUAL' ? 'MANUAL' : 'AUTO',
    warehouseCodePrefix: dto.warehouseCodePrefix ?? '',
    warehouseCodeSeparator: dto.warehouseCodeSeparator,
    warehouseCodeDigits: dto.warehouseCodeDigits,
    warehouseCodeMaxLength: dto.warehouseCodeMaxLength,
    fiscalYearStartMonth: dto.fiscalYearStartMonth,
    fiscalYearStartDay: dto.fiscalYearStartDay,
    allowNegativeStock: dto.allowNegativeStock,
    trackByLot: dto.trackByLot,
    allowNegativeByLot: dto.allowNegativeByLot,
    trackExpiry: dto.trackExpiry,
    expiryWarningDays: dto.expiryWarningDays,
    trackBySeason: dto.trackBySeason,
    allowNegativeBySeason: dto.allowNegativeBySeason,
    numbering: {
      resetEnabled: n.resetEnabled,
      resetPeriod: period,
      cycleSeparator: n.cycleSeparator ?? '',
      yearFormat,
      separator: n.separator,
      digits: n.digits,
      maxLength: n.maxLength,
      items,
    },
    lockedSwitches: dto.lockedSwitches.filter((s): s is LockedSwitch => LOCKED.includes(s)),
    version: dto.version,
    isDefault: dto.version === '0',
  };
}

/** Giá trị form → thân `PUT` (card §3): chỉ các field ghi được; `items[]` chỉ `{ docType, prefix, displayName }`. */
export interface WarehouseConfigFormValue {
  readonly companyWarehouseType: string;
  readonly warehouseCodeMode: string;
  readonly warehouseCodePrefix: string;
  readonly warehouseCodeSeparator: string;
  readonly warehouseCodeDigits: string;
  readonly warehouseCodeMaxLength: string;
  readonly fiscalYearStartMonth: string;
  readonly fiscalYearStartDay: string;
  readonly allowNegativeStock: boolean;
  readonly trackByLot: boolean;
  readonly allowNegativeByLot: boolean;
  readonly trackExpiry: boolean;
  readonly expiryWarningDays: string;
  readonly trackBySeason: boolean;
  readonly allowNegativeBySeason: boolean;
  readonly resetEnabled: boolean;
  readonly resetPeriod: string;
  readonly cycleSeparator: string;
  readonly yearFormat: string;
  readonly separator: string;
  readonly digits: string;
  readonly maxLength: string;
  readonly prefixes: Readonly<Record<WarehouseDocType, string>>;
}

export function toWarehouseConfigPayload(
  v: WarehouseConfigFormValue,
  names: Readonly<Record<WarehouseDocType, string>>,
  version: string,
): Record<string, unknown> {
  const auto = v.warehouseCodeMode === 'AUTO';
  return {
    companyWarehouseType: v.companyWarehouseType,
    warehouseCodeMode: v.warehouseCodeMode,
    warehouseCodePrefix: auto ? v.warehouseCodePrefix.trim() : null,
    warehouseCodeSeparator: v.warehouseCodeSeparator,
    warehouseCodeDigits: Number(v.warehouseCodeDigits),
    warehouseCodeMaxLength: Number(v.warehouseCodeMaxLength),
    fiscalYearStartMonth: Number(v.fiscalYearStartMonth),
    fiscalYearStartDay: Number(v.fiscalYearStartDay),
    allowNegativeStock: v.allowNegativeStock,
    trackByLot: v.trackByLot,
    allowNegativeByLot: v.allowNegativeByLot,
    trackExpiry: v.trackExpiry,
    expiryWarningDays: v.trackExpiry ? Number(v.expiryWarningDays) : null,
    trackBySeason: v.trackBySeason,
    allowNegativeBySeason: v.allowNegativeBySeason,
    numbering: {
      resetEnabled: v.resetEnabled,
      resetPeriod: v.resetEnabled ? v.resetPeriod : null,
      cycleSeparator: v.resetEnabled ? v.cycleSeparator : null,
      yearFormat: v.resetEnabled ? v.yearFormat : null,
      separator: v.separator,
      digits: Number(v.digits),
      maxLength: Number(v.maxLength),
      items: WAREHOUSE_DOC_TYPES.map((docType) => ({
        docType,
        prefix: v.prefixes[docType].trim(),
        displayName: names[docType] === '' ? null : names[docType],
      })),
    },
    version,
  };
}
