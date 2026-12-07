import type { Params } from '@angular/router';

import type { CoreIconName } from '../../../../shared/components/icon/public-api';
import { displayNumber } from '../../../../shared/pipes/format/format-number';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { nongNghiepRoute } from '../../shared/models/nong-nghiep-resources';
import type { FarmerHome, HomeOverview } from '../models/home.model';

export type HomeStatTone = 'brand' | 'cat-2' | 'cat-3' | 'cat-4' | 'cat-5' | 'cat-6' | 'danger';

/** Một thẻ số của trang chủ, đã dịch và định dạng: thẻ vẽ thẳng, không tự tính (Screens/79). */
export interface HomeStatItem {
  readonly key: string;
  readonly label: string;
  /** Chuỗi đã định dạng (`0` khi chưa có dữ liệu — không "-"). */
  readonly value: string;
  readonly unit: string | null;
  /** Chữ phụ; `null`: không có. */
  readonly caption: string | null;
  readonly icon: CoreIconName;
  readonly tone: HomeStatTone;
  /** Tuyến danh sách đích; `null`: thẻ không bấm được. */
  readonly link: string | null;
  readonly queryParams: Params | null;
}

/** Ngữ cảnh dựng thẻ: hàm dịch và mặc định định dạng. Hàm thuần không biết ngx-translate. */
export interface HomeStatContext {
  readonly t: (key: string, params?: Readonly<Record<string, string | number>>) => string;
  readonly defaults: FormatDefaults;
}

const K = 'nongNghiep.trangChu';

/** Tên tham số lọc theo URL của từng màn danh sách đích (tab `status` của công việc; bộ lọc nhiều chọn nhận mã dây). */
const SEASONS_RUNNING: Params = { status: 'IN_SEASON' };
const TASKS_OVERDUE: Params = { status: 'overdue' };
const TASKS_PENDING: Params = { status: 'pending' };
const REQUISITIONS_PENDING: Params = { status: 'PENDING' };
const RECEIPTS_PENDING: Params = { status: 'PENDING_RECEIPT' };
const HOUSEHOLDS_ACTIVE: Params = { isActive: 'true' };

function area(ha: number, ctx: HomeStatContext): string {
  return displayNumber(ha, { ...ctx.defaults, maximumFractionDigits: 2 });
}

function item(
  ctx: HomeStatContext,
  partial: Omit<HomeStatItem, 'value' | 'unit' | 'caption' | 'queryParams'> & {
    readonly count: number;
    readonly unit?: string;
    readonly caption?: string;
    readonly valueText?: string;
    readonly queryParams?: Params;
  },
): HomeStatItem {
  const { count, unit, caption, valueText, queryParams, ...rest } = partial;
  return {
    ...rest,
    value: valueText ?? displayNumber(count, ctx.defaults),
    unit: unit ?? null,
    caption: caption ?? null,
    queryParams: queryParams ?? null,
  };
}

/** Bảy thẻ số của dashboard đơn vị (chỉ số 1–7), theo thứ tự màn; thẻ thiếu quyền Xem nguồn (`null`) bị bỏ — không vẽ. */
export function buildOverviewStats(o: HomeOverview, ctx: HomeStatContext): HomeStatItem[] {
  const { t } = ctx;
  const out: HomeStatItem[] = [];
  if (o.seasonsRunning !== null) {
    out.push(
      item(ctx, {
        key: 'seasons',
        label: t(`${K}.stat.seasons`),
        count: o.seasonsRunning,
        icon: 'appointment-2',
        tone: 'brand',
        link: nongNghiepRoute('seasons'),
        queryParams: SEASONS_RUNNING,
      }),
    );
  }
  if (o.overdueTasks !== null) {
    out.push(
      item(ctx, {
        key: 'overdueTasks',
        label: t(`${K}.stat.overdueTasks`),
        count: o.overdueTasks,
        icon: 'alert',
        tone: 'danger',
        link: nongNghiepRoute('tasks'),
        queryParams: TASKS_OVERDUE,
      }),
    );
  }
  if (o.pendingTasks !== null) {
    out.push(
      item(ctx, {
        key: 'pendingTasks',
        label: t(`${K}.stat.pendingTasks`),
        count: o.pendingTasks,
        icon: 'task',
        tone: 'cat-2',
        link: nongNghiepRoute('tasks'),
        queryParams: TASKS_PENDING,
      }),
    );
  }
  if (o.pendingRequisitions !== null) {
    out.push(
      item(ctx, {
        key: 'pendingRequisitions',
        label: t(`${K}.stat.pendingRequisitions`),
        count: o.pendingRequisitions,
        icon: 'paper-plane',
        tone: 'cat-3',
        link: nongNghiepRoute('material-requisitions'),
        queryParams: REQUISITIONS_PENDING,
      }),
    );
  }
  if (o.pendingProduceReceipts !== null) {
    out.push(
      item(ctx, {
        key: 'pendingReceipts',
        label: t(`${K}.stat.pendingReceipts`),
        count: o.pendingProduceReceipts,
        icon: 'receipt',
        tone: 'cat-4',
        link: nongNghiepRoute('produce-receipts'),
        queryParams: RECEIPTS_PENDING,
      }),
    );
  }
  if (o.households !== null) {
    out.push(
      item(ctx, {
        key: 'households',
        label: t(`${K}.stat.households`),
        count: o.households.active,
        caption: t(`${K}.stat.householdsNote`, { count: o.households.productionGroups }),
        icon: 'business-card',
        tone: 'cat-5',
        link: nongNghiepRoute('households'),
        queryParams: HOUSEHOLDS_ACTIVE,
      }),
    );
  }
  if (o.plotAreaHa !== null) {
    out.push(
      item(ctx, {
        key: 'plotArea',
        label: t(`${K}.stat.plotArea`),
        count: o.plotAreaHa,
        valueText: area(o.plotAreaHa, ctx),
        unit: t(`${K}.stat.areaUnit`),
        icon: 'map-2',
        tone: 'cat-6',
        link: nongNghiepRoute('plots'),
      }),
    );
  }
  return out;
}

/** Các thẻ số của trang Nông hộ (số của đúng hộ mình); thẻ thiếu quyền Xem nguồn bị bỏ. */
export function buildFarmerStats(f: FarmerHome, ctx: HomeStatContext): HomeStatItem[] {
  const { t } = ctx;
  const out: HomeStatItem[] = [];
  if (f.plots !== null) {
    out.push(
      item(ctx, {
        key: 'plots',
        label: t(`${K}.farmer.stat.plots`),
        count: f.plots.count,
        caption: t(`${K}.farmer.stat.plotsNote`, { ha: area(f.plots.areaHa, ctx) }),
        icon: 'map-2',
        tone: 'cat-6',
        link: nongNghiepRoute('plots'),
      }),
    );
  }
  if (f.seasonsParticipating !== null) {
    out.push(
      item(ctx, {
        key: 'seasons',
        label: t(`${K}.farmer.stat.seasons`),
        count: f.seasonsParticipating,
        icon: 'appointment-2',
        tone: 'brand',
        link: nongNghiepRoute('seasons'),
        queryParams: SEASONS_RUNNING,
      }),
    );
  }
  if (f.todoTasks !== null) {
    out.push(
      item(ctx, {
        key: 'todoTasks',
        label: t(`${K}.farmer.stat.todoTasks`),
        count: f.todoTasks,
        icon: 'task',
        tone: 'cat-2',
        link: nongNghiepRoute('tasks'),
      }),
    );
  }
  if (f.overdueTasks !== null) {
    out.push(
      item(ctx, {
        key: 'overdueTasks',
        label: t(`${K}.farmer.stat.overdueTasks`),
        count: f.overdueTasks,
        icon: 'alert',
        tone: 'danger',
        link: nongNghiepRoute('tasks'),
        queryParams: TASKS_OVERDUE,
      }),
    );
  }
  if (f.pendingRequisitions !== null) {
    out.push(
      item(ctx, {
        key: 'pendingRequisitions',
        label: t(`${K}.farmer.stat.pendingRequisitions`),
        count: f.pendingRequisitions,
        icon: 'paper-plane',
        tone: 'cat-3',
        link: nongNghiepRoute('material-requisitions'),
        queryParams: REQUISITIONS_PENDING,
      }),
    );
  }
  return out;
}
