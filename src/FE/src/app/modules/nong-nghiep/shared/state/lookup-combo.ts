import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';
import type { LookupItem } from '../models/lookup.model';

/** Mục đang được bản ghi trỏ tới ở form Sửa: giữ trong danh sách dù đã ngừng hoạt động hay không còn ở trang đã tải. */
export interface LookupKeep {
  readonly id: string;
  readonly label: string;
  readonly active: boolean;
}

export interface LookupComboInput {
  readonly items: readonly LookupItem[];
  /** Form Thêm / Sửa chỉ liệt kê bản *Hoạt động*; bộ lọc của danh sách liệt kê cả bản ngừng. */
  readonly activeOnly: boolean;
  readonly keep?: LookupKeep | null;
  /** Chữ "Ngừng hoạt động" đã dịch, đứng sau mô tả ở mục đã ngừng. */
  readonly inactiveText: string;
  /** `code` thì mô tả là mã (cũng được tìm); mặc định có mã. */
  readonly withCode?: boolean;
}

/**
 * Danh sách cho `Combobox` từ danh sách của một tài nguyên: `key` là id, `label` là tên, `description` là mã. Mục đang
 * được chọn mà đã ngừng (form Sửa) vẫn hiện kèm chữ "Ngừng hoạt động" để người dùng thấy và đổi được.
 */
export function lookupComboOptions(input: LookupComboInput): CoreComboboxOption[] {
  const { items, activeOnly, keep, inactiveText } = input;
  const withCode = input.withCode ?? true;
  const toOption = (
    id: string,
    name: string,
    code: string,
    active: boolean,
  ): CoreComboboxOption => {
    const base = withCode ? code : '';
    const description = active ? base : base ? `${base} · ${inactiveText}` : inactiveText;
    return description ? { key: id, label: name, description } : { key: id, label: name };
  };
  const out = items
    .filter((i) => !activeOnly || i.active || i.id === keep?.id)
    .map((i) => toOption(i.id, i.name, i.code, i.active));
  if (keep && !items.some((i) => i.id === keep.id))
    out.push(toOption(keep.id, keep.label, '', keep.active));
  return out;
}
