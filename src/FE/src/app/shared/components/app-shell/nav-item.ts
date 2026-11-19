import type { CoreIconName } from '../icon/public-api';

/**
 * Một mục điều hướng của dải (Design/Components/AppShell.md §`SidenavComponent`; fe-ui-conventions.md §9).
 * `label` là chuỗi ĐÃ dịch — dải không nhận khoá dịch. Cây tối đa hai cấp (meta-menu.md §1).
 */
export interface CoreNavItem {
  label: string;
  icon?: CoreIconName;
  /** Tuyến của mục lá. Mục có `children` là nhóm mở/đóng, không điều hướng: `link` của nó bị bỏ qua (hành vi 7). */
  link?: string;
  /** So khớp đúng bằng thay vì theo tiền tố (trang tổng quan, "/"). */
  exact?: boolean;
  /** Số đếm hay chữ ngắn của việc cần xử lý; nằm trong tên truy cập. */
  badge?: string | number;
  children?: CoreNavItem[];
  /** Tiêu đề nhóm: mở/đóng các mục bên dưới (hành vi 12). */
  heading?: boolean;
  /** Hiện nhưng không dùng được — KHÔNG dùng cho "không có quyền" (mục đó do máy chủ lọc khỏi menu). */
  disabled?: boolean;
  /** Lý do của mục `disabled`, hiện bằng tooltip. */
  hint?: string;
}

/** Bỏ query, fragment và dấu `/` ở hai đầu: `/a/b/?x=1#y` → `a/b`. */
function chuanHoa(duongDan: string): string {
  return duongDan.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '');
}

/**
 * Mục `link` có phải tuyến hiện tại `route` không (AppShell.md hành vi 8): bỏ query và fragment; `exact` thì bằng
 * nhau, còn lại bằng nhau hoặc là tiền tố THEO RANH GIỚI ĐOẠN — `/a` khớp `/a/b`, không khớp `/ab`.
 */
export function khopTuyen(link: string | undefined, route: string, exact = false): boolean {
  if (link === undefined) return false;
  const muc = chuanHoa(link);
  const hienTai = chuanHoa(route);
  if (muc === hienTai) return true;
  if (exact) return false;
  return muc === '' ? false : hienTai.startsWith(`${muc}/`);
}

/** Mục, hay một mục con của nó, là tuyến hiện tại — nhóm chứa mục đang chọn mang hình chọn khi đóng hay ở dải icon. */
export function chuaTuyen(item: CoreNavItem, route: string): boolean {
  if (item.children?.length) return item.children.some((con) => chuaTuyen(con, route));
  return !item.heading && !item.disabled && khopTuyen(item.link, route, item.exact);
}
