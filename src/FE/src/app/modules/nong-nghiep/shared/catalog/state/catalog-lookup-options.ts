import type { CoreComboboxOption } from '../../../../../shared/components/combobox/public-api';
import type { CatalogParent } from '../../models/catalog.model';
import type { CatalogParentField } from '../models/catalog-screen.model';

/** Bản ghi đang trỏ tới ở form Sửa: giữ trong danh sách dù đã ngừng hoạt động hay không còn ở trang đã tải (K7). */
export interface LookupKeep {
  readonly id: string;
  readonly label: string;
  readonly active: boolean;
}

export interface LookupOptionsInput {
  readonly items: readonly CatalogParent[];
  /** Form Thêm / Sửa chỉ liệt kê bản *Hoạt động* (`CH-BR-02`); bộ lọc của danh sách liệt kê cả bản ngừng. */
  readonly activeOnly: boolean;
  /**
   * Ô phụ thuộc: chỉ bản thuộc cha đã chọn; `null` hay rỗng (chưa chọn cha) thì không có mục nào. `undefined`: không phụ thuộc
   * (hay cha chỉ thu hẹp mà chưa chọn: liệt kê tất cả).
   */
  readonly parentId?: string | null;
  /** Thuộc tính của bản ghi nguồn so với `parentId`; mặc định `cropGroupId`. */
  readonly parentField?: CatalogParentField;
  /** Thu hẹp thêm theo một thuộc tính khác; giá trị rỗng hay vắng thì không thu hẹp. */
  readonly narrow?: { readonly field: CatalogParentField; readonly value: string } | null;
  readonly keep?: LookupKeep | null;
  /** Nhiều mục luôn hiện (ô chọn nhiều ở form Sửa, hay mục đã chọn nay nằm ngoài bộ lọc của ô cha). */
  readonly keepMany?: readonly LookupKeep[];
  /** Mục của vật tư đã có giá bị bỏ ở form Thêm (NHG-BR-02); mục đang chọn (`keep`) vẫn hiện. */
  readonly skipPriced?: boolean;
  /** `code`: nhãn mục là mã, tên làm mô tả. */
  readonly optionLabel?: 'name' | 'code';
  /** Chữ "Ngừng hoạt động" đã dịch, đứng sau mã ở mục đã ngừng. */
  readonly inactiveText: string;
}

function toOption(
  p: CatalogParent,
  inactiveText: string,
  optionLabel: 'name' | 'code',
): CoreComboboxOption {
  const second = optionLabel === 'code' ? p.name : p.code;
  return {
    key: p.id,
    label: optionLabel === 'code' ? p.code : p.name,
    description: p.active ? second : `${second} · ${inactiveText}`,
  };
}

/**
 * Danh sách cho `Combobox` từ danh mục cha (K7): `key` là id, `label` là tên, `description` là mã (cũng được tìm). Mục
 * đang được chọn mà đã ngừng hoạt động (form Sửa) vẫn hiện kèm chữ "Ngừng hoạt động" để người dùng thấy và đổi được, nhưng
 * danh sách thả xuống không có bản ngừng nào khác.
 */
export function lookupOptions(input: LookupOptionsInput): CoreComboboxOption[] {
  const { items, activeOnly, parentId, keep, inactiveText } = input;
  const parentField = input.parentField ?? 'cropGroupId';
  const optionLabel = input.optionLabel ?? 'name';
  if (parentId !== undefined && (parentId === null || parentId === '')) return [];
  const kept = new Set<string>([
    ...(keep ? [keep.id] : []),
    ...(input.keepMany ?? []).map((k) => k.id),
  ]);
  const narrow = input.narrow && input.narrow.value !== '' ? input.narrow : null;
  const list = items
    .filter((p) => (parentId === undefined ? true : p[parentField] === parentId))
    .filter((p) => (narrow ? p[narrow.field] === narrow.value : true))
    .filter((p) => !(input.skipPriced === true && p.priced === true && !kept.has(p.id)))
    .filter((p) => !activeOnly || p.active || kept.has(p.id))
    .map((p) => toOption(p, inactiveText, optionLabel));
  const extra = [...(keep ? [keep] : []), ...(input.keepMany ?? [])].filter(
    (k) => !list.some((o) => o.key === k.id),
  );
  for (const k of extra.reverse()) {
    list.unshift({
      key: k.id,
      label: k.label,
      description: k.active ? undefined : inactiveText,
    });
  }
  return list;
}
