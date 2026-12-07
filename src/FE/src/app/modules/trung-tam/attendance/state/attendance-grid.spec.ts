import type { AttendanceRow } from '../models/attendance.model';
import {
  clampPage,
  countStatuses,
  countUnmarked,
  currentStatus,
  pageOf,
  payloadRows,
  savedStatus,
  searchRows,
  sortRowsByStudent,
  weekdayName,
  withStatus,
} from './attendance-grid';

const row = (id: string, name: string, status: AttendanceRow['status'] = null): AttendanceRow => ({
  enrollmentId: id,
  studentId: `s-${id}`,
  studentName: name,
  birthDate: null,
  status,
  note: null,
});

describe('attendance-grid', () => {
  it('savedStatus: chưa có dòng đã lưu thì chọn sẵn Có mặt (DD-BR-03)', () => {
    expect(savedStatus(row('e1', 'An'))).toBe('present');
    expect(savedStatus(row('e1', 'An', 'excused'))).toBe('excused');
  });

  it('withStatus: chỉ giữ ô khác giá trị đã lưu; đổi về đúng giá trị cũ thì gỡ khỏi map', () => {
    const an = row('e1', 'An', 'present');
    const sua = withStatus(new Map(), an, 'excused');
    expect(sua.get('e1')).toBe('excused');
    expect(currentStatus(an, sua)).toBe('excused');
    const ve = withStatus(sua, an, 'present');
    expect(ve.size).toBe(0);
    expect(currentStatus(an, ve)).toBe('present');
  });

  it('countStatuses: đếm cả danh sách, tính cả thay đổi chưa lưu, ô chưa có dòng đếm là Có mặt', () => {
    const rows = [row('e1', 'An'), row('e2', 'Bình', 'excused'), row('e3', 'Chi', 'unexcused')];
    expect(countStatuses(rows, new Map())).toStrictEqual({ present: 1, excused: 1, unexcused: 1 });
    const sua = withStatus(new Map(), rows[0], 'unexcused');
    expect(countStatuses(rows, sua)).toStrictEqual({ present: 0, excused: 1, unexcused: 2 });
  });

  it('countUnmarked: số học sinh chưa có dòng đã lưu', () => {
    expect(countUnmarked([row('e1', 'An'), row('e2', 'Bình', 'present')])).toBe(1);
  });

  it('searchRows: không phân biệt hoa thường và dấu; từ khoá rỗng giữ nguyên', () => {
    const rows = [row('e1', 'Nguyễn Văn An'), row('e2', 'Lê Thị Bình')];
    expect(searchRows(rows, 'nguyen').map((r) => r.enrollmentId)).toStrictEqual(['e1']);
    expect(searchRows(rows, '   ')).toBe(rows);
  });

  it('sortRowsByStudent: collation tiếng Việt, đảo chiều được, trùng tên theo khoá ghi danh', () => {
    const rows = [row('e3', 'Đào'), row('e2', 'An'), row('e1', 'An'), row('e4', 'Ân')];
    expect(sortRowsByStudent(rows, false).map((r) => r.enrollmentId)).toStrictEqual([
      'e1',
      'e2',
      'e4',
      'e3',
    ]);
    // Giảm dần đảo thứ tên; hai người trùng tên vẫn theo khoá ghi danh tăng dần (thứ tự ổn định, không lật theo chiều).
    expect(sortRowsByStudent(rows, true).map((r) => r.enrollmentId)).toStrictEqual([
      'e3',
      'e4',
      'e1',
      'e2',
    ]);
  });

  it('pageOf, clampPage: cắt theo trang và kẹp trang vượt cuối về trang cuối', () => {
    const items = Array.from({ length: 45 }, (_, i) => i);
    expect(pageOf(items, 1, 20)).toHaveLength(20);
    expect(pageOf(items, 3, 20)).toStrictEqual([40, 41, 42, 43, 44]);
    expect(pageOf(items, 9, 20)).toStrictEqual([40, 41, 42, 43, 44]);
    expect(clampPage(45, 9, 20)).toBe(3);
    expect(clampPage(0, 4, 20)).toBe(1);
  });

  it('payloadRows: đủ mọi học sinh kể cả ở trang khác, giữ ghi chú đã lưu', () => {
    const rows = [{ ...row('e1', 'An', 'present'), note: 'đến muộn' }, row('e2', 'Bình')];
    const sua = withStatus(new Map(), rows[0], 'excused');
    expect(payloadRows(rows, sua)).toStrictEqual([
      { enrollmentId: 'e1', status: 'excused', note: 'đến muộn' },
      { enrollmentId: 'e2', status: 'present', note: null },
    ]);
  });

  it('weekdayName: 1 là Thứ hai, 7 là Chủ nhật, theo Intl', () => {
    expect(weekdayName(1, 'vi').toLowerCase()).toBe('thứ hai');
    expect(weekdayName(2, 'vi').toLowerCase()).toBe('thứ ba');
    expect(weekdayName(7, 'vi').toLowerCase()).toBe('chủ nhật');
  });
});
