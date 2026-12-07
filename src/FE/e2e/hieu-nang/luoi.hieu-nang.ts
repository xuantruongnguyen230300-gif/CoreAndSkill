import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser, CDPSession, Locator, Page, TestInfo } from '@playwright/test';

import type { ApiGia } from '../ha-tang/api-gia';
import { expect, test } from '../ha-tang/fixture';
import { vaoTrungBay } from '../trung-bay/ca-trung-bay';

// Bộ đo hiệu năng thời gian chạy của DataGrid — ADR-0146 quyết định 2–6, 11; luật F82. Chạy bằng `npm run e2e:hieu-nang`
// (cấu hình riêng `playwright.hieu-nang.config.ts`), CHỈ máy dev. Đích đo: phần `#data-grid` của trang trưng bày
// `/trung-bay` (`platform/trung-bay/components/mau-data-grid`), lưới người dùng mẫu 1.000 dòng ở "máy chủ giả" trên mảng.
//
// Ngưỡng ở `NGUONG` chép từ ADR-0146 và trỏ đúng quyết định — số của ADR là nguồn; đổi ngưỡng là đổi ADR kèm một dòng
// ở `docs/adr/nhat-ky-quyet-dinh.md`, không đổi ở đây cho xanh. Ngoại lệ đang chờ ADR: ngưỡng đổi trang và cách đo cuộn
// theo quyết định người dùng 2026-11-16 (đổi trang ~600 ms ở cỡ 100, CPU 4× là hợp lý; cuộn đo bằng bánh xe trên trang
// chỉ có lưới) — kiến trúc sư sửa ADR-0146. Phép đo THỜI GIAN chạy ở CPU chậm 4 lần
// (`Emulation.setCPUThrottlingRate`, CDP, chỉ Chromium); mỗi phép đo chạy ba lần và lấy trung vị của ba (quyết định 5).
// Vết Chrome (`browser.startTracing`) lưu ở một lần chạy RIÊNG sau ba lần đo: bật vết trong lúc đo làm chậm chính phép đo, nên
// vết chỉ để đọc tay, không là đầu vào của ngưỡng.
//
// Giới hạn nói thẳng (ADR-0146 *Bối cảnh*): CPU chậm GIẢ LẬP không phải máy yếu thật; đo khoảng `requestAnimationFrame` không
// thấy giật ở luồng kết hợp; hệ số CPU 4 là hệ số của CDP áp lên máy đang chạy, nên số tuyệt đối đổi theo máy và theo tải
// của máy lúc đo — chạy khi máy rảnh.

const HE_SO_CPU = 4;
const SO_LAN = 3;
const NGUONG = {
  /** Quyết định 2: phần tử trong phần tử chủ của DataGrid ở cỡ trang 100. */
  domToiDa: 3000,
  /**
   * Quyết định 3: đổi trang ở cỡ 100, trung vị, ms. Người dùng chốt 2026-11-16 ~600 ms là hợp lý (ADR gốc 200 ms);
   * 700 để dư địa đo — chờ kiến trúc sư ghi vào ADR-0146.
   */
  doiTrangTrungViMs: 700,
  /** Cỡ trang đo tham khảo (báo cáo, không đỏ) bên cạnh cỡ 100 của ngưỡng; 20 là cỡ mặc định. */
  coTrangThamKhao: [20, 50] as const,
  /**
   * Quyết định 4: cuộn 50 px mỗi bước trong 3 giây. Số GATE đo bằng bánh xe chuột (`page.mouse.wheel`, cuộn của luồng
   * kết hợp như người dùng thật) trên trang chỉ có lưới — người dùng chốt 2026-11-16.
   */
  cuon: { buocPx: 50, thoiGianMs: 3000, trungViMs: 17, p95Ms: 33.4, khungRoiToiDa: 3 },
  /**
   * Ma trận cuộn (người dùng chốt 2026-11-16): GATE ở CPU 1× mọi cỡ trang và ở 4× chỉ cỡ 20 (mặc định). Cỡ 50, 100 ở 4×
   * là giới hạn đã biết — mỗi ô cắt chữ "…" cùng cột ghim, tiêu đề dính làm khung dài — vẫn đo, ghi ket-qua.json kèm
   * cờ `gioiHanDaBiet`, không chặn.
   */
  maTranCuon: [
    { co: 20, cpu: 1, gate: true },
    { co: 50, cpu: 1, gate: true },
    { co: 100, cpu: 1, gate: true },
    { co: 20, cpu: 4, gate: true },
    { co: 50, cpu: 4, gate: false },
    { co: 100, cpu: 4, gate: false },
  ],
  /** Tham khảo, không đỏ: `scrollTop` mỗi khung trên cả trang trưng bày (cách đo cũ), và phép thử chịu tải 150 px. */
  cuonChiuTaiPx: 150,
  /** Quyết định 6: dịch chuyển bố cục khi tương tác với lưới. */
  dichChuyenPx: 0,
} as const;
const KHUNG_60HZ_MS = 1000 / 60;
const THE_VET = ['devtools.timeline', 'blink', 'cc'];

const HOST = 'core-data-grid';
const HANG = `${HOST} tbody tr[data-row]`;
/**
 * Trang trưng bày có HAI `core-data-grid` trong cùng mục `#data-grid` từ `a4abe74` (2026-11-19): lưới người dùng mẫu (đang đo,
 * đứng đầu) và lưới "chỉ Xuất theo dòng chọn" 8 dòng. Đếm `HANG` theo cả trang cho 108 hàng ở cỡ 100 — nên mọi phép đếm hàng đi qua
 * `hang(page)`, giới hạn trong đúng lưới đang đo. Các bộ chọn CSS còn lại (`document.querySelector`) lấy phần tử đầu theo thứ tự
 * tài liệu = lưới đang đo; `chotLuoiDo` khẳng định đúng như vậy và khớp đúng một lưới, để lưới thêm sau không lẫn vào số đo.
 */
const NHAN_LUOI_DO = 'Danh sách người dùng mẫu';
const VUNG_CUON_LUOI_DO = `.vung-cuon[aria-label="${NHAN_LUOI_DO}"]`;
const luoiDo = (page: Page): Locator =>
  page.locator(HOST).filter({ has: page.locator(VUNG_CUON_LUOI_DO) });
const hang = (page: Page): Locator => luoiDo(page).locator('tbody tr[data-row]');
/** Chống rỗng và chống lẫn: đúng một lưới khớp nhãn đang đo, và nó là `core-data-grid` đầu tiên của trang. */
async function chotLuoiDo(page: Page): Promise<void> {
  await expect(luoiDo(page), `đúng một ${HOST} mang nhãn "${NHAN_LUOI_DO}"`).toHaveCount(1);
  await expect(
    page.locator(HOST).first().locator(VUNG_CUON_LUOI_DO),
    `lưới đang đo phải là ${HOST} đầu tiên của trang`,
  ).toHaveCount(1);
}

interface ThongKeCuon {
  readonly khung: number;
  readonly trungViMs: number;
  readonly p95Ms: number;
  readonly toiDaMs: number;
  /** 180 khung của 3 giây ở 60 Hz trừ số khung ghi được. */
  readonly khungRoi: number;
  readonly daCuonPx: number;
}

const trungVi = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.floor((s.length - 1) / 2)];
};
const phanVi = (xs: readonly number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)];
};
const lamTron = (x: number): number => Math.round(x * 10) / 10;
const lamTronCuon = (l: ThongKeCuon): ThongKeCuon => ({
  ...l,
  trungViMs: lamTron(l.trungViMs),
  p95Ms: lamTron(l.p95Ms),
  toiDaMs: lamTron(l.toiDaMs),
});

/** Ghi một mục vào `ket-qua.json` của lần chạy: số đo thật, hệ số CPU, không số nào suy ra. */
const KET_QUA: Record<string, unknown> = { heSoCpu: HE_SO_CPU, soLan: SO_LAN };
function ghiKetQua(testInfo: TestInfo, khoa: string, giaTri: unknown): void {
  KET_QUA[khoa] = giaTri;
  mkdirSync(testInfo.project.outputDir, { recursive: true });
  writeFileSync(join(testInfo.project.outputDir, 'ket-qua.json'), JSON.stringify(KET_QUA, null, 2));
  // Reporter `list` không in tệp đính kèm: số đo ra màn hình bằng stdout.
  process.stdout.write(`[hieu-nang] ${khoa}: ${JSON.stringify(giaTri)}\n`);
}

/** Mở trang trưng bày tới phần lưới, chọn cỡ trang 100, chờ đủ 100 hàng. */
async function chuanBi(page: Page, apiGia: ApiGia): Promise<Locator> {
  await vaoTrungBay(page, apiGia, 'sang', 'data-grid');
  await chotLuoiDo(page);
  const host = page.locator(HOST).first();
  await host.scrollIntoViewIfNeeded();
  await host.locator('core-pagination select.chon').selectOption('100');
  await expect(hang(page), 'cỡ trang 100 → 100 hàng').toHaveCount(100);
  return host;
}

/** Đổi cỡ trang qua ô chọn của Pagination (về trang 1), chờ đủ số hàng. */
async function chonCoTrang(page: Page, co: number): Promise<void> {
  await page.locator(`${HOST} core-pagination select.chon`).first().selectOption(String(co));
  await expect(hang(page), `cỡ trang ${co}`).toHaveCount(co);
}

/**
 * Trang chỉ có lưới: gỡ mọi phần khác của trang trưng bày khỏi DOM. Chi phí vẽ của mấy chục component khác cộng vào
 * từng khung (đo 2026-11-16: cuộn `scrollTop` 68 ms trên cả trang, 35 ms khi chỉ còn lưới) — phép đo cuộn gate đo lưới.
 *
 * Gỡ cả các hàng mẫu khác TRONG mục `#data-grid` (nút đổi trạng thái, lưới "chỉ Xuất theo dòng chọn", Pagination đứng riêng —
 * hai cái sau thêm ở `a4abe74`, 2026-11-19). Lẽ của việc này: vùng cuộn của lưới chỉ dài hơn khung 167 px ở cỡ 20, mà mỗi chiều
 * bánh xe đi 2.000 px — hết đoạn cuộn thì sự kiện chuyển lên cuộn TRANG. Khi trang còn dài, bánh xe kéo lưới trượt khỏi con trỏ
 * và `scrollTop` của lưới đứng yên (`daCuonPx` = 0). Đo 2026-11-26 ở bản còn các hàng thừa: `scrollY` 347 → 882 → 1000 trong lúc
 * `scrollTop` của lưới giữ nguyên 167, tâm hộp lưới ra khỏi khung nhìn (`boundingBox().y` âm). Chỉ còn hàng của lưới thì trang dài
 * 1.374 px, `scrollY` tối đa 514, lưới không trượt khỏi con trỏ (chốt ở `docBanhXe`).
 */
async function chiConLuoi(page: Page): Promise<void> {
  await page.evaluate((vung) => {
    document.querySelectorAll('main section.muc:not(#data-grid)').forEach((s) => s.remove());
    document.querySelectorAll('#data-grid app-trung-bay-hang').forEach((h) => {
      if (!h.querySelector(vung)) h.remove();
    });
  }, VUNG_CUON_LUOI_DO);
  // Chống rỗng và chống lẫn: sau khi gỡ phải còn đúng lưới đang đo, không còn lưới nào khác.
  await expect(page.locator(HOST), 'sau chiConLuoi chỉ còn lưới đang đo').toHaveCount(1);
  await chotLuoiDo(page);
}

/**
 * Cuộn vùng cuộn của lưới bằng BÁNH XE chuột (`buocPx` mỗi lần, đổi chiều mỗi 40 lần) trong `thoiGianMs`; đo khoảng giữa
 * hai `requestAnimationFrame` trong trang. Khung rơi = số khung 60 Hz của khoảng đo trừ số khung ghi được.
 */
async function docBanhXe(page: Page, buocPx: number, thoiGianMs: number): Promise<ThongKeCuon> {
  const sel = `${HOST} .vung-cuon`;
  // Đưa vùng cuộn vào khung nhìn trước khi lấy toạ độ: lượt đo trước có thể để trang cuộn lệch (bánh xe chuyển lên cuộn trang).
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  const hop = await page.locator(sel).first().boundingBox();
  if (!hop) throw new Error(`không thấy vùng cuộn ${sel}`);
  const tamX = hop.x + hop.width / 2;
  const tamY = hop.y + hop.height / 2;
  await page.mouse.move(tamX, tamY);
  // Chốt tiền điều kiện: bánh xe chỉ cuộn vùng này khi con trỏ nằm TRÊN nó. Không thì ném lỗi nói rõ, không để `daCuonPx` = 0 khó hiểu.
  const duoiConTro = await page.evaluate(
    ([s, x, y]) => {
      const e = document.elementFromPoint(x as number, y as number);
      return !!e && !!document.querySelector(s as string)?.contains(e);
    },
    [sel, tamX, tamY] as const,
  );
  if (!duoiConTro)
    throw new Error(
      `con trỏ (${Math.round(tamX)}, ${Math.round(tamY)}) không nằm trên vùng cuộn ${sel} — hộp ${JSON.stringify(hop)}`,
    );
  await page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s);
    if (!el) throw new Error(`không thấy vùng cuộn ${s}`);
    const w = window as unknown as { __khoang: number[]; __cuon: number; __dung: boolean };
    w.__khoang = [];
    w.__cuon = 0;
    w.__dung = false;
    let truoc = performance.now();
    let viTri = el.scrollTop;
    const buoc = (now: number): void => {
      w.__khoang.push(now - truoc);
      truoc = now;
      w.__cuon += Math.abs(el.scrollTop - viTri);
      viTri = el.scrollTop;
      if (!w.__dung) requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
  }, sel);
  const t0 = Date.now();
  for (let i = 0; Date.now() - t0 < thoiGianMs; i++) {
    await page.mouse.wheel(0, Math.floor(i / 40) % 2 === 0 ? buocPx : -buocPx);
  }
  const kq = await page.evaluate(() => {
    const w = window as unknown as { __khoang: number[]; __cuon: number; __dung: boolean };
    w.__dung = true;
    return { khoangMs: w.__khoang.slice(1), daCuonPx: w.__cuon };
  });
  const tongMs = kq.khoangMs.reduce((a, b) => a + b, 0);
  return {
    khung: kq.khoangMs.length,
    trungViMs: trungVi(kq.khoangMs),
    p95Ms: phanVi(kq.khoangMs, 0.95),
    toiDaMs: Math.max(...kq.khoangMs),
    khungRoi: Math.max(0, Math.round(tongMs / KHUNG_60HZ_MS) - kq.khoangMs.length),
    daCuonPx: kq.daCuonPx,
  };
}

async function datCpu(page: Page, rate: number): Promise<CDPSession> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  return cdp;
}

/** Chạy `viec` giữa `startTracing` và `stopTracing` — một lần chạy riêng để đọc tay, ngoài ngưỡng. */
async function coVet<T>(
  browser: Browser,
  page: Page,
  duongDan: string,
  viec: () => Promise<T>,
): Promise<T> {
  await browser.startTracing(page, { path: duongDan, categories: THE_VET });
  try {
    return await viec();
  } finally {
    await browser.stopTracing();
  }
}

/** Từ lúc bấm Sau tới khung vẽ kế (ms); trang phải đổi hàng đầu — không có thì ném, không trả số vô nghĩa. */
async function doiTrang(page: Page): Promise<number> {
  const dau = (await hang(page).first().innerText()).trim();
  const ms = await page.evaluate(
    (sel) =>
      new Promise<number>((xong) => {
        const nut = document.querySelector<HTMLElement>(sel);
        if (!nut) throw new Error(`không thấy nút ${sel}`);
        const t0 = performance.now();
        nut.click();
        // Khung vẽ kế: gọi lại ở khung kế rồi chờ tới sau khi trình duyệt vẽ — tin nhắn MessageChannel chạy sau paint.
        requestAnimationFrame(() => {
          const kenh = new MessageChannel();
          kenh.port1.onmessage = () => xong(performance.now() - t0);
          kenh.port2.postMessage(0);
        });
      }),
    `${HOST} core-pagination button[data-key="next"]`,
  );
  await expect
    .poll(async () => (await hang(page).first().innerText()).trim(), {
      message: 'đổi trang phải đổi hàng đầu',
    })
    .not.toBe(dau);
  return ms;
}

/** Cuộn vùng cuộn dọc của lưới `buocPx` mỗi khung trong `thoiGianMs`; chạm đáy hay đỉnh thì quay đầu để khung nào cũng có chuyển động. */
async function docCuon(page: Page, buocPx: number, thoiGianMs: number): Promise<ThongKeCuon> {
  const kq = await page.evaluate(
    ([sel, buoc, ms]) =>
      new Promise<{ khoangMs: number[]; daCuonPx: number }>((xong) => {
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) throw new Error(`không thấy vùng cuộn ${sel}`);
        const khoangMs: number[] = [];
        let daCuonPx = 0;
        let chieu = 1;
        let truoc = performance.now();
        const t0 = truoc;
        const buocKe = (now: number): void => {
          khoangMs.push(now - truoc);
          truoc = now;
          const toiDa = el.scrollHeight - el.clientHeight;
          let ke = el.scrollTop + chieu * buoc;
          if (ke >= toiDa) {
            ke = toiDa;
            chieu = -1;
          } else if (ke <= 0) {
            ke = 0;
            chieu = 1;
          }
          daCuonPx += Math.abs(ke - el.scrollTop);
          el.scrollTop = ke;
          if (now - t0 < ms) requestAnimationFrame(buocKe);
          else xong({ khoangMs, daCuonPx });
        };
        requestAnimationFrame(buocKe);
      }),
    [`${HOST} .vung-cuon`, buocPx, thoiGianMs] as const,
  );
  const khoang = kq.khoangMs.slice(1); // khoảng đầu tính từ lúc đặt hàm, không phải giữa hai khung
  const khungDuKien = Math.round(thoiGianMs / KHUNG_60HZ_MS);
  return {
    khung: khoang.length,
    trungViMs: trungVi(khoang),
    p95Ms: phanVi(khoang, 0.95),
    toiDaMs: Math.max(...khoang),
    khungRoi: Math.max(0, khungDuKien - khoang.length),
    daCuonPx: kq.daCuonPx,
  };
}

test.describe('hiệu năng DataGrid (ADR-0146) — máy dev, CPU chậm 4 lần', () => {
  test('DOM: phần tử trong phần tử chủ của DataGrid ở cỡ trang 100 ≤ 3.000 (quyết định 2)', async ({
    page,
    apiGia,
  }, testInfo) => {
    const host = await chuanBi(page, apiGia);
    const so = await host.evaluate((h) => ({
      tatCa: h.getElementsByTagName('*').length,
      vungCuon: h.querySelector('.vung-cuon')?.getElementsByTagName('*').length ?? -1,
    }));
    ghiKetQua(testInfo, 'dom', {
      coTrang: 100,
      phanTuCaThe: so.tatCa,
      phanTuVungCuon: so.vungCuon,
      nguong: NGUONG.domToiDa,
    });
    expect(so.tatCa, `getElementsByTagName('*') của ${HOST} ở cỡ trang 100`).toBeLessThanOrEqual(
      NGUONG.domToiDa,
    );
  });

  test('đổi trang: bấm Sau → khung vẽ kế; cỡ 100, CPU 4×, trung vị ba lần ≤ 700 ms (quyết định 3, người dùng chốt 2026-11-16)', async ({
    page,
    apiGia,
    browser,
  }, testInfo) => {
    await chuanBi(page, apiGia);
    const cdp = await datCpu(page, 1);
    /** Một cỡ trang: làm nóng một lần, ba lần ở 1× (tham chiếu), ba lần ở 4×. */
    const doMotCo = async (): Promise<{ lan1: number[]; lan4: number[] }> => {
      await doiTrang(page);
      const lan1: number[] = [];
      for (let i = 0; i < SO_LAN; i++) lan1.push(await doiTrang(page));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
      const lan4: number[] = [];
      for (let i = 0; i < SO_LAN; i++) lan4.push(await doiTrang(page));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      return { lan1, lan4 };
    };
    const tomTat = (xs: number[]): { lanMs: number[]; trungViMs: number } => ({
      lanMs: xs.map(lamTron),
      trungViMs: lamTron(trungVi(xs)),
    });

    // Cỡ 20 (mặc định), 50: tham khảo, không đỏ.
    const thamKhao: Record<string, unknown> = {};
    for (const co of NGUONG.coTrangThamKhao) {
      await chonCoTrang(page, co);
      const { lan1, lan4 } = await doMotCo();
      thamKhao[`co${co}`] = { cpu4x: tomTat(lan4), cpu1x: tomTat(lan1) };
    }

    await chonCoTrang(page, 100);
    const { lan1, lan4 } = await doMotCo();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
    await coVet(browser, page, testInfo.outputPath('vet-doi-trang.json'), () => doiTrang(page));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    const tv = trungVi(lan4);
    ghiKetQua(testInfo, 'doiTrang', {
      co100: { cpu4x: tomTat(lan4), cpu1xThamChieu: tomTat(lan1) },
      ...thamKhao,
      nguongMs: NGUONG.doiTrangTrungViMs,
    });
    expect(tv, `đổi trang cỡ 100, trung vị ${SO_LAN} lần, CPU ${HE_SO_CPU}×`).toBeLessThanOrEqual(
      NGUONG.doiTrangTrungViMs,
    );
  });

  test('cuộn bằng bánh xe 50 px/bước trong 3 giây, trang chỉ có lưới: khung trung vị ≤ 17 ms, p95 ≤ 33,4 ms, khung rơi ≤ 3 — CPU 1× mọi cỡ, 4× cỡ 20 (quyết định 4, người dùng chốt 2026-11-16)', async ({
    page,
    apiGia,
    browser,
  }, testInfo) => {
    await chuanBi(page, apiGia);
    const cdp = await datCpu(page, 1);

    // Tham khảo, KHÔNG đỏ: cách đo cũ — `scrollTop` mỗi khung trên cả trang trưng bày (cỡ 100), 4× và 1×, chịu tải 150 px.
    const scrollTop1x = await docCuon(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
    const scrollTop4x = await docCuon(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs);
    const chiuTai = await docCuon(page, NGUONG.cuonChiuTaiPx, NGUONG.cuon.thoiGianMs);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    ghiKetQua(testInfo, 'cuonScrollTopThamKhao', {
      trangTrungBay: true,
      coTrang: 100,
      cpu4x: lamTronCuon(scrollTop4x),
      cpu1x: lamTronCuon(scrollTop1x),
      chiuTai150Cpu4x: lamTronCuon(chiuTai),
    });

    // Ma trận bánh xe trên trang chỉ có lưới: mỗi ô ba lần, trung vị của ba (quyết định 5).
    await chiConLuoi(page);
    const ketQua: Record<string, unknown> = {};
    const loi: string[] = [];
    for (const o of NGUONG.maTranCuon) {
      await chonCoTrang(page, o.co);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: o.cpu });
      const lan: ThongKeCuon[] = [];
      for (let i = 0; i < SO_LAN; i++)
        lan.push(await docBanhXe(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs));
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const gop = {
        trungViMs: lamTron(trungVi(lan.map((l) => l.trungViMs))),
        p95Ms: lamTron(trungVi(lan.map((l) => l.p95Ms))),
        khungRoi: trungVi(lan.map((l) => l.khungRoi)),
      };
      const dat =
        gop.trungViMs <= NGUONG.cuon.trungViMs &&
        gop.p95Ms <= NGUONG.cuon.p95Ms &&
        gop.khungRoi <= NGUONG.cuon.khungRoiToiDa;
      ketQua[`co${o.co}Cpu${o.cpu}x`] = {
        gate: o.gate,
        gioiHanDaBiet: !o.gate,
        dat,
        trungViCuaBaLan: gop,
        cacLan: lan.map(lamTronCuon),
      };
      for (const l of lan)
        expect(l.daCuonPx, `cỡ ${o.co}, ${o.cpu}×: vùng cuộn phải thật sự cuộn`).toBeGreaterThan(0);
      if (o.gate && !dat) loi.push(`cỡ ${o.co}, CPU ${o.cpu}×: ${JSON.stringify(gop)}`);
    }
    ghiKetQua(testInfo, 'cuonBanhXe', ketQua);

    // Vết Chrome của ô gate nặng nhất (cỡ 50, 4×) — đọc tay, ngoài ngưỡng.
    await chonCoTrang(page, 50);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
    await coVet(browser, page, testInfo.outputPath('vet-cuon-banh-xe.json'), () =>
      docBanhXe(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs),
    );
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    expect(loi, 'ô gate của ma trận cuộn vượt ngưỡng (trung vị ≤ 17, p95 ≤ 33,4, rơi ≤ 3)').toEqual(
      [],
    );
  });

  test('bố cục ổn định: chọn một dòng không dịch khung lưới, hàng tiêu đề, hàng đầu — 0 px (quyết định 6)', async ({
    page,
    apiGia,
  }, testInfo) => {
    await vaoTrungBay(page, apiGia, 'sang', 'data-grid');
    await chotLuoiDo(page);
    const host = page.locator(HOST).first();
    await host.scrollIntoViewIfNeeded();
    await expect(hang(page).first()).toBeVisible();

    // Toạ độ theo TÀI LIỆU (cộng cuộn của trang): trang tự cuộn khi bấm không là dịch chuyển của lưới.
    const hop = (): Promise<Record<string, number[]>> =>
      page.evaluate(
        ([sel, hang]) => {
          const lay = (e: Element | null): number[] => {
            if (!e) throw new Error('không thấy phần tử cần đo');
            const r = e.getBoundingClientRect();
            return [r.left + scrollX, r.top + scrollY, r.width, r.height];
          };
          const h = document.querySelector(sel);
          return {
            khungLuoi: lay(h),
            hangTieuDe: lay(h?.querySelector('thead tr') ?? null),
            hangDau: lay(document.querySelector(hang)),
          };
        },
        [HOST, HANG] as const,
      );

    await page.evaluate(() => {
      const w = window as unknown as { __ls: number; __lsSo: number };
      w.__ls = 0;
      w.__lsSo = 0;
      // Cả mục mang `hadRecentInput`: chỉ số CLS chuẩn bỏ qua dịch chuyển trong 500 ms sau thao tác — đúng khoảng cần canh.
      new PerformanceObserver((ds) => {
        for (const m of ds.getEntries()) {
          w.__ls += (m as unknown as { value: number }).value;
          w.__lsSo += 1;
        }
      }).observe({ type: 'layout-shift' });
    });

    const truoc = await hop();
    await hang(page).first().locator('input[type="checkbox"]').click();
    await expect(hang(page).first(), 'dòng đã chọn').toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Hai khung rồi một nhịp ngắn: dịch chuyển do tương tác hiện ra trong khoảng đó.
    await page.evaluate(
      () =>
        new Promise<void>((xong) =>
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(xong, 300))),
        ),
    );
    const sau = await hop();
    const ls = await page.evaluate(() => {
      const w = window as unknown as { __ls: number; __lsSo: number };
      return { diem: w.__ls, soMuc: w.__lsSo };
    });

    const chenh: Record<string, number[]> = {};
    let toiDa = 0;
    for (const khoa of Object.keys(truoc)) {
      const d = truoc[khoa].map((v, i) => lamTron(sau[khoa][i] - v));
      chenh[khoa] = d;
      toiDa = Math.max(toiDa, ...d.map(Math.abs));
    }
    ghiKetQua(testInfo, 'boCucOnDinh', { chenhPx: chenh, chenhToiDaPx: toiDa, layoutShift: ls });
    expect(
      toiDa,
      'chênh toạ độ/kích thước lớn nhất của khung lưới, hàng tiêu đề, hàng đầu',
    ).toBeLessThanOrEqual(NGUONG.dichChuyenPx);
    expect(ls.diem, 'tổng điểm layout-shift, tính cả mục hadRecentInput').toBe(0);
  });
});
