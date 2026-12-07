import type {
  AttendanceClassOptionDto,
  AttendanceRowDto,
  AttendanceScheduleDto,
  AttendanceSheetDto,
} from '../models/attendance.dto';
import type {
  AttendanceClassOption,
  AttendanceRow,
  AttendanceScheduleLine,
  AttendanceSheet,
} from '../models/attendance.model';

/** Giờ trên dây có thể là `HH:mm:ss`; model giữ `HH:mm`. */
const toHourMinute = (time: string): string => time.slice(0, 5);

function mapSchedule(dto: AttendanceScheduleDto): AttendanceScheduleLine {
  return {
    dayOfWeek: dto.dayOfWeek,
    startTime: toHourMinute(dto.startTime),
    endTime: toHourMinute(dto.endTime),
  };
}

function mapRow(dto: AttendanceRowDto): AttendanceRow {
  return {
    enrollmentId: dto.enrollmentId,
    studentId: dto.studentId,
    studentName: dto.studentName,
    birthDate: dto.birthDate,
    status: dto.status,
    note: dto.note,
  };
}

/** Tên trường theo card Điểm danh — không đổi tên ở đây (fe-api-client.md §4.2); `summary` màn tự đếm lại nên bỏ. */
export function mapAttendanceSheet(dto: AttendanceSheetDto): AttendanceSheet {
  return {
    classId: dto.classId,
    className: dto.className,
    sessionDate: dto.sessionDate,
    sessionId: dto.sessionId,
    version: dto.version,
    note: dto.note,
    rows: dto.rows.map(mapRow),
  };
}

/** Lịch sắp theo thứ rồi giờ bắt đầu để câu gợi ý ngày đọc đúng thứ tự. */
export function mapAttendanceClassOption(dto: AttendanceClassOptionDto): AttendanceClassOption {
  return {
    id: dto.id,
    name: dto.name,
    subjectName: dto.subjectName,
    schedules: dto.schedules
      .map(mapSchedule)
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)),
  };
}
