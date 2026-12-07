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
import { nongNghiepPermission } from '../../../shared/models/nong-nghiep-resources';
import { traLoiYeuCauConTreo } from '../../../shared/testing/tra-loi-yeu-cau-treo.testing';
import { SEASON_FIELD_ID } from '../../state/season-form.store';
import { SeasonFormPage } from './season-form.page';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const perm = (a: 'read' | 'create' | 'update' | 'launch' | 'assign'): string =>
  nongNghiepPermission('seasons', a);

/** Trang Thêm mùa vụ dựng bằng DOM thật với store thật; nguồn danh mục đi qua HTTP giả (không trả lời — ô vẫn dựng được). */

describe('SeasonFormPage — spec màn 55, mục Form Thêm / Sửa mùa vụ', () => {
  let fixture: ComponentFixture<SeasonFormPage>;

  afterEach(() => traLoiYeuCauConTreo(TestBed.inject(HttpTestingController)));

  async function dung(quyen: readonly string[]): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [SeasonFormPage],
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
        { provide: AuthService, useValue: { coQuyen: (k: string) => quyen.includes(k) } },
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
    fixture = TestBed.createComponent(SeasonFormPage);
    await vi.waitFor(async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      TestBed.tick();
      expect(root().querySelector('form#season-form')).not.toBeNull();
    });
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent ?? '';
  const footerButtons = (): string[] =>
    Array.from(root().querySelectorAll('core-action-bar button')).map((b) =>
      (b.textContent ?? '').trim(),
    );

  it('mở trang Thêm: các ô của ba khối đầu có mặt, Lĩnh vực và Loài chỉ đọc theo nhóm, ô con khoá kèm hướng dẫn "Chọn nhóm sản xuất trước."', async () => {
    await dung([perm('read'), perm('create')]);
    for (const id of [
      SEASON_FIELD_ID.productionGroupId,
      SEASON_FIELD_ID.name,
      SEASON_FIELD_ID.cropVarietyId,
      SEASON_FIELD_ID.provinceCode,
      SEASON_FIELD_ID.seasonType,
      SEASON_FIELD_ID.mainProductId,
      SEASON_FIELD_ID.processId,
      SEASON_FIELD_ID.diseaseRegulationId,
      SEASON_FIELD_ID.startDate,
      SEASON_FIELD_ID.expectedEndDate,
      SEASON_FIELD_ID.harvest,
      SEASON_FIELD_ID.lastLaunchDate,
      SEASON_FIELD_ID.note,
    ]) {
      expect(root().querySelector(`#${id}`), id).not.toBeNull();
    }
    const readonly = (id: string): boolean =>
      root().querySelector<HTMLInputElement>(`#${id}`)?.readOnly === true;
    expect(readonly('season-form-field')).toBe(true);
    expect(readonly('season-form-species')).toBe(true);
    expect(readonly('season-form-standard')).toBe(true);
    expect(text()).toContain('nongNghiep.chung.chon.chonTruoc');
  });

  it('khối Nông hộ và vườn chỉ vẽ khi có quyền Gán vườn; thiếu thì chỉ ba khối', async () => {
    await dung([perm('read'), perm('create')]);
    expect(text()).not.toContain('nongNghiep.seasons.form.section.plots');
    TestBed.resetTestingModule();
    await dung([perm('read'), perm('create'), perm('assign')]);
    expect(text()).toContain('nongNghiep.seasons.form.section.plots');
    const choose = root().querySelector<HTMLButtonElement>('#season-form-plots-choose');
    // Chưa chọn nhóm: "Chọn vườn…" khoá kèm hướng dẫn (K7).
    expect(choose?.getAttribute('aria-disabled')).toBe('true');
    expect(text()).toContain('nongNghiep.seasons.form.plots.empty');
  });

  it('thanh chân: [Huỷ] · [Khởi chạy mùa vụ…] (chỉ khi có quyền Khởi chạy) · [Lưu] ngoài cùng phải', async () => {
    await dung([perm('read'), perm('create')]);
    expect(footerButtons().some((b) => b.includes('nongNghiep.seasons.form.action.launch'))).toBe(
      false,
    );
    TestBed.resetTestingModule();
    await dung([perm('read'), perm('create'), perm('launch')]);
    const buttons = footerButtons();
    expect(buttons.some((b) => b.includes('nongNghiep.seasons.form.action.launch'))).toBe(true);
    expect(buttons.at(-1)).toBe('chung.luu');
  });

  it('bấm [Lưu] khi form trống: không gửi, lỗi dưới ô bắt buộc (K4)', async () => {
    await dung([perm('read'), perm('create')]);
    const form = root().querySelector<HTMLFormElement>('form#season-form');
    form?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(root().querySelectorAll('[aria-invalid="true"]').length).toBeGreaterThan(0);
  });
});
