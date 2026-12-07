import type { DataGridColumn } from '../../../../shared/components/data-grid/public-api';

const k = (path: string): string => `nongNghiep.plots.column.${path}`;

/**
 * Cột của lưới vườn (spec màn 50, mục *Danh sách vườn*): tám cột ở màn riêng, bảy ở tab của nhóm (bỏ cột *Nhóm sản xuất*).
 * Sắp xếp được: Tên vườn; khoá cột = tên `sortBy`.
 */
export function plotColumns(withGroup: boolean): readonly DataGridColumn[] {
  const cols: DataGridColumn[] = [
    {
      key: 'name',
      labelKey: k('name'),
      identifier: true,
      sortable: true,
      grow: true,
      width: '16rem',
    },
    { key: 'address', labelKey: k('address'), width: '18rem' },
    { key: 'area', labelKey: k('area'), align: 'end', width: '10rem' },
    { key: 'household', labelKey: k('household'), width: '14rem' },
  ];
  if (withGroup) cols.push({ key: 'group', labelKey: k('group'), width: '14rem' });
  cols.push(
    { key: 'capacity', labelKey: k('productionCapacity'), align: 'end', width: '11rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '10rem' },
  );
  return cols;
}
