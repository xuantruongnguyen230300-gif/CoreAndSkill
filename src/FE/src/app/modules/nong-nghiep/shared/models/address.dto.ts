/**
 * Hình dạng trên dây của đơn vị hành chính và địa chỉ — card `administrative-units.md` §1–§3 (ADR-0178 quyết định 1–5).
 * Chỉ `services/` được import tệp này (luật F10).
 */

/** Một tỉnh hay một xã: `code` là chuỗi, giữ số 0 đầu; `name` đã có cấp (`Tỉnh Tây Ninh`). */
export interface AdministrativeUnitDto {
  readonly code: string;
  readonly name: string;
}

/** Địa chỉ ĐỌC trên bản ghi — tên là tên đã lưu lúc ghi, `inCatalog` tính lúc đọc. */
export interface AddressDto {
  readonly provinceCode: string;
  readonly provinceName: string;
  readonly wardCode: string;
  readonly wardName: string;
  readonly detail: string | null;
  readonly inCatalog: boolean;
}

/** Địa chỉ GHI: chỉ mang mã — máy chủ điền tên từ danh mục, client không gửi tên. Trải vào thân của tài nguyên. */
export interface AddressPayload {
  readonly provinceCode: string;
  readonly wardCode: string;
  readonly addressDetail: string | null;
}
