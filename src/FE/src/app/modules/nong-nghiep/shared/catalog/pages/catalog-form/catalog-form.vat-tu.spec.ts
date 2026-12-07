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

import { ACTIVE_INGREDIENTS_SCREEN } from '../../../../active-ingredients/active-ingredients.screen';
import { ActiveIngredientsService } from '../../../../active-ingredients/services/active-ingredients.service';
import { PESTICIDES_SCREEN } from '../../../../pesticides/pesticides.screen';
import { PesticidesService } from '../../../../pesticides/services/pesticides.service';
import type { CatalogParent } from '../../../models/catalog.model';
import { CATALOG_SCREEN } from '../../catalog-screen.token';
import type { CatalogScreenDef } from '../../models/catalog-screen.model';
import { CatalogLookupService } from '../../services/catalog-lookup.service';
import { CatalogFormPage } from './catalog-form.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const HOAT_CHAT: CatalogParent[] = [
  { id: 'h1', code: 'HC1', name: 'Abamectin', active: true, cropGroupId: null },
  { id: 'h2', code: 'HC2', name: 'Emamectin', active: true, cropGroupId: null },
];

/** Trang form thuốc, hoạt chất dựng bằng DOM thật: ObjectPage, hai khối dòng lặp, ô chọn phụ thuộc là mã thật; chỉ service là giả. */
describe('CatalogFormPage — trang Thêm danh mục vật tư (K4, K5, K7)', () => {
  let fixture: ComponentFixture<CatalogFormPage>;
  let api: { create: Mock };

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function dung(screen: CatalogScreenDef, service: unknown): Promise<void> {
    api = { create: vi.fn().mockReturnValue(of({ id: 'x' })) };
    const rong = (): Observable<never[]> => of([]);
    await TestBed.configureTestingModule({
      imports: [CatalogFormPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CATALOG_SCREEN, useValue: screen },
        { provide: service as never, useValue: api },
        {
          provide: CatalogLookupService,
          useValue: {
            cropGroups: rong,
            cropSpecies: rong,
            activeIngredients: () => of(HOAT_CHAT),
            inputSuppliers: rong,
            diseases: rong,
          },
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
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';

  it('thuốc: bốn phần (cơ bản, hoạt chất, đối tượng phòng trừ, bổ sung); hai khối dòng lặp bắt đầu rỗng; có nút thêm của từng khối', async () => {
    await dung(PESTICIDES_SCREEN, PesticidesService);
    for (const s of ['basic', 'ingredients', 'targets', 'extra']) {
      expect(text()).toContain(`nongNghiep.pesticides.form.section.${s}`);
    }
    expect(root().querySelectorAll('[data-role="row"]').length).toBe(0);
    expect(text()).toContain('nongNghiep.pesticides.ingredient.add');
    expect(text()).toContain('nongNghiep.pesticides.target.add');
    // 9 ô cơ bản + 3 ô bổ sung.
    expect(root().querySelectorAll('app-catalog-field').length).toBe(12);
  });

  it('"Thêm hoạt chất" thêm dòng bốn ô; "Thêm đối tượng phòng trừ" thêm dòng năm ô, ô loài khoá vì chưa chọn nhóm', async () => {
    await dung(PESTICIDES_SCREEN, PesticidesService);
    const them = Array.from(root().querySelectorAll<HTMLButtonElement>('[data-role="add-row"]'));
    them[0].click();
    await ve();
    expect(root().querySelectorAll('[data-role="row"]').length).toBe(1);
    expect(root().querySelectorAll('[data-role="row"] app-catalog-field').length).toBe(4);

    them[1].click();
    await ve();
    const dong = root().querySelectorAll('[data-role="row"]');
    expect(dong.length).toBe(2);
    expect(dong[1].querySelectorAll('app-catalog-field').length).toBe(5);
    // Ô loài (thứ hai của dòng) khoá và nhắc chọn nhóm trước.
    expect(dong[1].textContent).toContain('nongNghiep.chung.chon.chonTruoc');
  });

  it('hàm lượng sai (năm chữ số lẻ) và hoạt chất để trống chặn Lưu: không gửi, hiện câu lỗi dưới ô', async () => {
    await dung(PESTICIDES_SCREEN, PesticidesService);
    root().querySelectorAll<HTMLButtonElement>('[data-role="add-row"]')[0].click();
    await ve();
    const noiDung = root().querySelector<HTMLInputElement>('input[inputmode="decimal"]');
    expect(noiDung).not.toBeNull();
    if (noiDung) {
      noiDung.value = '1.23456';
      noiDung.dispatchEvent(new Event('input'));
    }
    root().querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    await ve();
    expect(api.create).not.toHaveBeenCalled();
    expect(text()).toContain('nongNghiep.chung.validation.content');
    expect(text()).toContain('nongNghiep.chung.validation.requiredSelect');
  });

  it('hoạt chất: Phân loại vật tư khoá và nhắc chọn nhóm vật tư trước; Lĩnh vực chọn sẵn một giá trị, không có mục "Chọn…"', async () => {
    await dung(ACTIVE_INGREDIENTS_SCREEN, ActiveIngredientsService);
    expect(root().querySelectorAll('app-catalog-field').length).toBe(9);
    expect(text()).toContain('nongNghiep.chung.chon.chonTruoc');
    const linhVuc = root().querySelector<HTMLSelectElement>('select');
    expect(linhVuc?.options.length).toBe(1);
    expect(linhVuc?.value).toBe('CROP');
  });
});
