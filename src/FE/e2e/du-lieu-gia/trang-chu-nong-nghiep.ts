// Dữ liệu giả của trang chủ Manager Green (module Nông nghiệp, Screens/79-nong-nghiep-trang-chu-nong-nghiep.md). Hình dạng theo
// `modules/nong-nghiep/home/models/home.dto.ts` và `shared/models/household-scope.dto.ts`; endpoint theo card
// `docs/contracts/du-an/home.md` §1 (`GET nong-nghiep/home/overview`), §2 (`GET nong-nghiep/home/farmer`) và
// `me-household.md` §1 (`GET nong-nghiep/me/household`). Phản hồi cố định, không đọc query.
import type {
  FarmerHomeDto,
  HomeOverviewDto,
} from '../../src/app/modules/nong-nghiep/home/models/home.dto';
import type { HouseholdScopeDto } from '../../src/app/modules/nong-nghiep/shared/models/household-scope.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { thanhCong } from '../ha-tang/envelope';
import { trangDanhSach } from './chung';

/** 12 tháng 12/2025 → 11/2026, đủ phần tử như card; tháng 03/2026 không có nhật ký. */
function muoiHaiThangNhatKy(): HomeOverviewDto['diaryMonths'] {
  return Array.from({ length: 12 }, (_, i) => {
    const index = 2025 * 12 + 11 + i;
    const month = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`;
    return { month, count: month === '2026-03-01' ? 0 : 2 + i };
  });
}

/** Dashboard đơn vị đủ mọi khối (người dùng có quyền Xem mọi nguồn): bảy thẻ số, ba biểu đồ, hai công việc quá hạn. */
export function tongQuanNongNghiepDto(): HomeOverviewDto {
  return {
    asOf: '2026-11-28',
    seasonsRunning: 4,
    overdueTasks: 3,
    pendingTasks: 5,
    pendingRequisitions: 1,
    pendingProduceReceipts: 2,
    households: { active: 12, productionGroups: 3 },
    plotAreaHa: 8.5,
    tasksByStatus: { notStarted: 10, pending: 5, rework: 1, overdue: 3, completed: 20 },
    seasonsByStatus: { created: 1, inSeason: 4, completed: 2, cancelled: 0 },
    diaryMonths: muoiHaiThangNhatKy(),
    topOverdueTasks: [
      {
        id: '0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b01',
        name: 'Bón phân',
        seasonId: '0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02',
        seasonName: 'Tía tô vụ xuân',
        plotId: '0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03',
        plotName: 'Vườn A',
        householdId: '0193a4d0-4f5e-7b71-9d44-9c5b6a7f8e04',
        householdName: 'Nguyễn Thị Xuân',
        plannedEndDate: '2026-11-20',
        daysOverdue: 8,
      },
      {
        id: '0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b02',
        name: 'Tưới nước',
        seasonId: '0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02',
        seasonName: 'Tía tô vụ xuân',
        plotId: '0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d04',
        plotName: 'Vườn B',
        householdId: '0193a4d0-4f5e-7b71-9d44-9c5b6a7f8e05',
        householdName: 'Trần Văn Bình',
        plannedEndDate: '2026-11-25',
        daysOverdue: 3,
      },
    ],
  };
}

/** `GET nong-nghiep/home/overview` — dashboard đơn vị, mặc định đủ mọi khối. */
export function tongQuanNongNghiep(dto: HomeOverviewDto = tongQuanNongNghiepDto()): CaGia {
  return { phuongThuc: 'GET', duongDan: '/nong-nghiep/home/overview', phanHoi: thanhCong(dto) };
}

/** `GET nong-nghiep/me/household` — tài khoản không liên kết nông hộ nào (`data: null`): trang chủ chọn dashboard đơn vị. */
export function phamViNongHoKhongCo(): CaGia {
  return { phuongThuc: 'GET', duongDan: '/nong-nghiep/me/household', phanHoi: thanhCong(null) };
}

/** Tài khoản Nông hộ: liên kết đúng một hộ. */
export function phamViNongHo(): HouseholdScopeDto {
  return {
    householdId: '0193a4d0-4f5e-7b71-9d44-9c5b6a7f8e04',
    householdCode: 'NH-0001',
    householdName: 'Nguyễn Thị Xuân',
    productionGroupId: '0193a4d0-2d3c-7f51-9b22-7a3f4e5d6c02',
    productionGroupName: 'Nhóm sản xuất lúa Phước Lý',
  };
}

/** `GET nong-nghiep/me/household` — phiên liên kết một nông hộ: trang chủ chọn trang của tài khoản Nông hộ. */
export function phamViNongHoCoLienKet(): CaGia {
  return {
    phuongThuc: 'GET',
    duongDan: '/nong-nghiep/me/household',
    phanHoi: thanhCong(phamViNongHo()),
  };
}

/** Trang Nông hộ đủ mọi khối: năm thẻ số, hai việc cần làm, một phiếu đánh giá. */
export function trangNongHoDto(): FarmerHomeDto {
  return {
    asOf: '2026-11-28',
    household: { ...phamViNongHo(), isActive: true },
    plots: { count: 1, areaHa: 1.9 },
    seasonsParticipating: 1,
    todoTasks: 2,
    overdueTasks: 1,
    pendingRequisitions: 0,
    todoList: [
      {
        id: '0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b01',
        name: 'Bón phân',
        seasonId: '0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02',
        seasonName: 'Tía tô vụ xuân',
        plotId: '0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03',
        plotName: 'Vườn A',
        plannedEndDate: '2026-11-20',
        status: 'NOT_STARTED',
        displayStatus: 'OVERDUE',
      },
      {
        id: '0193a4f0-1c2b-7e40-8a11-6f2e3d4c5b03',
        name: 'Làm cỏ',
        seasonId: '0193a4e0-2d3c-7f51-9b22-7a3f4e5d6c02',
        seasonName: 'Tía tô vụ xuân',
        plotId: '0193a4d0-3e4d-7a60-8c33-8b4a5f6e7d03',
        plotName: 'Vườn A',
        plannedEndDate: '2026-12-03',
        status: 'REWORK',
        displayStatus: 'REWORK',
      },
    ],
    recentAssessments: [
      {
        id: '0193a500-5a6b-7c82-8e55-0d6c7b8a9f05',
        controlPlanId: '0193a4ff-6b7c-7d93-9f66-1e7d8c9b0a06',
        controlPlanName: 'Kiểm tra vệ sinh vườn quý 4',
        completedAt: '2026-11-25T03:12:00+00:00',
        scorePercent: 82.5,
        passed: true,
      },
    ],
  };
}

/** `GET nong-nghiep/home/farmer` — trang của tài khoản Nông hộ. */
export function trangNongHo(dto: FarmerHomeDto = trangNongHoDto()): CaGia {
  return { phuongThuc: 'GET', duongDan: '/nong-nghiep/home/farmer', phanHoi: thanhCong(dto) };
}

/**
 * Bộ ca của một phiên Nông hộ ở `/trang-chu`: phạm vi liên kết một hộ, danh sách nông hộ dùng làm nguồn tra (`GET
 * nong-nghiep/households` — `HouseholdScopeStore` đọc nó để biết hộ còn hoạt động) và trang của hộ. Khai SAU bộ kịch bản.
 */
export function kichBanTrangNongHo(): readonly CaGia[] {
  const ho = phamViNongHo();
  return [
    phamViNongHoCoLienKet(),
    {
      phuongThuc: 'GET',
      duongDan: '/nong-nghiep/households',
      phanHoi: trangDanhSach([
        { id: ho.householdId, code: ho.householdCode, name: ho.householdName, isActive: true },
      ]),
    },
    trangNongHo(),
  ];
}
