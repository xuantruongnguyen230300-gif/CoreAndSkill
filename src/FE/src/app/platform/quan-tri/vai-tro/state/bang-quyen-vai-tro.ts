import type {
  CheckMatrixCell,
  CheckMatrixColumn,
  CheckMatrixGroup,
} from '../../../../shared/components/check-matrix/public-api';
import type { QuyenManHinh, QuyenVaiTro } from '../models/quyen-vai-tro.model';

/** Dịch một khoá; khoá thiếu bản dịch thì lùi về `duPhong` (Design/Screens/11-vai-tro.md, mục *Câu chữ*). */
export type DichHoacLui = (khoa: string, duPhong: string) => string;

/** Mã khoá gốc cấp phân quyền (ADR-0051, ADR-0159 quyết định 3) — ô này khoá với vai trò hệ thống (quyết định 16). */
export const MA_KHOA_PHAN_QUYEN = 'core.role.grant';

/** Khoá cột bắt buộc của bảng quyền: tick một thao tác tự tick *Xem* (ADR-0159 quyết định 2, chỉ ở FE). */
export const COT_XEM = 'read';

/** Nhóm của màn Core có `moduleKey` `null` — khoá dịch `permission.group.core`. */
const NHOM_CORE = 'core';

/**
 * Cột chuẩn theo thứ tự đầu tiên xuất hiện của các `action` mang `isStandard` trong response (Screens/11, *Cần chốt* 11):
 * BE trả thao tác chuẩn theo thứ tự chuẩn trong từng màn. Nhãn cột là khoá chung `permission.action.<action>`.
 */
export function dungCot(quyen: QuyenVaiTro, dich: DichHoacLui): readonly CheckMatrixColumn[] {
  const thuTu: string[] = [];
  for (const m of quyen.screens) {
    for (const a of m.actions) {
      if (a.isStandard && !thuTu.includes(a.action)) thuTu.push(a.action);
    }
  }
  return thuTu.map((action) => ({
    key: action,
    label: dich(`permission.action.${action}`, action),
  }));
}

/**
 * Nhóm theo `moduleKey` (null là Core), giữ thứ tự response; mỗi màn một hàng dựng từ DANH MỤC trong response — kể cả màn
 * chưa tick ô nào (permissions.md §2 điểm 2). `goc` là tập `permissionId` máy chủ đang giữ — dấu "đã đổi" so với nó, không so
 * với `granted` của response, vì sau khi lưu mốc dời về tập vừa gửi mà chưa cần đọc lại.
 */
export function dungNhom(
  quyen: QuyenVaiTro,
  goc: ReadonlySet<string>,
  laHeThong: boolean,
  lyDoKhoaHeThong: string,
  dich: DichHoacLui,
): readonly CheckMatrixGroup[] {
  const theoNhom = new Map<string, QuyenManHinh[]>();
  for (const m of quyen.screens) {
    const khoa = m.moduleKey ?? NHOM_CORE;
    const ds = theoNhom.get(khoa);
    if (ds) ds.push(m);
    else theoNhom.set(khoa, [m]);
  }
  return [...theoNhom].map(([khoa, manHinh]) => ({
    key: khoa,
    label: dich(`permission.group.${khoa}`, khoa),
    rows: manHinh.map((m) => {
      const cells: Record<string, CheckMatrixCell> = {};
      const extras: CheckMatrixCell[] = [];
      for (const a of m.actions) {
        const o: CheckMatrixCell = {
          key: a.permissionId,
          label: a.isStandard ? a.action : dich(a.nameKey, a.code),
          baseline: goc.has(a.permissionId),
          lockedReason: laHeThong && a.code === MA_KHOA_PHAN_QUYEN ? lyDoKhoaHeThong : undefined,
        };
        if (a.isStandard) cells[a.action] = o;
        else extras.push(o);
      }
      return { key: m.resourceKey, label: dich(m.nameKey, m.resourceKey), cells, extras };
    }),
  }));
}

/** Tập `permissionId` đang cấp theo response. */
export function tapDaCap(quyen: QuyenVaiTro): ReadonlySet<string> {
  return new Set(
    quyen.screens.flatMap((m) => m.actions.filter((a) => a.granted).map((a) => a.permissionId)),
  );
}

/** `permissionId` của ô khoá riêng — vai trò hệ thống × `core.role.grant`. */
function oKhoaRieng(quyen: QuyenVaiTro, laHeThong: boolean): ReadonlySet<string> {
  if (!laHeThong) return new Set();
  return new Set(
    quyen.screens.flatMap((m) =>
      m.actions.filter((a) => a.code === MA_KHOA_PHAN_QUYEN).map((a) => a.permissionId),
    ),
  );
}

/**
 * Áp dữ liệu mới TỪ MÁY CHỦ lên bản đang sửa (Screens/11 mục *Áp lại sau 409*) — không bỏ thay đổi, không tự lưu. Giá trị đích
 * chỉ là ô người dùng đã đổi so với mốc CŨ; ô không chạm lấy giá trị máy chủ mới; ô không còn trong danh mục thì thay đổi
 * rơi; ô khoá riêng không áp (giữ giá trị máy chủ). Cùng luật cho GET sau 409 và cho lần tải lại bất kỳ.
 */
export function apLaiSauTai(
  moi: QuyenVaiTro,
  laHeThong: boolean,
  dangSua: ReadonlySet<string>,
  gocCu: ReadonlySet<string>,
): readonly string[] {
  const gocMoi = tapDaCap(moi);
  const khoa = oKhoaRieng(moi, laHeThong);
  const ketQua: string[] = [];
  for (const m of moi.screens) {
    for (const a of m.actions) {
      const id = a.permissionId;
      const chamVao = dangSua.has(id) !== gocCu.has(id);
      const dich = chamVao && !khoa.has(id) ? dangSua.has(id) : gocMoi.has(id);
      if (dich) ketQua.push(id);
    }
  }
  return ketQua;
}

/** Số ô chuyển từ có sang không so với mốc — đếm cho câu hỏi "gỡ N quyền?". */
export function demOGo(goc: ReadonlySet<string>, dangSua: ReadonlySet<string>): number {
  let dem = 0;
  for (const id of goc) if (!dangSua.has(id)) dem++;
  return dem;
}

/** Có ô nào khác mốc. */
export function coThayDoi(goc: ReadonlySet<string>, dangSua: ReadonlySet<string>): boolean {
  if (goc.size !== dangSua.size) return true;
  for (const id of dangSua) if (!goc.has(id)) return true;
  return false;
}

/** Thân `PUT` — phủ ĐỦ mọi khoá cấp được của danh mục, `granted` theo bản đang sửa (permissions.md §3 luật 3). */
export function dungEntries(
  quyen: QuyenVaiTro,
  dangSua: ReadonlySet<string>,
): readonly { readonly permissionId: string; readonly granted: boolean }[] {
  return quyen.screens.flatMap((m) =>
    m.actions.map((a) => ({ permissionId: a.permissionId, granted: dangSua.has(a.permissionId) })),
  );
}
