/**
 * Kiểu công khai của Design/Components/Toolbar.md mục *API* — cấu hình khai báo trung tính nghiệp vụ (ADR-0145
 * quyết định 10). Không khoá nào mang tên nghiệp vụ; nhãn đến từ khoá dịch do nơi dùng truyền. `Toolbar` không biết
 * quyền: nơi dùng tính `hidden`, `disabled` từ quyền và điều kiện (luật F11).
 */
import type { CoreIconName } from '../icon/public-api';

/** Một hành động khai báo. */
export interface ToolbarAction {
  /** Khoá trung tính, phát lại trong `actionTriggered`. */
  readonly id: string;
  readonly labelKey: string;
  /** Tên icon ổn định (Icons.md §5); không khai thì dùng icon mặc định của vai. */
  readonly icon?: CoreIconName;
  /** Thiếu quyền: không vẽ — không có nút mờ. */
  readonly hidden?: boolean;
  /** Sai trạng thái: vô hiệu, giữ focus, lý do ở `disabledReasonKey` (bắt buộc khi `disabled`). */
  readonly disabled?: boolean;
  readonly disabledReasonKey?: string;
}

/**
 * Hành động phụ (Nhập, Xuất) — `display` chọn nút chỉ icon hay nút chữ (Toolbar.md mục *Biến thể*, người dùng chốt
 * 2026-11-17). Mặc định: `export` và `import` đều là `'icon'` (ADR-0158 quyết định 21). Nút chỉ icon mang `aria-label` và tooltip cùng
 * chữ nhãn. Chế độ chọn bỏ qua cho `export` — nhãn *Xuất N* mang số lượng nên luôn có chữ. Không có ở `primary`, `bulk`.
 */
export interface ToolbarSecondaryAction extends ToolbarAction {
  readonly display?: 'icon' | 'label';
}

/**
 * Hành động hàng loạt — `variant` phải khai. `confirmKey` (tiêu đề hộp xác nhận, có `{{n}}`) bắt buộc khi `danger`, tuỳ
 * chọn khi `neutral` (có thì hỏi, không có thì gửi ngay). `confirmMessageKey` là dòng mô tả hậu quả, chỉ có nghĩa khi
 * có `confirmKey`, nhận `{{n}}` như `confirmKey`. KHÔNG có trường mức hộp: `Toolbar` suy từ `variant` — `danger` → hộp
 * `danger`, `neutral` có `confirmKey` → hộp `warning` (Toolbar.md *API*, Dialog.md bảng *Ba mức*).
 */
export interface ToolbarBulkAction extends ToolbarAction {
  readonly variant: 'danger' | 'neutral';
  readonly confirmKey?: string;
  readonly confirmMessageKey?: string;
}

/** Một định dạng của Xuất: `id` phát lại ở `ToolbarActionEvent.format`, `labelKey` là tên định dạng, không kèm động từ (ADR-0158 quyết định 33). */
export interface ToolbarExportFormat {
  readonly id: string;
  readonly labelKey: string;
}

/**
 * Xuất — thêm định dạng nơi dùng đọc lại khi nhận sự kiện. `bySelection` (mặc định `false`): bật thì chế độ chọn vẽ
 * *Xuất N* và `DataGrid` dựng cột chọn dù không có hành động hàng loạt; không bật thì `export` chỉ ở chế độ thường
 * (theo bộ lọc). Nơi dùng bật chỉ khi máy chủ nhận phạm vi theo khoá cho Xuất.
 */
export interface ToolbarExportAction extends ToolbarSecondaryAction {
  /**
   * Không khai hay một định dạng: bấm là phát ngay. Từ hai: nút mở menu định dạng (pull-down), chọn một mục thì phát kèm
   * `format` (Toolbar.md *Chọn định dạng Xuất*).
   */
  readonly formats?: readonly ToolbarExportFormat[];
  readonly bySelection?: boolean;
}

/**
 * Liên kết phụ trong menu `…` — lối tắt sang một TRANG KHÁC có liên quan tới danh sách, không phải hành động trên dữ
 * liệu của nó. Chọn mục là điều hướng thật của router: không phát `actionTriggered`. Quyền do nơi dùng tính, `Toolbar`
 * chỉ nhận `hidden` (luật F11) — nên không có trường `permission`.
 */
export interface ToolbarLink {
  readonly id: string;
  readonly labelKey: string;
  /** Đường dẫn tuyệt đối trong ứng dụng, đưa thẳng vào `routerLink`. */
  readonly route: string;
  readonly hidden?: boolean;
}

/** Cấu hình của thanh. Không khai = không có. */
export interface ToolbarConfig {
  /** `labelKey` là nhãn truy cập của ô tìm; thiếu thì dùng `placeholderKey`. */
  readonly search?: { readonly placeholderKey: string; readonly labelKey?: string };
  readonly filter?: boolean;
  readonly views?: boolean;
  readonly columns?: boolean;
  readonly primary?: ToolbarAction;
  readonly import?: ToolbarSecondaryAction;
  readonly export?: ToolbarExportAction;
  readonly bulk?: readonly ToolbarBulkAction[];
  readonly links?: readonly ToolbarLink[];
}

/** Phạm vi của một hành động. Hành động chính và Nhập luôn `none`. */
export type ToolbarScope =
  | { readonly kind: 'none' }
  | { readonly kind: 'keys'; readonly keys: readonly (string | number)[] }
  | { readonly kind: 'all-results' };

/** Sự kiện duy nhất cho mọi hành động. */
export interface ToolbarActionEvent {
  readonly id: string;
  readonly scope: ToolbarScope;
  /** Chỉ có ở Xuất khi `export.formats` có ít nhất một mục: `id` của định dạng đã chọn (khai một thì chính `id` đó). */
  readonly format?: string;
}

/**
 * Lựa chọn hiện tại. `count > 0` hay `allResults` thì vào chế độ chọn. `keys` không có trong bảng kiểu của spec:
 * `Toolbar` không giữ lựa chọn nên cần khoá để dựng phạm vi `keys` — `DataGrid` truyền, nơi dùng đứng riêng truyền
 * nếu có hành động hàng loạt.
 */
export interface ToolbarSelection {
  readonly count: number;
  readonly otherPagesCount: number;
  readonly offerAllResults: boolean;
  readonly allResults: boolean;
  readonly keys?: readonly (string | number)[];
}

export const TOOLBAR_NO_SELECTION: ToolbarSelection = {
  count: 0,
  otherPagesCount: 0,
  offerAllResults: false,
  allResults: false,
};

/** Một cột cho hộp Cài đặt cột; cột `locked` luôn hiện. */
export interface ToolbarColumn {
  readonly key: string;
  readonly labelKey: string;
  readonly locked?: boolean;
}

/** Hiện/ẩn và thứ tự cột — thuộc chế độ xem đã lưu; không lưu độ rộng. */
export interface ToolbarColumnState {
  readonly key: string;
  readonly visible: boolean;
}
