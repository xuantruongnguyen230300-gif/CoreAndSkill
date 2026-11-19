/**
 * Một mục của ô *Đơn vị* ở màn đăng nhập (Design/Screens/01-dang-nhap.md). Model màn hình, không phải của dây
 * (fe-api-client.md §4). Không `id`: máy chủ không trả (luật M2).
 */
export interface DonViDangNhap {
  /** Mã gửi làm `tenantCode` ở `POST /auth/login`. */
  readonly code: string;
  readonly name: string;
  /** Đơn vị hệ thống — màn đặt mục này ở nhóm riêng cuối danh sách. Không mang quyền gì. */
  readonly isSystem: boolean;
}
