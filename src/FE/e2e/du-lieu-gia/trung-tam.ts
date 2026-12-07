// Dữ liệu giả của module Trung tâm cho PHÉP ĐO CHUYỂN ĐỘNG trên màn thật (ADR-0173 quyết định 9 mục 3): màn Học sinh (danh sách
// 100 dòng, xoá một dòng ra toast) và màn Điểm danh (một bảng 100 học sinh, mỗi dòng một `Segmented`). Hình dạng theo
// `students/models/student.dto.ts` và `attendance/models/attendance.dto.ts` của FE; endpoint theo `students.service.ts`,
// `attendance.service.ts`. Chỉ lưới đo dùng — chưa có spec màn nào của lưới giao diện dùng tệp này.
import type {
  AttendanceClassOptionDto,
  AttendanceRowDto,
  AttendanceSheetDto,
} from '../../src/app/modules/trung-tam/attendance/models/attendance.dto';
import type { StudentDto } from '../../src/app/modules/trung-tam/students/models/student.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';
import { caDanhSachTheoTrang } from './chung';

/** Quyền đủ cho hai màn đo (đọc, sửa, xoá học sinh; xem, thêm điểm danh). Khoá theo `student-permissions.ts`, `attendance-permissions.ts`. */
export const QUYEN_TRUNG_TAM_DO: readonly string[] = [
  'trung-tam.students.read',
  'trung-tam.students.create',
  'trung-tam.students.update',
  'trung-tam.students.delete',
  'trung-tam.attendance.read',
  'trung-tam.attendance.create',
  'trung-tam.attendance.update',
];

const TEN: readonly string[] = [
  'Nguyễn Minh Anh',
  'Trần Gia Bảo',
  'Lê Khánh Chi',
  'Phạm Đức Dũng',
  'Hoàng Thu Hà',
  'Đặng Quang Huy',
  'Vũ Ngọc Lan',
  'Bùi Tuấn Kiệt',
  'Đỗ Mai Phương',
  'Ngô Hải Sơn',
];

function hau(i: number): string {
  return String(i).padStart(12, '0');
}

export function hocSinh(i: number): StudentDto {
  return {
    id: `0192f3c3-5a4e-7d21-9f10-${hau(i + 1)}`,
    fullName: `${TEN[i % TEN.length]!} ${Math.floor(i / TEN.length) + 1}`,
    birthDate: `2012-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
    schoolClass: `${6 + (i % 4)}A${(i % 3) + 1}`,
    parentName: `Phụ huynh ${i + 1}`,
    parentPhone: `09${String(10000000 + i).slice(-8)}`,
    note: null,
    status: i % 11 === 0 ? 'on_hold' : 'studying',
    createdAt: `2026-09-${String((i % 28) + 1).padStart(2, '0')}T03:12:45.120Z`,
    version: `9d3b4c7e-2f10-4a8b-b1c5-${hau(i + 1)}`,
  };
}

/** Danh sách `tong` học sinh theo trang (đọc `page`, `pageSize` như danh sách người dùng). */
export function danhSachHocSinh(tong = 200): CaGia {
  return caDanhSachTheoTrang(
    '/trung-tam/students',
    Array.from({ length: tong }, (_, i) => hocSinh(i)),
  );
}

/** `DELETE /trung-tam/students/{id}` 200 cho mỗi id của `soDong` dòng đầu — ApiGia khớp ca theo đường dẫn nguyên văn, nên một ca một id. */
export function xoaHocSinhThanhCong(soDong: number): readonly CaGia[] {
  return Array.from({ length: soDong }, (_, i) => ({
    phuongThuc: 'DELETE' as const,
    duongDan: `/trung-tam/students/${hocSinh(i).id}`,
    phanHoi: thanhCong(null),
  }));
}

export const ID_LOP_DIEM_DANH = '0192f3c3-7a4e-7d21-9f10-000000000001';

/** `GET /trung-tam/attendance/class-options` — một lớp học mọi ngày trong tuần, bắt đầu từ lâu để ngày hôm nay hợp lệ. */
export function lopDiemDanh(): CaGia {
  const lop: AttendanceClassOptionDto = {
    id: ID_LOP_DIEM_DANH,
    name: 'Toán 9A',
    subjectName: 'Toán',
    startDate: '2026-01-01',
    endDate: null,
    schedules: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
      dayOfWeek,
      startTime: '18:00',
      endTime: '19:30',
    })),
  };
  return {
    phuongThuc: 'GET',
    duongDan: '/trung-tam/attendance/class-options',
    phanHoi: thanhCong([lop]),
  };
}

/** `GET /trung-tam/attendance` — buổi chưa lưu, `soHocSinh` học sinh chưa ai điểm danh (chế độ thêm: các ô Segmented sửa được). */
export function bangDiemDanhChuaLuu(soHocSinh = 100): CaGia {
  const rows: AttendanceRowDto[] = Array.from({ length: soHocSinh }, (_, i) => ({
    enrollmentId: `0192f3c3-8a4e-7d21-9f10-${hau(i + 1)}`,
    studentId: hocSinh(i).id,
    studentName: hocSinh(i).fullName,
    birthDate: hocSinh(i).birthDate,
    status: null,
    note: null,
  }));
  const bang: AttendanceSheetDto = {
    classId: ID_LOP_DIEM_DANH,
    className: 'Toán 9A',
    sessionDate: new Date().toISOString().slice(0, 10),
    sessionId: null,
    version: null,
    note: null,
    rows,
    summary: { total: soHocSinh, present: 0, excused: 0, unexcused: 0, unmarked: soHocSinh },
  };
  return { phuongThuc: 'GET', duongDan: '/trung-tam/attendance', phanHoi: thanhCong(bang) };
}
