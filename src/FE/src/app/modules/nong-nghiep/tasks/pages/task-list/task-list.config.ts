import type { PageQuery } from '../../../../../core/http/paged.model';
import type { DataGridColumn } from '../../../../../shared/components/data-grid/public-api';

export const k = (path: string): string => `nongNghiep.tasks.${path}`;

export type SourceKey = 'process' | 'extra';
export type StatusKey = 'all' | 'pending' | 'rework' | 'overdue' | 'done';

/** Giá trị `status` trên dây của card §2 theo tab (`all` là không gửi). */
export const STATUS_WIRE: Readonly<Record<Exclude<StatusKey, 'all'>, string>> = {
  pending: 'PENDING',
  rework: 'REWORK',
  overdue: 'OVERDUE',
  done: 'COMPLETED',
};
export const STATUS_KEYS: readonly StatusKey[] = ['all', 'pending', 'rework', 'overdue', 'done'];

/** Chín cột + hành động (spec màn 57); khoá cột = tên `sortBy` của card §2 với hai cột sắp xếp được. */
export const COLUMNS: readonly DataGridColumn[] = [
  {
    key: 'name',
    labelKey: k('column.name'),
    identifier: true,
    sortable: true,
    grow: true,
    width: '18rem',
  },
  { key: 'household', labelKey: k('column.household'), width: '13rem' },
  { key: 'plot', labelKey: k('column.plot'), width: '11rem' },
  { key: 'season', labelKey: k('column.season'), width: '14rem' },
  { key: 'plannedEndDate', labelKey: k('column.plannedDate'), sortable: true, width: '15rem' },
  { key: 'actualDate', labelKey: k('column.doneDate'), width: '10rem' },
  { key: 'techCheck', labelKey: k('column.techCheck'), width: '11rem' },
  { key: 'required', labelKey: k('column.required'), width: '8rem' },
  { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', width: '12rem' },
];

export const FILTERS = [
  { key: 'season', labelKey: k('filter.season') },
  {
    key: 'planned',
    labelKey: k('filter.plannedDate'),
    kind: 'dateRange',
    rangeKeys: ['plannedFrom', 'plannedTo'],
  },
  {
    key: 'done',
    labelKey: k('filter.doneDate'),
    kind: 'dateRange',
    rangeKeys: ['doneFrom', 'doneTo'],
  },
] as const;

/**
 * URL → dây (card §2): nguồn mặc định `process` là `PROCESS`; tab trạng thái đổi thành mã dây (`all` thì không gửi); `season` là
 * `seasonId`. Bộ lọc khoảng ngày giữ tên (`plannedFrom`…). Dải số đếm đi qua cùng hàm với `status` bỏ trống.
 */
export function toWireQuery(q: PageQuery): PageQuery {
  const filters: Record<string, string> = {};
  for (const [key, value] of Object.entries(q.filters ?? {})) {
    if (value === '' || key === 'source' || key === 'status') continue;
    filters[key === 'season' ? 'seasonId' : key] = value;
  }
  filters['source'] = q.filters?.['source'] === 'extra' ? 'EXTRA' : 'PROCESS';
  const status = q.filters?.['status'] as StatusKey | undefined;
  if (status !== undefined && status in STATUS_WIRE) {
    filters['status'] = STATUS_WIRE[status as Exclude<StatusKey, 'all'>];
  }
  return { ...q, filters };
}
