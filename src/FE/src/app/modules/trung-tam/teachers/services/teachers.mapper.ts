import type { TeacherDto } from '../models/teacher.dto';
import type { Teacher } from '../models/teacher.model';

/** Tên trường theo card Giáo viên — không đổi tên ở đây (fe-api-client.md §4.2). */
export function mapTeacher(dto: TeacherDto): Teacher {
  return {
    id: dto.id,
    fullName: dto.fullName,
    phone: dto.phone,
    status: dto.status,
    note: dto.note,
    subjects: dto.subjects.map((s) => ({ id: s.id, name: s.name })),
    createdAt: dto.createdAt,
    version: dto.version,
  };
}
