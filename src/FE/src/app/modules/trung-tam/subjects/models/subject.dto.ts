/**
 * Hình dạng trên dây của môn học — card `trung-tam/subjects` (backend-expert). Chỉ `services/` được import tệp này
 * (fe-api-client.md §4.1, luật F10).
 */
export interface SubjectDto {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

export interface CreateSubjectPayload {
  readonly name: string;
}

export interface UpdateSubjectPayload {
  readonly name: string;
  readonly version: string;
}

/** `data` của `POST` — chỉ có `id`. */
export interface CreatedSubjectDto {
  readonly id: string;
}
