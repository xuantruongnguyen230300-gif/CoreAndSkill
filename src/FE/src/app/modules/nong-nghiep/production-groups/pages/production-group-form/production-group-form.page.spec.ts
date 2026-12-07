import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { provideBenHienLoiGhiLai } from '../../../../../core/hien-loi/ben-hien-loi.testing';
import { UnsavedChangesService } from '../../../../../core/unsaved-changes/unsaved-changes.service';
import { traLoiYeuCauConTreo } from '../../../shared/testing/tra-loi-yeu-cau-treo.testing';
import { GROUP_FIELD_ID } from '../../state/production-group-form.store';
import { ProductionGroupFormPage } from './production-group-form.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * Chặn tái diễn lỗi pha 1: `[id]=` trên `input coreInput` bị ghi đè bằng id sinh (nên `getElementById` và nút nhảy tới ô của
 * thanh chân không tìm ra ô), và form không phát `ngSubmit` làm trình duyệt gửi gốc rồi tải lại trang.
 */
describe('ProductionGroupFormPage — id ô, gửi form, focus ô lỗi', () => {
  let fixture: ComponentFixture<ProductionGroupFormPage>;
  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  async function dung(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [ProductionGroupFormPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideBenHienLoiGhiLai(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({}), queryParamMap: convertToParamMap({}) },
          },
        },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        {
          provide: UnsavedChangesService,
          useValue: { dangKy: () => undefined, huyDangKy: () => undefined },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductionGroupFormPage);
    document.body.appendChild(root());
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(root().querySelector('form#production-group-form')).not.toBeNull();
    });
  }

  afterEach(() => {
    traLoiYeuCauConTreo(TestBed.inject(HttpTestingController));
    root().remove();
  });

  it('mỗi id trong GROUP_FIELD_ID là phần tử THẬT của ô: ô nhập thô là chính input, ô ghép là phần tử chủ chứa ô nhập', async () => {
    await dung();
    const raw = ['code', 'name', 'plantingAreaCode', 'longitude', 'latitude'] as const;
    for (const key of raw) {
      const el = root().querySelector<HTMLElement>(`#${GROUP_FIELD_ID[key]}`);
      expect(el?.tagName, key).toBe('INPUT');
    }
    for (const key of ['standard', 'cropSpeciesId', 'mainProductId'] as const) {
      const host = root().querySelector<HTMLElement>(`#${GROUP_FIELD_ID[key]}`);
      expect(host?.querySelector('input'), key).not.toBeNull();
    }
  });

  it('mở trang Thêm: focus vào ô Mã', async () => {
    await dung();
    await vi.waitFor(() => expect(document.activeElement?.id).toBe(GROUP_FIELD_ID.code));
  });

  it('bấm gửi khi form trống: sự kiện submit bị chặn (không tải lại trang), lỗi hiện và focus vào ô lỗi đầu', async () => {
    await dung();
    const form = root().querySelector<HTMLFormElement>('form#production-group-form')!;
    const submit = new Event('submit', { cancelable: true, bubbles: true });
    form.dispatchEvent(submit);
    expect(submit.defaultPrevented).toBe(true);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      const invalid = root().querySelector<HTMLElement>('[aria-invalid="true"]');
      expect(invalid).not.toBeNull();
      expect(document.activeElement).toBe(invalid);
    });
  });
});
