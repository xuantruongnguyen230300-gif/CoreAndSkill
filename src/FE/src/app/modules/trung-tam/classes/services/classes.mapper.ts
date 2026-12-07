import type {
  ClassEffectiveFeeDto,
  ClassFeeDto,
  LookupDto,
  ScheduleLineDto,
  StudyClassDto,
  TeacherLookupDto,
} from '../models/class.dto';
import type {
  ClassEffectiveFee,
  ClassFee,
  ClassLookup,
  ScheduleLine,
  StudyClass,
} from '../models/class.model';

/** Giờ trên dây có thể là `HH:mm:ss`; model giữ `HH:mm` — đúng giá trị của ô `type="time"` bước một phút. */
const toHourMinute = (time: string): string => time.slice(0, 5);

function mapScheduleLine(dto: ScheduleLineDto): ScheduleLine {
  return {
    dayOfWeek: dto.dayOfWeek,
    startTime: toHourMinute(dto.startTime),
    endTime: toHourMinute(dto.endTime),
  };
}

/** Tên trường theo card Lớp học — không đổi tên ở đây (fe-api-client.md §4.2). Lịch sắp theo thứ rồi giờ bắt đầu. */
export function mapStudyClass(dto: StudyClassDto): StudyClass {
  return {
    id: dto.id,
    name: dto.name,
    subjectId: dto.subjectId,
    subjectName: dto.subjectName,
    teacherId: dto.teacherId,
    teacherName: dto.teacherName,
    teacherInactive: dto.teacherStatus === 'inactive',
    startDate: dto.startDate,
    endDate: dto.endDate,
    note: dto.note,
    schedules: dto.schedules
      .map(mapScheduleLine)
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)),
    version: dto.version,
  };
}

/** Các mức học phí theo thứ tự thời gian tăng dần. */
export function mapClassFees(dtos: readonly ClassFeeDto[]): ClassFee[] {
  return dtos
    .map((d) => ({ month: d.feeMonth.slice(0, 10), amount: d.amount }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export function mapEffectiveFee(dto: ClassEffectiveFeeDto): ClassEffectiveFee {
  return {
    month: dto.month.slice(0, 10),
    amount: dto.amount,
    from: dto.effectiveFrom === null ? null : dto.effectiveFrom.slice(0, 10),
  };
}

export function mapLookup(dto: LookupDto): ClassLookup {
  return { id: dto.id, name: dto.name };
}

/** Giáo viên: tên trên dây là `fullName` (teachers.md §1); model của ô chọn vẫn gọi chung là `name`. */
export function mapTeacherLookup(dto: TeacherLookupDto): ClassLookup {
  return { id: dto.id, name: dto.fullName };
}
