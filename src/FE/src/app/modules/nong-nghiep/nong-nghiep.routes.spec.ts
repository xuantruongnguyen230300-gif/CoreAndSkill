import type { Provider } from '@angular/core';
import type { Routes } from '@angular/router';

import { CATALOG_SCREEN } from './shared/catalog/catalog-screen.token';
import type { CatalogScreenDef } from './shared/catalog/models/catalog-screen.model';
import { NONG_NGHIEP_ROUTES } from './nong-nghiep.routes';
import { STOCK_DOC_SCREEN } from './shared/stock/models/stock-doc-screen.model';

/** Mười ba danh mục của pha 1 (chín danh mục nuôi trồng, vật tư; ba dịch bệnh; ngân hàng giá): đoạn URL = khoá tài nguyên = đường dẫn của menu seed ở máy chủ. */
const TAI_NGUYEN = [
  'crop-groups',
  'crop-species',
  'agri-products',
  'crop-varieties',
  'active-ingredients',
  'pesticides',
  'fertilizers',
  'equipment',
  'input-suppliers',
  'diseases',
  'pathogens',
  'disease-locations',
  'price-bank',
] as const;
/** Ba màn Tổ chức sản xuất (spec màn 49, 50): nông hộ, nhóm sản xuất, vườn — không dùng khuôn danh mục. Ban quản lý chỉ là tab nên không có tuyến. */
const TO_CHUC_SAN_XUAT = ['production-groups', 'households', 'plots'] as const;
/** Hai màn Pha 2 đã có (nhóm menu *Kỹ thuật canh tác*, spec màn 53, 54): đường dẫn menu seed ở máy chủ `/nong-nghiep/<khoá-tài-nguyên>`. */
const PHA_HAI = ['production-processes', 'disease-regulations'] as const;
/** Ba màn Pha 2 khác (spec màn 55, 56): kế hoạch sản xuất, kế hoạch chi phí (chỉ đọc) và mùa vụ — đường dẫn menu seed `/nong-nghiep/<khoá-tài-nguyên>`. */
const PHA_HAI_KE_HOACH = ['production-plans', 'cost-plans', 'seasons'] as const;
/** Ba màn Pha 2 của nhóm *Vận hành sản xuất* (spec màn 57–59): công việc, nhật ký dịch bệnh, dự báo sản lượng. */
const PHA_HAI_VAN_HANH = ['tasks', 'disease-diaries', 'yield-forecasts'] as const;
/** Tám màn Pha 3 (spec màn 61–65, nhóm *Quản lý kho vật tư*) theo thứ tự menu seed: đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`. */
const PHA_BA = [
  'material-warehouse-config',
  'material-warehouses',
  'material-opening-stocks',
  'material-receipts',
  'material-issues',
  'material-transfers',
  'material-stocktakes',
  'material-requisitions',
] as const;
/** Bảy màn Pha 5 (spec màn 70–73, nhóm *Quản lý kho nông sản*) theo thứ tự menu seed: đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`. */
const PHA_NAM = [
  'produce-warehouse-config',
  'produce-warehouses',
  'produce-opening-stocks',
  'produce-receipts',
  'produce-issues',
  'produce-transfers',
  'produce-stocktakes',
] as const;
/** Bốn màn Pha 4 (spec màn 66–69, nhóm *Thu mua, thu hoạch*) theo thứ tự menu seed: đường dẫn `/nong-nghiep/<khoá-tài-nguyên>`. */
const PHA_BON = ['procurement-plans', 'harvests', 'purchase-orders', 'sale-requests'] as const;
/** Sáu màn Pha 6 (spec màn 74–77): nhóm *Kiểm soát nội bộ* và nhóm *Thông báo*, theo thứ tự khai ở `nong-nghiep.routes.ts`. Phiếu đánh giá không có tuyến riêng: nằm dưới `control-plans`. */
const PHA_SAU = [
  'question-groups',
  'notice-history',
  'system-notices',
  'questions',
  'question-sets',
  'control-plans',
] as const;
/** Tài nguyên có trang form riêng (K4); các màn còn lại form là hộp. */
const TRANG_FORM = [
  'crop-species',
  'active-ingredients',
  'pesticides',
  'fertilizers',
  'diseases',
  'pathogens',
];
/** Doanh nghiệp vật tư đầu vào và ngân hàng giá không có *Thêm từ hệ thống* (card `input-suppliers.md`; spec màn 48). */
const KHONG_THU_VIEN = ['input-suppliers', 'price-bank'];

async function tuyenCon(tn: string): Promise<Routes> {
  const goc = NONG_NGHIEP_ROUTES[0].children!;
  const tuyen = goc.find((r) => r.path === tn)!;
  return (tuyen.loadChildren as () => Promise<Routes>)();
}

function manHinh(con: Routes): CatalogScreenDef {
  const nha = (con[0].providers as Provider[])[0] as {
    provide: unknown;
    useValue: CatalogScreenDef;
  };
  expect(nha.provide).toBe(CATALOG_SCREEN);
  return nha.useValue;
}

describe('NONG_NGHIEP_ROUTES — mười ba danh mục pha 1', () => {
  it('một tuyến gốc gắn bộ phân giải phạm vi nông hộ (ADR-0179 quyết định 6), con là mười ba danh mục rồi ba màn Tổ chức sản xuất, rồi hai màn Pha 2 của nhóm quy trình và ba màn kế hoạch, mùa vụ', () => {
    expect(NONG_NGHIEP_ROUTES).toHaveLength(1);
    expect(NONG_NGHIEP_ROUTES[0].path).toBe('');
    expect(Object.keys(NONG_NGHIEP_ROUTES[0].resolve ?? {})).toEqual(['householdScope']);
    expect(NONG_NGHIEP_ROUTES[0].children!.map((r) => r.path)).toEqual([
      ...TAI_NGUYEN,
      ...TO_CHUC_SAN_XUAT,
      ...PHA_HAI,
      ...PHA_HAI_KE_HOACH,
      ...PHA_HAI_VAN_HANH,
      ...PHA_BA,
      ...PHA_NAM,
      ...PHA_BON,
      ...PHA_SAU,
    ]);
  });

  for (const tn of TAI_NGUYEN) {
    it(`${tn}: nạp chậm; cấp đúng cấu hình màn của tài nguyên; danh sách gác đúng quyền read`, async () => {
      const con = await tuyenCon(tn);
      expect(manHinh(con).resource).toBe(tn);

      const danhSach = con[0].children![0];
      expect(danhSach.path).toBe('');
      expect(danhSach.title).toBe(`nongNghiep.${manHinh(con).i18n}.title`);
      expect(danhSach.canActivate).toHaveLength(1);
      expect(typeof danhSach.loadComponent).toBe('function');
    });

    if (!KHONG_THU_VIEN.includes(tn)) {
      it(`${tn}: có tuyến con from-system gác thêm Thêm + Thêm từ hệ thống, không component`, async () => {
        const danhSach = (await tuyenCon(tn))[0].children![0];
        const tuHeThong = danhSach.children![0];
        expect(tuHeThong.path).toBe('from-system');
        expect(tuHeThong.canActivate).toHaveLength(1);
        expect(tuHeThong.component).toBeUndefined();
        expect(tuHeThong.loadComponent).toBeUndefined();
      });
    }
  }

  it('doanh nghiệp vật tư đầu vào: khuôn rút gọn — không tuyến con from-system, không Nguồn dữ liệu, không Xuất, không Nhập, không thư viện', async () => {
    const con = await tuyenCon('input-suppliers');
    const man = manHinh(con);
    expect(con[0].children![0].children).toBeUndefined();
    expect(man.hasSource).toBe(false);
    expect(man.exportable).toBe(false);
    expect(man.importFields).toBeUndefined();
    expect(man.library).toBeUndefined();
    expect(man.columns.map((c) => c.key)).not.toContain('source');
  });

  it('ngân hàng giá: không Nguồn dữ liệu, không thư viện, không bộ lọc Nguồn; có Nhập, Xuất; vật tư là nguồn đa hình', async () => {
    const con = await tuyenCon('price-bank');
    const man = manHinh(con);
    expect(con[0].children![0].children).toBeUndefined();
    expect(man.hasSource).toBe(false);
    expect(man.library).toBeUndefined();
    expect(man.importFields).toBeDefined();
    expect(man.lookups).toEqual(['materials']);
    expect(man.columns.map((c) => c.key)).not.toContain('source');
    expect(man.inUse).toEqual([]);
  });

  it('trang form riêng chỉ ở loài, hoạt chất, thuốc, phân bón, dịch bệnh, tác nhân: new khai TRƯỚC :id/edit, mỗi tuyến canDeactivate (K4); các màn còn lại form là hộp nên không có tuyến form', async () => {
    for (const tn of TRANG_FORM) {
      const con = (await tuyenCon(tn))[0].children!;
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id/edit']);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toHaveLength(1);
      expect(con[1].canActivate).toHaveLength(1);
      expect(con[2].canActivate).toHaveLength(1);
      expect(manHinh(await tuyenCon(tn)).formMode).toBe('page');
    }

    for (const tn of TAI_NGUYEN.filter((t) => !TRANG_FORM.includes(t))) {
      const khac = await tuyenCon(tn);
      expect(khac[0].children).toHaveLength(1);
      expect(manHinh(khac).formMode).toBe('dialog');
    }
  });
});

describe('NONG_NGHIEP_ROUTES — ba màn Tổ chức sản xuất', () => {
  async function tuyenToChuc(tn: string): Promise<Routes> {
    const goc = NONG_NGHIEP_ROUTES[0].children!;
    const tuyen = goc.find((r) => r.path === tn)!;
    return (tuyen.loadChildren as () => Promise<Routes>)();
  }

  it('nhóm sản xuất và nông hộ: danh sách, new (khai TRƯỚC :id), :id, :id/edit; hai tuyến form có canDeactivate và gác thêm hành động', async () => {
    for (const tn of ['production-groups', 'households']) {
      const con = await tuyenToChuc(tn);
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
      for (const r of con) {
        expect(r.canActivate!.length).toBeGreaterThanOrEqual(1);
        expect(typeof r.loadComponent).toBe('function');
      }
      expect(con[1].canActivate).toHaveLength(1);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[3].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toBeUndefined();
    }
  });

  it('vườn: MỘT tuyến danh sách (Thêm, Sửa là hộp, xem là hộp) gác read', async () => {
    const con = await tuyenToChuc('plots');
    expect(con.map((r) => r.path)).toEqual(['']);
    expect(con[0].canActivate).toHaveLength(1);
    expect(con[0].title).toBe('nongNghiep.plots.title');
  });

  it('ban quản lý không có tuyến riêng — chỉ là tab của chi tiết nhóm (menu seed không có mục)', () => {
    const goc = NONG_NGHIEP_ROUTES[0].children!;
    expect(goc.map((r) => r.path)).not.toContain('management-boards');
  });
});

describe('NONG_NGHIEP_ROUTES — hai màn Pha 2 (Kỹ thuật canh tác)', () => {
  const tuyen = (tn: string): Promise<Routes> => tuyenCon(tn);

  it('quy trình sản xuất: danh sách (kèm tuyến con library), new, :id, :id/versions/:versionNo, :id/edit; hai tuyến form có canDeactivate và gác thêm hành động', async () => {
    const con = await tuyen('production-processes');
    expect(con.map((r) => r.path)).toEqual([
      '',
      'new',
      ':id',
      ':id/versions/:versionNo',
      ':id/edit',
    ]);
    for (const r of con) {
      expect(r.canActivate!.length).toBeGreaterThanOrEqual(1);
      expect(typeof r.loadComponent).toBe('function');
    }
    expect(con[0].title).toBe('nongNghiep.productionProcesses.title');
    expect(con[1].canActivate).toHaveLength(1);
    expect(con[1].canDeactivate).toHaveLength(1);
    expect(con[4].canDeactivate).toHaveLength(1);
    expect(con[2].canDeactivate).toBeUndefined();
    expect(con[3].canDeactivate).toBeUndefined();
  });

  it('thư viện quy trình mẫu: tuyến con library không component, gác thêm quyền Thư viện', async () => {
    const lib = (await tuyen('production-processes'))[0].children![0];
    expect(lib.path).toBe('library');
    expect(lib.canActivate).toHaveLength(1);
    expect(lib.component).toBeUndefined();
    expect(lib.loadComponent).toBeUndefined();
  });

  it('quy định xử lý: trang danh sách chung của khuôn danh mục, cấu hình dựng theo quyền của phiên, form là hộp', async () => {
    const con = await tuyen('disease-regulations');
    expect(con[0].children).toHaveLength(1);
    expect(con[0].children![0].title).toBe('nongNghiep.diseaseRegulations.title');
    expect(con[0].children![0].canActivate).toHaveLength(1);
    const nha = (con[0].providers as Provider[])[0] as { provide: unknown; useFactory: unknown };
    expect(nha.provide).toBe(CATALOG_SCREEN);
    expect(typeof nha.useFactory).toBe('function');
  });
});

describe('NONG_NGHIEP_ROUTES — sáu màn Pha 2 (Kế hoạch, Vận hành sản xuất)', () => {
  it('mùa vụ: danh sách, new (khai TRƯỚC :id), :id, :id/edit; hai tuyến form có canDeactivate và gác thêm hành động; không tuyến xoá', async () => {
    const con = await tuyenCon('seasons');
    expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    for (const r of con) {
      expect(r.canActivate!.length).toBeGreaterThanOrEqual(1);
      expect(typeof r.loadComponent).toBe('function');
    }
    expect(con[0].title).toBe('nongNghiep.seasons.title');
    expect(con[1].canActivate).toHaveLength(1);
    expect(con[1].canDeactivate).toHaveLength(1);
    expect(con[3].canDeactivate).toHaveLength(1);
    expect(con[2].canDeactivate).toBeUndefined();
  });

  it('công việc và nhật ký dịch bệnh: MỘT tuyến danh sách gác đúng một quyền read (mọi thao tác là hộp); dự báo sản lượng thêm tuyến chi tiết :id', async () => {
    for (const tn of ['tasks', 'disease-diaries']) {
      const con = await tuyenCon(tn);
      expect(con.map((r) => r.path)).toEqual(['']);
      expect(con[0].canActivate).toHaveLength(1);
      expect(con[0].canDeactivate).toBeUndefined();
      expect(typeof con[0].loadComponent).toBe('function');
    }
    const du = await tuyenCon('yield-forecasts');
    expect(du.map((r) => r.path)).toEqual(['', ':id']);
    for (const r of du) {
      expect(r.canActivate).toHaveLength(1);
      expect(typeof r.loadComponent).toBe('function');
    }
  });

  it('kế hoạch sản xuất và kế hoạch chi phí: CHỈ ĐỌC — danh sách và chi tiết, mỗi tuyến gác đúng một quyền read; không tuyến Thêm, Sửa', async () => {
    for (const tn of ['production-plans', 'cost-plans']) {
      const con = await tuyenCon(tn);
      expect(con.map((r) => r.path)).toEqual(['', ':id']);
      for (const r of con) {
        expect(r.canActivate).toHaveLength(1);
        expect(r.canDeactivate).toBeUndefined();
        expect(typeof r.loadComponent).toBe('function');
      }
    }
  });
});

describe('NONG_NGHIEP_ROUTES — tám màn Pha 3 (Quản lý kho vật tư)', () => {
  it('ba phiếu nhập, xuất, điều chuyển: bốn tuyến (new khai TRƯỚC :id), mỗi tuyến cấp STOCK_DOC_SCREEN của loại phiếu; hai tuyến form có canDeactivate và gác thêm hành động; không tuyến xoá', async () => {
    for (const tn of ['material-receipts', 'material-issues', 'material-transfers']) {
      const goc = (await tuyenCon(tn))[0];
      const nha = (goc.providers as { provide: unknown; useValue: { resource: string } }[]).find(
        (p) => p.provide === STOCK_DOC_SCREEN,
      );
      expect(nha?.useValue.resource).toBe(tn);
      const con = goc.children!;
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
      expect(con[0].canActivate).toHaveLength(1);
      expect(con[1].canActivate).toHaveLength(1);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[3].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toBeUndefined();
      for (const r of con) expect(typeof r.loadComponent).toBe('function');
    }
  });

  it('cấu hình kho: MỘT trang (không tuyến con) gác read và có canDeactivate vì giữ form', async () => {
    const con = await tuyenCon('material-warehouse-config');
    expect(con.map((r) => r.path)).toEqual(['']);
    expect(con[0].canActivate).toHaveLength(1);
    expect(con[0].canDeactivate).toHaveLength(1);
  });

  it('quản lý kho: danh sách và trang form (new TRƯỚC :id/edit); xem là hộp nên không tuyến :id', async () => {
    const con = (await tuyenCon('material-warehouses'))[0].children!;
    expect(con.map((r) => r.path)).toEqual(['', 'new', ':id/edit']);
    expect(con[1].canDeactivate).toHaveLength(1);
    expect(con[2].canDeactivate).toHaveLength(1);
  });

  it('tồn đầu kỳ: tuyến con carry-forward không component (hộp Kết chuyển) gác thêm quyền; form và xem dùng khuôn chứng từ kho', async () => {
    const goc = (await tuyenCon('material-opening-stocks'))[0];
    expect(goc.children!.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    const ketChuyen = goc.children![0].children![0];
    expect(ketChuyen.path).toBe('carry-forward');
    expect(ketChuyen.canActivate).toHaveLength(1);
    expect(ketChuyen.loadComponent).toBeUndefined();
  });

  it('kiểm kê: bốn tuyến, hai tuyến form có canDeactivate; yêu cầu cấp phát: MỘT danh sách với hai tuyến con hộp (new TRƯỚC :id), không tuyến Sửa', async () => {
    const kk = (await tuyenCon('material-stocktakes'))[0].children!;
    expect(kk.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    expect(kk[1].canDeactivate).toHaveLength(1);
    const yc = (await tuyenCon('material-requisitions'))[0].children!;
    expect(yc.map((r) => r.path)).toEqual(['']);
    expect(yc[0].children!.map((r) => r.path)).toEqual(['new', ':id']);
    expect(yc[0].children![0].canActivate).toHaveLength(1);
    expect(yc[0].children![0].component).toBeUndefined();
  });
});

describe('NONG_NGHIEP_ROUTES — bốn màn Pha 4 (Thu mua, thu hoạch)', () => {
  it('kế hoạch thu mua và phiếu thu mua: bốn tuyến (new khai TRƯỚC :id), hai tuyến form có canDeactivate và gác thêm hành động; xem và danh sách chỉ gác read', async () => {
    for (const tn of ['procurement-plans', 'purchase-orders']) {
      const con = await tuyenCon(tn);
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
      expect(con[0].canActivate).toHaveLength(1);
      expect(con[1].canActivate).toHaveLength(1);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[3].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toBeUndefined();
      for (const r of con) expect(typeof r.loadComponent).toBe('function');
    }
  });

  it('thu hoạch: MỘT tuyến chỉ xem (không new, không sửa); hộp xem mở bằng nút của dòng', async () => {
    const con = await tuyenCon('harvests');
    expect(con.map((r) => r.path)).toEqual(['']);
    expect(con[0].canActivate).toHaveLength(1);
    expect(con[0].canDeactivate).toBeUndefined();
  });

  it('yêu cầu bán hàng: MỘT danh sách với hai tuyến con hộp (new TRƯỚC :id), không tuyến Sửa', async () => {
    const con = (await tuyenCon('sale-requests'))[0].children!;
    expect(con.map((r) => r.path)).toEqual(['']);
    expect(con[0].children!.map((r) => r.path)).toEqual(['new', ':id']);
    expect(con[0].children![0].canActivate).toHaveLength(1);
    expect(con[0].children![0].component).toBeUndefined();
  });
});

describe('NONG_NGHIEP_ROUTES — các màn Pha 6 (Kiểm soát nội bộ, Thông báo)', () => {
  it('nhóm câu hỏi: danh sách dùng khuôn danh mục, không nguồn dữ liệu, không Nhập, Xuất, thư viện; form là hộp nên không tuyến form', async () => {
    const con = await tuyenCon('question-groups');
    const man = manHinh(con);
    expect(man.resource).toBe('question-groups');
    expect(man.hasSource).toBe(false);
    expect(man.exportable).toBe(false);
    expect(man.importFields).toBeUndefined();
    expect(man.library).toBeUndefined();
    expect(man.formMode).toBe('dialog');
    expect(con[0].children!.map((r) => r.path)).toEqual(['']);
    expect(con[0].children![0].canActivate).toHaveLength(1);
  });

  it('câu hỏi và bộ câu hỏi: danh sách + trang form riêng (new TRƯỚC :id/edit) có canDeactivate và gác thêm hành động; câu hỏi có Nhập, bộ không', async () => {
    for (const tn of ['questions', 'question-sets']) {
      const con = (await tuyenCon(tn))[0].children!;
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id/edit']);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toHaveLength(1);
      expect(con[1].canActivate).toHaveLength(1);
      expect(manHinh(await tuyenCon(tn)).formMode).toBe('page');
    }
    expect(manHinh(await tuyenCon('questions')).importFields).toBeDefined();
    expect(manHinh(await tuyenCon('question-sets')).importFields).toBeUndefined();
  });

  it('kế hoạch kiểm soát: danh sách, new, phiếu, chi tiết, edit — new và phiếu khai TRƯỚC :id; phiếu gác thêm quyền xem phiếu', async () => {
    const con = await tuyenCon('control-plans');
    expect(con.map((r) => r.path)).toEqual(['', 'new', ':planId/assessments/:id', ':id', ':id/edit']);
    expect(con[1].canDeactivate).toHaveLength(1);
    expect(con[2].canDeactivate).toHaveLength(1);
    expect(con[2].canActivate).toHaveLength(1);
    expect(con[3].canDeactivate).toBeUndefined();
    expect(con[4].canDeactivate).toHaveLength(1);
    for (const r of con) expect(typeof r.loadComponent).toBe('function');
  });

  it('thông báo hệ thống và lịch sử: MỘT tuyến danh sách gác read, không tuyến form', async () => {
    for (const tn of ['system-notices', 'notice-history']) {
      const con = await tuyenCon(tn);
      expect(con.map((r) => r.path)).toEqual(['']);
      expect(con[0].canActivate).toHaveLength(1);
      expect(typeof con[0].loadComponent).toBe('function');
    }
  });
});

describe('NONG_NGHIEP_ROUTES — bảy màn Pha 5 (Quản lý kho nông sản)', () => {
  it('ba phiếu nhập, xuất, điều chuyển: khuôn chứng từ kho chung với cấu hình nông sản (itemKind produce); hai tuyến form có canDeactivate và gác thêm hành động', async () => {
    for (const tn of ['produce-receipts', 'produce-issues', 'produce-transfers']) {
      const goc = (await tuyenCon(tn))[0];
      const nha = (
        goc.providers as { provide: unknown; useValue: { resource: string; itemKind: string } }[]
      ).find((p) => p.provide === STOCK_DOC_SCREEN);
      expect(nha?.useValue.resource).toBe(tn);
      expect(nha?.useValue.itemKind).toBe('produce');
      const con = goc.children!;
      expect(con.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
      expect(con[1].canActivate).toHaveLength(1);
      expect(con[1].canDeactivate).toHaveLength(1);
      expect(con[3].canDeactivate).toHaveLength(1);
      expect(con[2].canDeactivate).toBeUndefined();
    }
  });

  it('cấu hình kho nông sản: MỘT trang (không tuyến con) gác read, có canDeactivate vì giữ form và cây phân loại', async () => {
    const con = await tuyenCon('produce-warehouse-config');
    expect(con.map((r) => r.path)).toEqual(['']);
    expect(con[0].canActivate).toHaveLength(1);
    expect(con[0].canDeactivate).toHaveLength(1);
    expect(con[0].title).toBe('nongNghiep.produceWarehouseConfig.title');
  });

  it('kho nông sản: danh sách và trang form (new TRƯỚC :id/edit); tồn đầu kỳ: tuyến con carry-forward không component; kiểm kê: bốn tuyến', async () => {
    const kho = (await tuyenCon('produce-warehouses'))[0].children!;
    expect(kho.map((r) => r.path)).toEqual(['', 'new', ':id/edit']);
    expect(kho[0].title).toBe('nongNghiep.produceWarehouses.title');
    const ton = (await tuyenCon('produce-opening-stocks'))[0];
    expect(ton.children!.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    const kc = ton.children![0].children![0];
    expect(kc.path).toBe('carry-forward');
    expect(kc.canActivate).toHaveLength(1);
    expect(kc.loadComponent).toBeUndefined();
    const kk = (await tuyenCon('produce-stocktakes'))[0].children!;
    expect(kk.map((r) => r.path)).toEqual(['', 'new', ':id', ':id/edit']);
    expect(kk[1].canDeactivate).toHaveLength(1);
  });
});
