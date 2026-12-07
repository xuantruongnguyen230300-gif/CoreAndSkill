import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { type ApiFailure, ApiFailureError } from '../../../../../core/http/api-result.model';
import { CROP_GROUPS_SCREEN } from '../../../crop-groups/crop-groups.screen';
import { CropGroupsService } from '../../../crop-groups/services/crop-groups.service';
import type { CatalogRecord } from '../../models/catalog.model';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogViewStore } from './catalog-view.store';

const BAN_GHI: CatalogRecord = {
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

function notFound(): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code: 'NONGNGHIEP.CROP_GROUP.NOT_FOUND',
      type: 'NotFound',
      message: 'm',
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, 404);
}

describe('CatalogViewStore — hộp xem chỉ đọc (K8)', () => {
  let api: { get: Mock };
  let store: CatalogViewStore;

  beforeEach(() => {
    api = { get: vi.fn().mockReturnValue(of(BAN_GHI)) };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogViewStore,
        { provide: CATALOG_SCREEN, useValue: CROP_GROUPS_SCREEN },
        { provide: CropGroupsService, useValue: api },
      ],
    });
    store = TestBed.inject(CatalogViewStore);
  });

  it('đọc một bản ghi rồi mới có record (hộp mở); close() đóng', () => {
    const onMissing = vi.fn();
    store.open('g1', onMissing);
    expect(api.get).toHaveBeenCalledWith('g1');
    expect(store.record()).toBe(BAN_GHI);
    expect(store.loadingId()).toBeNull();
    store.close();
    expect(store.record()).toBeNull();
    expect(onMissing).not.toHaveBeenCalled();
  });

  it('trong lúc chờ: nút của dòng đó loading, bấm lặp (kể cả dòng khác) không gửi thêm', () => {
    const cho = new Subject<CatalogRecord>();
    api.get.mockReturnValue(cho);
    store.open('g1', vi.fn());
    store.open('g2', vi.fn());
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(store.loadingId()).toBe('g1');
    expect(store.record()).toBeNull();
  });

  it('bản ghi đã xoá (404): KHÔNG mở hộp, báo màn tải lại danh sách (CH-TB-11); lỗi khác không báo', () => {
    const onMissing = vi.fn();
    api.get.mockReturnValue(throwError(() => notFound()));
    store.open('g1', onMissing);
    expect(store.record()).toBeNull();
    expect(onMissing).toHaveBeenCalledTimes(1);
    expect(store.loadingId()).toBeNull();

    api.get.mockReturnValue(throwError(() => new Error('mạng')));
    store.open('g1', onMissing);
    expect(onMissing).toHaveBeenCalledTimes(1);
  });
});
