import type { OpenEnrollmentDto, StudentDto } from '../models/student.dto';
import type { OpenEnrollment, Student } from '../models/student.model';

export function mapOpenEnrollment(dto: OpenEnrollmentDto): OpenEnrollment {
  return {
    id: dto.id,
    classId: dto.classId,
    className: dto.className,
    startDate: dto.startDate,
  };
}

/** Tên trường theo card Học sinh — không đổi tên ở đây (fe-api-client.md §4.2). */
export function mapStudent(dto: StudentDto): Student {
  return {
    id: dto.id,
    fullName: dto.fullName,
    birthDate: dto.birthDate,
    schoolClass: dto.schoolClass,
    parentName: dto.parentName,
    parentPhone: dto.parentPhone,
    note: dto.note,
    status: dto.status,
    createdAt: dto.createdAt,
    version: dto.version,
  };
}
