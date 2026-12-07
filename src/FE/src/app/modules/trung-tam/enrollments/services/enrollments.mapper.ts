import type { ClassOptionDto, EnrollmentDto, StudentOptionDto } from '../models/enrollment.dto';
import type { ClassOption, Enrollment, StudentOption } from '../models/enrollment.model';

/** Tên trường theo card Ghi danh — không đổi tên ở đây (fe-api-client.md §4.2); `createdAt` màn không dùng nên bỏ. */
export function mapEnrollment(dto: EnrollmentDto): Enrollment {
  return {
    id: dto.id,
    studentId: dto.studentId,
    studentName: dto.studentName,
    classId: dto.classId,
    className: dto.className,
    startDate: dto.startDate,
    endDate: dto.endDate,
    note: dto.note,
    status: dto.status,
    version: dto.version,
  };
}

export function mapStudentOption(dto: StudentOptionDto): StudentOption {
  return {
    id: dto.id,
    fullName: dto.fullName,
    birthDate: dto.birthDate,
    schoolClass: dto.schoolClass,
  };
}

export function mapClassOption(dto: ClassOptionDto): ClassOption {
  return { id: dto.id, name: dto.name, subjectName: dto.subjectName };
}
