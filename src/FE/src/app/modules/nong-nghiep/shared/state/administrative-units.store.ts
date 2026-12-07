import { Injectable, inject, signal } from '@angular/core';

import type { AdministrativeUnit } from '../models/address.model';
import { AdministrativeUnitsService } from '../services/administrative-units.service';

/** Trạng thái nạp một danh sách: `idle` chưa gọi, `error` cho phép gọi lại. */
export type UnitsStatus = 'idle' | 'loading' | 'ready' | 'error';

const KHONG_CO: readonly AdministrativeUnit[] = [];

/**
 * Bộ nhớ đệm đơn vị hành chính cho cả phiên (card `administrative-units.md`, *Ghi chú cho FE*: đổi theo bản phát hành,
 * không theo thời gian chạy). Gọi lại `loadProvinces()` / `loadWards()` khi đã `loading` hay `ready` không gửi lời gọi mới;
 * chỉ `error` mới cho gọi lại. Mọi khối địa chỉ trên mọi màn dùng chung một bản — nên `providedIn: 'root'`.
 */
@Injectable({ providedIn: 'root' })
export class AdministrativeUnitsStore {
  private readonly service = inject(AdministrativeUnitsService);

  private readonly _provinces = signal<readonly AdministrativeUnit[]>(KHONG_CO);
  readonly provinces = this._provinces.asReadonly();
  private readonly _provincesStatus = signal<UnitsStatus>('idle');
  readonly provincesStatus = this._provincesStatus.asReadonly();

  private readonly _wards = signal<ReadonlyMap<string, readonly AdministrativeUnit[]>>(new Map());
  private readonly _wardsStatus = signal<ReadonlyMap<string, UnitsStatus>>(new Map());

  loadProvinces(): void {
    const status = this._provincesStatus();
    if (status === 'loading' || status === 'ready') return;
    this._provincesStatus.set('loading');
    this.service.provinces().subscribe({
      next: (items) => {
        this._provinces.set(items);
        this._provincesStatus.set('ready');
      },
      error: () => this._provincesStatus.set('error'),
    });
  }

  /** Xã của một tỉnh, đọc trong `computed` của component để tự cập nhật khi nạp xong. Chưa nạp thì rỗng. */
  wardsOf(provinceCode: string | null): readonly AdministrativeUnit[] {
    return (provinceCode !== null && this._wards().get(provinceCode)) || KHONG_CO;
  }

  wardsStatusOf(provinceCode: string | null): UnitsStatus {
    return (provinceCode !== null && this._wardsStatus().get(provinceCode)) || 'idle';
  }

  loadWards(provinceCode: string): void {
    const status = this._wardsStatus().get(provinceCode);
    if (status === 'loading' || status === 'ready') return;
    this.setWardsStatus(provinceCode, 'loading');
    this.service.wards(provinceCode).subscribe({
      next: (items) => {
        this._wards.update((m) => new Map(m).set(provinceCode, items));
        this.setWardsStatus(provinceCode, 'ready');
      },
      error: () => this.setWardsStatus(provinceCode, 'error'),
    });
  }

  private setWardsStatus(provinceCode: string, status: UnitsStatus): void {
    this._wardsStatus.update((m) => new Map(m).set(provinceCode, status));
  }
}
