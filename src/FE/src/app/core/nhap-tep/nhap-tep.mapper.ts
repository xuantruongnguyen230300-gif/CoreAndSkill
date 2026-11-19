import { KetQuaNhapDto } from './nhap-tep.dto';
import { KetQuaNhap } from './nhap-tep.model';

/** `resultFileId` nằm ở việc, không ở `result` — nên ghép ở đây. */
export function sangKetQuaNhap(dto: KetQuaNhapDto, resultFileId: string | null): KetQuaNhap {
  return {
    totalRows: dto.totalRows,
    succeeded: dto.succeeded,
    failedCount: dto.failedCount,
    ignoredColumns: dto.ignoredColumns,
    resultFileId,
  };
}
