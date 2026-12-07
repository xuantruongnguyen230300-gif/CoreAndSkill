import type { SubjectDto } from '../models/subject.dto';
import type { Subject } from '../models/subject.model';

/** Tên trường theo card Môn học — không đổi tên ở đây (fe-api-client.md §4.2). */
export function mapSubject(dto: SubjectDto): Subject {
  return { id: dto.id, name: dto.name, createdAt: dto.createdAt, version: dto.version };
}
