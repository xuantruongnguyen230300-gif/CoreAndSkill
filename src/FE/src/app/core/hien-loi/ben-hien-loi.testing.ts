import type { Provider } from '@angular/core';

import { BEN_HIEN_LOI, type BenHienLoi, type LoiCanHien } from './ben-hien-loi';

/**
 * Bên hiện lỗi cho spec: ghi lại mọi lỗi tầng `core/` gửi qua cổng `BEN_HIEN_LOI` (ADR-0142), không mở hộp nào. Spec
 * cần hộp thật dùng `HienLoiBangHopService` (`platform/shell/hien-loi/`).
 */
export class BenHienLoiGhiLai implements BenHienLoi {
  readonly daHien: LoiCanHien[] = [];

  hien(loi: LoiCanHien): void {
    this.daHien.push(loi);
  }
}

/** Cấp `BenHienLoiGhiLai` cho `BEN_HIEN_LOI`; spec đọc lại bằng `TestBed.inject(BenHienLoiGhiLai)`. */
export function provideBenHienLoiGhiLai(): Provider[] {
  return [BenHienLoiGhiLai, { provide: BEN_HIEN_LOI, useExisting: BenHienLoiGhiLai }];
}
