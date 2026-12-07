/** Một tỉnh hay một xã trong ô chọn. `code` là chuỗi, giữ số 0 đầu. */
export interface AdministrativeUnit {
  readonly code: string;
  readonly name: string;
}

/** Địa chỉ của một bản ghi, để hiển thị — tên là tên đã lưu lúc ghi, không phải tên hiện hành của danh mục (`DCH-BR-04`). */
export interface Address {
  readonly provinceCode: string;
  readonly provinceName: string;
  readonly wardCode: string;
  readonly wardName: string;
  readonly detail: string | null;
  /** Cặp (tỉnh, xã) còn trong danh mục hiện hành; `false` thì màn hiện tên đã lưu kèm dấu *không còn trong danh mục*. */
  readonly inCatalog: boolean;
}

/** Giá trị của khối địa chỉ trong form: tỉnh và xã chưa chọn là `null`. */
export interface AddressInput {
  readonly provinceCode: string | null;
  readonly wardCode: string | null;
  readonly addressDetail: string;
}

/** Trần độ dài địa chỉ chi tiết (`DCH-BR-03`). Máy chủ vẫn phán quyết cuối. */
export const ADDRESS_DETAIL_MAX = 200;

/** `<chi tiết>, <xã>, <tỉnh>` — bỏ phần đầu khi chi tiết trống (`DCH-AC-01.6`). */
export function addressText(
  address: Pick<Address, 'provinceName' | 'wardName' | 'detail'>,
): string {
  const detail = address.detail?.trim() ?? '';
  return [detail, address.wardName, address.provinceName].filter((p) => p !== '').join(', ');
}
