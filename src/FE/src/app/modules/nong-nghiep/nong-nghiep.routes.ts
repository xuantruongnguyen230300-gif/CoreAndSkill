import { Routes } from '@angular/router';

import { householdScopeResolver } from './shared/state/household-scope.store';

/**
 * Tuyến của module `nong-nghiep` (ADR-0176 quyết định 2): mỗi tài nguyên MỘT `loadChildren`, đoạn URL tiếng Anh khớp thư mục
 * feature (ngoại lệ có tên của fe-routing-guard.md §1.1) và đường dẫn menu seed ở phía máy chủ
 * (`NongNghiepTenantSeedSource`: `/nong-nghiep/<khoá-tài-nguyên>`). Bốn danh mục nuôi trồng, năm danh mục vật tư, ba danh mục
 * dịch bệnh, ngân hàng giá và ba màn Tổ chức sản xuất (nhóm sản xuất, nông hộ, vườn) của pha 1 đã có tuyến; ban quản lý chỉ là tab của chi tiết nhóm nên không có tuyến riêng. Pha 2 thêm quy trình sản xuất và quy định xử lý dịch bệnh, dịch hại (nhóm menu *Quy trình, quy định*), kế hoạch sản xuất và kế hoạch chi phí (nhóm *Kế hoạch*, chỉ đọc) và mùa vụ (nhóm *Vận hành sản xuất*); công việc, nhật ký dịch bệnh và dự báo sản lượng (nhóm *Vận hành sản xuất*) đã có tuyến. Pha 3 thêm tám màn của nhóm *Quản lý kho vật tư* (cấu hình kho, kho, tồn đầu kỳ, phiếu nhập, xuất, điều chuyển, kiểm kê, yêu cầu cấp phát); ba phiếu nhập, xuất, điều chuyển dùng chung khuôn chứng từ kho (`shared/stock/`). Tuyến gốc gắn `householdScopeResolver` (ADR-0179 quyết định 6): nạp phạm vi
 * nông hộ của phiên một lần khi vào module, không chặn khi lỗi. URL của cả khu chuyển về trang chủ ở `app.routes.ts`, như
 * khu của Core (§2.1).
 */
export const NONG_NGHIEP_ROUTES: Routes = [
  {
    path: '',
    resolve: { householdScope: householdScopeResolver },
    children: [
      {
        path: 'crop-groups',
        loadChildren: () =>
          import('./crop-groups/crop-groups.routes').then((m) => m.CROP_GROUPS_ROUTES),
      },
      {
        path: 'crop-species',
        loadChildren: () =>
          import('./crop-species/crop-species.routes').then((m) => m.CROP_SPECIES_ROUTES),
      },
      {
        path: 'agri-products',
        loadChildren: () =>
          import('./agri-products/agri-products.routes').then((m) => m.AGRI_PRODUCTS_ROUTES),
      },
      {
        path: 'crop-varieties',
        loadChildren: () =>
          import('./crop-varieties/crop-varieties.routes').then((m) => m.CROP_VARIETIES_ROUTES),
      },
      {
        path: 'active-ingredients',
        loadChildren: () =>
          import('./active-ingredients/active-ingredients.routes').then(
            (m) => m.ACTIVE_INGREDIENTS_ROUTES,
          ),
      },
      {
        path: 'pesticides',
        loadChildren: () =>
          import('./pesticides/pesticides.routes').then((m) => m.PESTICIDES_ROUTES),
      },
      {
        path: 'fertilizers',
        loadChildren: () =>
          import('./fertilizers/fertilizers.routes').then((m) => m.FERTILIZERS_ROUTES),
      },
      {
        path: 'equipment',
        loadChildren: () => import('./equipment/equipment.routes').then((m) => m.EQUIPMENT_ROUTES),
      },
      {
        path: 'input-suppliers',
        loadChildren: () =>
          import('./input-suppliers/input-suppliers.routes').then((m) => m.INPUT_SUPPLIERS_ROUTES),
      },
      {
        path: 'diseases',
        loadChildren: () => import('./diseases/diseases.routes').then((m) => m.DISEASES_ROUTES),
      },
      {
        path: 'pathogens',
        loadChildren: () => import('./pathogens/pathogens.routes').then((m) => m.PATHOGENS_ROUTES),
      },
      {
        path: 'disease-locations',
        loadChildren: () =>
          import('./disease-locations/disease-locations.routes').then(
            (m) => m.DISEASE_LOCATIONS_ROUTES,
          ),
      },
      {
        path: 'price-bank',
        loadChildren: () =>
          import('./price-bank/price-bank.routes').then((m) => m.PRICE_BANK_ROUTES),
      },
      {
        path: 'production-groups',
        loadChildren: () =>
          import('./production-groups/production-groups.routes').then(
            (m) => m.PRODUCTION_GROUPS_ROUTES,
          ),
      },
      {
        path: 'households',
        loadChildren: () =>
          import('./households/households.routes').then((m) => m.HOUSEHOLDS_ROUTES),
      },
      {
        path: 'plots',
        loadChildren: () => import('./plots/plots.routes').then((m) => m.PLOTS_ROUTES),
      },
      // Pha 2 (spec màn 52–54): nhóm *Kỹ thuật canh tác* — quy trình sản xuất, quy định xử lý dịch bệnh, dịch hại.
      {
        path: 'production-processes',
        loadChildren: () =>
          import('./production-processes/production-processes.routes').then(
            (m) => m.PRODUCTION_PROCESSES_ROUTES,
          ),
      },
      {
        path: 'disease-regulations',
        loadChildren: () =>
          import('./disease-regulations/disease-regulations.routes').then(
            (m) => m.DISEASE_REGULATIONS_ROUTES,
          ),
      },
      // Kế hoạch (chỉ đọc) và mùa vụ: đường dẫn khớp menu seed `/nong-nghiep/<khoá-tài-nguyên>` ở `NongNghiepTenantSeedSource`.
      {
        path: 'production-plans',
        loadChildren: () =>
          import('./production-plans/production-plans.routes').then(
            (m) => m.PRODUCTION_PLANS_ROUTES,
          ),
      },
      {
        path: 'cost-plans',
        loadChildren: () =>
          import('./cost-plans/cost-plans.routes').then((m) => m.COST_PLANS_ROUTES),
      },
      {
        path: 'seasons',
        loadChildren: () => import('./seasons/seasons.routes').then((m) => m.SEASONS_ROUTES),
      },
      // Vận hành sản xuất (spec màn 57–59): công việc, nhật ký dịch bệnh, dự báo sản lượng.
      {
        path: 'tasks',
        loadChildren: () => import('./tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
      },
      {
        path: 'disease-diaries',
        loadChildren: () =>
          import('./disease-diaries/disease-diaries.routes').then((m) => m.DISEASE_DIARIES_ROUTES),
      },
      {
        path: 'yield-forecasts',
        loadChildren: () =>
          import('./yield-forecasts/yield-forecasts.routes').then((m) => m.YIELD_FORECASTS_ROUTES),
      },
      // Pha 3 (spec màn 61–65): nhóm *Quản lý kho vật tư* — phiếu nhập, xuất, điều chuyển dùng khuôn chứng từ kho chung.
      {
        path: 'material-warehouse-config',
        loadChildren: () =>
          import('./material-warehouse-config/material-warehouse-config.routes').then((m) => m.MATERIAL_WAREHOUSE_CONFIG_ROUTES),
      },
      {
        path: 'material-warehouses',
        loadChildren: () =>
          import('./material-warehouses/material-warehouses.routes').then((m) => m.MATERIAL_WAREHOUSES_ROUTES),
      },
      {
        path: 'material-opening-stocks',
        loadChildren: () =>
          import('./material-opening-stocks/material-opening-stocks.routes').then((m) => m.MATERIAL_OPENING_STOCKS_ROUTES),
      },
      {
        path: 'material-receipts',
        loadChildren: () =>
          import('./material-receipts/material-receipts.routes').then((m) => m.MATERIAL_RECEIPTS_ROUTES),
      },
      {
        path: 'material-issues',
        loadChildren: () =>
          import('./material-issues/material-issues.routes').then((m) => m.MATERIAL_ISSUES_ROUTES),
      },
      {
        path: 'material-transfers',
        loadChildren: () =>
          import('./material-transfers/material-transfers.routes').then((m) => m.MATERIAL_TRANSFERS_ROUTES),
      },
      {
        path: 'material-stocktakes',
        loadChildren: () =>
          import('./material-stocktakes/material-stocktakes.routes').then((m) => m.MATERIAL_STOCKTAKES_ROUTES),
      },
      {
        path: 'material-requisitions',
        loadChildren: () =>
          import('./material-requisitions/material-requisitions.routes').then((m) => m.MATERIAL_REQUISITIONS_ROUTES),
      },
      // Pha 5 (spec màn 70–73): nhóm *Quản lý kho nông sản* — bảy màn; phiếu nhập, xuất, điều chuyển dùng khuôn chứng từ kho chung
      // (`shared/stock/`, `itemKind: 'produce'`); tồn đầu kỳ, kiểm kê, kho dùng lại khuôn của kho vật tư với cấu hình nông sản.
      {
        path: 'produce-warehouse-config',
        loadChildren: () =>
          import('./produce-warehouse-config/produce-warehouse-config.routes').then(
            (m) => m.PRODUCE_WAREHOUSE_CONFIG_ROUTES,
          ),
      },
      {
        path: 'produce-warehouses',
        loadChildren: () =>
          import('./produce-warehouses/produce-warehouses.routes').then(
            (m) => m.PRODUCE_WAREHOUSES_ROUTES,
          ),
      },
      {
        path: 'produce-opening-stocks',
        loadChildren: () =>
          import('./produce-opening-stocks/produce-opening-stocks.routes').then(
            (m) => m.PRODUCE_OPENING_STOCKS_ROUTES,
          ),
      },
      {
        path: 'produce-receipts',
        loadChildren: () =>
          import('./produce-receipts/produce-receipts.routes').then(
            (m) => m.PRODUCE_RECEIPTS_ROUTES,
          ),
      },
      {
        path: 'produce-issues',
        loadChildren: () =>
          import('./produce-issues/produce-issues.routes').then((m) => m.PRODUCE_ISSUES_ROUTES),
      },
      {
        path: 'produce-transfers',
        loadChildren: () =>
          import('./produce-transfers/produce-transfers.routes').then(
            (m) => m.PRODUCE_TRANSFERS_ROUTES,
          ),
      },
      {
        path: 'produce-stocktakes',
        loadChildren: () =>
          import('./produce-stocktakes/produce-stocktakes.routes').then(
            (m) => m.PRODUCE_STOCKTAKES_ROUTES,
          ),
      },
      // Pha 4 (spec màn 66–69): nhóm *Thu mua, thu hoạch* — kế hoạch thu mua, thu hoạch, phiếu thu mua, phiếu yêu cầu bán hàng.
      {
        path: 'procurement-plans',
        loadChildren: () =>
          import('./procurement-plans/procurement-plans.routes').then((m) => m.PROCUREMENT_PLANS_ROUTES),
      },
      {
        path: 'harvests',
        loadChildren: () => import('./harvests/harvests.routes').then((m) => m.HARVESTS_ROUTES),
      },
      {
        path: 'purchase-orders',
        loadChildren: () =>
          import('./purchase-orders/purchase-orders.routes').then((m) => m.PURCHASE_ORDERS_ROUTES),
      },
      {
        path: 'sale-requests',
        loadChildren: () =>
          import('./sale-requests/sale-requests.routes').then((m) => m.SALE_REQUESTS_ROUTES),
      },
      // Pha 6 (spec màn 74–78): nhóm Kiểm soát nội bộ và nhóm Thông báo.
      {
        path: 'question-groups',
        loadChildren: () =>
          import('./question-groups/question-groups.routes').then((m) => m.QUESTION_GROUPS_ROUTES),
      },
      {
        path: 'notice-history',
        loadChildren: () =>
          import('./notice-history/notice-history.routes').then((m) => m.NOTICE_HISTORY_ROUTES),
      },
      {
        path: 'system-notices',
        loadChildren: () =>
          import('./system-notices/system-notices.routes').then((m) => m.SYSTEM_NOTICES_ROUTES),
      },
      {
        path: 'questions',
        loadChildren: () =>
          import('./questions/questions.routes').then((m) => m.QUESTIONS_ROUTES),
      },
      {
        path: 'question-sets',
        loadChildren: () =>
          import('./question-sets/question-sets.routes').then((m) => m.QUESTION_SETS_ROUTES),
      },
      {
        path: 'control-plans',
        loadChildren: () =>
          import('./control-plans/control-plans.routes').then((m) => m.CONTROL_PLANS_ROUTES),
      },
    ],
  },
];
