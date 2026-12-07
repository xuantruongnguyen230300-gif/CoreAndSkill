import type { AddressDto } from './address.dto';

/**
 * Hình dạng trên dây của một vườn trong hộp chọn nhiều vườn (card `seasons.md` §8) và trong danh sách vườn của mùa vụ (§1,
 * `plots[]`: không có bốn field cuối). Chỉ `services/` được import tệp này (luật F10).
 */
export interface PlotChoiceDto {
  readonly plotId: string;
  readonly plotCode: string;
  readonly plotName: string;
  readonly areaHa: number;
  readonly address: AddressDto;
  readonly householdId: string;
  readonly householdCode: string;
  readonly householdName: string;
  readonly selectable?: boolean;
  /** `HOUSEHOLD_INACTIVE` · `PLOT_INACTIVE` · `PLOT_HELD`; `null` khi chọn được. */
  readonly unselectableReason?: string | null;
  readonly heldBySeasonId?: string | null;
  readonly heldBySeasonName?: string | null;
  readonly heldByEndDate?: string | null;
}
