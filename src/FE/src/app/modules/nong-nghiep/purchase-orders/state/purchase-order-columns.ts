import type { DataGridColumn } from '../../../../shared/components/data-grid/public-api';
import type { PurchaseKind } from '../models/purchase-order.model';

/** Khoá cột = tên `sortBy` của card (allowlist); nhãn cột dịch theo tên ngắn. */
const SORT_KEY: Readonly<Record<string, string>> = {
  product: 'agriProductName',
  group: 'productionGroupName',
  season: 'seasonName',
  plan: 'procurementPlanName',
  batch: 'procurementPeriodName',
  household: 'householdName',
  plot: 'plotName',
  total: 'totalAmount',
};

const label = (name: string): string => `nongNghiep.purchaseOrders.column.${name}`;
const col = (name: string, sortable = true, width = '14rem'): DataGridColumn => ({
  key: SORT_KEY[name] ?? name,
  labelKey: label(name),
  sortable,
  width,
});

/**
 * Hai bộ cột của danh sách phiếu thu mua (spec màn 68): *theo kế hoạch* có Kế hoạch, Đợt; *khác* có Vườn; Nông hộ, Nhóm sản xuất và
 * Trạng thái không vẽ với tài khoản nông hộ (luôn phiếu Hoàn thành của hộ mình). Khoá cột = tên `sortBy` của card để bấm tiêu đề
 * sắp xếp được; Vườn không có trong allowlist nên không sắp xếp. Hàm thuần — không biết trang.
 */
export function purchaseOrderColumns(mode: PurchaseKind, scoped: boolean): DataGridColumn[] {
  const household = scoped ? [] : [col('household', true, '16rem')];
  return [
    { ...col('code', true, '14rem'), identifier: true },
    { ...col('name', true, '16rem'), grow: true },
    col('product'),
    ...(scoped ? [] : [col('group', true, '16rem')]),
    col('season'),
    ...(mode === 'plan'
      ? [col('plan'), col('batch'), col('harvestRound', true, '10rem'), ...household]
      : [col('harvestRound', true, '10rem'), ...household, col('plot', false)]),
    { ...col('total', true, '14rem'), align: 'end' },
    col('purchaseDate', true, '11rem'),
    col('completedDate', true, '11rem'),
    ...(scoped ? [] : [col('status', true, '12rem')]),
  ];
}
