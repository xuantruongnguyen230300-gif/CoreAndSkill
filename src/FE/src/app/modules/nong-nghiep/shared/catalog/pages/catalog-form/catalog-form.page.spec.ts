import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';

import { CROP_SPECIES_SCREEN } from '../../../../crop-species/crop-species.screen';
import { CropSpeciesService } from '../../../../crop-species/services/crop-species.service';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import { CatalogLookupService } from '../../services/catalog-lookup.service';
import { CatalogFormPage } from './catalog-form.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Trang form dài của loài dựng bằng DOM thật: ObjectPage, ba phần, khối giai đoạn là mã thật; chỉ service là giả. */
describe('CatalogFormPage — trang Thêm loài cây trồng (K4, K5)', () => {
  let fixture: ComponentFixture<CatalogFormPage>;
  let api: { create: Mock };

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    api = { create: vi.fn().mockReturnValue(of({ id: 'x' })) };
    await TestBed.configureTestingModule({
      imports: [CatalogFormPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CATALOG_SCREEN, useValue: CROP_SPECIES_SCREEN },
        { provide: CropSpeciesService, useValue: api },
        {
          provide: CatalogLookupService,
          useValue: { cropGroups: () => of([]), cropSpecies: () => of([]) },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CatalogFormPage);
    await ve();
  });

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('vẽ ba phần của form (cơ bản, thời gian, giai đoạn) và mọi ô của spec; có [Lưu và tạo mới] vì đang Thêm', () => {
    const text = root().textContent ?? '';
    expect(text).toContain('nongNghiep.cropSpecies.form.section.basic');
    expect(text).toContain('nongNghiep.cropSpecies.form.section.time');
    expect(text).toContain('nongNghiep.cropSpecies.form.section.stages');
    // 9 ô cơ bản + 3 ô thời gian
    expect(root().querySelectorAll('app-catalog-field').length).toBe(12);
    expect(text).toContain('nongNghiep.chung.hanhDong.luuVaTaoMoi');
  });

  it('"Thêm giai đoạn" thêm một dòng hai ô vào khối; Xoá dòng gỡ nó; 0 dòng hiện chữ phụ', async () => {
    expect(root().textContent).toContain('nongNghiep.chung.dongLap.trong');
    const them = root().querySelector<HTMLButtonElement>('[data-role="add-row"]');
    them?.click();
    await ve();
    expect(root().querySelectorAll('[data-role="row"]').length).toBe(1);
    expect(root().querySelectorAll('[data-role="row"] app-catalog-field').length).toBe(2);

    root().querySelector<HTMLButtonElement>('[data-role="remove-row"]')?.click();
    await ve();
    expect(root().querySelectorAll('[data-role="row"]').length).toBe(0);
  });

  it('Lưu form trống: không gửi, hiện lỗi dưới ô bắt buộc', async () => {
    root().querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    await ve();
    expect(api.create).not.toHaveBeenCalled();
    expect(root().textContent).toContain('nongNghiep.chung.validation.requiredSelect');
  });
});
