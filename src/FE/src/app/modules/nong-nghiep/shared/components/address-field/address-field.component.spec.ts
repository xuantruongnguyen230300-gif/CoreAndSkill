import { DestroyRef, inject, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { FormBuilder } from '@angular/forms';
import {
  TranslateLoader,
  TranslateService,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { ComboboxHarness } from '../../../../../shared/components/combobox/combobox.harness';
import type { AdministrativeUnit } from '../../models/address.model';
import { AdministrativeUnitsService } from '../../services/administrative-units.service';
import { AddressFieldState, buildAddressControls } from '../../state/address-field.state';
import { AdministrativeUnitsStore } from '../../state/administrative-units.store';
import { AddressFieldComponent } from './address-field.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const TINH: readonly AdministrativeUnit[] = [
  { code: '01', name: 'Thành phố Hà Nội' },
  { code: '80', name: 'Tỉnh Tây Ninh' },
];
const XA_80: readonly AdministrativeUnit[] = [{ code: '28165', name: 'Xã Phước Lý' }];

/** Bảng dịch rỗng nên nhãn hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('AddressFieldComponent — hai ô chọn phụ thuộc và một ô chữ (spec 49, K7)', () => {
  let service: Mocked<Pick<AdministrativeUnitsService, 'provinces' | 'wards'>>;
  let fixture: ComponentFixture<AddressFieldComponent>;
  let loader: HarnessLoader;
  let state: AddressFieldState;

  beforeEach(async () => {
    service = {
      provinces: vi.fn().mockReturnValue(of(TINH)),
      wards: vi.fn().mockReturnValue(of(XA_80)),
    };
    await TestBed.configureTestingModule({
      imports: [AddressFieldComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AdministrativeUnitsService, useValue: service },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
  });

  function dung(required = true): void {
    state = TestBed.runInInjectionContext(
      () =>
        new AddressFieldState(
          buildAddressControls(new FormBuilder().nonNullable, required),
          inject(AdministrativeUnitsStore),
          inject(TranslateService),
          inject(DestroyRef),
          signal(false),
        ),
    );
    state.load();
    fixture = TestBed.createComponent(AddressFieldComponent);
    fixture.componentRef.setInput('state', state);
    loader = TestbedHarnessEnvironment.loader(fixture);
  }

  const tinh = (): Promise<ComboboxHarness> =>
    loader.getHarness(ComboboxHarness.with({ label: /diaChi\.tinh/ }));
  const xa = (): Promise<ComboboxHarness> =>
    loader.getHarness(ComboboxHarness.with({ label: /diaChi\.xa/ }));
  const text = (): string => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('ô xã khoá kèm hướng dẫn "chọn tỉnh trước" khi chưa chọn tỉnh', async () => {
    dung();
    expect(await (await xa()).isDisabled()).toBe(true);
    expect(text()).toContain('nongNghiep.chung.diaChi.chonTinhTruoc');
  });

  it('chọn tỉnh thì ô xã mở khoá, hướng dẫn mất, chỉ liệt kê xã của tỉnh đó', async () => {
    dung();
    await (await tinh()).selectOption('Tỉnh Tây Ninh');

    expect(state.controls.provinceCode.value).toBe('80');
    expect(await (await xa()).isDisabled()).toBe(false);
    expect(text()).not.toContain('nongNghiep.chung.diaChi.chonTinhTruoc');
    expect(service.wards).toHaveBeenCalledWith('80');
    await (await xa()).selectOption('Xã Phước Lý');
    expect(state.controls.wardCode.value).toBe('28165');
  });

  it('đổi tỉnh sau khi đã chọn xã thì xã bị xoá và có dòng đọc lên', async () => {
    dung();
    await (await tinh()).selectOption('Tỉnh Tây Ninh');
    await (await xa()).selectOption('Xã Phước Lý');
    await (await tinh()).selectOption('Thành phố Hà Nội');

    expect(state.controls.wardCode.value).toBeNull();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent,
    ).toContain('nongNghiep.chung.chon.daXoaCon');
  });

  it('nạp tỉnh hỏng: có cảnh báo và nút Thử lại, bấm thì gọi lại và cảnh báo mất', async () => {
    service.provinces.mockReturnValueOnce(throwError(() => new Error('x')));
    dung();
    await fixture.whenStable();
    expect(text()).toContain('nongNghiep.chung.diaChi.loiTaiTinh');

    const nut = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '[data-role="retry"]',
    );
    expect(nut?.textContent).toContain('chung.thuLai');
    nut?.click();
    await fixture.whenStable();
    expect(service.provinces).toHaveBeenCalledTimes(2);
    expect(text()).not.toContain('nongNghiep.chung.diaChi.loiTaiTinh');
  });

  it('không bắt buộc: nhãn tỉnh, xã không đánh dấu bắt buộc', async () => {
    dung(false);
    await fixture.whenStable();
    expect(state.required).toBe(false);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[aria-required="true"]'),
    ).toBeNull();
  });
});
