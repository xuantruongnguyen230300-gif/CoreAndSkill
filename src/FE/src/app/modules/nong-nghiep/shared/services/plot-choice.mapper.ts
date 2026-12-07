import type { PlotChoiceDto } from '../models/plot-choice.dto';
import type { PlotChoice, PlotUnselectableReason } from '../models/plot-choice.model';
import { mapAddress } from './address.mapper';

const REASON: Readonly<Record<string, PlotUnselectableReason>> = {
  HOUSEHOLD_INACTIVE: 'householdInactive',
  PLOT_INACTIVE: 'plotInactive',
  PLOT_HELD: 'plotHeld',
};

export function mapPlotChoice(dto: PlotChoiceDto): PlotChoice {
  return {
    plotId: dto.plotId,
    plotCode: dto.plotCode,
    plotName: dto.plotName,
    areaHa: dto.areaHa,
    address: mapAddress(dto.address),
    householdId: dto.householdId,
    householdCode: dto.householdCode,
    householdName: dto.householdName,
    selectable: dto.selectable ?? true,
    reason: dto.unselectableReason ? (REASON[dto.unselectableReason] ?? null) : null,
    heldBySeasonName: dto.heldBySeasonName ?? null,
    heldByEndDate: dto.heldByEndDate ?? null,
  };
}
