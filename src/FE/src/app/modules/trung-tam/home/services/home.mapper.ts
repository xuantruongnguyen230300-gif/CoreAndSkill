import type { OverviewDto, TopDebtorDto } from '../models/home.dto';
import type { HomeDebtor, HomeOverview } from '../models/home.model';

/** Tên trường theo code BE — không đổi tên ở đây (fe-api-client.md §4.2). Thứ tự các mảng giữ nguyên máy chủ. */
export function mapOverview(dto: OverviewDto): HomeOverview {
  return {
    month: dto.month,
    studyingStudents: dto.studyingStudents,
    months: dto.months.map((m) => ({
      month: m.month,
      receivableAmount: m.receivableAmount,
      receivablePaid: m.receivablePaid,
      receivableRemaining: m.receivableRemaining,
      attendancePresent: m.attendancePresent,
      attendanceTotal: m.attendanceTotal,
      attendanceRate: m.attendanceRate,
    })),
    paidBySubject: dto.paidBySubject.map((s) => ({
      subjectId: s.subjectId,
      subjectName: s.subjectName,
      paid: s.paid,
    })),
    topClassesByPaid: dto.topClassesByPaid.map((c) => ({
      classId: c.classId,
      className: c.className,
      subjectId: c.subjectId,
      subjectName: c.subjectName,
      paid: c.paid,
    })),
    subjects: dto.subjects.map((s) => ({ subjectId: s.subjectId, subjectName: s.subjectName })),
  };
}

export function mapDebtor(dto: TopDebtorDto): HomeDebtor {
  return {
    studentId: dto.studentId,
    studentName: dto.studentName,
    classCount: dto.classCount,
    className: dto.className,
    oldestMonth: dto.oldestMonth,
    monthCount: dto.monthCount,
    remaining: dto.remaining,
  };
}
