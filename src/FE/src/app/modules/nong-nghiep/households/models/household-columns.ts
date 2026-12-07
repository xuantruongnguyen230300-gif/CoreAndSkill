import type { DataGridColumn } from '../../../../shared/components/data-grid/public-api';

const k = (path: string): string => `nongNghiep.households.column.${path}`;

/**
 * Cột của lưới nông hộ (spec màn 50, mục *Danh sách nông hộ*): chín cột ở màn riêng, tám ở tab của nhóm (bỏ cột *Nhóm sản
 * xuất*). Sắp xếp được: Tên, Mã; khoá cột = tên `sortBy`.
 */
export function householdColumns(withGroup: boolean): readonly DataGridColumn[] {
  const cols: DataGridColumn[] = [
    {
      key: 'name',
      labelKey: k('name'),
      identifier: true,
      sortable: true,
      grow: true,
      width: '16rem',
    },
    { key: 'code', labelKey: k('code'), sortable: true, width: '10rem' },
  ];
  if (withGroup) cols.push({ key: 'group', labelKey: k('group'), width: '14rem' });
  cols.push(
    { key: 'plotCount', labelKey: k('plotCount'), align: 'end', width: '9rem' },
    { key: 'address', labelKey: k('address'), width: '18rem' },
    { key: 'totalArea', labelKey: k('totalArea'), align: 'end', width: '10rem' },
    { key: 'capacity', labelKey: k('productionCapacity'), align: 'end', width: '11rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '10rem' },
  );
  return cols;
}
