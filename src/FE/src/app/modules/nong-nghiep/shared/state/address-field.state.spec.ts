import { DestroyRef, inject, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import {
  TranslateLoader,
  TranslateService,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mocked } from 'vitest';

import type { Address, AdministrativeUnit } from '../models/address.model';
import { AdministrativeUnitsService } from '../services/administrative-units.service';
import { AddressFieldState, buildAddressControls } from './address-field.state';
import { AdministrativeUnitsStore } from './administrative-units.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const TINH: readonly AdministrativeUnit[] = [
  { code: '01', name: 'Thành phố Hà Nội' },
  { code: '80', name: 'Tỉnh Tây Ninh' },
];
const XA_80: readonly AdministrativeUnit[] = [
  { code: '28165', name: 'Xã Phước Lý' },
  { code: '28166', name: 'Xã Hiệp Thạnh' },
];
const XA_01: readonly AdministrativeUnit[] = [{ code: '00001', name: 'Phường Phúc Xá' }];

describe('AddressFieldState — khối Tỉnh → Xã (K7 ô phụ thuộc, spec 49)', () => {
  let service: Mocked<Pick<AdministrativeUnitsService, 'provinces' | 'wards'>>;
  const submitted = signal(false);

  beforeEach(() => {
    submitted.set(false);
    service = {
      provinces: vi.fn().mockReturnValue(of(TINH)),
      wards: vi.fn((code: string) => of(code === '80' ? XA_80 : XA_01)),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: AdministrativeUnitsService, useValue: service },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
  });

  function dung(required = true): AddressFieldState {
    return TestBed.runInInjectionContext(
      () =>
        new AddressFieldState(
          buildAddressControls(new FormBuilder().nonNullable, required),
          inject(AdministrativeUnitsStore),
          inject(TranslateService),
          inject(DestroyRef),
          submitted,
        ),
    );
  }

  it('lúc đầu ô xã khoá và chưa có lựa chọn; chọn tỉnh thì mở khoá, nạp xã của tỉnh đó', () => {
    const state = dung();
    state.load();
    expect(state.controls.wardCode.disabled).toBe(true);
    expect(state.wardsDisabled()).toBe(true);
    expect(state.provinceOptions().map((o) => o.label)).toStrictEqual([
      'Thành phố Hà Nội',
      'Tỉnh Tây Ninh',
    ]);

    state.controls.provinceCode.markAsDirty();
    state.controls.provinceCode.setValue('80');

    expect(state.controls.wardCode.enabled).toBe(true);
    expect(state.wardsDisabled()).toBe(false);
    expect(service.wards).toHaveBeenCalledWith('80');
    expect(state.wardOptions().map((o) => o.key)).toStrictEqual(['28165', '28166']);
  });

  it('người dùng đổi tỉnh thì xoá xã và đọc lên; đổi sang tỉnh khác nạp xã của tỉnh mới', () => {
    const state = dung();
    state.controls.provinceCode.markAsDirty();
    state.controls.provinceCode.setValue('80');
    state.controls.wardCode.setValue('28165');
    expect(state.announcement()).toBe('');

    state.controls.provinceCode.setValue('01');

    expect(state.controls.wardCode.value).toBeNull();
    expect(state.announcement()).toBe('nongNghiep.chung.chon.daXoaCon');
    expect(state.wardOptions().map((o) => o.key)).toStrictEqual(['00001']);
  });

  it('đặt giá trị bằng form.reset (control sạch) thì KHÔNG xoá xã — nạp lúc Sửa giữ nguyên cả hai', () => {
    const state = dung();
    state.controls.provinceCode.reset('80');
    state.controls.wardCode.reset('28165');
    state.load();

    expect(state.controls.wardCode.value).toBe('28165');
    expect(state.announcement()).toBe('');
    expect(state.value()).toStrictEqual({
      provinceCode: '80',
      wardCode: '28165',
      addressDetail: '',
    });
  });

  it('địa chỉ đã lưu không còn trong danh mục vẫn hiện trong ô; đổi tỉnh thì xã cũ biến khỏi lựa chọn', () => {
    const state = dung();
    const cu: Address = {
      provinceCode: '80',
      provinceName: 'Tỉnh Tây Ninh',
      wardCode: '99999',
      wardName: 'Xã đã bỏ',
      detail: null,
      inCatalog: false,
    };
    state.setStored(cu);
    state.controls.provinceCode.reset('80');
    state.controls.wardCode.reset('99999');
    state.load();

    expect(state.wardOptions().map((o) => o.label)).toContain('Xã đã bỏ');

    state.controls.provinceCode.markAsDirty();
    state.controls.provinceCode.setValue('01');
    expect(state.wardOptions().map((o) => o.label)).not.toContain('Xã đã bỏ');
    expect(state.controls.wardCode.value).toBeNull();
  });

  it('tỉnh của địa chỉ đã lưu thiếu trong danh mục được thêm vào lựa chọn tỉnh', () => {
    const state = dung();
    state.setStored({
      provinceCode: '77',
      provinceName: 'Tỉnh đã bỏ',
      wardCode: '1',
      wardName: 'Xã X',
      detail: null,
      inCatalog: false,
    });
    state.load();
    expect(state.provinceOptions().map((o) => o.label)).toContain('Tỉnh đã bỏ');
  });

  it('bắt buộc: tỉnh và xã trống chỉ báo lỗi khi đã chạm hoặc đã bấm Lưu; không bắt buộc thì không lỗi', () => {
    const state = dung(true);
    expect(state.required).toBe(true);
    expect(state.errors().provinceCode).toBeNull();

    submitted.set(true);
    expect(state.errors().provinceCode).toContain('VALIDATION_REQUIRED');

    const tuyChon = dung(false);
    expect(tuyChon.required).toBe(false);
    expect(tuyChon.errors().provinceCode).toBeNull();
  });

  it('địa chỉ chi tiết quá 200 ký tự báo lỗi độ dài sau khi chạm', () => {
    const state = dung();
    state.controls.addressDetail.setValue('x'.repeat(201));
    state.controls.addressDetail.markAsTouched();
    expect(state.errors().addressDetail).not.toBeNull();
  });
});
