import { BusinessCode, MessageParams } from '../http/api-result.model';

/** Khối `error` của việc `failed` — jobs.md §1: `{ code, message, messageParams }`, KHÔNG có `type`. */
export interface LoiViecNenDto {
  readonly code: BusinessCode;
  readonly message: string;
  readonly messageParams: MessageParams | null;
}

/**
 * `data` của `GET /core/jobs/{id}` (docs/contracts/jobs.md §1). `result` có hình dạng theo loại việc nên là tham số
 * kiểu: nơi dùng khai DTO của `result` loại việc của mình.
 */
export interface ViecNenDto<TKetQuaDto> {
  readonly id: string;
  readonly kind: string;
  readonly status: string;
  readonly progress: number;
  readonly createdAt: string | null;
  readonly finishedAt: string | null;
  readonly result: TKetQuaDto | null;
  readonly resultFileId: string | null;
  readonly error: LoiViecNenDto | null;
}
