import type { DonViDangNhapDto } from '../models/don-vi-dang-nhap.dto';
import type { DonViDangNhap } from '../models/don-vi-dang-nhap.model';

/** contracts/auth.md §12. Thứ tự do máy chủ quyết (đơn vị nghiệp vụ theo tên rồi mã, đơn vị hệ thống cuối) — không sắp lại ở đây. */
export function mapDonViDangNhap(dto: DonViDangNhapDto): DonViDangNhap {
  return { code: dto.code, name: dto.name, isSystem: dto.isSystem };
}
