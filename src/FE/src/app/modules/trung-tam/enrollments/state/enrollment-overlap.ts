import {
  ApiFailure,
  ApiFailureError,
  type MessageParams,
} from '../../../../core/http/api-result.model';
import { displayDate } from '../../../../shared/pipes/format/format-date';
import type { FormatDefaults } from '../../../../shared/pipes/format/format-pipes';
import { ENROLLMENT_ERROR } from '../models/enrollment.model';

/** Ô của form mà `START_DATE_OVERLAP` hiện dưới. */
export type OverlapControl = 'startDate' | 'endDate';

/**
 * Ô nhận `START_DATE_OVERLAP` (card Ghi danh §3, §4): Ghi danh mới và sửa Ngày vào là ô Ngày vào; mở lại hay dời Ngày ra
 * mà Ngày vào không đổi là ô Ngày ra. Sửa cả hai ngày cùng lúc, spec không nói ô nào — chọn ô Ngày vào, vì câu GD-TB-04 mở
 * đầu bằng ngày vào.
 */
export function overlapControl(
  editing: { readonly startDate: string; readonly endDate: string | null } | null,
  value: { readonly startDate: string | null; readonly endDate: string | null },
): OverlapControl {
  if (editing === null) return 'startDate';
  const startChanged = (value.startDate ?? '') !== editing.startDate;
  const endChanged = (value.endDate ?? '') !== (editing.endDate ?? '');
  return endChanged && !startChanged ? 'endDate' : 'startDate';
}

/**
 * Dựng vế "nêu ngày ra (hoặc ngày vào) của ghi danh kia" của GD-TB-04 từ `messageParams` của `START_DATE_OVERLAP`: BE gửi
 * `OtherStartDate`, `OtherEndDate` thô `yyyy-MM-dd` (`OtherEndDate` là `""` khi ghi danh kia đang mở). Ghi danh kia đứng
 * trước — có ngày ra và ngày ra không sau Ngày vào đang nhập — thì chỉ giữ `OtherEndDate`; ngược lại chỉ giữ `OtherStartDate`.
 * Giá trị giữ lại đổi sang dạng hiển thị; khoá không giữ bị bỏ, để khối `[[ … ]]` của câu dịch tương ứng tự biến mất
 * (`giaiKhoiTuyChon`). Lỗi khác mã đó, hay không mang tham số, trả lại chính nó.
 */
export function withOverlapParams(
  err: ApiFailureError,
  startDate: string | null,
  format: FormatDefaults,
): ApiFailureError {
  const body = err.body;
  const params = body?.error.messageParams;
  if (!body || !params || body.error.code !== ENROLLMENT_ERROR.startDateOverlap) return err;
  const otherStart = params['OtherStartDate'] ?? '';
  const otherEnd = params['OtherEndDate'] ?? '';
  const readable: Record<string, string> = {};
  for (const [key, raw] of Object.entries(params)) {
    if (key !== 'OtherStartDate' && key !== 'OtherEndDate') readable[key] = raw;
  }
  // `yyyy-MM-dd` so được như chuỗi: cùng độ dài, cùng thứ tự với ngày lịch.
  const before = otherEnd !== '' && startDate !== null && otherEnd <= startDate;
  if (before) readable['OtherEndDate'] = displayDate(otherEnd, format);
  else if (otherStart !== '') readable['OtherStartDate'] = displayDate(otherStart, format);
  const next: ApiFailure = {
    ...body,
    error: { ...body.error, messageParams: readable as MessageParams },
  };
  return new ApiFailureError(next, err.status);
}
