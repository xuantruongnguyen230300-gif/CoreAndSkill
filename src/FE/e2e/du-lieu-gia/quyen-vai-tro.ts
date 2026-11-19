// Dữ liệu giả của trang chi tiết vai trò. Card nguồn: docs/contracts/roles.md §5 (`GET /core/roles/{id}`) và
// docs/contracts/permissions.md §4 (`GET /core/roles/{id}/permissions`): `screens` liệt kê MỌI màn cấp được qua vai trò, mỗi
// màn mang mọi thao tác nó khai; `version` của hai lời đọc là MỘT token (token của vai trò).
import type { QuyenVaiTroDto } from '../../src/app/platform/quan-tri/vai-tro/models/quyen-vai-tro.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';
import { ID_VAI_TRO_HE_THONG, ID_VAI_TRO_THUONG, versionVaiTro } from './vai-tro';

/** Một thao tác: khoá đặc quyền không bao giờ có mặt (permissions.md §5). */
function thaoTac(
  stt: number,
  resource: string,
  action: string,
  isStandard: boolean,
  granted: boolean,
) {
  return {
    permissionId: `0192f3d0-0001-7000-8000-${String(stt).padStart(12, '0')}`,
    code: `${resource}.${action}`,
    action,
    nameKey: `permission.${resource}.${action}`,
    isStandard,
    granted,
  };
}

/**
 * Danh mục cấp được (permissions.md §3 luật 3: `PUT` phải phủ đủ MỌI khoá này) — hai màn Core, mỗi màn có thao tác chuẩn
 * và thao tác riêng. `daCap` là tập số thứ tự thao tác (`stt`) mà vai trò đang giữ. Số thứ tự cố định theo khoá để hai vai
 * trò dùng chung một danh mục, đúng như máy chủ: 1–6 là `core.user` (xem, thêm, sửa, xoá, xuất, khoá), 11–13 là `core.role`
 * (xem, thêm, phân quyền).
 */
/** `acts`: [số thứ tự, tên thao tác, là thao tác chuẩn]. */
interface MucDanhMuc {
  readonly resource: string;
  readonly nameKey: string;
  readonly order: number;
  readonly acts: readonly (readonly [number, string, boolean])[];
}

const DANH_MUC_QUYEN: readonly MucDanhMuc[] = [
  {
    resource: 'core.user',
    nameKey: 'resource.core.user',
    order: 10,
    acts: [
      [1, 'read', true],
      [2, 'create', true],
      [3, 'update', true],
      [4, 'delete', true],
      [5, 'export', true],
      [6, 'lock', false],
    ],
  },
  {
    resource: 'core.role',
    nameKey: 'resource.core.role',
    order: 20,
    acts: [
      [11, 'read', true],
      [12, 'create', true],
      [13, 'grant', false],
    ],
  },
];

/** Số thao tác của danh mục — số phần tử `entries` mà `PUT` phải gửi. */
export const SO_THAO_TAC_DANH_MUC = DANH_MUC_QUYEN.reduce((n, m) => n + m.acts.length, 0);

function quyenVaiTro(roleId: string, version: string, daCap: ReadonlySet<number>): QuyenVaiTroDto {
  return {
    roleId,
    version,
    screens: DANH_MUC_QUYEN.map((m) => ({
      resourceKey: m.resource,
      nameKey: m.nameKey,
      moduleKey: null,
      displayOrder: m.order,
      actions: m.acts.map(([stt, action, chuan]) =>
        thaoTac(stt, m.resource, action, chuan, daCap.has(stt)),
      ),
    })),
  };
}

/**
 * Bảng quyền của vai trò hệ thống (`isSystem`): xem, thêm của Người dùng, xem và phân quyền của Vai trò. Ô
 * `core.role.grant` đã cấp — với vai trò hệ thống nó bị khoá (ADR-0159 quyết định 16), nên trang vẽ một ô `readonly` kèm lý do.
 */
export function quyenVaiTroHeThong(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/core/roles/${ID_VAI_TRO_HE_THONG}/permissions`,
    phanHoi: thanhCong(quyenVaiTro(ID_VAI_TRO_HE_THONG, versionVaiTro(0), new Set([1, 2, 11, 13]))),
  };
}

/**
 * Bảng quyền của vai trò THƯỜNG ("Nhân viên"): chỉ có *Xem* của màn Vai trò. Màn Người dùng chưa có ô nào — tick một thao tác
 * ở đó phải tự tick *Xem* của cùng màn (permissions.md §6, "chỉ ở FE"); bỏ *Xem* của màn Vai trò là gỡ một quyền đã cấp.
 */
export function quyenVaiTroThuong(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/core/roles/${ID_VAI_TRO_THUONG}/permissions`,
    phanHoi: thanhCong(quyenVaiTro(ID_VAI_TRO_THUONG, versionVaiTro(1), new Set([11]))),
  };
}

/** Token mới mà `PUT` trả sau khi lưu (permissions.md §6): khác token của `GET`. */
export const VERSION_SAU_KHI_LUU = 'c7e2a915-0b4d-4f36-8a1e-5d9b3c6f2e70';

/** `PUT /core/roles/{id}/permissions` 200 — trả `version` mới của vai trò (permissions.md §6). */
export function luuQuyenThanhCong(idVaiTro: string = ID_VAI_TRO_THUONG): CaGia {
  return {
    phuongThuc: 'PUT',
    duongDan: `/core/roles/${idVaiTro}/permissions`,
    phanHoi: thanhCong({ version: VERSION_SAU_KHI_LUU }),
  };
}
