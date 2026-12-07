import type {
  DocNumberingItem,
  WarehouseNumbering,
} from '../../material-warehouse-config/models/warehouse-config.model';

/** Tên công tắc bị khoá khi đã có dữ liệu (card `produce-warehouse-config.md` §0): thêm công tắc phân loại; `useGroupWarehouse` chỉ khi đang bị khoá TẮT. */
export type ProduceLockedSwitch =
  | 'trackByLot'
  | 'trackBySeason'
  | 'trackByGrade'
  | 'companyWarehouseType'
  | 'useGroupWarehouse';

/** Số chữ số của mã kho và mã phiếu chỉ nhận ba giá trị (`NSCH-AC-02.2`). */
export const PRODUCE_DIGIT_OPTIONS = ['3', '4', '5'] as const;

/** Khuôn mã phiếu của nông sản: không "độ dài tối đa" (luôn 50, không ghi được). */
export type ProduceNumbering = Omit<WarehouseNumbering, 'maxLength' | 'items'> & {
  readonly items: readonly DocNumberingItem[];
};

/** Cấu hình kho nông sản — model màn hình (card `produce-warehouse-config.md` §1). */
export interface ProduceWarehouseConfig {
  readonly companyWarehouseType: 'PHYSICAL' | 'VIRTUAL';
  readonly useGroupWarehouse: boolean;
  readonly warehouseCodeMode: 'AUTO' | 'MANUAL';
  readonly warehouseCodePrefix: string;
  readonly warehouseCodeSeparator: string;
  readonly warehouseCodeDigits: number;
  readonly fiscalYearStartMonth: number;
  readonly fiscalYearStartDay: number;
  readonly allowNegativeStock: boolean;
  readonly trackByLot: boolean;
  readonly allowNegativeByLot: boolean;
  readonly trackExpiry: boolean;
  readonly expiryWarningDays: number | null;
  readonly trackBySeason: boolean;
  readonly trackByGrade: boolean;
  readonly numbering: ProduceNumbering;
  readonly lockedSwitches: readonly ProduceLockedSwitch[];
  readonly version: string;
  /** Đơn vị chưa từng lưu: máy chủ trả mặc định với `version = "0"` (`KHO-BR-18`). */
  readonly isDefault: boolean;
}

/** Tab của trang — tab có ô lỗi hiện chấm cảnh báo. */
export type ProduceConfigTab = 'warehouseType' | 'numbering' | 'business' | 'classification';

/** Mã lỗi riêng của cấu hình (dùng chung với vật tư, không namespace `PRODUCE_WAREHOUSE_CONFIG`). */
export const PRODUCE_CONFIG_ERROR = {
  inUse: 'NONGNGHIEP.WAREHOUSE_CONFIG.IN_USE',
  conflict: 'CORE.CONCURRENCY.CONFLICT',
} as const;

/** Trần của ô tiền tố (card §1). */
export const PRODUCE_CONFIG_LIMITS = { prefix: 10 } as const;
