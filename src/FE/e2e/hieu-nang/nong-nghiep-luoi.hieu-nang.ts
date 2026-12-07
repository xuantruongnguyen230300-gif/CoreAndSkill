import type { Locator, Page } from '@playwright/test';

import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import {
  QUYEN_LUOI_NONG_NGHIEP,
  SO_DONG_LON,
  caNongHoLon,
  caPhieuNhapVatTuLon,
  caThuocBvtvLon,
  danhMucNguonThuocBvtv,
} from '../du-lieu-gia/luoi-nong-nghiep';
import { QUYEN_QUAN_TRI_DON_VI, meQuanTriDonVi } from '../du-lieu-gia/phien';
import type { ApiGia, CaGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import {
  HE_SO_CPU,
  SO_LAN,
  datCpu,
  docBanhXe,
  doTuBamDenKhungVe,
  doYenHoatCanh,
  ghiKetQua,
  gopCuon,
  lamTron,
  lamTronCuon,
  trungVi,
  type ThongKeCuon,
} from './nong-nghiep-do';

// Bộ đo lưới LỚN của ba màn đại diện của module Nông nghiệp — Nông hộ, Thuốc bảo vệ thực vật (nhóm vật tư), Phiếu nhập kho nguyên vật liệu
// (nhóm phiếu kho) — với "máy chủ giả" giữ `SO_DONG_LON` = 10.000 dòng. Chạy: `npx playwright test -c playwright.hieu-nang.config.ts
// nong-nghiep-luoi` ở `src/FE`; chỉ máy dev.
//
// CÁI GÌ ĐƯỢC ĐO — nói thẳng: cả ba màn dùng `DataGrid` PHÂN TRANG PHÍA MÁY CHỦ (ADR-0145; `ListStateStore.connect` → `service.list`), KHÔNG có
// cuộn ảo hay phân trang phía máy khách. FE không bao giờ giữ 10.000 dòng: nó giữ MỘT trang, tối đa 100 dòng (ADR-0146 quyết định 1). Vì vậy
// "10.000 dòng" ở đây nghĩa là: máy chủ giả có 10.000 bản ghi, `totalCount` = 10.000, thanh phân trang có 100 trang ở cỡ 100; thứ đo được
// là LƯỚI Ở CỠ TRANG TỐI ĐA (100) trên màn thật — số phần tử DOM, đổi trang, cuộn trong vùng lưới — và việc nhảy tới trang cuối (trang 100).
// Không có phép đo "dựng 10.000 dòng" vì màn không có đường dựng 10.000 dòng.
//
// NGƯỠNG — tra ngày 2026-12-02 ở ADR-0146 (`docs/adr/0146-ngan-sach-hieu-nang-fe-co-trang-toi-da-100-dom-luoi-3000-do-cpu-4x-tren-may-dev-cam-backdrop-filter-bong-hai-lop.md`) và ADR-0151 (`docs/adr/0151-nguong-doi-trang-datagrid-700-ms-o-co-100-cpu-4x-do-cuon-co-cong-bang-banh-xe-tren-trang-chi-co-luoi.md`) (cho DataGrid; chưa đo trên màn thật — ADR-0151 mục *Hệ quả*):
//   * DOM của phần tử chủ `core-data-grid` ≤ 3.000 ở cỡ trang 100 — ADR-0146 quyết định 2.
//   * Đổi trang cỡ 100, CPU 4×, trung vị ba lần ≤ 700 ms — ADR-0151 quyết định 1 (thay 200 ms của ADR-0146 quyết định 3).
//   * Cuộn bánh xe 50 px/bước trong 3 giây: khung trung vị ≤ 17 ms, p95 ≤ 33,4 ms, khung rơi ≤ 3 — ADR-0146 quyết định 4, cách đo ADR-0151 quyết
//     định 2; ma trận cổng ADR-0151 quyết định 3: cổng ở CPU 1× mọi cỡ và CPU 4× cỡ 20; cỡ 50 và 100 ở 4× là "giới hạn đã biết" — đo, ghi, không
//     đỏ. Bộ này đo các ô cỡ 20 và 100 (bỏ cỡ 50: giới hạn đã biết, đã có số ở `luoi.hieu-nang.ts`). Khác ADR: màn thật, KHÔNG phải trang chỉ có
//     lưới — vùng cuộn là vùng cuộn của chính lưới trong khung ứng dụng đầy đủ, nên số đo gồm chi phí của khung.
//   * Nhảy tới trang cuối (trang 100 của 100) và thời gian mở màn ở cỡ mặc định: CHƯA CÓ NGƯỠNG — chỉ báo số.
const NGUONG = {
  domToiDa: 3000,
  doiTrangTrungViMs: 700,
  cuon: { buocPx: 50, thoiGianMs: 3000, trungViMs: 17, p95Ms: 33.4, khungRoiToiDa: 3 },
  maTranCuon: [
    { co: 20, cpu: 1, gate: true },
    { co: 100, cpu: 1, gate: true },
    { co: 20, cpu: 4, gate: true },
    { co: 100, cpu: 4, gate: false },
  ],
} as const;

// Chạy với CSS sản phẩm NGUYÊN BẢN: không nạp `e2e/ha-tang/tat-chuyen-dong.css` của lưới giao diện (fixture `tatChuyenDong`, ADR-0173
// quyết định 10). Tệp đó đặt `transition-duration: 0.01ms` cho MỌI phần tử, mà `transition-property` mặc định là `all` — nên mỗi lần
// hàng đổi nền khi rê (con trỏ đứng yên, hàng trượt qua dưới nó lúc cuộn) sinh một `CSSTransition` cho mọi ô của hàng, và trình duyệt
// tính lại style ô theo lý do "Animation" mỗi khung (đo vết 2026-12-06: 504 lần mỗi ba giây ở cỡ 100). Sản phẩm không có chuyển
// tiếp nào ở ô lưới (ADR-0146 quyết định 9), nên số đo phải bỏ vật cản đó mới là số của sản phẩm. Cấu hình hiệu năng cũng ghi "phép đo
// cuộn cần trình duyệt chạy bình thường" (`playwright.hieu-nang.config.ts`).
test.use({ tatChuyenDong: false });

const HOST = 'core-data-grid';
const HANG = `${HOST} tbody tr[data-row]`;
const CHON_CO_TRANG = `${HOST} core-pagination select.chon`;
const NUT_SAU = `${HOST} core-pagination button[data-key="next"]`;
const NUT_CUOI = `${HOST} core-pagination button[data-key="last"]`;

interface ManLon {
  readonly khoa: string;
  readonly ten: string;
  readonly url: string;
  readonly ca: () => CaGia;
  /** Ca phụ mà màn gọi khi mở (danh mục nguồn của bộ lọc). */
  readonly caPhu?: () => readonly CaGia[];
}

/** Ba màn đại diện: một danh mục vật tư (khuôn danh mục chung), một chứng từ kho (khuôn chứng từ kho chung), một màn có lưới riêng. */
const CAC_MAN: readonly ManLon[] = [
  { khoa: 'nongHo', ten: 'Nông hộ', url: '/nong-nghiep/households', ca: () => caNongHoLon() },
  {
    khoa: 'thuocBvtv',
    ten: 'Thuốc bảo vệ thực vật (vật tư)',
    url: '/nong-nghiep/pesticides',
    ca: () => caThuocBvtvLon(),
    caPhu: () => danhMucNguonThuocBvtv(),
  },
  {
    khoa: 'phieuNhapVatTu',
    ten: 'Phiếu nhập kho nguyên vật liệu (phiếu kho)',
    url: '/nong-nghiep/material-receipts',
    ca: () => caPhieuNhapVatTuLon(),
  },
];

const hang = (page: Page): Locator => page.locator(HANG);

/** Mở màn với 10.000 bản ghi; nếu lưới không lên thì ném lỗi kèm danh sách request chưa khai báo (nguyên nhân thường gặp nhất). */
async function moMan(page: Page, apiGia: ApiGia, man: ManLon): Promise<void> {
  apiGia.khaiBao(
    ...kichBanQuanTriDonVi(),
    meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, ...QUYEN_LUOI_NONG_NGHIEP] }),
    man.ca(),
    ...(man.caPhu?.() ?? []),
  );
  await page.goto(man.url);
  try {
    await expect(hang(page).first()).toBeVisible({ timeout: 20_000 });
  } catch (loi) {
    throw new Error(
      `màn ${man.ten} không dựng được lưới.\n${apiGia.viPham().join('\n') || '(không có request chưa khai báo)'}\n${String(loi)}`,
    );
  }
  await expect(page.locator(HOST), 'đúng một lưới trên màn').toHaveCount(1);
}

async function chonCoTrang(page: Page, co: number): Promise<void> {
  await page.locator(CHON_CO_TRANG).first().selectOption(String(co));
  await expect(hang(page), `cỡ trang ${co}`).toHaveCount(co);
}

/** Từ lúc bấm nút `selector` tới khung vẽ kế; hàng đầu phải đổi — không thì ném, không trả số vô nghĩa. */
async function doiTrang(page: Page, selector: string): Promise<number> {
  const dau = (await hang(page).first().innerText()).trim();
  const ms = await doTuBamDenKhungVe(page, selector);
  await expect
    .poll(async () => (await hang(page).first().innerText()).trim(), {
      message: 'đổi trang phải đổi hàng đầu',
    })
    .not.toBe(dau);
  return ms;
}

for (const man of CAC_MAN) {
  test.describe(`hiệu năng lưới 10.000 dòng — ${man.ten}`, () => {
    test(`DOM của lưới ở cỡ trang 100 ≤ ${NGUONG.domToiDa} (ADR-0146 quyết định 2) và mở màn ở cỡ mặc định`, async ({
      page,
      apiGia,
    }, testInfo) => {
      const t0 = Date.now();
      await moMan(page, apiGia, man);
      const moManMs = Date.now() - t0;
      const hangMacDinh = await hang(page).count();
      await chonCoTrang(page, 100);
      const so = await page.locator(HOST).evaluate((h) => ({
        tatCa: h.getElementsByTagName('*').length,
        vungCuon: h.querySelector('.vung-cuon')?.getElementsByTagName('*').length ?? -1,
      }));
      ghiKetQua(testInfo, `${man.khoa}.dom`, {
        soDongMayChuGia: SO_DONG_LON,
        hangMacDinh,
        hangCo100: await hang(page).count(),
        phanTuCaThe: so.tatCa,
        phanTuVungCuon: so.vungCuon,
        phanTuMoiHang: lamTron(so.vungCuon / 100),
        nguong: NGUONG.domToiDa,
        moManMs_chiThamKhao_goomBootCaUngDung: moManMs,
      });
      expect(so.tatCa, `getElementsByTagName('*') của ${HOST} ở cỡ trang 100`).toBeLessThanOrEqual(
        NGUONG.domToiDa,
      );
    });

    test(`đổi trang: cỡ 100, CPU ${HE_SO_CPU}×, trung vị ${SO_LAN} lần ≤ ${NGUONG.doiTrangTrungViMs} ms (ADR-0151 quyết định 1); nhảy tới trang cuối`, async ({
      page,
      apiGia,
    }, testInfo) => {
      await moMan(page, apiGia, man);
      await chonCoTrang(page, 100);
      const cdp = await datCpu(page, 1);
      await doiTrang(page, NUT_SAU); // làm nóng
      const lan1: number[] = [];
      for (let i = 0; i < SO_LAN; i++) lan1.push(await doiTrang(page, NUT_SAU));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
      const lan4: number[] = [];
      for (let i = 0; i < SO_LAN; i++) lan4.push(await doiTrang(page, NUT_SAU));
      // Trang cuối: từ trang giữa nhảy tới trang 100 (một lần, CPU 4×), rồi lùi một trang để đo được hàng đầu đổi.
      const toiTrangCuoi = await doiTrang(page, NUT_CUOI);
      await expect(hang(page), 'trang cuối của 10.000 dòng ở cỡ 100 đủ 100 hàng').toHaveCount(100);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const tom = (xs: number[]): { lanMs: number[]; trungViMs: number } => ({
        lanMs: xs.map(lamTron),
        trungViMs: lamTron(trungVi(xs)),
      });
      ghiKetQua(testInfo, `${man.khoa}.doiTrang`, {
        co100: { cpu4x: tom(lan4), cpu1xThamChieu: tom(lan1) },
        nhayToiTrangCuoi_cpu4x_mot_lan_chuaCoNguong: lamTron(toiTrangCuoi),
        nguongMs: NGUONG.doiTrangTrungViMs,
      });
      expect(trungVi(lan4), `đổi trang cỡ 100, trung vị ${SO_LAN} lần, CPU ${HE_SO_CPU}×`).toBeLessThanOrEqual(
        NGUONG.doiTrangTrungViMs,
      );
    });

    test('cuộn bằng bánh xe trong vùng cuộn của lưới trên màn thật — ô cỡ 20 và 100, CPU 1× và 4× (ADR-0151 quyết định 2–3)', async ({
      page,
      apiGia,
    }, testInfo) => {
      await moMan(page, apiGia, man);
      const cdp = await datCpu(page, 1);
      const ketQua: Record<string, unknown> = {};
      const loi: string[] = [];
      for (const o of NGUONG.maTranCuon) {
        await chonCoTrang(page, o.co);
        await doYenHoatCanh(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: o.cpu });
        const lan: (ThongKeCuon & { khongCuonDuoc: boolean })[] = [];
        let vung = '';
        for (let i = 0; i < SO_LAN; i++) {
          const l = await docBanhXe(page, `${HOST} .vung-cuon`, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs);
          vung = l.vungCuon;
          lan.push(l);
        }
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        // Cỡ 20 trên màn rộng có thể chứa trọn trong khung: không có gì để cuộn thì không có số đo cuộn — ghi rõ, không tính là đạt.
        const khongCuonDuoc = lan.every((l) => l.khongCuonDuoc);
        const gop = gopCuon(lan);
        const dat = khongCuonDuoc
          ? null
          : gop.trungViMs <= NGUONG.cuon.trungViMs &&
            gop.p95Ms <= NGUONG.cuon.p95Ms &&
            gop.khungRoi <= NGUONG.cuon.khungRoiToiDa;
        ketQua[`co${o.co}Cpu${o.cpu}x`] = {
          gate: o.gate,
          gioiHanDaBiet: !o.gate,
          khongCuonDuoc,
          dat,
          vungCuon: vung,
          trungViCuaBaLan: gop,
          cacLan: lan.map(lamTronCuon),
        };
        if (o.gate && dat === false) loi.push(`cỡ ${o.co}, CPU ${o.cpu}×: ${JSON.stringify(gop)}`);
      }
      ghiKetQua(testInfo, `${man.khoa}.cuonBanhXe`, ketQua);
      expect(loi, 'ô gate của ma trận cuộn vượt ngưỡng (trung vị ≤ 17, p95 ≤ 33,4, rơi ≤ 3)').toEqual([]);
    });
  });
}
