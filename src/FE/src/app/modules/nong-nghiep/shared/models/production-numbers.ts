/** Trần độ dài chữ và biên số của nhóm sản xuất, nông hộ, vườn, ban quản lý (spec màn 49, 50; spec nghiệp vụ mục *Dữ liệu*). */
export const PRODUCTION_MAX = {
  groupCode: 50,
  groupName: 200,
  plantingAreaCode: 50,
  householdCode: 50,
  householdName: 200,
  phone: 20,
  email: 200,
  idNumber: 20,
  idIssuePlace: 200,
  plotName: 200,
  landTenure: 100,
  roleType: 100,
  roleName: 100,
} as const;

/** Số thập phân gõ tay: chấp nhận dấu `,` hay `.`; trống hay không đọc được là `null`. */
export function parseDecimal(raw: string | null | undefined): number | null {
  const text = (raw ?? '').trim().replace(',', '.');
  if (text === '' || !/^-?\d+(\.\d+)?$/.test(text)) return null;
  return Number(text);
}

/** Số chữ số thập phân của chữ số đã nhập (dùng kiểm "tối đa 4 chữ số thập phân"). */
export function decimalPlaces(raw: string): number {
  const text = raw.trim().replace(',', '.');
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

/** Số → chữ cho ô nhập; ô giữ dấu chấm thập phân, hiển thị đẹp do pipe `coreNumber`. */
export function numberToInput(value: number | null | undefined): string {
  return value === null || value === undefined ? '' : String(value);
}
