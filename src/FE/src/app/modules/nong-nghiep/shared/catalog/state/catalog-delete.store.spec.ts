import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { type ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { ToastService } from '../../../../../core/toast/toast.service';
import { DialogService } from '../../../../../shared/components/dialog-host/dialog.service';
import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import { CropGroupsService } from '../../../crop-groups/services/crop-groups.service';
import type { CatalogRecord } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogDeleteStore } from './catalog-delete.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NHOM: CatalogRecord = {
  id: 'g1',
  code: 'TT',
  name: 'Cây rau',
  source: 'enterprise',
  status: 'active',
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v',
};

function apiError(
  code: string,
  status: number,
  messageParams: Record<string, string> | null = null,
): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'x', message: `msg:${code}`, messageParams, fieldErrors: null },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

describe('CatalogDeleteStore — xoá và "đang được dùng" (K9)', () => {
  let api: { delete: Mock };
  let toast: { thanhCong: Mock };
  let notify: Mock;
  let hooks: { deleted: Mock; stale: Mock };
  let store: CatalogDeleteStore;

  beforeEach(() => {
    api = { delete: vi.fn().mockReturnValue(of(undefined)) };
    toast = { thanhCong: vi.fn() };
    notify = vi.fn().mockReturnValue(of('ok'));
    hooks = { deleted: vi.fn(), stale: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogDeleteStore,
        { provide: CATALOG_SCREEN, useValue: CROP_GROUPS_SCREEN },
        { provide: CropGroupsService, useValue: api },
        { provide: ToastService, useValue: toast },
        { provide: DialogService, useValue: { notify } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(CatalogDeleteStore);
  });

  it('ask() mở hộp xác nhận; Huỷ đóng, không gọi lệnh', () => {
    store.ask(NHOM);
    expect(store.target()).toBe(NHOM);
    store.cancel(hooks);
    expect(store.target()).toBeNull();
    expect(api.delete).not.toHaveBeenCalled();
  });

  it('xoá xong: đóng hộp, toast mang tên, báo màn tải lại giữ trang', () => {
    store.ask(NHOM);
    store.confirm(hooks);
    expect(api.delete).toHaveBeenCalledWith('g1');
    expect(store.target()).toBeNull();
    expect(toast.thanhCong).toHaveBeenCalledWith(expect.stringContaining('toast.deleted'));
    expect(hooks.deleted).toHaveBeenCalledTimes(1);
    expect(store.busy()).toBe(false);
  });

  it('đang xoá: bấm lặp chỉ gửi một lần và Huỷ bị chặn', () => {
    api.delete.mockReturnValue(new Subject());
    store.ask(NHOM);
    store.confirm(hooks);
    store.confirm(hooks);
    store.cancel(hooks);
    expect(api.delete).toHaveBeenCalledTimes(1);
    expect(store.busy()).toBe(true);
    expect(store.target()).toBe(NHOM);
  });

  it('IN_USE (422): đóng hộp xác nhận, mở hộp thông báo warning với các nơi dùng, BỎ dòng có số 0, kèm gợi ý Ngừng hoạt động', () => {
    api.delete.mockReturnValue(
      throwError(() =>
        apiError('NONGNGHIEP.CROP_GROUP.IN_USE', 422, {
          Name: 'Cây rau',
          SpeciesCount: '12',
          ProductCount: '0',
        }),
      ),
    );
    store.ask(NHOM);
    store.confirm(hooks);

    expect(store.target()).toBeNull();
    expect(hooks.deleted).not.toHaveBeenCalled();
    const cau = notify.mock.calls[0][0] as { tone: string; message: string; title: string };
    expect(cau.tone).toBe('warning');
    const dong = cau.message.split('\n');
    expect(dong[0]).toContain('inUse.message');
    expect(dong.some((d) => d.includes('inUse.bySpecies'))).toBe(true);
    expect(dong.some((d) => d.includes('inUse.byProducts'))).toBe(false);
    expect(dong.at(-1)).toBe('nongNghiep.chung.inUse.hint');
  });

  it('404: hộp ở lại để đọc lỗi; đóng thì báo màn tải lại danh sách (K5)', () => {
    api.delete.mockReturnValue(throwError(() => apiError('NONGNGHIEP.CROP_GROUP.NOT_FOUND', 404)));
    store.ask(NHOM);
    store.confirm(hooks);
    expect(store.target()).toBe(NHOM);
    expect(store.error()).not.toBeNull();
    store.cancel(hooks);
    expect(hooks.stale).toHaveBeenCalledTimes(1);
  });
});

describe('CatalogDeleteStore — nơi dùng là mùa vụ (quy định xử lý dịch bệnh, card IN_USE)', () => {
  it('inUseSeasons: hộp nêu tên từng mùa vụ (tối đa năm) rồi "Còn n mùa vụ khác", cuối là gợi ý', () => {
    const api = { delete: vi.fn().mockReturnValue(of(undefined)) };
    const notify = vi.fn().mockReturnValue(of('ok'));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogDeleteStore,
        {
          provide: CATALOG_SCREEN,
          useValue: { ...CROP_GROUPS_SCREEN, inUse: [], inUseSeasons: true },
        },
        { provide: CropGroupsService, useValue: api },
        { provide: ToastService, useValue: { thanhCong: vi.fn() } },
        { provide: DialogService, useValue: { notify } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    const store = TestBed.inject(CatalogDeleteStore);
    api.delete.mockReturnValue(
      throwError(() =>
        apiError('NONGNGHIEP.CROP_GROUP.IN_USE', 422, {
          Name: 'Quy định A',
          SeasonCount: '7',
          SeasonNames: 'Vụ xuân,Vụ hè,Vụ thu,Vụ đông,Vụ nghịch',
        }),
      ),
    );
    store.ask(NHOM);
    store.confirm({ deleted: vi.fn(), stale: vi.fn() });

    const dong = (notify.mock.calls[0][0] as { message: string }).message.split('\n');
    expect(dong).toHaveLength(1 + 5 + 1 + 1);
    expect(dong.filter((d) => d.includes('inUse.bySeason'))).toHaveLength(5);
    expect(dong.some((d) => d.includes('inUse.byMore'))).toBe(true);
    expect(dong.at(-1)).toBe('nongNghiep.chung.inUse.hint');
  });
});
