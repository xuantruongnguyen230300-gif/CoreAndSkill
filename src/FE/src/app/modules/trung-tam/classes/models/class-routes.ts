import { ENROLLMENT_FILTER } from '../../enrollments/models/enrollment.model';

/**
 * Đường dẫn tuyệt đối của các màn Lớp học và màn Ghi danh đích — khai một chỗ để trang danh sách, form và chi tiết cùng
 * điều hướng. Khớp `app.routes.ts` (`trung-tam`) và `trung-tam.routes.ts` (`classes`, `enrollments`).
 */
export const CLASS_ROUTE = '/trung-tam/classes';

/**
 * Màn Ghi danh; tên tham số lọc theo lớp là tên dây của card danh sách ghi danh — chủ của nó là `ENROLLMENT_FILTER` của
 * feature `enrollments`, nơi danh sách đọc tham số này từ URL (Screens/41, chi tiết lớp *Cần chốt* 4).
 */
export const ENROLLMENTS_ROUTE = '/trung-tam/enrollments';
export const ENROLLMENTS_CLASS_FILTER = ENROLLMENT_FILTER.classId;

/** Nơi người dùng đã mở form Sửa: giá trị đặt vào `state` của điều hướng để Huỷ và Lưu về đúng chỗ (Screens/41). */
export type ClassFormOrigin = 'list' | 'detail';
