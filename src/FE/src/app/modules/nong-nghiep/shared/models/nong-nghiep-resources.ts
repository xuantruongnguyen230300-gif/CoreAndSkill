/**
 * Các tài nguyên của module `nong-nghiep` — mỗi tài nguyên là MỘT màn hình và một nhóm khoá quyền
 * `nong-nghiep.<tài-nguyên>.<thao-tác>` (ADR-0176 quyết định 2.1; chuỗi khớp `NongNghiepResourceKeys` ở phía máy chủ).
 * Chỉ khoá và hàm dựng chuỗi — không khai hình dạng bản ghi của từng tài nguyên (đó là việc của lượt dựng màn đó).
 */
export const NONG_NGHIEP_RESOURCES = [
  'crop-groups',
  'crop-species',
  'agri-products',
  'crop-varieties',
  'active-ingredients',
  'pesticides',
  'fertilizers',
  'equipment',
  'input-suppliers',
  'diseases',
  'pathogens',
  'disease-locations',
  'price-bank',
  'production-groups',
  'management-boards',
  'households',
  'plots',
  'production-processes',
  'disease-regulations',
  'seasons',
  'production-plans',
  'cost-plans',
  'tasks',
  'disease-diaries',
  'yield-forecasts',
  // Pha 3 (kho vật tư): tám màn của nhóm *Quản lý kho vật tư*.
  'material-warehouse-config',
  'material-warehouses',
  'material-opening-stocks',
  'material-receipts',
  'material-issues',
  'material-transfers',
  'material-stocktakes',
  'material-requisitions',
  // Pha 4 (thu mua, thu hoạch): bốn màn của nhóm *Thu mua, thu hoạch*.
  'procurement-plans',
  'harvests',
  'purchase-orders',
  'sale-requests',
  // Pha 6 (kiểm soát nội bộ, thông báo): nhóm câu hỏi, câu hỏi, bộ câu hỏi, kế hoạch kiểm soát, phiếu đánh giá, thông báo hệ thống, lịch sử.
  'question-groups',
  'questions',
  'question-sets',
  'control-plans',
  'control-assessments',
  'system-notices',
  'notice-history',
  // Pha 5 (kho nông sản): bảy màn của nhóm *Quản lý kho nông sản* và danh mục Phân loại sản phẩm (khoá quyền riêng `classification`, không có màn).
  'produce-warehouse-config',
  'produce-warehouses',
  'produce-opening-stocks',
  'produce-receipts',
  'produce-issues',
  'produce-transfers',
  'produce-stocktakes',
  'classification',
] as const;

export type NongNghiepResource = (typeof NONG_NGHIEP_RESOURCES)[number];

/** Mười một tài nguyên có nút *Thêm từ hệ thống* và hai endpoint `library` (card `library.md`). */
export const LIBRARY_RESOURCES = [
  'crop-groups',
  'crop-species',
  'agri-products',
  'crop-varieties',
  'active-ingredients',
  'pesticides',
  'fertilizers',
  'equipment',
  'diseases',
  'pathogens',
  'disease-locations',
] as const satisfies readonly NongNghiepResource[];

export type LibraryResource = (typeof LIBRARY_RESOURCES)[number];

/**
 * Thao tác của một khoá quyền; `add-from-system` là thao tác riêng của mười một danh mục có thư viện mẫu; `library` là của
 * quy trình sản xuất (thư viện quy trình mẫu); `update-status` là của quy định xử lý dịch bệnh (bật/tắt Hoạt động); `launch`, `transition`, `assign` là của mùa vụ (Khởi chạy; Hoàn thành và Huỷ; Gán vườn); `report`, `approve` là của công việc (Báo hoàn thành; Duyệt và Yêu cầu làm lại) và `report` của dự báo (Nhập dự báo); `close` là Đóng kỳ dự báo (và Chốt sổ tồn đầu kỳ); `post` là Ghi sổ, Điều chuyển, Cân bằng của chứng từ kho; `carry-forward` là Kết chuyển kho; `confirm` là Chốt, Hoàn thành kế hoạch thu mua và Xác nhận, Từ chối phiếu yêu cầu bán hàng; `complete` là Hoàn thành phiếu thu mua; `receive-approve` là Duyệt, Từ chối nhận của kho nhận (phiếu nhập nông sản).
 */
export type NongNghiepAction =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'import'
  | 'export'
  | 'add-from-system'
  | 'library'
  | 'update-status'
  | 'launch'
  | 'transition'
  | 'assign'
  | 'report'
  | 'approve'
  | 'close'
  | 'post'
  | 'carry-forward'
  | 'confirm'
  | 'complete'
  | 'lock'
  | 'cancel'
  | 'perform'
  | 'send'
  | 'receive-approve';

/** `nong-nghiep.crop-groups.read` — luôn dựng từ khoá tài nguyên, không gõ tay chuỗi khoá ở chỗ khác. */
export function nongNghiepPermission(
  resource: NongNghiepResource,
  action: NongNghiepAction,
): string {
  return `nong-nghiep.${resource}.${action}`;
}

/** Bộ khoá của một tài nguyên, đủ cho mọi màn danh mục: màn chỉ dùng các khoá nó thật sự có ở phía máy chủ. */
export function catalogPermissions(resource: NongNghiepResource): {
  readonly read: string;
  readonly create: string;
  readonly update: string;
  readonly delete: string;
  readonly import: string;
  readonly export: string;
  readonly addFromSystem: string;
} {
  return {
    read: nongNghiepPermission(resource, 'read'),
    create: nongNghiepPermission(resource, 'create'),
    update: nongNghiepPermission(resource, 'update'),
    delete: nongNghiepPermission(resource, 'delete'),
    import: nongNghiepPermission(resource, 'import'),
    export: nongNghiepPermission(resource, 'export'),
    addFromSystem: nongNghiepPermission(resource, 'add-from-system'),
  };
}

/** Đường dẫn endpoint ngắn: interceptor ghép base (luật F19). `/nong-nghiep/crop-groups`. */
export function nongNghiepApiPath(resource: NongNghiepResource): string {
  return `/nong-nghiep/${resource}`;
}

/** `crop-groups` → `cropGroups` — đoạn tài nguyên của khoá dịch `nongNghiep.<tn>.*` (spec màn 44, *Tên không gian dịch*). */
export function resourceI18nSegment(resource: NongNghiepResource): string {
  return resource.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

/** Đường dẫn màn của tài nguyên trong ứng dụng: `/nong-nghiep/crop-groups` (menu seed ở phía máy chủ dùng đúng đường này). */
export function nongNghiepRoute(resource: NongNghiepResource): string {
  return `/nong-nghiep/${resource}`;
}
