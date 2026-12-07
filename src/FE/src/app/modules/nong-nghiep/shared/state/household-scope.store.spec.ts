import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import type { NguoiDungHienTai } from '../../../../core/auth/nguoi-dung-hien-tai.model';
import type { HouseholdScope } from '../models/household-scope.model';
import { HouseholdScopeService } from '../services/household-scope.service';
import { LookupOptionsService } from '../services/lookup-options.service';
import { HouseholdScopeStore } from './household-scope.store';

const HO: HouseholdScope = {
  householdId: 'h1',
  householdCode: 'NH-1',
  householdName: 'Nguyễn Văn A',
  productionGroupId: 'g1',
  productionGroupName: 'Nhóm 1',
};

function nguoi(id: string): NguoiDungHienTai {
  return { id } as NguoiDungHienTai;
}

describe('HouseholdScopeStore — phạm vi nông hộ của phiên (ADR-0179 quyết định 6)', () => {
  let service: Mocked<Pick<HouseholdScopeService, 'get'>>;
  let user: ReturnType<typeof signal<NguoiDungHienTai | null>>;
  let lookups: { items: ReturnType<typeof vi.fn> };
  let store: HouseholdScopeStore;

  beforeEach(() => {
    service = { get: vi.fn() };
    lookups = {
      items: vi.fn().mockReturnValue(of([{ id: 'h1', code: 'NH-1', name: 'A', active: true }])),
    };
    user = signal<NguoiDungHienTai | null>(nguoi('u1'));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: HouseholdScopeService, useValue: service },
        { provide: AuthService, useValue: { nguoiDung: user } },
        { provide: LookupOptionsService, useValue: lookups },
      ],
    });
    store = TestBed.inject(HouseholdScopeStore);
  });

  it('tài khoản liên kết một hộ: scope có giá trị và scoped bật', async () => {
    service.get.mockReturnValue(of(HO));
    await store.ensureLoaded();
    expect(store.scope()).toStrictEqual(HO);
    expect(store.scoped()).toBe(true);
    expect(store.status()).toBe('ready');
  });

  it('tài khoản không liên kết: scope null nghĩa là không giới hạn, status vẫn ready', async () => {
    service.get.mockReturnValue(of(null));
    await store.ensureLoaded();
    expect(store.scope()).toBeNull();
    expect(store.scoped()).toBe(false);
    expect(store.status()).toBe('ready');
  });

  it('gọi một lần mỗi phiên: gọi lại khi đang tải trả cùng lượt, khi đã xong không gọi nữa', async () => {
    const cho = new Subject<HouseholdScope | null>();
    service.get.mockReturnValue(cho);
    const a = store.ensureLoaded();
    const b = store.ensureLoaded();
    expect(store.status()).toBe('loading');
    cho.next(HO);
    cho.complete();
    await Promise.all([a, b]);

    await store.ensureLoaded();
    expect(service.get).toHaveBeenCalledTimes(1);
  });

  it('lỗi: không từ chối (không chặn việc vào màn), status error, scope null', async () => {
    service.get.mockReturnValue(throwError(() => new Error('x')));
    await expect(store.ensureLoaded()).resolves.toBeUndefined();
    expect(store.status()).toBe('error');
    expect(store.scope()).toBeNull();
  });

  it('hộ của phiên Ngừng hoạt động thì householdActive tắt; mặc định (và khi không đọc được) là bật', async () => {
    expect(store.householdActive()).toBe(true);
    service.get.mockReturnValue(of(HO));
    lookups.items.mockReturnValue(of([{ id: 'h1', code: 'NH-1', name: 'A', active: false }]));
    await store.ensureLoaded();
    expect(store.householdActive()).toBe(false);
    store.reset();
    expect(store.householdActive()).toBe(true);
    lookups.items.mockReturnValue(throwError(() => new Error('x')));
    await store.ensureLoaded();
    expect(store.householdActive()).toBe(true);
  });

  it('đổi người dùng thì tải lại cho người mới; chưa đăng nhập thì xoá sạch và không gọi', async () => {
    service.get.mockReturnValue(of(HO));
    await store.ensureLoaded();

    user.set(nguoi('u2'));
    service.get.mockReturnValue(of(null));
    await store.ensureLoaded();
    expect(store.scope()).toBeNull();
    expect(service.get).toHaveBeenCalledTimes(2);

    user.set(null);
    await store.ensureLoaded();
    expect(store.status()).toBe('idle');
    expect(service.get).toHaveBeenCalledTimes(2);
  });
});
