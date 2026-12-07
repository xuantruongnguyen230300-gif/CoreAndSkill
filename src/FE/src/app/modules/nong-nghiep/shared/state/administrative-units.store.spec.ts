import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import type { AdministrativeUnit } from '../models/address.model';
import { AdministrativeUnitsService } from '../services/administrative-units.service';
import { AdministrativeUnitsStore } from './administrative-units.store';

const TINH: readonly AdministrativeUnit[] = [{ code: '80', name: 'Tỉnh Tây Ninh' }];
const XA: readonly AdministrativeUnit[] = [{ code: '28165', name: 'Xã Phước Lý' }];

describe('AdministrativeUnitsStore — bộ nhớ đệm tỉnh, xã cho cả phiên', () => {
  let service: Mocked<Pick<AdministrativeUnitsService, 'provinces' | 'wards'>>;
  let store: AdministrativeUnitsStore;

  beforeEach(() => {
    service = { provinces: vi.fn(), wards: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: AdministrativeUnitsService, useValue: service },
      ],
    });
    store = TestBed.inject(AdministrativeUnitsStore);
  });

  it('loadProvinces: idle → loading → ready, và gọi lại khi đang tải hay đã xong không gửi lời gọi mới', () => {
    const pending = new Subject<readonly AdministrativeUnit[]>();
    service.provinces.mockReturnValue(pending);
    expect(store.provincesStatus()).toBe('idle');

    store.loadProvinces();
    store.loadProvinces();
    expect(store.provincesStatus()).toBe('loading');
    expect(service.provinces).toHaveBeenCalledTimes(1);

    pending.next(TINH);
    pending.complete();
    expect(store.provincesStatus()).toBe('ready');
    expect(store.provinces()).toStrictEqual(TINH);

    store.loadProvinces();
    expect(service.provinces).toHaveBeenCalledTimes(1);
  });

  it('loadProvinces hỏng → error, cho gọi lại và lần sau thành công thì ready', () => {
    service.provinces.mockReturnValueOnce(throwError(() => new Error('x')));
    store.loadProvinces();
    expect(store.provincesStatus()).toBe('error');

    service.provinces.mockReturnValueOnce(of(TINH));
    store.loadProvinces();
    expect(store.provincesStatus()).toBe('ready');
    expect(service.provinces).toHaveBeenCalledTimes(2);
  });

  it('xã nạp riêng theo tỉnh, đệm theo mã tỉnh; tỉnh chưa nạp hay null thì rỗng và idle', () => {
    service.wards.mockReturnValue(of(XA));
    expect(store.wardsOf('80')).toStrictEqual([]);
    expect(store.wardsStatusOf('80')).toBe('idle');
    expect(store.wardsOf(null)).toStrictEqual([]);
    expect(store.wardsStatusOf(null)).toBe('idle');

    store.loadWards('80');
    store.loadWards('80');
    expect(service.wards).toHaveBeenCalledTimes(1);
    expect(service.wards).toHaveBeenCalledWith('80');
    expect(store.wardsOf('80')).toStrictEqual(XA);
    expect(store.wardsStatusOf('80')).toBe('ready');
    expect(store.wardsOf('01')).toStrictEqual([]);
  });

  it('xã của tỉnh nạp hỏng → error riêng của tỉnh đó, tỉnh khác không bị ảnh hưởng', () => {
    service.wards.mockImplementation((code: string) =>
      code === '99' ? throwError(() => new Error('404')) : of(XA),
    );
    store.loadWards('80');
    store.loadWards('99');
    expect(store.wardsStatusOf('99')).toBe('error');
    expect(store.wardsStatusOf('80')).toBe('ready');
  });
});
