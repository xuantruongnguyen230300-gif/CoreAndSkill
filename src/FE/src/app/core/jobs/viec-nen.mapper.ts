import { ViecNenDto } from './viec-nen.dto';
import { TrangThaiViecNen, ViecNen } from './viec-nen.model';

const TRANG_THAI_HOP_LE: readonly TrangThaiViecNen[] = [
  'queued',
  'running',
  'succeeded',
  'failed',
  'cancelled',
];

function docTrangThai(status: string): TrangThaiViecNen {
  const tt = TRANG_THAI_HOP_LE.find((t) => t === status);
  if (tt === undefined) {
    // Giá trị lạ mà đoán là `running` thì FE hỏi mãi; ném để lộ ngay ở lần đọc đầu tiên.
    throw new Error(`Trạng thái việc nền không thuộc hợp đồng jobs.md §1: ${status}`);
  }
  return tt;
}

/** Hàm thuần; ngày chuỗi → `Date`, `result` chỉ đọc khi có (`docKetQua` nhận DTO của riêng loại việc). */
export function sangViecNen<TKetQuaDto, TKetQua>(
  dto: ViecNenDto<TKetQuaDto>,
  traceId: string,
  docKetQua: (ketQua: TKetQuaDto) => TKetQua,
): ViecNen<TKetQua> {
  return {
    id: dto.id,
    kind: dto.kind,
    status: docTrangThai(dto.status),
    progress: dto.progress,
    createdAt: dto.createdAt ? new Date(dto.createdAt) : null,
    finishedAt: dto.finishedAt ? new Date(dto.finishedAt) : null,
    result: dto.result === null ? null : docKetQua(dto.result),
    resultFileId: dto.resultFileId,
    error: dto.error
      ? { code: dto.error.code, message: dto.error.message, messageParams: dto.error.messageParams }
      : null,
    traceId,
  };
}
