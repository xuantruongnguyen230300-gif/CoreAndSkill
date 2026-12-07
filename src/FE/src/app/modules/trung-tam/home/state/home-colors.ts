import type { ChartTone } from '../../../../shared/components/chart/public-api';
import type { HomeSubject } from '../models/home.model';

/** Sáu tông chuỗi của biểu đồ — `series-1…6` (Chart.md mục *Bảng màu biểu đồ*). Môn quay vòng trên sáu tông này. */
const SERIES_TONES: readonly ChartTone[] = [
  'series-1',
  'series-2',
  'series-3',
  'series-4',
  'series-5',
  'series-6',
];

/** Môn không có trong danh sách (đã xoá) mang tông trung tính — card `reports.md` §1, trường `subjects`. */
export const UNKNOWN_SUBJECT_TONE: ChartTone = 'neutral';

/**
 * Ánh xạ màu môn bản đầu (Screens/43, *Ánh xạ màu môn*; `TC-BR-11`): gán `series-1…6` theo ĐÚNG thứ tự `subjects[]` máy
 * chủ trả (đã sắp theo tên, rồi id; FE không sắp lại), quay vòng sau `series-6`. Thứ tự không phụ thuộc tháng đang chọn
 * hay đã thu, nên một môn giữ một màu qua các tháng và ở cả hai khối cơ cấu theo môn, top lớp (TC-AC-05.8, 05.11, 05.12).
 * Hai môn trùng tên mang cùng màu (Q-72) — màu theo TÊN, nên tên thứ hai không chiếm thêm một tông.
 */
export function subjectToneMap(subjects: readonly HomeSubject[]): ReadonlyMap<string, ChartTone> {
  const byName = new Map<string, ChartTone>();
  const byId = new Map<string, ChartTone>();
  for (const subject of subjects) {
    const name = subject.subjectName.trim();
    let tone = byName.get(name);
    if (tone === undefined) {
      tone = SERIES_TONES[byName.size % SERIES_TONES.length];
      byName.set(name, tone);
    }
    byId.set(subject.subjectId, tone);
  }
  return byId;
}

/** Tông của một môn theo `subjectId`; không có trong ánh xạ thì trung tính. */
export function toneOfSubject(map: ReadonlyMap<string, ChartTone>, subjectId: string): ChartTone {
  return map.get(subjectId) ?? UNKNOWN_SUBJECT_TONE;
}
