import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { CDPSession, Page, TestInfo } from '@playwright/test';

// Hạ tầng dùng chung của hai bộ đo của module Nông nghiệp (`nong-nghiep-cay.hieu-nang.ts`, `nong-nghiep-luoi.hieu-nang.ts`).
// Chạy bằng cấu hình `playwright.hieu-nang.config.ts` (một worker, Chromium, 1440×860, `ng serve --configuration e2e`), cùng quy ước
// với `luoi.hieu-nang.ts`: mỗi phép đo chạy `SO_LAN` lần và lấy trung vị (ADR-0146 quyết định 5), CPU chậm bằng
// `Emulation.setCPUThrottlingRate`, khoảng khung đo bằng `requestAnimationFrame`. Không tệp nào ở đây là ngưỡng: ngưỡng nằm ở tệp đo
// của từng bộ, kèm nguồn.

export const HE_SO_CPU = 4;
export const SO_LAN = 3;
export const KHUNG_60HZ_MS = 1000 / 60;

export const trungVi = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.floor((s.length - 1) / 2)]!;
};
export const phanVi = (xs: readonly number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)]!;
};
export const lamTron = (x: number): number => Math.round(x * 10) / 10;

/** Ghi một mục vào `ket-qua-nong-nghiep.json` (tệp riêng, không đè `ket-qua.json` của bộ đo lưới) và in ra stdout. */
const KET_QUA: Record<string, unknown> = { heSoCpu: HE_SO_CPU, soLan: SO_LAN };
export function ghiKetQua(testInfo: TestInfo, khoa: string, giaTri: unknown): void {
  mkdirSync(testInfo.project.outputDir, { recursive: true });
  const tep = join(testInfo.project.outputDir, 'ket-qua-nong-nghiep.json');
  // Playwright dựng worker mới sau một ca đỏ — biến module về rỗng. Gộp với tệp sẵn có để số của ca trước không mất.
  const cu: Record<string, unknown> = existsSync(tep)
    ? (JSON.parse(readFileSync(tep, 'utf8')) as Record<string, unknown>)
    : {};
  KET_QUA[khoa] = giaTri;
  writeFileSync(tep, JSON.stringify({ ...cu, ...KET_QUA }, null, 2));
  process.stdout.write(`[hieu-nang] ${khoa}: ${JSON.stringify(giaTri)}\n`);
}

/**
 * Chờ mọi hoạt cảnh HỮU HẠN của trang xong (hàng hiện lần lượt lúc dữ liệu về lần đầu, mờ của thân lúc tải lại…) rồi thêm hai khung
 * vẽ. Phép đo cuộn cần trạng thái nghỉ: hàng đang trượt vào làm vùng cuộn dôi ra vài px nên `docBanhXe` thấy "có thể cuộn" ở lần
 * đầu mà các lần sau không còn gì để cuộn. Chỉ chạy khi trang đang chạy chuyển động thật (`tatChuyenDong: false`); hoạt cảnh vô hạn
 * (chỉ báo chờ, `data-core-loop`) không chờ.
 */
export async function doYenHoatCanh(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let i = 0; i < 20; i++) {
      const dang = document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity);
      if (dang.length === 0) break;
      await Promise.allSettled(dang.map((a) => a.finished));
    }
    await new Promise<void>((xong) => requestAnimationFrame(() => requestAnimationFrame(() => xong())));
  });
}

export async function datCpu(page: Page, rate: number): Promise<CDPSession> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  return cdp;
}

/**
 * Từ lúc bấm phần tử khớp `selector` (phần tử ĐẦU, `click()` trong trang) tới khung vẽ kế (ms): `requestAnimationFrame` rồi tin nhắn
 * `MessageChannel`, chạy sau lần vẽ — cùng cách `doiTrang` của `luoi.hieu-nang.ts`. Không có phần tử thì ném, không trả số vô nghĩa.
 */
export async function doTuBamDenKhungVe(page: Page, selector: string): Promise<number> {
  return page.evaluate(
    (sel) =>
      new Promise<number>((xong) => {
        const nut = document.querySelector<HTMLElement>(sel);
        if (!nut) throw new Error(`không thấy phần tử ${sel}`);
        const t0 = performance.now();
        nut.click();
        requestAnimationFrame(() => {
          const kenh = new MessageChannel();
          kenh.port1.onmessage = () => xong(performance.now() - t0);
          kenh.port2.postMessage(0);
        });
      }),
    selector,
  );
}

export interface ThongKeCuon {
  readonly khung: number;
  readonly trungViMs: number;
  readonly p95Ms: number;
  readonly toiDaMs: number;
  /** Số khung 60 Hz của khoảng đo trừ số khung ghi được. */
  readonly khungRoi: number;
  readonly daCuonPx: number;
}

export const lamTronCuon = (l: ThongKeCuon): ThongKeCuon => ({
  ...l,
  trungViMs: lamTron(l.trungViMs),
  p95Ms: lamTron(l.p95Ms),
  toiDaMs: lamTron(l.toiDaMs),
});

/** Trung vị từng chỉ số của ba lần cuộn. */
export function gopCuon(lan: readonly ThongKeCuon[]): {
  trungViMs: number;
  p95Ms: number;
  khungRoi: number;
  toiDaMs: number;
} {
  return {
    trungViMs: lamTron(trungVi(lan.map((l) => l.trungViMs))),
    p95Ms: lamTron(trungVi(lan.map((l) => l.p95Ms))),
    khungRoi: trungVi(lan.map((l) => l.khungRoi)),
    toiDaMs: lamTron(trungVi(lan.map((l) => l.toiDaMs))),
  };
}

/**
 * Cuộn bằng BÁNH XE chuột (`buocPx` mỗi lần, đổi chiều mỗi 40 lần) trong `thoiGianMs` với con trỏ đặt ở GIỮA khung nhìn; đo khoảng
 * giữa hai `requestAnimationFrame`. Vùng cuộn được xác định từ phần tử dưới con trỏ: tổ tiên gần nhất có `overflow-y` auto/scroll và
 * `scrollHeight > clientHeight`, không có thì cuộn của tài liệu. `neoSelector` phải chứa phần tử dưới con trỏ — chống đo nhầm vùng.
 */
export async function docBanhXe(
  page: Page,
  neoSelector: string,
  buocPx: number,
  thoiGianMs: number,
): Promise<ThongKeCuon & { vungCuon: string; khongCuonDuoc: boolean }> {
  // Đưa GIỮA phần tử neo vào giữa khung nhìn: lượt đo trước có thể để trang cuộn lệch, và với phần tử cao hơn khung (cây 500 công việc) thì
  // `scrollIntoViewIfNeeded` không làm gì khi phần tử đã thấy một phần — con trỏ ở giữa khung có thể rơi ra ngoài neo.
  await page.evaluate((neo) => {
    document.querySelector(neo)?.scrollIntoView({ block: 'center' });
  }, neoSelector);
  const kich = page.viewportSize() ?? { width: 1440, height: 860 };
  const x = Math.floor(kich.width / 2);
  const y = Math.floor(kich.height / 2);
  await page.mouse.move(x, y);
  const vung = await page.evaluate(
    ([neo, px, py]) => {
      const e = document.elementFromPoint(px as number, py as number);
      const trongNeo = !!e && !!document.querySelector(neo as string)?.contains(e);
      if (!e || !trongNeo) return { loi: `phần tử dưới con trỏ (${px}, ${py}) không nằm trong ${neo}` };
      let c: HTMLElement | null = e as HTMLElement;
      while (c) {
        const oy = getComputedStyle(c).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && c.scrollHeight > c.clientHeight + 1) break;
        c = c.parentElement;
      }
      const w = window as unknown as { __vungCuon: Element | null };
      w.__vungCuon = c ?? document.scrollingElement;
      const v = w.__vungCuon as HTMLElement;
      return {
        mo: `${v.tagName.toLowerCase()}${v.className ? '.' + String(v.className).split(' ')[0] : ''}`,
        cao: v.scrollHeight - v.clientHeight,
      };
    },
    [neoSelector, x, y] as const,
  );
  if ('loi' in vung) throw new Error(vung.loi);
  // Không có gì để cuộn thì không phát bánh xe và không có số đo: trả cờ để nơi gọi ghi rõ (cỡ trang nhỏ chứa trọn trong khung).
  if (vung.cao <= 0)
    return {
      vungCuon: vung.mo,
      khongCuonDuoc: true,
      khung: 0,
      trungViMs: Number.NaN,
      p95Ms: Number.NaN,
      toiDaMs: Number.NaN,
      khungRoi: 0,
      daCuonPx: 0,
    };
  await page.evaluate(() => {
    const w = window as unknown as {
      __vungCuon: HTMLElement;
      __khoang: number[];
      __cuon: number;
      __dung: boolean;
    };
    const el = w.__vungCuon;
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
  });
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
    vungCuon: vung.mo,
    khongCuonDuoc: false,
    khung: kq.khoangMs.length,
    trungViMs: trungVi(kq.khoangMs),
    p95Ms: phanVi(kq.khoangMs, 0.95),
    toiDaMs: Math.max(...kq.khoangMs),
    khungRoi: Math.max(0, Math.round(tongMs / KHUNG_60HZ_MS) - kq.khoangMs.length),
    daCuonPx: kq.daCuonPx,
  };
}
