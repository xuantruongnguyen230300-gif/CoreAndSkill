/**
 * Luật trạng thái của từng hành động — Design/Components/Toolbar.md mục *Trạng thái* (ẩn, vô hiệu có lý do, đang
 * chạy) và *Biến thể* (hai chế độ). Hàm thuần, tách khỏi component để kiểm bằng unit test (F26).
 */
import type { CoreIconName } from '../icon/public-api';
import type {
  ToolbarAction,
  ToolbarBulkAction,
  ToolbarConfig,
  ToolbarExportAction,
  ToolbarExportFormat,
  ToolbarScope,
  ToolbarSecondaryAction,
  ToolbarSelection,
} from './toolbar.types';

export type ToolbarRole = 'primary' | 'import' | 'export' | 'bulk';

/** Một khoá dịch kèm tham số — template dịch bằng pipe. */
export interface KhoaDich {
  readonly key: string;
  readonly params?: Readonly<Record<string, string>>;
}

/** Trạng thái để vẽ một nút. */
export interface ToolbarActionView {
  readonly id: string;
  readonly role: ToolbarRole;
  readonly label: KhoaDich;
  /** Nhãn của mục khi vào menu `…` (≤ 980px). Nhập mở form nên mang `…` (`Nhập…`); mọi vai khác bằng `label`. */
  readonly labelGop: KhoaDich;
  readonly icon: CoreIconName | null;
  /** Vai của `coreButton`: `neutral` → phụ, `danger` → `danger` (Toolbar.md *Cần chốt* 1, khuyến nghị). */
  readonly variant: 'primary' | 'secondary' | 'danger';
  readonly disabled: boolean;
  /** Lý do vô hiệu — hiện ở chú giải, nối bằng `aria-describedby` khi focus. */
  readonly reason: KhoaDich | null;
  /** Chú giải khi dùng được (Xuất nói theo bộ lọc hay theo dòng đã chọn). */
  readonly hint: KhoaDich | null;
  readonly busy: boolean;
  /** Nút chỉ icon (`display: 'icon'`): tên truy cập và tooltip là nhãn, không chữ thấy được. */
  readonly iconOnly: boolean;
  readonly confirmKey: string | null;
  /** Dòng mô tả hậu quả của hộp xác nhận; chỉ có khi có `confirmKey`. */
  readonly confirmMessageKey: string | null;
  /** Mức hộp suy từ `variant`: `danger` → `danger`, `neutral` có `confirmKey` → `warning`; không hỏi → `null`. */
  readonly confirmSeverity: 'warning' | 'danger' | null;
  readonly scope: ToolbarScope;
  /**
   * Mục của menu khi nút là nút kéo xuống: Nhập luôn (hai mục cố định), Xuất khai từ hai định dạng. Rỗng ở mọi nút còn lại —
   * các nút đó phát ngay.
   */
  readonly menu: readonly ToolbarMenuMuc[];
  /** `id` đi kèm `actionTriggered` khi nút phát ngay: Xuất khai đúng một định dạng. `null` ở mọi nút còn lại. */
  readonly format: string | null;
}

/** Một định dạng của menu Xuất. `gopKey`: khoá câu ghép động từ khi mục vào menu `…`. */
export interface ToolbarMenuMuc {
  readonly id: string;
  readonly labelKey: string;
  readonly gopKey: string;
}

export interface ToolbarContext {
  readonly selection: ToolbarSelection;
  readonly totalCount: number;
  readonly bulkLimit: number | null;
  readonly busy: Readonly<Record<string, boolean>>;
  readonly disabled: boolean;
  /** Định dạng số theo locale của ứng dụng. */
  readonly so: (n: number) => string;
}

const ICON_MAC_DINH: Readonly<Record<Exclude<ToolbarRole, 'bulk'>, CoreIconName>> = {
  primary: 'add',
  import: 'upload',
  export: 'download',
};

/** Câu của mục Nhập trong menu `…`: mở form nên có `…` (bảng dịch hàng 42). */
const KHOA_NHAP_GOP = 'chung.thanhCongCu.nhapGop';

const NONE: ToolbarScope = { kind: 'none' };

/** Mặc định hiển thị của hành động phụ: Xuất chỉ icon, Nhập chữ (Toolbar.md mục *Biến thể*). */
const HIEN_THI_MAC_DINH: Readonly<Record<'import' | 'export', 'icon' | 'label'>> = {
  import: 'icon',
  export: 'icon',
};

/** Đang ở chế độ chọn. */
export function laCheDoChon(s: ToolbarSelection): boolean {
  return s.count > 0 || s.allResults;
}

/** Phạm vi chọn hiện tại: theo khoá, hay mọi kết quả khớp bộ lọc. */
export function phamViChon(s: ToolbarSelection): ToolbarScope {
  if (s.allResults) return { kind: 'all-results' };
  return { kind: 'keys', keys: s.keys ?? [] };
}

/** Nhóm trái của chế độ thường: Nhập · Xuất · hàng loạt (gộp vào menu `…` khi hẹp). */
export function hanhDongPhu(config: ToolbarConfig, ctx: ToolbarContext): ToolbarActionView[] {
  const out: ToolbarActionView[] = [];
  const nhap = config.import;
  if (nhap && !nhap.hidden) out.push(dung(nhap, 'import', ctx, null, NONE));
  const xuat = xuatThuong(config, ctx);
  if (xuat) out.push(xuat);
  for (const b of config.bulk ?? []) {
    if (b.hidden) continue;
    out.push(dung(b, 'bulk', ctx, { key: 'chung.thanhCongCu.hangLoatChonTruoc' }, NONE));
  }
  return out;
}

/** Nút chính của chế độ thường; `null` khi không khai hay ẩn. */
export function hanhDongChinh(
  config: ToolbarConfig,
  ctx: ToolbarContext,
): ToolbarActionView | null {
  const p = config.primary;
  return p && !p.hidden ? dung(p, 'primary', ctx, null, NONE) : null;
}

/** Nhóm phải của chế độ chọn: Xuất · hàng loạt. */
export function hanhDongKhiChon(config: ToolbarConfig, ctx: ToolbarContext): ToolbarActionView[] {
  const s = ctx.selection;
  const out: ToolbarActionView[] = [];
  const x = config.export;
  // Xuất theo dòng chọn là tuỳ chọn của màn: không bật `bySelection` thì chế độ chọn không vẽ `export`.
  if (x && !x.hidden && x.bySelection) {
    if (s.allResults) {
      const view = dung(x, 'export', ctx, null, phamViChon(s));
      out.push({ ...view, iconOnly: false, hint: { key: 'chung.thanhCongCu.xuatGoiYBoLoc' } });
    } else {
      // Trần chỉ áp khi chọn theo khoá; `allResults` xuất theo bộ lọc, không gửi `ids`.
      const lyDo =
        ctx.bulkLimit !== null && s.count > ctx.bulkLimit
          ? { key: 'chung.thanhCongCu.xuatVuotTran', params: { tran: ctx.so(ctx.bulkLimit) } }
          : null;
      out.push({
        ...dung(x, 'export', ctx, lyDo, phamViChon(s)),
        iconOnly: false,
        label: { key: 'chung.thanhCongCu.xuatN', params: { n: ctx.so(s.count) } },
        hint: { key: 'chung.thanhCongCu.xuatGoiYDaChon', params: { n: ctx.so(s.count) } },
      });
    }
  }
  for (const b of config.bulk ?? []) {
    if (b.hidden) continue;
    let lyDo: KhoaDich | null = null;
    if (s.allResults) lyDo = { key: 'chung.thanhCongCu.hangLoatTatCa' };
    else if (ctx.bulkLimit !== null && s.count > ctx.bulkLimit) {
      lyDo = { key: 'chung.thanhCongCu.hangLoatVuotTran', params: { tran: ctx.so(ctx.bulkLimit) } };
    }
    out.push(dung(b, 'bulk', ctx, lyDo, phamViChon(s)));
  }
  return out;
}

function xuatThuong(config: ToolbarConfig, ctx: ToolbarContext): ToolbarActionView | null {
  const x = config.export;
  if (!x || x.hidden) return null;
  const lyDo = ctx.totalCount > 0 ? null : { key: 'chung.thanhCongCu.xuatTrong' };
  return {
    ...dung(x, 'export', ctx, lyDo, NONE),
    hint: { key: 'chung.thanhCongCu.xuatGoiYBoLoc' },
  };
}

/**
 * Dựng trạng thái một nút. Thứ tự lý do: thanh bị khoá (không lý do) → lý do của Toolbar (rỗng, chưa chọn, vượt trần)
 * → lý do do nơi dùng khai.
 */
function dung(
  a: ToolbarAction,
  role: ToolbarRole,
  ctx: ToolbarContext,
  lyDoThanh: KhoaDich | null,
  scope: ToolbarScope,
): ToolbarActionView {
  const bulk = role === 'bulk' ? (a as ToolbarBulkAction) : null;
  const lyDoNoiDung = a.disabled ? { key: a.disabledReasonKey ?? '' } : null;
  const reason = ctx.disabled ? null : (lyDoThanh ?? (lyDoNoiDung?.key ? lyDoNoiDung : null));
  return {
    id: a.id,
    role,
    label: { key: a.labelKey },
    labelGop: role === 'import' ? { key: KHOA_NHAP_GOP } : { key: a.labelKey },
    icon: a.icon ?? (role === 'bulk' ? null : ICON_MAC_DINH[role]),
    variant: role === 'primary' ? 'primary' : bulk?.variant === 'danger' ? 'danger' : 'secondary',
    disabled: ctx.disabled || lyDoThanh !== null || !!a.disabled,
    reason,
    hint: null,
    busy: !!ctx.busy[a.id],
    iconOnly:
      (role === 'import' || role === 'export') &&
      ((a as ToolbarSecondaryAction).display ?? HIEN_THI_MAC_DINH[role]) === 'icon',
    confirmKey: bulk ? (bulk.confirmKey ?? null) : null,
    confirmMessageKey: bulk?.confirmKey ? (bulk.confirmMessageKey ?? null) : null,
    confirmSeverity: bulk?.confirmKey ? (bulk.variant === 'danger' ? 'danger' : 'warning') : null,
    scope,
    menu: menuCua(a, role),
    format: dinhDangDonLe(a, role),
  };
}

/** Danh sách định dạng khai của Xuất; rỗng với vai khác. */
function dinhDangKhai(a: ToolbarAction, role: ToolbarRole): readonly ToolbarExportFormat[] {
  return role === 'export' ? ((a as ToolbarExportAction).formats ?? []) : [];
}

/**
 * Menu của nút kéo xuống: chỉ Xuất khai từ hai định dạng — mỗi định dạng một mục (Toolbar.md *Chọn định dạng Xuất*); ít hơn
 * thì phát ngay. Nhập không có menu: nó mở form nhập của nơi dùng.
 */
function menuCua(a: ToolbarAction, role: ToolbarRole): readonly ToolbarMenuMuc[] {
  const khai = dinhDangKhai(a, role);
  return khai.length >= 2
    ? khai.map(
        (f) =>
          ({
            id: f.id,
            labelKey: f.labelKey,
            gopKey: 'chung.thanhCongCu.xuatDinhDang',
          }) as const,
      )
    : [];
}

/** Đúng một định dạng: phát ngay, `format` mang `id` đó để nơi dùng không phải tự nhớ. */
function dinhDangDonLe(a: ToolbarAction, role: ToolbarRole): string | null {
  const khai = dinhDangKhai(a, role);
  return khai.length === 1 ? khai[0].id : null;
}
