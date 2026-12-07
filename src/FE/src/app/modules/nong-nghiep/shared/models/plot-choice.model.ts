import type { PagedList } from '../../../../core/http/paged.model';
import type { Observable } from 'rxjs';
import type { Address } from './address.model';

/** Vì sao một vườn không chọn được (card `seasons.md` §8, theo thứ tự ưu tiên). */
export type PlotUnselectableReason = 'householdInactive' | 'plotInactive' | 'plotHeld';

/** Một vườn để chọn vào mùa vụ hay giao việc: dòng của hộp chọn nhiều vườn (spec màn 52, C7) và của bảng đã chọn. */
export interface PlotChoice {
  readonly plotId: string;
  readonly plotCode: string;
  readonly plotName: string;
  readonly areaHa: number;
  readonly address: Address;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly selectable: boolean;
  readonly reason: PlotUnselectableReason | null;
  /** Mùa vụ đang giữ vườn và ngày kết thúc dự kiến của nó (`MV-TB-03`); chỉ khi `reason` là `plotHeld`. */
  readonly heldBySeasonName: string | null;
  readonly heldByEndDate: string | null;
}

/** Truy vấn của hộp: ô tìm, hai chế độ (`selectable`), một trang tối đa 200 (giới hạn ngân sách DOM của `ValueHelp`). */
export interface PlotChoiceQuery {
  readonly search: string;
  readonly selectable: boolean;
  readonly page: number;
  readonly pageSize: number;
}

/** Nguồn của hộp: mỗi nơi dùng (mùa vụ, công việc phát sinh) nối vào endpoint của riêng nó. */
export type PlotChoiceLoader = (query: PlotChoiceQuery) => Observable<PagedList<PlotChoice>>;

/** Trần cỡ trang của hộp — khớp `limit` 200 của `ValueHelp`. */
export const PLOT_CHOICE_PAGE_SIZE = 200;
