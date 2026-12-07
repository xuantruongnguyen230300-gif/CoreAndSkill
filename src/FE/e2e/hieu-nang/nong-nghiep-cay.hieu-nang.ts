import type { CDPSession, Page } from '@playwright/test';

import {
  CAY_500_CONG_VIEC,
  CAY_NHO,
  ID_QUY_TRINH_GIA,
  QUYEN_QUY_TRINH,
  type HinhDangCay,
  chiTietQuyTrinh,
  danhMucTrangSua,
  lichSuPhienBanRong,
  quyTrinhDto,
  soCongViec,
} from '../du-lieu-gia/quy-trinh-san-xuat';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { QUYEN_QUAN_TRI_DON_VI, meQuanTriDonVi } from '../du-lieu-gia/phien';
import type { ApiGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import {
  HE_SO_CPU,
  SO_LAN,
  datCpu,
  docBanhXe,
  doTuBamDenKhungVe,
  ghiKetQua,
  gopCuon,
  lamTron,
  lamTronCuon,
  trungVi,
  type ThongKeCuon,
} from './nong-nghiep-do';

// Bộ đo cây cấu trúc quy trình sản xuất của module Nông nghiệp ở mức ~500 công việc (Screens/53 mục *Giới hạn cây*: tối đa 500 công
// việc trong MỘT quy trình; Screens/53 *Cần chốt* 8 giao cho `test-engineer` việc đo). Cây chỉ đọc của trang chi tiết
// `/nong-nghiep/production-processes/:id` — cùng component `app-process-structure` với trang Sửa, trang kế hoạch sản xuất (Screens/56)
// và hộp xem trước thư viện. Chạy: `npx playwright test -c playwright.hieu-nang.config.ts nong-nghiep-cay` ở `src/FE`; chỉ máy dev.
//
// NGƯỠNG — tra trước khi đo (ngày 2026-12-02):
//   * DOM: Screens/53 dòng "Thu/mở" nêu "nhánh thu gọn không có trong DOM (ngân sách ADR-0146, tối đa 3.000 phần tử)" và *Cần chốt* 8 nêu
//     thẳng cây mở hết 500 công việc vượt 3.000. ADR-0146 quyết định 2 đặt 3.000 cho phần tử chủ của DataGrid, không cho cây — spec 53 mượn số
//     đó. => ĐỎ nếu trạng thái MỞ TRANG (giai đoạn đầu mở, còn lại thu gọn) vượt 3.000; trạng thái mở hết chỉ ghi số, không đỏ (spec đã thừa
//     nhận nó vượt và đòi đo).
//   * Thời gian dựng, mở/đóng nhánh của CÂY: CHƯA CÓ NGƯỠNG ở docs/ (ADR-0146 quyết định 3–4 và ADR-0151 là của DataGrid; Screens/53
//     không đặt ngưỡng thời gian). Chỉ báo số, không đỏ. Số của DataGrid ghi kèm làm mốc tham chiếu trong báo cáo, không là cổng ở đây.
//   * CUỘN của cây: ngưỡng TẠM mượn của lưới, xem `NGUONG_CUON_TAM` bên dưới — CPU 1× là cổng, CPU 4× chỉ ghi.
const DOM_TOI_DA_LUC_MO_TRANG = 3000;
const KHUNG_CUON = { buocPx: 50, thoiGianMs: 3000 };
// NGƯỠNG TẠM CHỜ KIẾN TRÚC SƯ (2026-12-06): cây chưa có ngưỡng cuộn ở docs/, nên mượn ngưỡng cuộn của lưới (ADR-0146 quyết định 4, ma trận
// ADR-0151 quyết định 3): CPU 1× là cổng; CPU 4× với cây mở hết 500 công việc (tương đương cỡ 100 của lưới) chỉ đo và ghi, không đỏ.
// Hết hiệu lực khi architect chốt ngưỡng thật cho cây (Screens/53 *Cần chốt* 8).
const NGUONG_CUON_TAM = { trungViMs: 17, p95Ms: 33.4, khungRoiToiDa: 3 } as const;
const datNguongCuon = (g: { trungViMs: number; p95Ms: number; khungRoi: number }): boolean =>
  g.trungViMs <= NGUONG_CUON_TAM.trungViMs &&
  g.p95Ms <= NGUONG_CUON_TAM.p95Ms &&
  g.khungRoi <= NGUONG_CUON_TAM.khungRoiToiDa;

// Chạy với CSS sản phẩm NGUYÊN BẢN, như nong-nghiep-luoi.hieu-nang.ts: không nạp tat-chuyen-dong.css của lưới giao diện (đặt
// transition-duration 0.01ms cho mọi phần tử nên mỗi lần rê đổi nền sinh một CSSTransition mà sản phẩm không có).
test.use({ tatChuyenDong: false });

const URL_CHI_TIET = `/nong-nghiep/production-processes/${ID_QUY_TRINH_GIA}`;
const HOST = 'app-process-structure';
const NUT = `${HOST} li.process-structure__item`;
const NUT_MO_TAT_CA = `${HOST} .process-structure__controls button:nth-of-type(1)`;
const NUT_THU_TAT_CA = `${HOST} .process-structure__controls button:nth-of-type(2)`;
const TOGGLE_GIAI_DOAN_1 = `${HOST} > section > ol > li.process-structure__item[data-kind="stage"]:first-child > .process-structure__row [data-role="toggle"]`;
const TOGGLE_CONG_DOAN_1 = `${HOST} li.process-structure__item[data-kind="phase"] > .process-structure__row [data-role="toggle"]`;

/** Số nút (`<li>`) khi mở trang: giai đoạn đầu mở, các giai đoạn khác thu gọn — `ProcessDetailStore.load`. */
const soNutLucMoTrang = (h: HinhDangCay): number =>
  h.giaiDoan + h.congDoanMoiGiaiDoan + h.congDoanMoiGiaiDoan * h.congViecMoiCongDoan;
const soNutMoHet = (h: HinhDangCay): number =>
  h.giaiDoan + h.giaiDoan * h.congDoanMoiGiaiDoan + soCongViec(h);

function khaiBaoTrangChiTiet(apiGia: ApiGia, h: HinhDangCay): void {
  apiGia.khaiBao(
    ...kichBanQuanTriDonVi(),
    meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, ...QUYEN_QUY_TRINH] }),
    chiTietQuyTrinh(quyTrinhDto(h)),
    lichSuPhienBanRong(),
  );
}

/**
 * Cài trước mọi mã của trang: khi số `.process-structure__item` đạt `n`, ghi `window.__veXong` = thời điểm (ms từ lúc bắt đầu điều hướng) của
 * khung vẽ kế sau lần dựng đó — `requestAnimationFrame` rồi `MessageChannel`, cùng cách đo "tới khung vẽ kế" của bộ đo lưới.
 */
async function caiDoLucMoTrang(page: Page, n: number): Promise<void> {
  await page.addInitScript((soNut: number) => {
    const w = window as unknown as { __veXong: number | null; __daHen: boolean };
    w.__veXong = null;
    w.__daHen = false;
    new MutationObserver(() => {
      if (w.__daHen) return;
      if (document.querySelectorAll('.process-structure__item').length < soNut) return;
      w.__daHen = true;
      requestAnimationFrame(() => {
        const kenh = new MessageChannel();
        kenh.port1.onmessage = () => {
          w.__veXong = performance.now();
        };
        kenh.port2.postMessage(0);
      });
    }).observe(document, { childList: true, subtree: true });
  }, n);
}

async function demPhanTu(page: Page): Promise<{ phanTu: number; nut: number }> {
  return page.evaluate(
    ([host, nut]) => ({
      phanTu: document.querySelector(host as string)?.getElementsByTagName('*').length ?? -1,
      nut: document.querySelectorAll(nut as string).length,
    }),
    [HOST, NUT] as const,
  );
}

/** Số đo CDP `Performance.getMetrics` (giây) → ms; hiệu hai lần đọc. */
async function docChiSo(cdp: CDPSession): Promise<Record<string, number>> {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(metrics.map((m) => [m.name, m.value * 1000]));
}
const CHI_SO_QUAN_TAM = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration'] as const;
function hieuChiSo(
  sau: Record<string, number>,
  truoc: Record<string, number>,
): Record<string, number> {
  return Object.fromEntries(CHI_SO_QUAN_TAM.map((k) => [k, lamTron((sau[k] ?? 0) - (truoc[k] ?? 0))]));
}

test.describe('hiệu năng cây quy trình sản xuất ~500 công việc — máy dev', () => {
  for (const [ten, hinh] of [
    ['cây đối chứng (3×2×2 = 12 công việc)', CAY_NHO],
    ['cây 500 công việc (10×10×5)', CAY_500_CONG_VIEC],
  ] as const) {
    test(`mở trang chi tiết: ${ten} — từ lúc điều hướng tới khung vẽ kế sau lần dựng cây, CPU 1× và ${HE_SO_CPU}×`, async ({
      page,
      apiGia,
    }, testInfo) => {
      khaiBaoTrangChiTiet(apiGia, hinh);
      await caiDoLucMoTrang(page, soNutLucMoTrang(hinh));
      const cdp = await datCpu(page, 1);
      const lan = async (rate: number): Promise<number[]> => {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate });
        const ms: number[] = [];
        for (let i = 0; i < SO_LAN + 1; i++) {
          await page.goto('about:blank');
          await page.goto(URL_CHI_TIET);
          await expect(page.locator(NUT).first()).toBeVisible({ timeout: 30_000 });
          await page.waitForFunction(
            () => (window as unknown as { __veXong: number | null }).__veXong !== null,
            undefined,
            { timeout: 60_000 },
          );
          const v = await page.evaluate(() => (window as unknown as { __veXong: number }).__veXong);
          if (i > 0) ms.push(v); // lần đầu làm nóng bộ nhớ đệm của trình duyệt, không tính
        }
        return ms;
      };
      const cpu1 = await lan(1);
      const cpu4 = await lan(HE_SO_CPU);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const dom = await demPhanTu(page);
      ghiKetQua(testInfo, `moTrang.${hinh === CAY_NHO ? 'doiChung' : 'cay500'}`, {
        soCongViec: soCongViec(hinh),
        soNutLucMoTrang: dom.nut,
        cpu1x: { lanMs: cpu1.map(lamTron), trungViMs: lamTron(trungVi(cpu1)) },
        cpu4x: { lanMs: cpu4.map(lamTron), trungViMs: lamTron(trungVi(cpu4)) },
        ngưỡng: 'chưa có ngưỡng',
      });
      expect(dom.nut, 'số nút khi mở trang khớp công thức').toBe(soNutLucMoTrang(hinh));
    });
  }

  test('DOM của cây 500 công việc: mở trang ≤ 3.000 (Screens/53); mở hết và thu hết chỉ ghi số', async ({
    page,
    apiGia,
  }, testInfo) => {
    khaiBaoTrangChiTiet(apiGia, CAY_500_CONG_VIEC);
    await page.goto(URL_CHI_TIET);
    await expect(page.locator(NUT).first()).toBeVisible({ timeout: 30_000 });
    const luc_mo_trang = await demPhanTu(page);
    await page.locator(NUT_MO_TAT_CA).click();
    await expect(page.locator(NUT)).toHaveCount(soNutMoHet(CAY_500_CONG_VIEC));
    const mo_het = await demPhanTu(page);
    await page.locator(NUT_THU_TAT_CA).click();
    await expect(page.locator(NUT)).toHaveCount(CAY_500_CONG_VIEC.giaiDoan);
    const thu_het = await demPhanTu(page);
    ghiKetQua(testInfo, 'dom', {
      nguong: { phanTu: DOM_TOI_DA_LUC_MO_TRANG, nguon: 'Screens/53 mục Thu/mở và Cần chốt 8; ADR-0146 quyết định 2 (cho DataGrid)' },
      lucMoTrang: luc_mo_trang,
      moHet: { ...mo_het, phanTuMoiCongViec: lamTron((mo_het.phanTu - thu_het.phanTu) / soCongViec(CAY_500_CONG_VIEC)) },
      thuHet: thu_het,
    });
    expect(
      luc_mo_trang.phanTu,
      `phần tử trong ${HOST} lúc mở trang (giai đoạn đầu mở, còn lại thu gọn)`,
    ).toBeLessThanOrEqual(DOM_TOI_DA_LUC_MO_TRANG);
  });

  test(`thu/mở nhánh và mở hết/thu hết trên cây 500 công việc — bấm tới khung vẽ kế, trung vị ${SO_LAN} lần, CPU 1× và ${HE_SO_CPU}×`, async ({
    page,
    apiGia,
  }, testInfo) => {
    khaiBaoTrangChiTiet(apiGia, CAY_500_CONG_VIEC);
    await page.goto(URL_CHI_TIET);
    await expect(page.locator(NUT).first()).toBeVisible({ timeout: 30_000 });
    const cdp = await datCpu(page, 1);
    await cdp.send('Performance.enable');
    const tong = soNutMoHet(CAY_500_CONG_VIEC);
    const giaiDoan1 = 1 + CAY_500_CONG_VIEC.congDoanMoiGiaiDoan * (1 + CAY_500_CONG_VIEC.congViecMoiCongDoan);

    /** Một vòng: thu hết → mở hết → đóng giai đoạn 1 (đang mở hết) → mở lại → đóng một công đoạn → mở lại. */
    const vong = async (): Promise<Record<string, number>> => {
      const kq: Record<string, number> = {};
      const dem = (n: number): Promise<void> => expect(page.locator(NUT)).toHaveCount(n);
      kq['thuHet'] = await doTuBamDenKhungVe(page, NUT_THU_TAT_CA);
      await dem(CAY_500_CONG_VIEC.giaiDoan);
      const truoc = await docChiSo(cdp);
      kq['moHet'] = await doTuBamDenKhungVe(page, NUT_MO_TAT_CA);
      await dem(tong);
      const sau = await docChiSo(cdp);
      for (const [k, v] of Object.entries(hieuChiSo(sau, truoc))) kq[`moHet.${k}`] = v;
      kq['dongGiaiDoan1_50CongViec'] = await doTuBamDenKhungVe(page, TOGGLE_GIAI_DOAN_1);
      await dem(tong - (giaiDoan1 - 1));
      kq['moGiaiDoan1_50CongViec'] = await doTuBamDenKhungVe(page, TOGGLE_GIAI_DOAN_1);
      await dem(tong);
      kq['dongCongDoan1_5CongViec'] = await doTuBamDenKhungVe(page, TOGGLE_CONG_DOAN_1);
      await dem(tong - CAY_500_CONG_VIEC.congViecMoiCongDoan);
      kq['moCongDoan1_5CongViec'] = await doTuBamDenKhungVe(page, TOGGLE_CONG_DOAN_1);
      await dem(tong);
      return kq;
    };

    const ketQua: Record<string, unknown> = {};
    for (const rate of [1, HE_SO_CPU]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await vong(); // làm nóng, không tính
      const lan: Record<string, number>[] = [];
      for (let i = 0; i < SO_LAN; i++) lan.push(await vong());
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const khoa = Object.keys(lan[0]!);
      ketQua[`cpu${rate}x`] = Object.fromEntries(
        khoa.map((k) => [k, lamTron(trungVi(lan.map((l) => l[k]!)))]),
      );
    }
    ghiKetQua(testInfo, 'thuMoNhanh', {
      donVi: 'ms, trung vị 3 vòng; moHet.* là CDP Performance.getMetrics (hiệu hai lần đọc)',
      nguong: 'chưa có ngưỡng',
      ...ketQua,
    });
  });

  test(`cuộn bằng bánh xe ${KHUNG_CUON.buocPx} px/bước trong ${KHUNG_CUON.thoiGianMs / 1000} giây trên cây mở hết 500 công việc — CPU 1× và ${HE_SO_CPU}×`, async ({
    page,
    apiGia,
  }, testInfo) => {
    khaiBaoTrangChiTiet(apiGia, CAY_500_CONG_VIEC);
    await page.goto(URL_CHI_TIET);
    await expect(page.locator(NUT).first()).toBeVisible({ timeout: 30_000 });
    await page.locator(NUT_MO_TAT_CA).click();
    await expect(page.locator(NUT)).toHaveCount(soNutMoHet(CAY_500_CONG_VIEC));
    const cdp = await datCpu(page, 1);
    const ketQua: Record<string, unknown> = {};
    const loi: string[] = [];
    let vung = '';
    for (const rate of [1, HE_SO_CPU]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await docBanhXe(page, HOST, KHUNG_CUON.buocPx, 1000); // làm nóng
      const lan: ThongKeCuon[] = [];
      for (let i = 0; i < SO_LAN; i++) {
        const l = await docBanhXe(page, HOST, KHUNG_CUON.buocPx, KHUNG_CUON.thoiGianMs);
        vung = l.vungCuon;
        expect(l.daCuonPx, `CPU ${rate}×: vùng cuộn phải thật sự cuộn`).toBeGreaterThan(0);
        lan.push(l);
      }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const gop = gopCuon(lan);
      const dat = datNguongCuon(gop);
      if (rate === 1 && !dat) loi.push(`CPU 1×: ${JSON.stringify(gop)}`);
      ketQua[`cpu${rate}x`] = { gate: rate === 1, datNguongTam: dat, trungViCuaBaLan: gop, cacLan: lan.map(lamTronCuon) };
    }
    ghiKetQua(testInfo, 'cuonBanhXe', {
      vungCuon: vung,
      buocPx: KHUNG_CUON.buocPx,
      nguong: 'TẠM chờ architect: mượn ngưỡng cuộn của lưới (trung vị ≤ 17 ms, p95 ≤ 33,4 ms, rơi ≤ 3 khung) — CPU 1× là cổng, CPU 4× chỉ ghi',
      ...ketQua,
    });
    expect(loi, 'cuộn cây mở hết vượt ngưỡng tạm ở CPU 1×').toEqual([]);
  });
});

// ---- Trang Sửa (`:id/edit`): cùng cây, nhưng mỗi giai đoạn/công đoạn có ô nhập và nhóm nút Lên/Xuống/Xoá, mỗi công việc có nút Sửa + nhóm
// nút. Không có nút "Mở rộng tất cả" ở chế độ sửa — người dùng mở từng giai đoạn, nên phép đo mở lần lượt 9 giai đoạn đóng.
const URL_SUA = `${URL_CHI_TIET}/edit`;
const TOGGLE_GIAI_DOAN_DANG_DONG = `${HOST} > section > ol > li.process-structure__item[data-kind="stage"] > .process-structure__row [data-role="toggle"][aria-expanded="false"]`;
/** Giai đoạn đang mở KHÔNG phải giai đoạn đầu: thu về trạng thái lúc mở trang (giai đoạn đầu mở, còn lại đóng). */
const TOGGLE_GIAI_DOAN_DANG_MO_TRU_DAU = `${HOST} > section > ol > li.process-structure__item[data-kind="stage"]:not(:first-child) > .process-structure__row [data-role="toggle"][aria-expanded="true"]`;

async function moTrangSua(page: Page, apiGia: ApiGia): Promise<void> {
  const dto = quyTrinhDto(CAY_500_CONG_VIEC);
  apiGia.khaiBao(
    ...kichBanQuanTriDonVi(),
    meQuanTriDonVi({ permissions: [...QUYEN_QUAN_TRI_DON_VI, ...QUYEN_QUY_TRINH] }),
    chiTietQuyTrinh(dto),
    ...danhMucTrangSua(dto),
  );
  await page.goto(URL_SUA);
  await expect(page.locator(NUT).first()).toBeVisible({ timeout: 30_000 });
  // Chờ form nạp xong bản ghi và mọi lời gọi danh mục về trước khi đo: bấm sớm hơn thì `begin(p)` đặt lại trạng thái thu/mở và nuốt lần bấm
  // (đo lần đầu 2026-12-02: ca "mở lần lượt" kẹt ở 70 nút).
  await expect(page.locator('#process-form-name')).toHaveValue(dto.name, { timeout: 30_000 });
  await page.waitForLoadState('networkidle');
  await expect(page.locator(NUT), 'trang Sửa mở sẵn giai đoạn đầu').toHaveCount(
    soNutLucMoTrang(CAY_500_CONG_VIEC),
  );
}

/** Mở lần lượt mọi giai đoạn đang đóng; trả thời gian từng lần bấm (ms) — lần cuối là lần dựng nốt cả cây. */
async function moHetTungGiaiDoan(page: Page): Promise<number[]> {
  const ms: number[] = [];
  const h = CAY_500_CONG_VIEC;
  const moiGiaiDoan = h.congDoanMoiGiaiDoan * (1 + h.congViecMoiCongDoan);
  for (let k = 1; k < h.giaiDoan; k++) {
    ms.push(await doTuBamDenKhungVe(page, TOGGLE_GIAI_DOAN_DANG_DONG));
    await expect(page.locator(NUT)).toHaveCount(soNutLucMoTrang(h) + k * moiGiaiDoan);
  }
  return ms;
}

/** Đưa cây về trạng thái lúc mở trang. */
async function thuHetTungGiaiDoan(page: Page): Promise<void> {
  const h = CAY_500_CONG_VIEC;
  for (let k = 1; k < h.giaiDoan; k++)
    await doTuBamDenKhungVe(page, TOGGLE_GIAI_DOAN_DANG_MO_TRU_DAU);
  await expect(page.locator(NUT)).toHaveCount(soNutLucMoTrang(h));
}

test.describe('hiệu năng cây ở trang Sửa quy trình ~500 công việc — máy dev', () => {
  test('DOM trang Sửa: lúc mở trang, sau khi mở hết giai đoạn', async ({ page, apiGia }, testInfo) => {
    await moTrangSua(page, apiGia);
    const luc_mo_trang = await demPhanTu(page);
    await moHetTungGiaiDoan(page);
    const mo_het = await demPhanTu(page);
    ghiKetQua(testInfo, 'sua.dom', {
      nguong: { phanTu: DOM_TOI_DA_LUC_MO_TRANG, nguon: 'Screens/53 mục Thu/mở (như trang chi tiết)' },
      lucMoTrang: luc_mo_trang,
      moHet: mo_het,
    });
    expect(luc_mo_trang.phanTu, `phần tử trong ${HOST} lúc mở trang Sửa`).toBeLessThanOrEqual(
      DOM_TOI_DA_LUC_MO_TRANG,
    );
  });

  test(`mở lần lượt 9 giai đoạn đóng của trang Sửa — bấm tới khung vẽ kế, trung vị ${SO_LAN} vòng, CPU 1× và ${HE_SO_CPU}×`, async ({
    page,
    apiGia,
  }, testInfo) => {
    await moTrangSua(page, apiGia);
    const cdp = await datCpu(page, 1);
    const ketQua: Record<string, unknown> = {};
    for (const rate of [1, HE_SO_CPU]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await moHetTungGiaiDoan(page); // làm nóng
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await thuHetTungGiaiDoan(page);
      const lan: number[][] = [];
      for (let i = 0; i < SO_LAN; i++) {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate });
        lan.push(await moHetTungGiaiDoan(page));
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        await thuHetTungGiaiDoan(page);
      }
      const theoBuoc = (b: number): number => lamTron(trungVi(lan.map((l) => l[b]!)));
      ketQua[`cpu${rate}x`] = {
        giaiDoan2MoKhiMoi1: theoBuoc(0),
        giaiDoan10MoKhiDaMo9_dungNotCayDay: theoBuoc(lan[0]!.length - 1),
        tongCa9LanBam: lamTron(trungVi(lan.map((l) => l.reduce((a, b) => a + b, 0)))),
      };
    }
    ghiKetQua(testInfo, 'sua.moTungGiaiDoan', { nguong: 'chưa có ngưỡng', ...ketQua });
  });

  test(`cuộn bằng bánh xe ${KHUNG_CUON.buocPx} px/bước trong ${KHUNG_CUON.thoiGianMs / 1000} giây trên trang Sửa mở hết 500 công việc — CPU 1× và ${HE_SO_CPU}×`, async ({
    page,
    apiGia,
  }, testInfo) => {
    await moTrangSua(page, apiGia);
    await moHetTungGiaiDoan(page);
    const cdp = await datCpu(page, 1);
    const ketQua: Record<string, unknown> = {};
    const loi: string[] = [];
    let vung = '';
    for (const rate of [1, HE_SO_CPU]) {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await docBanhXe(page, HOST, KHUNG_CUON.buocPx, 1000); // làm nóng
      const lan: ThongKeCuon[] = [];
      for (let i = 0; i < SO_LAN; i++) {
        const l = await docBanhXe(page, HOST, KHUNG_CUON.buocPx, KHUNG_CUON.thoiGianMs);
        vung = l.vungCuon;
        expect(l.daCuonPx, `CPU ${rate}×: vùng cuộn phải thật sự cuộn`).toBeGreaterThan(0);
        lan.push(l);
      }
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const gop = gopCuon(lan);
      const dat = datNguongCuon(gop);
      if (rate === 1 && !dat) loi.push(`CPU 1×: ${JSON.stringify(gop)}`);
      ketQua[`cpu${rate}x`] = { gate: rate === 1, datNguongTam: dat, trungViCuaBaLan: gop, cacLan: lan.map(lamTronCuon) };
    }
    ghiKetQua(testInfo, 'sua.cuonBanhXe', {
      vungCuon: vung,
      buocPx: KHUNG_CUON.buocPx,
      nguong: 'TẠM chờ architect: như trang chi tiết — CPU 1× là cổng, CPU 4× chỉ ghi',
      ...ketQua,
    });
    expect(loi, 'cuộn trang Sửa mở hết vượt ngưỡng tạm ở CPU 1×').toEqual([]);
  });
});
