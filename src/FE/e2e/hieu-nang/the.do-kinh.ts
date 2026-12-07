import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser, CDPSession, Page, TestInfo } from '@playwright/test';

import type { ApiGia } from '../ha-tang/api-gia';
import { kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { demCuaSo, expect, test } from './mot-cua-so';
import { demKhungKetHop, lamTron } from './khung-ket-hop';
import type { ThongKeKetHop } from './khung-ket-hop';

// Phép đo nghiệm thu kính mờ ở `core-card` — ADR-0171 quyết định 4. Chạy bằng cấu hình riêng:
//   npx playwright test -c playwright.do-kinh.config.ts            (GPU, có giao diện — số quyết đạt)
//   DO_KINH_RENDER=phan-mem npx playwright test -c playwright.do-kinh.config.ts   (phần mềm — chỉ tham khảo)
// CHỈ máy dev. Trang đo: `/trung-bay/do-the` (chỉ bản dev, trong khung ứng dụng, sau `authGuard` → dùng API giả của lưới).
//
// Ngưỡng ở `NGUONG` chép từ ADR-0146 quyết định 4 qua ADR-0171 quyết định 4 — số của ADR là nguồn; đổi ngưỡng là đổi ADR,
// không đổi ở đây cho xanh. Phép đo KHÔNG tự quyết lùi kính: số đo không đạt chỉ thành test đỏ và dòng `dat: false` ở
// ket-qua-do-kinh.json; lùi hay không là việc của người dùng (ADR-0171 quyết định 5).
//
// Cách đo (ADR-0171 quyết định 4): cuộn bằng BÁNH XE chuột (ADR-0151 quyết định 2) 50 px mỗi bước trong 3 giây, đổi chiều mỗi
// 40 bước — 2.000 px mỗi chiều — rồi hai số cùng một lượt:
//   (a) khoảng giữa hai `requestAnimationFrame` của luồng chính: trung vị, p95, khung rơi = số khung 60 Hz của khoảng đo trừ
//       số khung ghi được;
//   (b) khung rơi ở LUỒNG KẾT HỢP (compositor) đếm từ vết Chrome của chính lượt đo: các sự kiện `PipelineReporter` nằm giữa
//       hai dấu `performance.mark`, trạng thái `STATE_DROPPED` trên tổng khung ảnh hưởng độ mượt.
// Ba lượt mỗi cấu hình, lấy trung vị (quyết định 5). Mỗi lượt có vết Chrome bật — vết làm chậm nhẹ chính lượt đo, nên có
// thêm ba lượt KHÔNG vết chỉ để đối chiếu số rAF (`rAFKhongVet`), không tính vào kết luận.

const SO_LAN = 3;
const NGUONG = {
  cuon: { buocPx: 50, thoiGianMs: 3000, trungViMs: 17, p95Ms: 33.4, khungRoiTiLe: 0.02 },
  buocMotChieu: 40,
} as const;
const KHUNG_60HZ_MS = 1000 / 60;
const KHUNG_60HZ_TRONG_CUA_SO = Math.round(NGUONG.cuon.thoiGianMs / KHUNG_60HZ_MS); // 180
/** 2 % của 180 khung — làm tròn xuống: 3,6 khung ⇒ tối đa 3 (cùng số `khungRoiToiDa` của bộ đo lưới). */
const KHUNG_ROI_TOI_DA = Math.floor(NGUONG.cuon.khungRoiTiLe * KHUNG_60HZ_TRONG_CUA_SO);
const CHE_DO = process.env['DO_KINH_RENDER'] === 'phan-mem' ? 'phan-mem' : 'gpu';
const THE_VET = [
  'benchmark',
  'cc',
  'viz',
  'gpu',
  'toplevel',
  'blink.user_timing',
  'disabled-by-default-devtools.timeline.frame',
];

interface ThongKeRaf {
  /** `document.visibilityState` ở đầu và cuối lượt: cửa sổ ẩn thì trình duyệt hạ rAF xuống 1 Hz và số đo vô nghĩa. */
  readonly hienThi: boolean;
  readonly khung: number;
  readonly trungViMs: number;
  readonly p95Ms: number;
  readonly toiDaMs: number;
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

const KET_QUA_TEP = 'ket-qua-do-kinh.json';
function ghiKetQua(testInfo: TestInfo, khoa: string, giaTri: unknown): void {
  const dir = testInfo.project.outputDir;
  mkdirSync(dir, { recursive: true });
  const tep = join(dir, KET_QUA_TEP);
  const hienCo: Record<string, unknown> = existsSync(tep)
    ? (JSON.parse(readFileSync(tep, 'utf8')) as Record<string, unknown>)
    : {};
  hienCo[khoa] = giaTri;
  writeFileSync(tep, JSON.stringify(hienCo, null, 2));
  process.stdout.write(`[do-kinh] ${khoa}: ${JSON.stringify(giaTri)}\n`);
}

/** Phần tử cuộn thật dưới con trỏ — khung ứng dụng có thể cuộn ở `main` chứ không ở `document`. */
const TIM_VUNG_CUON = `(() => {
  const x = innerWidth / 2, y = innerHeight / 2;
  let e = document.elementFromPoint(x, y);
  while (e && e !== document.documentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 1) return e;
    e = e.parentElement;
  }
  return document.scrollingElement;
})()`;

async function dungMotLuot(page: Page, buocPx: number, thoiGianMs: number): Promise<ThongKeRaf> {
  await page.mouse.move(720, 430);
  await page.evaluate((tim) => {
    const el = eval(tim) as HTMLElement;
    const w = window as unknown as {
      __khoang: number[];
      __cuon: number;
      __dung: boolean;
      __vung: HTMLElement;
    };
    w.__vung = el;
    w.__khoang = [];
    w.__cuon = 0;
    w.__dung = false;
    (window as unknown as { __soLanAn: number }).__soLanAn = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible')
        (window as unknown as { __soLanAn: number }).__soLanAn++;
    });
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
    performance.mark('kinh-bat-dau');
  }, TIM_VUNG_CUON);
  const hienThiDau = await page.evaluate(() => document.visibilityState === 'visible');
  const t0 = Date.now();
  for (let i = 0; Date.now() - t0 < thoiGianMs; i++) {
    await page.mouse.wheel(0, Math.floor(i / NGUONG.buocMotChieu) % 2 === 0 ? buocPx : -buocPx);
  }
  const kq = await page.evaluate(() => {
    performance.mark('kinh-ket-thuc');
    const w = window as unknown as { __khoang: number[]; __cuon: number; __dung: boolean };
    w.__dung = true;
    return {
      khoangMs: w.__khoang.slice(1),
      daCuonPx: w.__cuon,
      hienThi:
        document.visibilityState === 'visible' &&
        (window as unknown as { __soLanAn: number }).__soLanAn === 0,
    };
  });
  const tongMs = kq.khoangMs.reduce((a, b) => a + b, 0);
  return {
    hienThi: hienThiDau && kq.hienThi,
    khung: kq.khoangMs.length,
    trungViMs: trungVi(kq.khoangMs),
    p95Ms: phanVi(kq.khoangMs, 0.95),
    toiDaMs: Math.max(...kq.khoangMs),
    khungRoi: Math.max(0, Math.round(tongMs / KHUNG_60HZ_MS) - kq.khoangMs.length),
    daCuonPx: kq.daCuonPx,
  };
}

async function coVet(
  browser: Browser,
  page: Page,
  viec: () => Promise<ThongKeRaf>,
): Promise<{ raf: ThongKeRaf; vet: unknown }> {
  await browser.startTracing(page, { categories: THE_VET });
  let raf: ThongKeRaf;
  try {
    raf = await viec();
  } catch (loi) {
    // dừng vết ngay cả khi đo ném lỗi — vết còn bật làm hỏng mọi cấu hình sau
    await browser.stopTracing();
    throw loi;
  }
  const bo = await browser.stopTracing();
  return { raf, vet: JSON.parse(bo.toString('utf8')) };
}

async function datCpu(cdp: CDPSession, rate: number): Promise<void> {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
}
async function datGiamTrongSuot(cdp: CDPSession, giam: boolean): Promise<void> {
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: giam ? 'reduce' : 'no-preference' }],
  });
}

interface BeMatKinh {
  readonly backdropFilter: string;
  readonly nenAlpha: number | null;
  readonly nen: string;
  readonly matchMedia: boolean;
}
/** Nền đã tính, `backdrop-filter` đã tính của thẻ thường đầu tiên và của thẻ số liệu đầu tiên. */
async function doBeMat(page: Page): Promise<{ theThuong: BeMatKinh; theSoLieu: BeMatKinh }> {
  return page.evaluate(() => {
    const alpha = (c: string): number | null => {
      const duoiGach = /\/\s*([\d.]+%?)\s*\)/.exec(c);
      if (duoiGach)
        return duoiGach[1].endsWith('%')
          ? Number.parseFloat(duoiGach[1]) / 100
          : Number(duoiGach[1]);
      const m = /rgba\(([^)]+)\)/.exec(c);
      if (m) return Number(m[1].split(',')[3]);
      return /^(rgb|color)\(/.test(c) ? 1 : null;
    };
    const doMot = (el: Element | null): BeMatKinh => {
      if (!el) throw new Error('không thấy thẻ để đo');
      const cs = getComputedStyle(el);
      return {
        backdropFilter:
          cs.backdropFilter || (cs as unknown as Record<string, string>)['webkitBackdropFilter'],
        nenAlpha: alpha(cs.backgroundColor),
        nen: cs.backgroundColor,
        matchMedia: matchMedia('(prefers-reduced-transparency: reduce)').matches,
      };
    };
    const the = Array.from(document.querySelectorAll('core-card'));
    const coSoLieu = (e: Element): boolean => e.querySelector('core-stat') !== null;
    return {
      theThuong: doMot(the.find((e) => !coSoLieu(e)) ?? null),
      theSoLieu: doMot(the.find(coSoLieu) ?? null),
    };
  });
}

async function thongTinGpu(browser: Browser): Promise<Record<string, unknown>> {
  const cdp = await browser.newBrowserCDPSession();
  const info = (await cdp.send('SystemInfo.getInfo')) as {
    gpu: {
      devices: unknown[];
      driverBugWorkarounds?: unknown[];
      featureStatus?: Record<string, unknown>;
      auxAttributes?: Record<string, unknown>;
    };
    modelName?: string;
  };
  await cdp.detach();
  // Không mở `chrome://gpu` bằng trang thứ hai: hạ tầng một cửa sổ (`mot-cua-so.ts`) chỉ có đúng một page; thiết bị đồ hoạ lấy từ
  // `SystemInfo.getInfo` ở trên.
  const chromeGpu = '';
  const dongQuanTrong = chromeGpu
    .split('\n')
    .map((l) => l.trim())
    .filter((l) =>
      /^(Graphics Feature Status|Canvas:|Direct Rendering|Compositing:|Rasterization:|Skia Graphite|WebGL:|GL_RENDERER|GL_VENDOR|ANGLE|Driver|GPU0|GPU1|Display\(s\)|Skia|Vulkan|OpenGL|Video Decode|Output|Renderer|Vendor|Device|Backend|Sync|Software)/i.test(
        l,
      ),
    )
    .slice(0, 60);
  return {
    cheDoYeuCau: CHE_DO,
    thietBi: info.gpu.devices,
    featureStatus: info.gpu.featureStatus,
    glRenderer: info.gpu.auxAttributes?.['glRenderer'],
    glVendor: info.gpu.auxAttributes?.['glVendor'],
    glImplementationParts: info.gpu.auxAttributes?.['glImplementationParts'],
    dongChromeGpu: dongQuanTrong,
    chromeGpuDayDu: chromeGpu,
  };
}

async function vaoTrangDo(page: Page, apiGia: ApiGia): Promise<void> {
  apiGia.khaiBao(...kichBanQuanTriDonVi());
  await page.goto('/trung-bay/do-the');
  await expect(page.locator('h1')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('core-card').first()).toBeVisible();
  // Cho phông, ảnh nền, animation vào yên; để vết bắt đầu từ trạng thái nghỉ.
  await page.waitForTimeout(1500);
}

interface Cau {
  readonly ten: string;
  readonly cpu: number;
  readonly giam: boolean;
}
const CAU_HINH: readonly Cau[] = [
  { ten: 'kinh-cpu1x', cpu: 1, giam: false },
  { ten: 'kinh-cpu4x', cpu: 4, giam: false },
  { ten: 'giam-trong-suot-cpu1x', cpu: 1, giam: true },
  { ten: 'giam-trong-suot-cpu4x', cpu: 4, giam: true },
];

test.describe(`đo kính mờ ở core-card (ADR-0171 quyết định 4) — kết xuất ${CHE_DO}`, () => {
  test('ghi thiết bị đồ hoạ thật mà Chromium dùng', async ({ page, apiGia, browser }, testInfo) => {
    await vaoTrangDo(page, apiGia);
    const gpu = await thongTinGpu(browser);
    ghiKetQua(testInfo, 'gpu', { ...gpu, cuaSo: demCuaSo(page) });
    expect(JSON.stringify(gpu['thietBi'])).not.toBe('[]');
  });

  for (const cau of CAU_HINH) {
    test(`${cau.ten}: cuộn bằng bánh xe, ba lượt — trung vị ≤ 17 ms, p95 ≤ 33,4 ms, khung rơi ≤ 2 % (${CHE_DO})`, async ({
      page,
      apiGia,
      browser,
    }, testInfo) => {
      await vaoTrangDo(page, apiGia);
      const cdp = await page.context().newCDPSession(page);
      await datGiamTrongSuot(cdp, cau.giam);
      // Bề mặt đã tính: thẻ thường có kính khi KHÔNG giảm trong suốt, và về nền đặc khi giảm; thẻ số liệu không bao giờ làm mờ.
      // Đổi phương tiện giả lập có hiệu lực ở khung vẽ kế và nền còn chạy chuyển tiếp màu (ADR-0173): chờ bề mặt đã tính thật sự đổi
      // rồi mới đọc, không đọc ngay.
      await page.waitForFunction(
        (giam) => {
          const the = Array.from(document.querySelectorAll('core-card')).find(
            (e) => e.querySelector('core-stat') === null,
          );
          if (!the) return false;
          const cs = getComputedStyle(the);
          const coKinh = (cs.backdropFilter || '') !== 'none' && (cs.backdropFilter || '') !== '';
          return giam ? !coKinh : coKinh;
        },
        cau.giam,
        { polling: 50, timeout: 5000 },
      );
      await page.waitForTimeout(500);
      const beMat = await doBeMat(page);
      expect(beMat.theSoLieu.backdropFilter, 'thẻ số liệu không làm mờ').toBe('none');
      if (cau.giam) {
        expect(
          beMat.theThuong.backdropFilter,
          'giảm trong suốt: backdrop-filter đã tính là none',
        ).toBe('none');
        expect(beMat.theThuong.nenAlpha, 'giảm trong suốt: nền đã tính có alpha 1').toBe(1);
      } else {
        expect(
          beMat.theThuong.backdropFilter,
          'thẻ thường có kính (backdrop-filter ≠ none)',
        ).not.toBe('none');
      }
      await datCpu(cdp, cau.cpu);
      // Làm nóng: một lượt cuộn không ghi, để biên dịch shader/raster lần đầu không tính vào lượt đo.
      await dungMotLuot(page, NGUONG.cuon.buocPx, 2000);

      // Lượt mà cửa sổ bị ẩn (thu nhỏ, bị che hẳn) không hợp lệ — trình duyệt hạ rAF xuống 1 Hz: bỏ và đo lại, ghi số lượt bỏ.
      // Chỉ bỏ vì cửa sổ ẩn; lượt hiện mà số xấu vẫn tính.
      let soLuotBoVi = 0;
      const hopLe = async <T extends { raf: ThongKeRaf }>(lam: () => Promise<T>): Promise<T> => {
        for (let thu = 0; thu < 4; thu++) {
          await page.bringToFront();
          const kq = await lam();
          if (kq.raf.hienThi) return kq;
          soLuotBoVi++;
        }
        throw new Error('cửa sổ trình duyệt bị ẩn suốt bốn lần thử — phép đo không hợp lệ');
      };
      const lan: { raf: ThongKeRaf; kh: ThongKeKetHop }[] = [];
      for (let i = 0; i < SO_LAN; i++) {
        const { raf, vet } = await hopLe(async () => {
          const r = await coVet(browser, page, () =>
            dungMotLuot(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs),
          );
          return r;
        });
        if (i === 0 && process.env['DO_KINH_VET'])
          writeFileSync(testInfo.outputPath(`vet-${cau.ten}.json`), JSON.stringify(vet));
        lan.push({ raf, kh: demKhungKetHop(vet) });
      }
      const khongVet: ThongKeRaf[] = [];
      for (let i = 0; i < SO_LAN; i++) {
        const { raf } = await hopLe(async () => ({
          raf: await dungMotLuot(page, NGUONG.cuon.buocPx, NGUONG.cuon.thoiGianMs),
        }));
        khongVet.push(raf);
      }
      await datCpu(cdp, 1);
      await cdp.detach();

      const tiLe = (n: number): number => Math.round((n / KHUNG_60HZ_TRONG_CUA_SO) * 1000) / 1000;
      const gop = {
        rafTrungViMs: lamTron(trungVi(lan.map((l) => l.raf.trungViMs))),
        rafP95Ms: lamTron(trungVi(lan.map((l) => l.raf.p95Ms))),
        rafKhungRoi: trungVi(lan.map((l) => l.raf.khungRoi)),
        ketHopKhungRoi: trungVi(lan.map((l) => l.kh.khungRoi)),
        ketHopKhungRoiNghiemNgat: trungVi(lan.map((l) => l.kh.khungRoiNghiemNgat)),
        ketHopKhungMotPhan: trungVi(lan.map((l) => l.kh.khungMotPhan)),
        ketHopTongKhung: trungVi(lan.map((l) => l.kh.tongKhung)),
        ketHopTiLeRoi: tiLe(trungVi(lan.map((l) => l.kh.khungRoi))),
        ketHopTiLeRoiNghiemNgat: tiLe(trungVi(lan.map((l) => l.kh.khungRoiNghiemNgat))),
      };
      const datRaf =
        gop.rafTrungViMs <= NGUONG.cuon.trungViMs &&
        gop.rafP95Ms <= NGUONG.cuon.p95Ms &&
        gop.rafKhungRoi <= KHUNG_ROI_TOI_DA;
      const datKetHop = gop.ketHopTiLeRoi <= NGUONG.cuon.khungRoiTiLe;
      const datKetHopNghiemNgat = gop.ketHopTiLeRoiNghiemNgat <= NGUONG.cuon.khungRoiTiLe;
      ghiKetQua(testInfo, cau.ten, {
        cheDo: CHE_DO,
        cpu: cau.cpu,
        giamTrongSuot: cau.giam,
        cuaSo: demCuaSo(page),
        beMat,
        soLuotBoVi,
        trungViCuaBaLan: gop,
        datRaf,
        datKetHop,
        datKetHopNghiemNgat,
        dat: datRaf && datKetHop,
        cacLan: lan.map((l) => ({
          raf: {
            ...l.raf,
            trungViMs: lamTron(l.raf.trungViMs),
            p95Ms: lamTron(l.raf.p95Ms),
            toiDaMs: lamTron(l.raf.toiDaMs),
          },
          ketHop: l.kh,
        })),
        rAFKhongVet: khongVet.map((l) => ({
          trungViMs: lamTron(l.trungViMs),
          p95Ms: lamTron(l.p95Ms),
          khungRoi: l.khungRoi,
        })),
        nguong: { ...NGUONG.cuon, khungRoiToiDa: KHUNG_ROI_TOI_DA },
      });

      for (const l of lan)
        expect(l.raf.daCuonPx, 'vùng cuộn phải thật sự cuộn (trang đo đủ dài)').toBeGreaterThan(
          1500,
        );
      for (const l of lan)
        expect(l.kh.timThayCuaSo, 'vết phải có hai dấu mark để khoanh cửa sổ đo').toBe(true);
      expect(gop.ketHopTongKhung, 'vết phải có khung compositor để đếm').toBeGreaterThan(20);
      expect(datRaf, `rAF — ${JSON.stringify(gop)}`).toBe(true);
      expect(datKetHop, `khung rơi ở luồng kết hợp — ${JSON.stringify(gop)}`).toBe(true);
    });
  }
});
