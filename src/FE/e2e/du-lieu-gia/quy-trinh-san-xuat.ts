// Dữ liệu giả của màn Quy trình sản xuất (Screens/53-nong-nghiep-quy-trinh-san-xuat.md) — dành cho phép đo hiệu năng cây cấu trúc
// (`e2e/hieu-nang/nong-nghiep-cay.hieu-nang.ts`). Hình dạng theo `modules/nong-nghiep/production-processes/models/production-process.dto.ts`;
// endpoint theo card `docs/contracts/du-an/production-processes.md` §2 (`GET nong-nghiep/production-processes/{id}`) và §8 (`…/{id}/versions`).
// Cây sinh theo THAM SỐ (số giai đoạn, công đoạn mỗi giai đoạn, công việc mỗi công đoạn) để một phép đo dựng được cả cây nhỏ làm mẫu
// đối chứng lẫn cây ở giới hạn của card (≤ 50 giai đoạn, 200 công đoạn, 500 công việc — Screens/53 mục *Giới hạn cây*).
import type {
  ProcessStageDto,
  ProcessStepDto,
  ProcessTaskDto,
  ProductionProcessDto,
} from '../../src/app/modules/nong-nghiep/production-processes/models/production-process.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';
import { trangDanhSach } from './chung';

export const ID_QUY_TRINH_GIA = '0193b000-0000-7000-8000-000000000001';

/** Quyền của một người dùng đơn vị đủ để mở trang chi tiết và trang Sửa quy trình, chạm đủ nút của trang. */
export const QUYEN_QUY_TRINH: readonly string[] = [
  'nong-nghiep.production-processes.read',
  'nong-nghiep.production-processes.create',
  'nong-nghiep.production-processes.update',
  'nong-nghiep.production-processes.delete',
];

export interface HinhDangCay {
  readonly giaiDoan: number;
  readonly congDoanMoiGiaiDoan: number;
  readonly congViecMoiCongDoan: number;
}

/** 10 giai đoạn × 10 công đoạn × 5 công việc = đúng 500 công việc, 100 công đoạn: trong mọi giới hạn của card, ở mức tối đa số công việc. */
export const CAY_500_CONG_VIEC: HinhDangCay = {
  giaiDoan: 10,
  congDoanMoiGiaiDoan: 10,
  congViecMoiCongDoan: 5,
};

/** Quy trình mẫu của Screens/53 (đối chứng): ba giai đoạn × năm công đoạn × mười công việc là 150; cây nhỏ hơn dùng làm đường nền. */
export const CAY_NHO: HinhDangCay = { giaiDoan: 3, congDoanMoiGiaiDoan: 2, congViecMoiCongDoan: 2 };

/** UUID cố định theo số thứ tự, không ngẫu nhiên: hai lần chạy ra cùng dữ liệu. */
const idTheoSo = (loai: number, so: number): string =>
  `0193b${loai.toString(16).padStart(3, '0')}-0000-7000-8000-${so.toString(16).padStart(12, '0')}`;

export const soCongViec = (h: HinhDangCay): number =>
  h.giaiDoan * h.congDoanMoiGiaiDoan * h.congViecMoiCongDoan;

function congViec(so: string, stt: number, soThuTu: number): ProcessTaskDto {
  return {
    id: idTheoSo(3, soThuTu),
    number: so,
    name: `Công việc ${so} — bón phân, tưới nước, làm cỏ theo giai đoạn sinh trưởng`,
    instruction: null,
    isRequired: stt % 2 === 0,
    needsTechnicalCheck: stt % 3 === 0,
    needsApproval: stt % 5 === 0,
    isRecurring: false,
    startDay: stt,
    endDay: stt + 2,
    laborCostType: null,
    laborNorm: null,
    materials: null,
  };
}

/** Cây ba cấp của dây: `stages[] → steps[] → tasks[]`. */
export function giaiDoanGia(h: HinhDangCay): readonly ProcessStageDto[] {
  let demCongViec = 0;
  let demCongDoan = 0;
  return Array.from({ length: h.giaiDoan }, (_, g): ProcessStageDto => {
    const steps = Array.from({ length: h.congDoanMoiGiaiDoan }, (_, c): ProcessStepDto => {
      const soCongDoan = `${g + 1}.${c + 1}`;
      demCongDoan += 1;
      const tasks = Array.from({ length: h.congViecMoiCongDoan }, (_, v) => {
        demCongViec += 1;
        return congViec(`${soCongDoan}.${v + 1}`, v + 1, demCongViec);
      });
      return {
        id: idTheoSo(2, demCongDoan),
        number: soCongDoan,
        name: `Công đoạn ${soCongDoan}`,
        tasks,
      };
    });
    return { id: idTheoSo(1, g + 1), number: `${g + 1}`, name: `Giai đoạn ${g + 1}`, days: 14, steps };
  });
}

/** Quy trình ba cấp, bản nháp, đủ trường của `ProductionProcessDto` cho trang chi tiết và trang Sửa. */
export function quyTrinhDto(h: HinhDangCay): ProductionProcessDto {
  return {
    id: ID_QUY_TRINH_GIA,
    name: 'Quy trình trồng tía tô theo VietGAP',
    field: 'CROP',
    status: 'DRAFT',
    publishedVersionNo: 0,
    hasUnpublishedChanges: true,
    versionNo: null,
    cropSpeciesId: '0193b100-0000-7000-8000-000000000001',
    cropSpeciesCode: 'TT',
    cropSpeciesName: 'Tía tô',
    cropSpeciesIsActive: true,
    cropVarietyId: null,
    cropVarietyCode: null,
    cropVarietyName: null,
    cropVarietyIsActive: null,
    standard: 'VIETGAP',
    provinces: [{ code: '80', name: 'Tỉnh Tây Ninh' }],
    expectedYield: 12,
    yieldUnit: 'TON_PER_HA',
    baseUnit: 'KG',
    structureLevels: 3,
    totalDays: h.giaiDoan * 14,
    requireTaskApproval: false,
    description: null,
    stageCount: h.giaiDoan,
    stepCount: h.giaiDoan * h.congDoanMoiGiaiDoan,
    taskCount: soCongViec(h),
    stages: giaiDoanGia(h),
    steps: null,
    tasks: null,
    createdAt: '2026-11-01T03:00:00+00:00',
    createdBy: 'an.nv',
    updatedAt: '2026-11-02T03:00:00+00:00',
    updatedBy: 'an.nv',
    version: 'v1',
  };
}

/** `GET nong-nghiep/production-processes/{id}` — bản đang soạn, kèm cây. */
export function chiTietQuyTrinh(dto: ProductionProcessDto): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/nong-nghiep/production-processes/${dto.id}`,
    phanHoi: thanhCong(dto),
  };
}

/** `GET nong-nghiep/production-processes/{id}/versions` — chưa xuất bản phiên bản nào. */
export function lichSuPhienBanRong(id: string = ID_QUY_TRINH_GIA): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: `/nong-nghiep/production-processes/${id}/versions`,
    phanHoi: thanhCong([]),
  };
}

/**
 * Ba ca danh mục mà trang Sửa gọi ngay khi mở (`ProcessFormStore.init`): tỉnh (`administrative-units.md` §1), loài cây trồng làm nguồn ô
 * chọn (`catalog.md` §1) và giống của loài đang chọn. Trang chi tiết không gọi ba ca này.
 */
export function danhMucTrangSua(dto: ProductionProcessDto = quyTrinhDto(CAY_NHO)): readonly CaGia[] {
  return [
    {
      phuongThuc: 'GET',
      duongDan: '/nong-nghiep/administrative-units/provinces',
      phanHoi: thanhCong([{ code: '80', name: 'Tỉnh Tây Ninh' }]),
    },
    {
      phuongThuc: 'GET',
      duongDan: '/nong-nghiep/crop-species',
      phanHoi: trangDanhSach([
        {
          id: dto.cropSpeciesId,
          code: dto.cropSpeciesCode,
          name: dto.cropSpeciesName,
          isActive: true,
          baseUnit: dto.baseUnit,
        },
      ]),
    },
    { phuongThuc: 'GET', duongDan: '/nong-nghiep/crop-varieties', phanHoi: trangDanhSach([]) },
  ];
}
