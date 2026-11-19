/** Hình dạng trên dây — contracts/auth.md §12. Chỉ services/ được import (fe-api-client.md §4.1). */
export interface DonViDangNhapDto {
  readonly code: string;
  readonly name: string;
  readonly isSystem: boolean;
}
