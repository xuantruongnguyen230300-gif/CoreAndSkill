/**
 * Hình dạng trên dây của học sinh — Contract Card Học sinh (backend-expert, endpoint `trung-tam/students`). Chỉ
 * `services/` được import tệp này (fe-api-client.md §4.1, luật F10).
 */
export type StudentStatusDto = 'studying' | 'on_hold' | 'left';

/** Một hình dạng cho mọi GET: dòng của danh sách và chi tiết. */
export interface StudentDto {
  readonly id: string;
  readonly fullName: string;
  /** `yyyy-MM-dd`; `null` khi chưa ai ghi. */
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
  readonly parentName: string | null;
  readonly parentPhone: string | null;
  readonly note: string | null;
  readonly status: StudentStatusDto;
  readonly createdAt: string | null;
  /** Token đồng thời, chuỗi mờ — gửi lại nguyên văn trong body PUT. */
  readonly version: string;
}

/** Thân `POST`: không có `status` — bản ghi mới luôn `studying` (HS-BR-01). Trường tuỳ chọn vắng = không ghi. */
export interface CreateStudentPayload {
  readonly fullName: string;
  readonly birthDate?: string;
  readonly schoolClass?: string;
  readonly parentName?: string;
  readonly parentPhone?: string;
  readonly note?: string;
}

/** Thân `PUT` thay toàn bộ trường: trường tuỳ chọn không gửi hoặc `null` là xoá về `null`. */
export interface UpdateStudentPayload {
  readonly fullName: string;
  readonly birthDate: string | null;
  readonly schoolClass: string | null;
  readonly parentName: string | null;
  readonly parentPhone: string | null;
  readonly note: string | null;
  readonly status: StudentStatusDto;
  readonly version: string;
  /**
   * Chỉ có tác dụng khi `status` là `on_hold` hay `left` VÀ `true`: cùng giao dịch với việc lưu hồ sơ, máy chủ đặt
   * ngày ra cho MỌI ghi danh đang mở của học sinh (HS-BR-04). Vắng hay `false` là "Giữ nguyên".
   */
  readonly closeEnrollments?: boolean;
  /** `yyyy-MM-dd`; vắng thì máy chủ lấy hôm nay (giờ +07:00). Chỉ đi cùng `closeEnrollments: true`. */
  readonly enrollmentEndDate?: string;
}

/** Một ghi danh đang mở của học sinh — `GET students/{id}/open-enrollments`, mảng trần (khối HS-BR-04). */
export interface OpenEnrollmentDto {
  readonly id: string;
  readonly classId: string;
  readonly className: string;
  /** `yyyy-MM-dd`. */
  readonly startDate: string;
}

/** `data` của `POST` — không có `version` (nó do cơ sở dữ liệu sinh lúc commit). */
export interface CreatedStudentDto {
  readonly id: string;
}
