import {
  CATALOG_CODE_TAKEN,
  CATALOG_SOURCE_TONE,
  CATALOG_STATUS_TONE,
  LIBRARY_ERROR,
  catalogErrorCode,
} from './catalog.model';
import {
  LIBRARY_RESOURCES,
  NONG_NGHIEP_RESOURCES,
  catalogPermissions,
  nongNghiepApiPath,
  nongNghiepPermission,
  resourceI18nSegment,
} from './nong-nghiep-resources';

describe('nong-nghiep-resources — khoá tài nguyên, khoá quyền, đoạn khoá dịch và mã lỗi', () => {
  it('có đúng 52 tài nguyên không lặp (17 của Pha 1, 8 của Pha 2, 8 của Pha 3, 4 của Pha 4, 8 của Pha 5, 7 của Pha 6), và 11 tài nguyên thư viện đều nằm trong đó', () => {
    expect(new Set(NONG_NGHIEP_RESOURCES).size).toBe(52);
    expect(LIBRARY_RESOURCES).toHaveLength(11);
    for (const r of LIBRARY_RESOURCES) expect(NONG_NGHIEP_RESOURCES).toContain(r);
  });

  it('khoá quyền dựng theo khuôn nong-nghiep.<tài-nguyên>.<thao-tác>, kể cả add-from-system', () => {
    expect(nongNghiepPermission('crop-groups', 'read')).toBe('nong-nghiep.crop-groups.read');
    expect(catalogPermissions('crop-species')).toStrictEqual({
      read: 'nong-nghiep.crop-species.read',
      create: 'nong-nghiep.crop-species.create',
      update: 'nong-nghiep.crop-species.update',
      delete: 'nong-nghiep.crop-species.delete',
      import: 'nong-nghiep.crop-species.import',
      export: 'nong-nghiep.crop-species.export',
      addFromSystem: 'nong-nghiep.crop-species.add-from-system',
    });
  });

  it('hai thao tác riêng của Pha 2: library của quy trình, update-status của quy định', () => {
    expect(nongNghiepPermission('production-processes', 'library')).toBe(
      'nong-nghiep.production-processes.library',
    );
    expect(nongNghiepPermission('disease-regulations', 'update-status')).toBe(
      'nong-nghiep.disease-regulations.update-status',
    );
    expect(resourceI18nSegment('production-processes')).toBe('productionProcesses');
    expect(resourceI18nSegment('disease-regulations')).toBe('diseaseRegulations');
  });

  it('hai thao tác riêng của kho Pha 3: post, carry-forward', () => {
    expect(nongNghiepPermission('material-receipts', 'post')).toBe(
      'nong-nghiep.material-receipts.post',
    );
    expect(nongNghiepPermission('material-opening-stocks', 'carry-forward')).toBe(
      'nong-nghiep.material-opening-stocks.carry-forward',
    );
    expect(resourceI18nSegment('material-warehouse-config')).toBe('materialWarehouseConfig');
  });

  it('bốn thao tác riêng của Pha 6: lock, cancel, perform, send', () => {
    expect(nongNghiepPermission('control-plans', 'lock')).toBe('nong-nghiep.control-plans.lock');
    expect(nongNghiepPermission('control-plans', 'cancel')).toBe(
      'nong-nghiep.control-plans.cancel',
    );
    expect(nongNghiepPermission('control-assessments', 'perform')).toBe(
      'nong-nghiep.control-assessments.perform',
    );
    expect(nongNghiepPermission('system-notices', 'send')).toBe('nong-nghiep.system-notices.send');
    expect(resourceI18nSegment('question-groups')).toBe('questionGroups');
    expect(resourceI18nSegment('notice-history')).toBe('noticeHistory');
  });

  it('hai thao tác riêng của thu mua Pha 4: confirm, complete', () => {
    expect(nongNghiepPermission('procurement-plans', 'confirm')).toBe(
      'nong-nghiep.procurement-plans.confirm',
    );
    expect(nongNghiepPermission('purchase-orders', 'complete')).toBe(
      'nong-nghiep.purchase-orders.complete',
    );
    expect(resourceI18nSegment('purchase-orders')).toBe('purchaseOrders');
    expect(resourceI18nSegment('sale-requests')).toBe('saleRequests');
  });

  it('ba thao tác riêng của mùa vụ: launch, transition, assign', () => {
    expect(nongNghiepPermission('seasons', 'launch')).toBe('nong-nghiep.seasons.launch');
    expect(nongNghiepPermission('seasons', 'transition')).toBe('nong-nghiep.seasons.transition');
    expect(nongNghiepPermission('seasons', 'assign')).toBe('nong-nghiep.seasons.assign');
    expect(resourceI18nSegment('production-plans')).toBe('productionPlans');
    expect(resourceI18nSegment('cost-plans')).toBe('costPlans');
  });

  it('thao tác riêng của công việc và dự báo: report, approve, close', () => {
    expect(nongNghiepPermission('tasks', 'report')).toBe('nong-nghiep.tasks.report');
    expect(nongNghiepPermission('tasks', 'approve')).toBe('nong-nghiep.tasks.approve');
    expect(nongNghiepPermission('yield-forecasts', 'report')).toBe(
      'nong-nghiep.yield-forecasts.report',
    );
    expect(nongNghiepPermission('yield-forecasts', 'close')).toBe(
      'nong-nghiep.yield-forecasts.close',
    );
    expect(resourceI18nSegment('disease-diaries')).toBe('diseaseDiaries');
    expect(resourceI18nSegment('yield-forecasts')).toBe('yieldForecasts');
  });

  it('đường dẫn endpoint ngắn, không có tiền tố api (interceptor ghép base)', () => {
    expect(nongNghiepApiPath('active-ingredients')).toBe('/nong-nghiep/active-ingredients');
  });

  it('đoạn khoá dịch camelCase của khoá tài nguyên', () => {
    expect(resourceI18nSegment('disease-locations')).toBe('diseaseLocations');
    expect(resourceI18nSegment('equipment')).toBe('equipment');
  });

  it('mã lỗi riêng của danh mục theo tiền tố <TN> số ít của card catalog.md; mã trùng dùng chung', () => {
    expect(catalogErrorCode('crop-groups', 'IN_USE')).toBe('NONGNGHIEP.CROP_GROUP.IN_USE');
    expect(catalogErrorCode('crop-species', 'NOT_FOUND')).toBe('NONGNGHIEP.CROP_SPECIES.NOT_FOUND');
    expect(catalogErrorCode('agri-products', 'NOT_FOUND')).toBe(
      'NONGNGHIEP.AGRI_PRODUCT.NOT_FOUND',
    );
    expect(catalogErrorCode('crop-varieties', 'IN_USE')).toBe('NONGNGHIEP.CROP_VARIETY.IN_USE');
    expect(CATALOG_CODE_TAKEN).toBe('NONGNGHIEP.CATALOG.CODE_TAKEN');
  });

  it('mã lỗi của thư viện khớp card library.md; tông nhãn theo spec màn 44 (K1)', () => {
    expect(LIBRARY_ERROR.codeTaken).toBe('NONGNGHIEP.LIBRARY.CODE_TAKEN');
    expect(LIBRARY_ERROR.alreadyAdded).toBe('NONGNGHIEP.LIBRARY.ALREADY_ADDED');
    expect(LIBRARY_ERROR.itemNotFound).toBe('NONGNGHIEP.LIBRARY.ITEM_NOT_FOUND');
    expect(CATALOG_STATUS_TONE).toStrictEqual({ active: 'success', inactive: 'none' });
    expect(CATALOG_SOURCE_TONE).toStrictEqual({ enterprise: 'none', inherited: 'info' });
  });
});
