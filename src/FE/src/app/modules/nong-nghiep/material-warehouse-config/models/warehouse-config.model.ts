/** Bốn loại phiếu có mã tự sinh (card `material-warehouse-config.md` §0, `VTCH-BR-05`), đúng thứ tự trên dây. */
export const WAREHOUSE_DOC_TYPES = ['RECEIPT', 'ISSUE', 'TRANSFER', 'STOCKTAKE'] as const;
export type WarehouseDocType = (typeof WAREHOUSE_DOC_TYPES)[number];

/** Khoá dịch tên loại phiếu: `nongNghiep.materialWarehouseConfig.docType.<khoá>`. */
export const WAREHOUSE_DOC_TYPE_KEY: Readonly<Record<WarehouseDocType, string>> = {
  RECEIPT: 'receipt',
  ISSUE: 'issue',
  TRANSFER: 'transfer',
  STOCKTAKE: 'stocktake',
};

/** Bốn dấu phân cách (rỗng = không dùng) và khoá dịch nhãn. */
export const SEPARATOR_OPTIONS = [
  { value: '-', key: 'dash' },
  { value: '/', key: 'slash' },
  { value: '.', key: 'dot' },
  { value: '', key: 'none' },
] as const;

/** Tên công tắc bị khoá khi đã có chứng từ ghi sổ (card §0). */
export type LockedSwitch = 'trackByLot' | 'trackBySeason' | 'companyWarehouseType';

/** Một dòng mã phiếu của khối bốn loại phiếu. */
export interface DocNumberingItem {
  readonly docType: WarehouseDocType;
  readonly displayName: string;
  readonly prefix: string;
  readonly preview: string;
}

/** Khuôn mã phiếu dùng chung cho cả bốn loại (card §1.1). */
export interface WarehouseNumbering {
  readonly resetEnabled: boolean;
  readonly resetPeriod: 'MONTH' | 'YEAR';
  readonly cycleSeparator: string;
  readonly yearFormat: 'yyyy' | 'yy';
  readonly separator: string;
  readonly digits: number;
  readonly maxLength: number;
  readonly items: readonly DocNumberingItem[];
}

/** Cấu hình kho vật tư — model màn hình (card `material-warehouse-config.md` §1). */
export interface WarehouseConfig {
  readonly companyWarehouseType: 'PHYSICAL' | 'VIRTUAL';
  readonly warehouseCodeMode: 'AUTO' | 'MANUAL';
  readonly warehouseCodePrefix: string;
  readonly warehouseCodeSeparator: string;
  readonly warehouseCodeDigits: number;
  readonly warehouseCodeMaxLength: number;
  readonly fiscalYearStartMonth: number;
  readonly fiscalYearStartDay: number;
  readonly allowNegativeStock: boolean;
  readonly trackByLot: boolean;
  readonly allowNegativeByLot: boolean;
  readonly trackExpiry: boolean;
  readonly expiryWarningDays: number | null;
  readonly trackBySeason: boolean;
  readonly allowNegativeBySeason: boolean;
  readonly numbering: WarehouseNumbering;
  readonly lockedSwitches: readonly LockedSwitch[];
  readonly version: string;
  /** Đơn vị chưa từng lưu: máy chủ trả mặc định với `version = "0"` (`KHO-BR-18`). */
  readonly isDefault: boolean;
}

/** Trần và khoảng của các ô số (card §1). */
export const WAREHOUSE_CONFIG_LIMITS = {
  prefix: 10,
  digitsMin: 1,
  digitsMax: 10,
  maxLengthMin: 5,
  maxLengthMax: 50,
} as const;

/** Khuôn của một mã in ra — các tham số của hàm xem trước. */
export interface CodePattern {
  readonly prefix: string;
  readonly separator: string;
  readonly digits: number;
  readonly resetEnabled: boolean;
  readonly resetPeriod: 'MONTH' | 'YEAR';
  readonly cycleSeparator: string;
  readonly yearFormat: 'yyyy' | 'yy';
}

/**
 * Mã mẫu với số thứ tự 1 ở kỳ hiện tại (spec màn 62, *Xem trước*; card §4, ADR-0180 quyết định 4.3): các đoạn [tiền tố, kỳ khi
 * reset, số thứ tự đệm 0 tới `digits`] nối bằng dấu phân cách; kỳ = `MM` + dấu phân cách chu kỳ + năm khi reset tháng, chỉ năm khi reset
 * năm. Hàm thuần: không đọc bộ đếm, không tiêu số. Chỉ là MẪU — số cấp thật do máy chủ lúc Lưu phiếu.
 */
export function formatCodePreview(p: CodePattern, now: Date = new Date()): string {
  const year = String(now.getFullYear());
  const yy = p.yearFormat === 'yy' ? year.slice(-2) : year;
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const parts: string[] = [p.prefix];
  if (p.resetEnabled) {
    parts.push(p.resetPeriod === 'MONTH' ? `${month}${p.cycleSeparator}${yy}` : yy);
  }
  parts.push('1'.padStart(p.digits, '0'));
  return parts.join(p.separator);
}
