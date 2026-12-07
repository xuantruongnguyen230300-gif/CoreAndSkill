// Dữ liệu giả cho phép đo lưới LỚN của module Nông nghiệp (`e2e/hieu-nang/nong-nghiep-luoi.hieu-nang.ts`): hàng chục nghìn dòng ở "máy chủ giả"
// trên mảng, ba màn đại diện — Nông hộ (Screens/50), Thuốc bảo vệ thực vật (Screens/46, nhóm vật tư) và Phiếu nhập kho nguyên vật liệu
// (Screens/64, nhóm phiếu kho). Hình dạng theo `households/models/household.dto.ts`, `pesticides/models/pesticide.dto.ts`,
// `shared/stock/models/stock.dto.ts`; mỗi ca là danh sách THEO TRANG (`caDanhSachTheoTrang`), nên màn hỏi trang nào nhận đúng trang đó
// và `totalCount` luôn là tổng của cả mảng. Dữ liệu sinh theo số thứ tự, không ngẫu nhiên.
import type { HouseholdDto } from '../../src/app/modules/nong-nghiep/households/models/household.dto';
import type { PesticideDto } from '../../src/app/modules/nong-nghiep/pesticides/models/pesticide.dto';
import type { StockDocumentDto } from '../../src/app/modules/nong-nghiep/shared/stock/models/stock.dto';
import type { CaGia } from '../ha-tang/api-gia';
import { caDanhSachTheoTrang, trangDanhSach } from './chung';

/** Số dòng của "máy chủ giả" cho mọi ca đo lưới lớn. */
export const SO_DONG_LON = 10_000;

const so = (n: number, rong = 4): string => String(n).padStart(rong, '0');
const uuid = (loai: number, n: number): string =>
  `0193c${loai.toString(16).padStart(3, '0')}-0000-7000-8000-${n.toString(16).padStart(12, '0')}`;

/** Quyền đọc/ghi đủ để màn hiện đủ nút của nó (cột menu `…` của dòng, nút Thêm, Xuất). */
export const QUYEN_LUOI_NONG_NGHIEP: readonly string[] = [
  'nong-nghiep.households.read',
  'nong-nghiep.households.create',
  'nong-nghiep.households.update',
  'nong-nghiep.households.delete',
  'nong-nghiep.households.export',
  'nong-nghiep.pesticides.read',
  'nong-nghiep.pesticides.create',
  'nong-nghiep.pesticides.update',
  'nong-nghiep.pesticides.delete',
  'nong-nghiep.pesticides.import',
  'nong-nghiep.pesticides.export',
  'nong-nghiep.material-receipts.read',
  'nong-nghiep.material-receipts.create',
  'nong-nghiep.material-receipts.update',
  'nong-nghiep.material-receipts.delete',
];

export function nongHoGia(soDong: number = SO_DONG_LON): readonly HouseholdDto[] {
  return Array.from({ length: soDong }, (_, i): HouseholdDto => {
    const n = i + 1;
    return {
      id: uuid(1, n),
      code: `NH-${so(n, 5)}`,
      name: `Nông hộ Nguyễn Văn ${so(n, 5)}`,
      phone: `09${so(n, 8)}`,
      email: null,
      gender: n % 2 === 0 ? 'MALE' : 'FEMALE',
      dateOfBirth: '1980-05-17',
      idNumber: `07918${so(n, 7)}`,
      idIssuePlace: 'Cục Cảnh sát QLHC về TTXH',
      idIssueDate: '2021-03-02',
      productionGroupId: uuid(2, (n % 50) + 1),
      productionGroupName: `Nhóm sản xuất lúa Phước Lý ${(n % 50) + 1}`,
      address: {
        provinceCode: '80',
        provinceName: 'Tỉnh Tây Ninh',
        wardCode: '80001',
        wardName: 'Xã Phước Lý',
        detail: `Ấp ${(n % 9) + 1}, số ${n}`,
        inCatalog: true,
      },
      userId: null,
      userName: null,
      userFullName: null,
      isActive: n % 7 !== 0,
      plotCount: (n % 5) + 1,
      totalAreaHa: ((n % 40) + 5) / 10,
      productionCapacity: (n % 30) + 1,
      version: 'v1',
    };
  });
}

export function thuocBvtvGia(soDong: number = SO_DONG_LON): readonly PesticideDto[] {
  return Array.from({ length: soDong }, (_, i): PesticideDto => {
    const n = i + 1;
    return {
      id: uuid(3, n),
      code: `TBV-${so(n, 5)}`,
      name: `Thuốc trừ sâu sinh học Bt ${so(n, 5)}`,
      isActive: n % 11 !== 0,
      source: n % 4 === 0 ? 'INHERITED' : 'ENTERPRISE',
      libraryKey: null,
      createdAt: '2026-10-01T03:00:00+00:00',
      createdBy: 'an.nv',
      updatedAt: null,
      updatedBy: null,
      version: 'v1',
      class: 'INSECTICIDE',
      unit: 'LIT',
      dosageForm: 'EC',
      packageForm: 'BOTTLE',
      distributionForm: 'COMMERCIAL',
      originCountry: 'VN',
      supplierId: uuid(4, (n % 20) + 1),
      supplierCode: `NCC-${so((n % 20) + 1, 3)}`,
      supplierName: `Công ty TNHH Bảo vệ thực vật Tây Ninh ${(n % 20) + 1}`,
      supplierIsActive: true,
      citation: null,
      description: null,
      ingredientNames: [`Hoạt chất A${n % 13}`, `Hoạt chất B${n % 17}`],
    };
  });
}

export function phieuNhapVatTuGia(soDong: number = SO_DONG_LON): readonly StockDocumentDto[] {
  return Array.from({ length: soDong }, (_, i): StockDocumentDto => {
    const n = i + 1;
    return {
      id: uuid(5, n),
      itemKind: 'MATERIAL',
      docType: 'RECEIPT',
      businessType: ['OTHER_IN', 'FROM_SUPPLIER', 'REINSTATE'][n % 3]!,
      status: ['DRAFT', 'POSTED', 'POSTED'][n % 3]!,
      docNo: `PN-2026-${so(n, 5)}`,
      docDate: '2026-11-15',
      note: null,
      isSystemGenerated: false,
      sourceDocumentId: null,
      sourceDocNo: null,
      originType: null,
      originId: null,
      recipientType: null,
      recipientId: null,
      recipientName: null,
      lineCount: (n % 9) + 1,
      postedAt: n % 3 === 0 ? null : '2026-11-15T03:00:00+00:00',
      postedBy: n % 3 === 0 ? null : 'an.nv',
      createdAt: '2026-11-15T02:00:00+00:00',
      createdBy: 'an.nv',
      updatedAt: null,
      updatedBy: null,
      version: 'v1',
    };
  });
}

/** `GET nong-nghiep/households` THEO TRANG trên mảng `soDong` dòng. */
export const caNongHoLon = (soDong: number = SO_DONG_LON): CaGia =>
  caDanhSachTheoTrang('/nong-nghiep/households', nongHoGia(soDong));

/** `GET nong-nghiep/pesticides` THEO TRANG. */
export const caThuocBvtvLon = (soDong: number = SO_DONG_LON): CaGia =>
  caDanhSachTheoTrang('/nong-nghiep/pesticides', thuocBvtvGia(soDong));

/** `GET nong-nghiep/material-receipts` THEO TRANG. */
export const caPhieuNhapVatTuLon = (soDong: number = SO_DONG_LON): CaGia =>
  caDanhSachTheoTrang('/nong-nghiep/material-receipts', phieuNhapVatTuGia(soDong));

/**
 * Năm danh mục nguồn mà trang danh sách Thuốc bảo vệ thực vật gọi ngay khi mở (`PESTICIDES_SCREEN.lookups`: doanh nghiệp vật tư,
 * hoạt chất, nhóm và loài cây trồng, dịch bệnh). Rỗng — phép đo lưới không cần nội dung của chúng, chỉ cần màn không đỏ H2.
 */
export function danhMucNguonThuocBvtv(): readonly CaGia[] {
  return ['input-suppliers', 'active-ingredients', 'crop-groups', 'crop-species', 'diseases'].map(
    (tn): CaGia => ({
      phuongThuc: 'GET',
      duongDan: `/nong-nghiep/${tn}`,
      phanHoi: trangDanhSach([]),
    }),
  );
}
