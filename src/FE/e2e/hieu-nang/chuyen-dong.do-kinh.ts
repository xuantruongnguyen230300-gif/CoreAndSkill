import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser, Page, TestInfo } from '@playwright/test';

import { cheDoXemChuaLuu } from '../du-lieu-gia/che-do-xem';
import { hoSoMangCoDacQuyen } from '../du-lieu-gia/ho-so';
import { kichBanChaoCore } from '../du-lieu-gia/kich-ban';
import {
  danhSachNguoiDungCoDuLieu,
  idNguoiDungThu,
  xoaNguoiDungThanhCong,
} from '../du-lieu-gia/nguoi-dung';
import { QUYEN_QUAN_TRI_DON_VI, meVanHanhHeThong } from '../du-lieu-gia/phien';
import type { ApiGia, CaGia } from '../ha-tang/api-gia';
import { dangKyKhoiTaoMotLan, demCuaSo, expect, test } from './mot-cua-so';
import { demKhungKetHop, lamTron } from './khung-ket-hop';
import type { ThongKeKetHop } from './khung-ket-hop';

// Phép đo CHUYỂN ĐỘNG mức Rõ trên MÀN THẬT — ADR-0173 quyết định 9 mục 3, 4 (bản người dùng chốt 2026-11-26 sau lượt đo trên trang
// trưng bày). Dùng lại cấu hình GPU của phép đo kính (có giao diện, GPU thật qua ANGLE/D3D11, CPU 4×, 1440×860, theme sáng,
// KHÔNG giảm chuyển động) và hàm đếm khung rơi ở luồng kết hợp (`khung-ket-hop.ts`, tách từ `the.do-kinh.ts`). Chạy:
//   npx playwright test -c playwright.do-kinh.config.ts chuyen-dong        (phép đo chuyển động)
//   npx playwright test -c playwright.do-kinh.config.ts the.do-kinh       (phép đo kính)
// CHỈ máy dev. Cần cổng 4300 (cấu hình tự dựng `ng serve --configuration e2e` nếu cổng chưa có). Số đo ghi ở
// `test-results/ket-qua-chuyen-dong/ket-qua-man-that.json` — NGOÀI `outputDir` của Playwright, vì Playwright xoá `outputDir` ở đầu
// mỗi lần chạy lệnh (đo thử: tệp trong `outputDir` mất khi chạy riêng ca `tổng hợp`).
//
// Màn thật, dữ liệu giả của lưới giao diện (`e2e/du-lieu-gia/`), cỡ trang 100:
//   Người dùng (`/quan-tri/nguoi-dung`, Core) — ô 1, 3 (xoá một dòng ra toast), 4, 5, 7, 9a (dải nút), 10, và nửa của ô 8;
//   Hồ sơ (`/ho-so`) — ô 2 (hộp thoại trên màn có thẻ kính), 11 (skeleton → nội dung);
//   Trang chủ — ĐO TRÊN TRANG CHÀO CỦA CORE (phiên `kichBanChaoCore`), nửa kia của ô 8 và ô 7, 11 (ADR-0176 quyết định 1.5).
// Lượt gỡ module Trung tâm (ADR-0176 quyết định 1.5): ca đo trên màn module dời sang màn Core có cùng loại phần tử — lưới 100 dòng
// sang màn Người dùng (ô 7, 10 vốn đã đo ở đó, bản trên màn Học sinh bỏ; ô 3 dời hẳn, xoá qua menu ⋯ của dòng). Ô 6a `Segmented` mỗi
// dòng của bảng điểm danh TREO tới khi một màn nông nghiệp có phần tử đó (xem `test.fixme` cuối khối ca); thân ô cũ đọc bằng
// `git show ea5f502:src/FE/e2e/hieu-nang/chuyen-dong.do-kinh.ts`.
// CHƯA PHẢI Ô ĐO — chưa màn thật nào có thứ đó: ô 6b `Tabs` (không màn nào dùng `core-tabs`), ô 9b thẻ bấm được (không màn nào
// dùng `core-card[clickable]`). Trang trưng bày chỉ còn dùng cho F82 (ADR-0149 quyết định 7).
//
// Mỗi ô: lặp tương tác liên tục 3 giây, ba ngưỡng cuộn của ADR-0146 quyết định 4 (số ở `NGUONG`, chép từ ADR — đổi ngưỡng là
// đổi ADR): khung `requestAnimationFrame` trung vị ≤ 17 ms, p95 ≤ 33,4 ms, khung rơi ≤ 2 % (3 trên 180) — đo cả khoảng rAF lẫn
// khung rơi ở luồng kết hợp (cách đọc của ADR-0171 quyết định 4). Ba lượt, lấy trung vị.
//
// NỀN của một ô (quyết định 9 mục 4): CÙNG màn, CÙNG thao tác, chỉ chỗ đang đo tắt chuyển động — một khối CSS ghi đè token vai ở
// `:root` về 0 (`nenTat` của ô), phần còn lại của trang giữ như khi bật. Bật và nền chạy XEN KẼ trong cùng phiên (bật, nền, bật,
// nền, bật, nền), mỗi bên ba lượt. Ô nào chưa tắt riêng được thì dùng tệp style tắt toàn bộ — không ô nào cần.
//
// Phép đo KHÔNG tự giảm chuyển động: số đo chỉ thành `dat`, `vuot` ở tệp kết quả; ca `tổng hợp` đỏ khi có ô vượt — giảm hay không
// là việc của người dùng (quyết định 9 mục 5).

const SO_LAN = 3;
const NGUONG = { thoiGianMs: 3000, trungViMs: 17, p95Ms: 33.4, khungRoiTiLe: 0.02 } as const;
const KHUNG_60HZ_MS = 1000 / 60;
const KHUNG_60HZ_TRONG_CUA_SO = Math.round(NGUONG.thoiGianMs / KHUNG_60HZ_MS); // 180
/** 2 % của 180 khung, làm tròn xuống: tối đa 3 — cùng số của phép đo kính. */
const KHUNG_ROI_TOI_DA = Math.floor(NGUONG.khungRoiTiLe * KHUNG_60HZ_TRONG_CUA_SO);
/** Ngưỡng nhiễu 20 % (ADR-0146 quyết định 11) và một khung (bước p95, ADR-0146 quyết định 4) — hai mức của luật *vượt* mới. */
const NHIEU_TUONG_DOI = 0.2;
const MOT_KHUNG_MS = KHUNG_60HZ_MS;
const HE_SO_CPU = 4;
const THE_VET = [
  'benchmark',
  'cc',
  'viz',
  'gpu',
  'toplevel',
  'blink.user_timing',
  'disabled-by-default-devtools.timeline.frame',
];
const KET_QUA_TEP = 'ket-qua-man-that.json';

const trungVi = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.floor((s.length - 1) / 2)];
};
const phanVi = (xs: readonly number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.min(s.length - 1, Math.ceil(s.length * p) - 1)];
};

function thuMucKetQua(): string {
  return join(process.cwd(), 'test-results', 'ket-qua-chuyen-dong');
}
function docKetQua(): Record<string, unknown> {
  const tep = join(thuMucKetQua(), KET_QUA_TEP);
  return existsSync(tep) ? (JSON.parse(readFileSync(tep, 'utf8')) as Record<string, unknown>) : {};
}
function ghiKetQua(khoa: string, giaTri: unknown): void {
  const dir = thuMucKetQua();
  mkdirSync(dir, { recursive: true });
  const hienCo = docKetQua();
  hienCo[khoa] = giaTri;
  writeFileSync(join(dir, KET_QUA_TEP), JSON.stringify(hienCo, null, 2));
  process.stdout.write(`[man-that] ${khoa}: ${JSON.stringify(giaTri)}\n`);
}

// ---------------------------------------------------------------------------------------------------------------------
// Hạ tầng trong trang.

interface DemHoatCanh {
  anim: Record<string, number>;
  trans: Record<string, number>;
}
interface Dk {
  ngu: (ms: number) => Promise<void>;
  cho: (dieuKien: () => boolean, moTa: string, toiDaMs?: number) => Promise<void>;
  esc: () => void;
}

/**
 * Script chạy trước mọi mã của trang: bộ đếm hoạt cảnh/chuyển tiếp thật sự chạy (bằng chứng ô đo có chuyển động), nhật ký
 * `animationstart` theo phần tử cho ca chuyển trang, trợ giúp cho vòng tương tác CHẠY TRONG TRANG (`window.__dk`).
 */
function scriptKhoiTao(): void {
  const w = window as unknown as {
    __dem: DemHoatCanh;
    __nhatKy: { ten: string; tag: string; coDau: boolean; tre: string; luc: number }[];
  };
  w.__dem = { anim: {}, trans: {} };
  w.__nhatKy = [];
  document.addEventListener(
    'animationstart',
    (e) => {
      const ten = (e as AnimationEvent).animationName;
      w.__dem.anim[ten] = (w.__dem.anim[ten] ?? 0) + 1;
      if (ten.startsWith('core-trang-')) {
        const t = e.target as HTMLElement;
        w.__nhatKy.push({
          ten,
          tag: t.localName,
          coDau: t.hasAttribute('data-core-khoi-vao'),
          tre: getComputedStyle(t).animationDelay,
          luc: Math.round(performance.now()),
        });
      }
    },
    true,
  );
  document.addEventListener(
    'transitionrun',
    (e) => {
      const ten = (e as TransitionEvent).propertyName;
      w.__dem.trans[ten] = (w.__dem.trans[ten] ?? 0) + 1;
    },
    true,
  );
  (window as unknown as { __dk: Dk }).__dk = {
    ngu: (ms: number) => new Promise<void>((xong) => setTimeout(xong, ms)),
    cho: async (dieuKien: () => boolean, moTa: string, toiDaMs = 10_000) => {
      const t0 = performance.now();
      while (!dieuKien()) {
        if (performance.now() - t0 > toiDaMs) throw new Error(`hết giờ chờ: ${moTa}`);
        await new Promise<void>((xong) => setTimeout(xong, 10));
      }
    },
    // CDK đọc `keyCode` (27), không `key`: đặt cả hai. Gửi tới phần tử có focus; chưa có focus trong lớp nổi (click tổng hợp không
    // dời focus) thì tới chính lớp nổi.
    esc: () => {
      const choFocus = document.activeElement;
      const lop = document.querySelector('[role="menu"], cdk-dialog-container');
      const dich =
        choFocus && lop?.contains(choFocus) ? choFocus : (lop ?? choFocus ?? document.body);
      dich.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          code: 'Escape',
          keyCode: 27,
          which: 27,
          bubbles: true,
          cancelable: true,
        } as KeyboardEventInit),
      );
    },
  };
}

const ID_STYLE_NEN = 'cd-nen';
/** Dựng khối nền (tắt riêng chỗ đang đo) một lần; bật/tắt bằng `media` — không tải lại trang, nên xen kẽ trong cùng phiên. */
async function dungNen(page: Page, css: string): Promise<void> {
  await page.evaluate(
    ({ id, noiDung }) => {
      const s = document.createElement('style');
      s.id = id;
      s.media = 'not all';
      s.textContent = noiDung;
      document.head.appendChild(s);
    },
    { id: ID_STYLE_NEN, noiDung: css },
  );
}
async function datNen(page: Page, bat: boolean): Promise<void> {
  await page.evaluate(
    ({ id, nen }) => {
      (document.getElementById(id) as HTMLStyleElement).media = nen ? '' : 'not all';
    },
    { id: ID_STYLE_NEN, nen: !bat },
  );
  // Cho style tính lại và chuyển tiếp còn dở của lượt trước tắt hẳn.
  await page.waitForTimeout(400);
}

// ---------------------------------------------------------------------------------------------------------------------
// Một lượt đo: bộ thu khoảng rAF + hai dấu mark cho vết; vòng tương tác do ô khai.

interface ThongKeRaf {
  /** Cửa sổ ẩn ở đầu hay cuối lượt: trình duyệt hạ rAF xuống 1 Hz, số đo vô nghĩa. */
  readonly hienThi: boolean;
  readonly khung: number;
  readonly trungViMs: number;
  readonly p95Ms: number;
  readonly toiDaMs: number;
  readonly khungRoi: number;
  readonly soVong: number;
  readonly hoatCanhChay: DemHoatCanh;
}

/**
 * Một vòng tương tác. `ngoai`: Playwright lái từng thao tác (cho thao tác cần con trỏ thật — rê chuột, bánh xe). `trongTrang`:
 * hàm tự chứa (không đóng trên biến ngoài; dùng `window.__dk`) chạy TRONG trang bằng `click()` và phím tổng hợp — Playwright
 * không xen vào luồng chính của trang. Lý do: mỗi cú `locator.click()` chạy kiểm hành động qua CDP trên luồng chính, mà luồng
 * chính đang bị CPU 4× làm chậm; đo thử (lượt 2026-11-26) chế độ tắt vẫn rơi 33–51 khung ở ô menu — chi phí của người lái, không
 * của chuyển động.
 */
type Vong =
  | { readonly ngoai: (i: number) => Promise<void> }
  | { readonly trongTrang: (i: number) => Promise<void> };

function thongKe(
  khoangMs: readonly number[],
  hienThi: boolean,
  soVong: number,
  dem: DemHoatCanh,
): ThongKeRaf {
  const tongMs = khoangMs.reduce((a, b) => a + b, 0);
  return {
    hienThi,
    khung: khoangMs.length,
    trungViMs: trungVi(khoangMs),
    p95Ms: phanVi(khoangMs, 0.95),
    toiDaMs: Math.max(...khoangMs),
    khungRoi: Math.max(0, Math.round(tongMs / KHUNG_60HZ_MS) - khoangMs.length),
    soVong,
    hoatCanhChay: dem,
  };
}

/** Thu khoảng rAF và bộ đếm hoạt cảnh trong cửa sổ đúng `thoiGianMs`, trong lúc `vong` lặp. */
async function dungMotLuot(page: Page, thoiGianMs: number, vong: Vong): Promise<ThongKeRaf> {
  if ('trongTrang' in vong) {
    const hienThiDau = await page.evaluate(() => document.visibilityState === 'visible');
    const kq = await page.evaluate(
      async ({ src, ms }) => {
        const w = window as unknown as { __dem: DemHoatCanh };
        let soLanAn = 0;
        const an = (): void => {
          if (document.visibilityState !== 'visible') soLanAn++;
        };
        document.addEventListener('visibilitychange', an);
        const vongTrang = (0, eval)(`(${src})`) as (i: number) => Promise<void>;
        const khoang: number[] = [];
        let dungRaf = false;
        let truoc = performance.now();
        const buoc = (now: number): void => {
          khoang.push(now - truoc);
          truoc = now;
          if (!dungRaf) requestAnimationFrame(buoc);
        };
        w.__dem = { anim: {}, trans: {} };
        requestAnimationFrame(buoc);
        performance.mark('kinh-bat-dau');
        let dung = false;
        let soVong = 0;
        const chay = (async (): Promise<void> => {
          for (let i = 0; !dung; i++) {
            await vongTrang(i);
            if (!dung) soVong++;
          }
        })();
        const bao = chay.then(
          () => undefined,
          (e: unknown) => e,
        );
        await Promise.race([bao, new Promise<void>((xong) => setTimeout(xong, ms))]);
        performance.mark('kinh-ket-thuc');
        const dem = w.__dem;
        const hienThi = document.visibilityState === 'visible' && soLanAn === 0;
        dungRaf = true;
        dung = true;
        const loi = await bao; // chờ vòng dở xong: màn về trạng thái đầu cho lượt kế
        document.removeEventListener('visibilitychange', an);
        return {
          khoangMs: khoang.slice(1),
          soVong,
          hienThi,
          dem,
          loi: loi instanceof Error ? loi.message : loi === undefined ? null : String(loi),
        };
      },
      { src: vong.trongTrang.toString(), ms: thoiGianMs },
    );
    if (kq.loi) throw new Error(`vòng tương tác trong trang lỗi: ${kq.loi}`);
    return thongKe(kq.khoangMs, hienThiDau && kq.hienThi, kq.soVong, kq.dem);
  }

  await page.evaluate(() => {
    const w = window as unknown as {
      __khoang: number[];
      __dung: boolean;
      __soLanAn: number;
      __dem: DemHoatCanh;
      __daGanAn?: boolean;
    };
    w.__khoang = [];
    w.__dung = false;
    w.__soLanAn = 0;
    w.__dem = { anim: {}, trans: {} };
    if (!w.__daGanAn) {
      w.__daGanAn = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') w.__soLanAn++;
      });
    }
    let truoc = performance.now();
    const buoc = (now: number): void => {
      w.__khoang.push(now - truoc);
      truoc = now;
      if (!w.__dung) requestAnimationFrame(buoc);
    };
    requestAnimationFrame(buoc);
    performance.mark('kinh-bat-dau');
  });
  const hienThiDau = await page.evaluate(() => document.visibilityState === 'visible');
  // Vòng tương tác chạy NỀN; cửa sổ đo đóng đúng sau `thoiGianMs` dù một vòng còn dở — để mọi ô cùng cỡ cửa sổ 3 giây (180 khung)
  // mà ngưỡng 2 % tính trên. Vòng dở được chờ xong rồi mới trả (màn về trạng thái đầu cho lượt kế).
  let dung = false;
  let soVong = 0;
  const chay = (async (): Promise<void> => {
    for (let i = 0; !dung; i++) {
      await vong.ngoai(i);
      if (!dung) soVong++;
    }
  })();
  const bao = chay.catch((e: unknown) => e);
  await Promise.race([bao, page.waitForTimeout(thoiGianMs)]);
  const soVongTrongCuaSo = soVong;
  const kq = await page.evaluate(() => {
    performance.mark('kinh-ket-thuc');
    const w = window as unknown as {
      __khoang: number[];
      __dung: boolean;
      __soLanAn: number;
      __dem: DemHoatCanh;
    };
    w.__dung = true;
    return {
      khoangMs: w.__khoang.slice(1),
      hienThi: document.visibilityState === 'visible' && w.__soLanAn === 0,
      dem: w.__dem,
    };
  });
  dung = true;
  const loiVong = await bao;
  if (loiVong instanceof Error) throw loiVong;
  return thongKe(kq.khoangMs, hienThiDau && kq.hienThi, soVongTrongCuaSo, kq.dem);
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

// ---------------------------------------------------------------------------------------------------------------------
// Ô đo. `chuanBi` dựng màn thật và trả vòng tương tác; vòng lặp tới hết 3 giây. Vòng `trongTrang` là hàm TỰ CHỨA (serialize sang
// trang): không đóng trên biến ngoài — hằng số viết thẳng trong thân, trợ giúp lấy ở `window.__dk`.

interface CtxO {
  readonly page: Page;
  readonly apiGia: ApiGia;
}
interface O {
  readonly id: string;
  readonly ten: string;
  /** Màn thật đo trên. */
  readonly man: string;
  /** NỀN: CSS ghi đè token vai của CHỖ ĐANG ĐO về 0 — phần còn lại của trang giữ như khi bật. */
  readonly nenTat: string;
  /** Số vòng tương tác tối thiểu trong cửa sổ 3 giây (khi bật). Mặc định 2; ô có vòng dài hay thao tác bằng chuột thật đặt thấp hơn. */
  readonly minVong?: number;
  /** Tên hoạt cảnh/chuyển tiếp CSS PHẢI thấy chạy ở chế độ bật (bằng chứng chuyển động có chạy): không thấy thì ô đo vô nghĩa. */
  readonly phaiCoHoatCanh?: readonly string[];
  /**
   * THỬ bậc kế tiếp của thang (quyết định 9 mục 5) cho ô đang vượt — chỉ chạy khi đặt `CD_THU_BAC=1`. Mỗi bậc là CSS thêm vào trang ở
   * CẢ hai điều kiện (bật và nền), KHÔNG sửa mã sản phẩm hay token; cho người sửa biết bậc nào đủ trước khi sửa thật.
   */
  readonly bac?: Readonly<Record<string, string>>;
  readonly chuanBi: (c: CtxO) => Promise<Vong>;
}

// Phiên của mọi ô: tài khoản vận hành chưa vào đơn vị — `/trang-chu` hiện TRANG CHÀO CỦA CORE, không phải trang chủ Nông nghiệp
// (ADR-0176 quyết định 1.5). `kichBanChaoCore` mang sẵn quyền quản trị: lối tắt, menu và các màn Người dùng, Hồ sơ vào được.
const kbDanhSach = [...kichBanChaoCore(), cheDoXemChuaLuu('core.users')];
/** Như phiên trên, thêm `core.user.delete` — chỉ ô 3 dùng: mục "Xoá" của menu ⋯ hiện, hộp xác nhận → toast thành công. */
const meCoQuyenXoaNguoiDung = meVanHanhHeThong({
  fullName: 'Nguyễn Văn An',
  tenantName: 'Đơn vị mẫu',
  permissions: [...QUYEN_QUAN_TRI_DON_VI, 'core.user.delete'],
});
/** Số hàng đầu của lưới mà ô 3 xoá luân phiên (mỗi vòng ba hàng, ba nhóm ba hàng) — thân ô 3 chạy trong trang nên viết thẳng số 9, giữ khớp. */
const SO_HANG_XOA = 9;
const CO_DONG_LUOI = 100;
const HANG = 'core-data-grid tbody tr[data-row]';
const LIEN_KET_TRANG_CHU = 'core-sidenav a.core-sidenav__item[href="/trang-chu"]';
const LIEN_KET_NGUOI_DUNG = 'core-sidenav a.core-sidenav__item[href="/quan-tri/nguoi-dung"]';
const NHOM_MENU = 'core-sidenav .core-sidenav__nhom > [role="treeitem"]';

async function vaoMan(
  page: Page,
  apiGia: ApiGia,
  url: string,
  cas: readonly CaGia[],
): Promise<void> {
  apiGia.khaiBao(...cas);
  await page.goto(url);
  await expect(page.locator('h1')).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  // Phông, ảnh nền, hoạt cảnh vào yên; vết bắt đầu từ trạng thái nghỉ.
  await page.waitForTimeout(1500);
}

async function vaoNguoiDung100(page: Page, apiGia: ApiGia): Promise<void> {
  await vaoMan(page, apiGia, '/quan-tri/nguoi-dung?pageSize=100', [
    ...kbDanhSach,
    danhSachNguoiDungCoDuLieu(),
  ]);
  await expect(page.locator(HANG), 'cỡ trang 100 → 100 hàng').toHaveCount(CO_DONG_LUOI);
}
/** Như `vaoNguoiDung100`, phiên có `core.user.delete` và ca `DELETE` thành công cho `SO_HANG_XOA` hàng đầu (ca khớp theo đường dẫn nguyên văn: một ca một id). */
async function vaoNguoiDung100CoXoa(page: Page, apiGia: ApiGia): Promise<void> {
  await vaoMan(page, apiGia, '/quan-tri/nguoi-dung?pageSize=100', [
    ...kbDanhSach,
    meCoQuyenXoaNguoiDung,
    danhSachNguoiDungCoDuLieu(),
    ...Array.from({ length: SO_HANG_XOA }, (_, i) => xoaNguoiDungThanhCong(idNguoiDungThu(i))),
  ]);
  await expect(page.locator(HANG), 'cỡ trang 100 → 100 hàng').toHaveCount(CO_DONG_LUOI);
}
async function vaoHoSo(page: Page, apiGia: ApiGia): Promise<void> {
  await vaoMan(page, apiGia, '/ho-so', [...kichBanChaoCore(), hoSoMangCoDacQuyen()]);
}
/** Mở sẵn nhóm *Quản trị* của menu bên để liên kết *Người dùng* hiện (cú bấm thật). */
async function moNhomMenu(page: Page): Promise<void> {
  const nhom = page.locator(NHOM_MENU).first();
  if ((await nhom.getAttribute('aria-expanded')) !== 'true') await nhom.click();
  await expect(page.locator(LIEN_KET_NGUOI_DUNG)).toBeVisible();
  await page.waitForTimeout(600);
}

/** Tắt một nhóm vai token về 0 ms: `tat('anchored-enter', 'anchored-exit')`. */
const tat = (...vai: string[]): string =>
  `:root { ${vai.map((v) => `--core-motion-duration-${v}: 0ms;`).join(' ')} }`;

/**
 * Ô lưới 100 dòng; `vao` là hàm dựng màn (nay chỉ màn Người dùng — màn Học sinh của module đã gỡ, ADR-0176 quyết định 1.5). Vòng ô 7:
 * sang trang chủ rồi quay lại bằng `history.back()` — màn danh sách dựng lại, lưới lấy dữ liệu và hiện lần đầu.
 */
function oLuoiLanDau(id: string, man: string, vao: (p: Page, a: ApiGia) => Promise<void>): O {
  return {
    id,
    man,
    ten: `lưới 100 dòng hiện lần đầu — ${man}`,
    nenTat: tat('row-enter') + ':root { --core-motion-stagger-row: 0ms; }',
    bac: {
      b1: `:root { --core-motion-duration-row-enter: 200ms; --core-motion-stagger-row: 25ms; }`,
      b2: `:root { --core-motion-stagger-row: 0ms; }`,
    },
    minVong: 1,
    phaiCoHoatCanh: ['core-luoi-hang-vao'],
    chuanBi: async ({ page, apiGia }) => {
      await vao(page, apiGia);
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          document
            .querySelector<HTMLElement>('core-sidenav a.core-sidenav__item[href="/trang-chu"]')
            ?.click();
          await dk.cho(
            () => document.querySelector('.core-app-shell__main core-card') !== null,
            'trang chủ hiện',
          );
          history.back();
          await dk.cho(
            () => document.querySelectorAll('core-data-grid tbody tr[data-row]').length === 100,
            'lưới đủ 100 hàng',
          );
          // hàng hiện lần lượt xong: mười hàng × 40 ms + thời lượng ≈ 670 ms
          await dk.ngu(700);
        },
      };
    },
  };
}

/** Ô 10: cuộn bánh xe, con trỏ đứng trên cột hành động — nút trong ô đổi trạng thái rê liên tục. */
function oCuonCotHanhDong(id: string, man: string, vao: (p: Page, a: ApiGia) => Promise<void>): O {
  return {
    id,
    man,
    ten: `cuộn bánh xe, con trỏ trên cột hành động — ${man}`,
    nenTat: tat('button-hover') + ':root { --core-motion-distance-button-hover: 0px; }',
    bac: { b2: `core-data-grid .core-button { transition: none !important; }` },
    minVong: 15,
    chuanBi: async ({ page, apiGia }) => {
      await vao(page, apiGia);
      const nut = page.locator(`${HANG}:nth-child(4)`).locator('button').first();
      const h = (await nut.boundingBox())!;
      await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
      return {
        ngoai: async (i: number) => {
          await page.mouse.wheel(0, Math.floor(i / 40) % 2 === 0 ? 50 : -50);
        },
      };
    },
  };
}

let khaiBaoHoSoTre: (() => void) | null = null;
const daGanHamHoSo = new WeakSet<Page>();

const O_DO: readonly O[] = [
  {
    id: 'o01-menu',
    man: 'Người dùng',
    ten: 'mở, đóng menu (hàng đầu) trên màn danh sách có lưới 100 dòng',
    nenTat: tat('anchored-enter', 'anchored-exit'),
    phaiCoHoatCanh: ['core-lop-noi-vao'],
    chuanBi: async ({ page, apiGia }) => {
      await vaoNguoiDung100(page, apiGia);
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          const nut = document.querySelector<HTMLElement>(
            'core-data-grid tbody tr[data-row] button[aria-haspopup="menu"]',
          );
          if (!nut) throw new Error('không thấy nút mở menu của hàng đầu');
          nut.click();
          await dk.cho(() => document.querySelector('[role="menu"]') !== null, 'menu mở');
          await dk.ngu(380);
          dk.esc();
          await dk.cho(() => document.querySelector('[role="menu"]') === null, 'menu đóng');
          await dk.ngu(380);
        },
      };
    },
  },
  {
    id: 'o02-hop-thoai',
    man: 'Hồ sơ',
    ten: 'mở, đóng hộp thoại xác nhận trên màn có thẻ kính',
    nenTat: tat('dialog-enter', 'dialog-exit', 'backdrop-enter', 'backdrop-exit'),
    phaiCoHoatCanh: ['core-hop-thoai-vao'],
    chuanBi: async ({ page, apiGia }) => {
      await vaoHoSo(page, apiGia);
      const kinh = await page.evaluate(() =>
        Array.from(document.querySelectorAll('core-card')).map(
          (e) => getComputedStyle(e).backdropFilter,
        ),
      );
      expect(
        kinh.some((k) => k !== 'none' && k !== ''),
        `màn phải có thẻ kính (backdrop-filter ≠ none): ${JSON.stringify(kinh)}`,
      ).toBe(true);
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          const nut = Array.from(document.querySelectorAll<HTMLElement>('core-card button')).pop();
          if (!nut) throw new Error('không thấy nút mở hộp thoại');
          nut.click();
          await dk.cho(
            () => document.querySelector('cdk-dialog-container') !== null,
            'hộp thoại mở',
          );
          await dk.ngu(380);
          dk.esc();
          await dk.cho(
            () => document.querySelector('cdk-dialog-container') === null,
            'hộp thoại đóng',
          );
          await dk.ngu(380);
        },
      };
    },
  },
  {
    id: 'o03-toast',
    man: 'Người dùng',
    ten: 'ba toast vào, ra, dồn chỗ — xoá ba người dùng (menu ⋯ → hộp xác nhận → toast thành công)',
    nenTat: tat('toast-enter', 'toast-exit', 'toast-shift'),
    // Mỗi vòng ba lần hộp xác nhận mở, đóng và ba toast: dài hơn cửa sổ 3 giây. Ô chỉ cần toast có chạy.
    minVong: 0,
    phaiCoHoatCanh: ['toast-vao'],
    chuanBi: async ({ page, apiGia }) => {
      await vaoNguoiDung100CoXoa(page, apiGia);
      return {
        trongTrang: async (i: number) => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          for (let k = 0; k < 3; k++) {
            // Xoá xong màn tải lại danh sách (`sauKhiXoa`): chờ lưới đủ 100 hàng rồi mới chọn hàng. Danh sách giả không đổi sau xoá
            // nên hàng luôn còn. Hàng 3k..3k+2 của mỗi vòng (chín hàng đầu): nút ⋯ mở menu, mục "Xoá" (danger) đứng cuối menu.
            await dk.cho(
              () => document.querySelectorAll('core-data-grid tbody tr[data-row]').length === 100,
              'lưới đủ 100 hàng',
            );
            const hang = document.querySelectorAll('core-data-grid tbody tr[data-row]')[
              (k + (i % 3) * 3) % 9
            ];
            hang.querySelector<HTMLElement>('button[aria-haspopup="menu"]')?.click();
            await dk.cho(() => document.querySelector('[role="menu"]') !== null, 'menu mở');
            Array.from(document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]'))
              .pop()
              ?.click();
            await dk.cho(
              () => document.querySelector('cdk-dialog-container') !== null,
              'hộp xác nhận mở',
            );
            const xoa = Array.from(
              document.querySelectorAll<HTMLElement>('cdk-dialog-container button'),
            ).pop();
            xoa?.click();
            await dk.cho(
              () => document.querySelector('cdk-dialog-container') === null,
              'hộp xác nhận đóng',
            );
          }
          await dk.ngu(380);
          for (let k = 0; k < 3; k++) {
            document.querySelector<HTMLElement>('.toast:not([inert])')?.click();
            await dk.ngu(300);
          }
          await dk.cho(() => document.querySelectorAll('.toast').length === 0, 'hết toast', 12_000);
        },
      };
    },
  },
  {
    id: 'o04-menu-ben',
    man: 'Người dùng',
    ten: 'thu, mở menu bên trên màn danh sách có lưới 100 dòng',
    nenTat: tat('sidebar'),
    phaiCoHoatCanh: ['core-sidenav-vao'],
    chuanBi: async ({ page, apiGia }) => {
      await vaoNguoiDung100(page, apiGia);
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          const truoc = document.querySelector('.core-topbar__menu')?.getAttribute('aria-expanded');
          document.querySelector<HTMLElement>('.core-topbar__menu')?.click();
          await dk.cho(
            () =>
              document.querySelector('.core-topbar__menu')?.getAttribute('aria-expanded') !== truoc,
            'menu bên đổi trạng thái',
          );
          await dk.ngu(380);
        },
      };
    },
  },
  {
    id: 'o05-nhom-menu-ben',
    bac: { b2: `core-sidenav .core-sidenav__gop { transition: none !important; }` },
    man: 'Người dùng',
    ten: 'mở, đóng nhóm menu bên',
    nenTat: tat('expand', 'expand-content'),
    chuanBi: async ({ page, apiGia }) => {
      await vaoNguoiDung100(page, apiGia);
      await expect(page.locator(NHOM_MENU).first()).toBeVisible();
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          const nhom = document.querySelector<HTMLElement>(
            'core-sidenav .core-sidenav__nhom > [role="treeitem"]',
          );
          if (!nhom) throw new Error('không thấy nhóm menu bên');
          const truoc = nhom.getAttribute('aria-expanded');
          nhom.click();
          await dk.cho(() => nhom.getAttribute('aria-expanded') !== truoc, 'nhóm đổi trạng thái');
          await dk.ngu(380);
        },
      };
    },
  },
  oLuoiLanDau('o07-luoi-nguoi-dung', 'Người dùng', vaoNguoiDung100),
  {
    id: 'o08-chuyen-trang',
    bac: {
      b1: `:root { --core-motion-duration-page-enter: 220ms; }`,
      b2: `:root { --core-motion-stagger-page-block: 0ms; }`,
    },
    man: 'Người dùng ↔ Trang chủ (thẻ kính)',
    ten: 'chuyển trang giữa hai màn trong khung, một màn có thẻ kính (trang chủ ↔ người dùng)',
    nenTat:
      tat('page-enter') +
      ':root { --core-motion-stagger-page-block: 0ms; --core-motion-distance-page-enter: 0px; }',
    minVong: 1,
    phaiCoHoatCanh: ['core-trang-truot'],
    chuanBi: async ({ page, apiGia }) => {
      await vaoMan(page, apiGia, '/trang-chu', [...kbDanhSach, danhSachNguoiDungCoDuLieu()]);
      expect(
        await page.evaluate(() =>
          Array.from(document.querySelectorAll('core-card')).some(
            (e) => getComputedStyle(e).backdropFilter !== 'none',
          ),
        ),
        'trang chủ phải có thẻ kính',
      ).toBe(true);
      await moNhomMenu(page);
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          document
            .querySelector<HTMLElement>(
              'core-sidenav a.core-sidenav__item[href="/quan-tri/nguoi-dung"]',
            )
            ?.click();
          await dk.cho(
            () => document.querySelector('core-data-grid') !== null,
            'màn người dùng hiện',
          );
          await dk.ngu(500);
          document
            .querySelector<HTMLElement>('core-sidenav a.core-sidenav__item[href="/trang-chu"]')
            ?.click();
          await dk.cho(
            () =>
              document.querySelector('core-data-grid') === null &&
              document.querySelector('.core-app-shell__main core-card') !== null,
            'trang chủ hiện',
          );
          await dk.ngu(500);
        },
      };
    },
  },
  {
    id: 'o09a-re-dai-nut',
    man: 'Người dùng',
    ten: 'rê qua dải nút (thanh đầu, thanh công cụ của lưới, nút trang)',
    nenTat: tat('button-hover') + ':root { --core-motion-distance-button-hover: 0px; }',
    // Một lượt rê qua cả dải dài hơn 3 giây ở CPU 4×: ô đo con trỏ đi liên tục trong cửa sổ, không đếm vòng.
    minVong: 0,
    chuanBi: async ({ page, apiGia }) => {
      await vaoNguoiDung100(page, apiGia);
      const hop = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>(
            'core-topbar button:not([disabled]), core-toolbar button:not([disabled]), core-pagination button:not([disabled])',
          ),
        )
          .map((e) => e.getBoundingClientRect())
          .filter((r) => r.top >= 0 && r.bottom <= innerHeight && r.width > 0)
          // Ba dải nút nằm ở ba chỗ khác nhau của màn: thứ tự theo vị trí (trên xuống dưới, trái sang phải) cho một đường rê liền.
          .sort((x, y) => Math.round(x.top / 40) - Math.round(y.top / 40) || x.left - y.left)
          .map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })),
      );
      expect(hop.length, 'dải nút trong khung nhìn').toBeGreaterThanOrEqual(6);
      return {
        ngoai: async (i: number) => {
          const thuTu = i % 2 === 0 ? hop : [...hop].reverse();
          for (const d of thuTu) {
            await page.mouse.move(d.x, d.y, { steps: 6 });
            await page.waitForTimeout(120);
          }
        },
      };
    },
  },
  oCuonCotHanhDong('o10-cuon-nguoi-dung', 'Người dùng', vaoNguoiDung100),
  {
    id: 'o11-skeleton-noi-dung',
    man: 'Hồ sơ',
    ten: 'skeleton → nội dung (thẻ kính; phản hồi hồ sơ trễ 450 ms)',
    nenTat: tat('skeleton-crossfade'),
    minVong: 1,
    chuanBi: async ({ page, apiGia }) => {
      await vaoHoSo(page, apiGia);
      // Mỗi vòng một lời hứa mới: phản hồi hồ sơ trễ 450 ms để thẻ giữ chỗ hiện rồi mờ chéo sang nội dung thật. Trang gọi hàm này
      // (Node khai ca) ngay trước khi quay lại màn hồ sơ.
      // `exposeFunction` chỉ đăng ký được MỘT lần cho một page (page cấp worker dùng chung mọi ca): hàm gắn một lần, trỏ tới
      // `khaiBaoHoSoTre` của ca đang chạy.
      khaiBaoHoSoTre = () => {
        apiGia.khaiBao({
          ...hoSoMangCoDacQuyen(),
          cho: new Promise<void>((xong) => setTimeout(xong, 450)),
        });
      };
      if (!daGanHamHoSo.has(page)) {
        daGanHamHoSo.add(page);
        await page.exposeFunction('__khaiBaoHoSoTre', () => khaiBaoHoSoTre?.());
      }
      return {
        trongTrang: async () => {
          const dk = (window as unknown as { __dk: Dk }).__dk;
          document
            .querySelector<HTMLElement>('core-sidenav a.core-sidenav__item[href="/trang-chu"]')
            ?.click();
          await dk.cho(
            () => document.querySelector('.core-app-shell__main core-card') !== null,
            'trang chủ hiện',
          );
          await dk.ngu(150);
          await (window as unknown as { __khaiBaoHoSoTre: () => Promise<void> }).__khaiBaoHoSoTre();
          history.back();
          await dk.cho(
            () => document.querySelector('core-card[data-state="loading"]') !== null,
            'thẻ giữ chỗ hiện',
          );
          await dk.cho(
            () =>
              document.querySelector('core-card[data-state="loading"]') === null &&
              document.querySelector('core-card[data-state="ready"]') !== null,
            'nội dung thật thay thẻ giữ chỗ',
          );
          await dk.ngu(450);
        },
      };
    },
  },
];

// ---------------------------------------------------------------------------------------------------------------------
// Kết luận từng ô.

interface TongHopLuot {
  readonly rafTrungViMs: number;
  readonly rafP95Ms: number;
  readonly rafKhungRoi: number;
  readonly ketHopKhungRoi: number;
  readonly ketHopKhungRoiNghiemNgat: number;
  readonly ketHopTongKhung: number;
}
interface KetQuaDieuKien {
  readonly soLuotBoVi: number;
  readonly trungViCuaBaLan: TongHopLuot;
  readonly datRaf: boolean;
  readonly datKetHop: boolean;
  readonly dat: boolean;
  readonly soVongMoiLuot: readonly number[];
  readonly hoatCanhChay: DemHoatCanh;
  readonly cacLan: readonly { raf: Omit<ThongKeRaf, 'hoatCanhChay'>; ketHop: ThongKeKetHop }[];
}
interface PhanDinh {
  readonly ketLuan: 'dat' | 'vuot' | 'chi-phi-o-man';
  readonly lyDo: readonly string[];
}

function gopHoatCanh(cacLan: readonly ThongKeRaf[]): DemHoatCanh {
  const kq: DemHoatCanh = { anim: {}, trans: {} };
  for (const l of cacLan) {
    for (const [k, v] of Object.entries(l.hoatCanhChay.anim))
      kq.anim[k] = Math.max(kq.anim[k] ?? 0, v);
    for (const [k, v] of Object.entries(l.hoatCanhChay.trans))
      kq.trans[k] = Math.max(kq.trans[k] ?? 0, v);
  }
  return kq;
}

/** Phần của một lượt mà kết luận cần — đủ để cộng dồn qua các lần chạy lại (không mang bộ đếm hoạt cảnh). */
interface LuotTho {
  readonly raf: Pick<ThongKeRaf, 'trungViMs' | 'p95Ms' | 'khungRoi'>;
  readonly kh: ThongKeKetHop;
}

function tongHop(lan: readonly LuotTho[]): {
  gop: TongHopLuot;
  datRaf: boolean;
  datKetHop: boolean;
} {
  const gop: TongHopLuot = {
    rafTrungViMs: lamTron(trungVi(lan.map((l) => l.raf.trungViMs))),
    rafP95Ms: lamTron(trungVi(lan.map((l) => l.raf.p95Ms))),
    rafKhungRoi: trungVi(lan.map((l) => l.raf.khungRoi)),
    ketHopKhungRoi: trungVi(lan.map((l) => l.kh.khungRoi)),
    ketHopKhungRoiNghiemNgat: trungVi(lan.map((l) => l.kh.khungRoiNghiemNgat)),
    ketHopTongKhung: trungVi(lan.map((l) => l.kh.tongKhung)),
  };
  const datRaf =
    gop.rafTrungViMs <= NGUONG.trungViMs &&
    gop.rafP95Ms <= NGUONG.p95Ms &&
    gop.rafKhungRoi <= KHUNG_ROI_TOI_DA;
  const datKetHop = gop.ketHopKhungRoi <= KHUNG_ROI_TOI_DA;
  return { gop, datRaf, datKetHop };
}

/**
 * Phân định MỘT ô theo ADR-0173 quyết định 9 mục 4 (bản 2026-11-26):
 *  - ĐẠT khi bật mà đạt ba ngưỡng tuyệt đối — không cần so nền;
 *  - VƯỢT khi bật không đạt và (nền đạt; hoặc nền cũng không đạt và một chỉ số tệ hơn nền quá CẢ mức tuyệt đối LẪN 20 % của nền:
 *    trung vị quá 20 %; p95 quá một khung 16,7 ms; khung rơi `requestAnimationFrame` hay luồng kết hợp quá 3 trên 180 khung);
 *  - còn lại: chi phí ở màn, không ở chuyển động — báo số, không giảm.
 * "Quá cả mức tuyệt đối lẫn 20 %" hiểu là: chênh `bật − nền` lớn hơn mức tuyệt đối VÀ lớn hơn 20 % của nền. Trung vị chỉ có mức 20 %
 * (ADR không đặt mức tuyệt đối riêng cho trung vị).
 */
function phanDinh(bat: KetQuaDieuKien, nen: KetQuaDieuKien): PhanDinh {
  if (bat.dat) return { ketLuan: 'dat', lyDo: [] };
  if (nen.dat)
    return { ketLuan: 'vuot', lyDo: ['nền (tắt riêng chỗ đang đo) đạt ngưỡng tuyệt đối'] };
  const a = bat.trungViCuaBaLan;
  const b = nen.trungViCuaBaLan;
  const lyDo: string[] = [];
  const quaCa = (x: number, y: number, tuyetDoi: number): boolean =>
    x - y > tuyetDoi && x - y > NHIEU_TUONG_DOI * y;
  if (a.rafTrungViMs > b.rafTrungViMs * (1 + NHIEU_TUONG_DOI))
    lyDo.push(`trung vị ${a.rafTrungViMs} so nền ${b.rafTrungViMs}`);
  if (quaCa(a.rafP95Ms, b.rafP95Ms, MOT_KHUNG_MS))
    lyDo.push(`p95 ${a.rafP95Ms} so nền ${b.rafP95Ms}`);
  if (quaCa(a.rafKhungRoi, b.rafKhungRoi, KHUNG_ROI_TOI_DA))
    lyDo.push(`khung rơi rAF ${a.rafKhungRoi} so nền ${b.rafKhungRoi}`);
  if (quaCa(a.ketHopKhungRoi, b.ketHopKhungRoi, KHUNG_ROI_TOI_DA))
    lyDo.push(`khung rơi kết hợp ${a.ketHopKhungRoi} so nền ${b.ketHopKhungRoi}`);
  return lyDo.length > 0 ? { ketLuan: 'vuot', lyDo } : { ketLuan: 'chi-phi-o-man', lyDo: [] };
}

async function chayO(
  o: O,
  { page, apiGia, browser }: { page: Page; apiGia: ApiGia; browser: Browser },
  testInfo: TestInfo,
  thu?: { readonly khoa: string; readonly css: string },
): Promise<void> {
  await dangKyKhoiTaoMotLan(page, 'khoi-tao', scriptKhoiTao);
  const vong = await o.chuanBi({ page, apiGia });
  if (thu) await page.addStyleTag({ content: thu.css });
  await dungNen(page, o.nenTat);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
  try {
    // Làm nóng cả hai điều kiện: biên dịch shader/raster lần đầu không tính vào lượt đo.
    await datNen(page, true);
    await dungMotLuot(page, 2000, vong);
    await datNen(page, false);
    await dungMotLuot(page, 1500, vong);

    let soLuotBoVi = 0;
    const hopLe = async (bat: boolean): Promise<{ raf: ThongKeRaf; kh: ThongKeKetHop }> => {
      for (let thu = 0; thu < 4; thu++) {
        await page.bringToFront();
        await datNen(page, bat);
        const { raf, vet } = await coVet(browser, page, () =>
          dungMotLuot(page, NGUONG.thoiGianMs, vong),
        );
        if (raf.hienThi) {
          if (process.env['DO_KINH_VET'])
            writeFileSync(
              testInfo.outputPath(`vet-${o.id}-${bat ? 'bat' : 'nen'}.json`),
              JSON.stringify(vet),
            );
          return { raf, kh: demKhungKetHop(vet) };
        }
        soLuotBoVi++;
      }
      throw new Error('cửa sổ trình duyệt bị ẩn suốt bốn lần thử — phép đo không hợp lệ');
    };
    // XEN KẼ: bật, nền, bật, nền, bật, nền — cùng phiên, cùng màn, cùng thao tác.
    const lanBat: { raf: ThongKeRaf; kh: ThongKeKetHop }[] = [];
    const lanNen: { raf: ThongKeRaf; kh: ThongKeKetHop }[] = [];
    for (let i = 0; i < SO_LAN; i++) {
      lanBat.push(await hopLe(true));
      lanNen.push(await hopLe(false));
    }
    // Một lần chạy = ba lượt bật + ba lượt nền xen kẽ; KHÔNG cộng dồn lượt giữa các lần chạy (ADR-0173 quyết định 9 mục 4: kết luận
    // qua ba lần chạy độc lập — mỗi lần có phân định riêng, ô chỉ vượt khi cả ba lần vượt). Mỗi lần chạy nối thêm vào `lanChay`.
    const dongGoi = (lan: typeof lanBat): KetQuaDieuKien => {
      const { gop, datRaf, datKetHop } = tongHop(lan);
      return {
        soLuotBoVi,
        trungViCuaBaLan: gop,
        datRaf,
        datKetHop,
        dat: datRaf && datKetHop,
        soVongMoiLuot: lan.map((l) => l.raf.soVong),
        hoatCanhChay: gopHoatCanh(lan.map((l) => l.raf)),
        cacLan: lan.map((l) => {
          const { hoatCanhChay, ...raf } = l.raf;
          void hoatCanhChay;
          return {
            raf: {
              ...raf,
              trungViMs: lamTron(raf.trungViMs),
              p95Ms: lamTron(raf.p95Ms),
              toiDaMs: lamTron(raf.toiDaMs),
            },
            ketHop: l.kh,
          };
        }),
      };
    };
    const bat = dongGoi(lanBat);
    const nen = dongGoi(lanNen);
    const khoaKq = thu ? `${o.id}.${thu.khoa}` : o.id;
    const truoc = docKetQua()[khoaKq] as { lanChay?: unknown[] } | undefined;
    ghiKetQua(khoaKq, {
      man: o.man,
      cpu: HE_SO_CPU,
      nenTat: o.nenTat,
      lanChay: [
        ...(truoc?.lanChay ?? []),
        { bat, nen, phanDinh: phanDinh(bat, nen), cuaSo: demCuaSo(page) },
      ],
    });

    for (const l of [...lanBat, ...lanNen])
      expect(l.kh.timThayCuaSo, 'vết phải có hai dấu mark để khoanh cửa sổ đo').toBe(true);
    for (const l of lanBat)
      expect(
        l.raf.soVong,
        'tương tác phải chạy đủ số vòng tối thiểu trong 3 giây',
      ).toBeGreaterThanOrEqual(o.minVong ?? 2);
    for (const ten of o.phaiCoHoatCanh ?? [])
      expect(
        (bat.hoatCanhChay.anim[ten] ?? 0) + (bat.hoatCanhChay.trans[ten] ?? 0),
        `chuyển động "${ten}" phải chạy ở chế độ bật — không thì ô đo không đo thứ nó nhận đo`,
      ).toBeGreaterThan(0);
  } finally {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await cdp.detach();
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Số thêm của chuyển trang (quyết định 9 mục 3, cuối): từ lúc bấm tới khung vẽ kế không tăng quá MỘT khung (16,7 ms) so với khi tắt
// chuyển động của chỗ đó (nền: vai `page-enter` về 0). Event Timing: `duration` của cú `click` THẬT — từ lúc bấm tới khung vẽ kế;
// làm tròn 8 ms, dưới 16 ms không báo (bù 8 ms cho đủ mẫu).

const SO_BAM_MOI_LUOT = 10;
const nghi = (page: Page, ms: number): Promise<void> => page.waitForTimeout(ms);
const NEN_CHUYEN_TRANG =
  tat('page-enter') +
  ':root { --core-motion-stagger-page-block: 0ms; --core-motion-distance-page-enter: 0px; }';

async function cuBamThat(page: Page, sel: string): Promise<void> {
  const h = (await page.locator(sel).boundingBox())!;
  await page.mouse.click(h.x + h.width / 2, h.y + h.height / 2);
}

async function doKhungVeKe(page: Page): Promise<number[]> {
  await page.evaluate(() => {
    const w = window as unknown as { __sk: number[]; __skGan?: boolean };
    w.__sk = [];
    if (w.__skGan) return;
    w.__skGan = true;
    new PerformanceObserver((ds) => {
      for (const e of ds.getEntries() as PerformanceEventTiming[]) {
        if (e.name === 'click' && (e.target as Element | null)?.closest?.('a.core-sidenav__item'))
          w.__sk.push(e.duration);
      }
    }).observe({
      type: 'event',
      durationThreshold: 16,
      buffered: false,
    } as PerformanceObserverInit);
  });
  for (let i = 0; i < SO_BAM_MOI_LUOT; i++) {
    const dich = i % 2 === 0 ? 'core-data-grid' : '.core-app-shell__main core-card';
    await cuBamThat(page, i % 2 === 0 ? LIEN_KET_NGUOI_DUNG : LIEN_KET_TRANG_CHU);
    await page.waitForFunction((d) => document.querySelector(d) !== null, dich, {
      polling: 30,
      timeout: 10_000,
    });
    await nghi(page, 1000);
  }
  await nghi(page, 200);
  const sk = await page.evaluate(() => (window as unknown as { __sk: number[] }).__sk);
  return [...sk, ...Array<number>(Math.max(0, SO_BAM_MOI_LUOT - sk.length)).fill(8)];
}

test.describe('đo chuyển động mức Rõ trên MÀN THẬT (ADR-0173 quyết định 9) — GPU, CPU 4×', () => {
  test('ghi thiết bị đồ hoạ thật mà Chromium dùng', async ({ page, apiGia, browser }) => {
    await vaoHoSo(page, apiGia);
    const cdp = await browser.newBrowserCDPSession();
    const info = (await cdp.send('SystemInfo.getInfo')) as {
      gpu: { devices: unknown[]; auxAttributes?: Record<string, unknown> };
    };
    await cdp.detach();
    ghiKetQua('gpu', {
      cuaSo: demCuaSo(page),
      thietBi: info.gpu.devices,
      glRenderer: info.gpu.auxAttributes?.['glRenderer'],
      glImplementationParts: info.gpu.auxAttributes?.['glImplementationParts'],
    });
    expect(JSON.stringify(info.gpu.devices)).not.toBe('[]');
  });

  if (process.env['CD_THU_BAC'])
    for (const o of O_DO) {
      for (const [khoa, css] of Object.entries(o.bac ?? {})) {
        test(`${o.id} [thử ${khoa}]: ${o.ten} — bậc kế tiếp thử bằng CSS thêm (không sửa mã sản phẩm)`, async ({
          page,
          apiGia,
          browser,
        }, testInfo) => {
          test.setTimeout(300_000);
          await chayO(o, { page, apiGia, browser }, testInfo, { khoa, css });
        });
      }
    }

  for (const o of O_DO) {
    test(`${o.id} [${o.man}]: ${o.ten} — 3 giây × ${SO_LAN} lượt, bật và nền xen kẽ`, async ({
      page,
      apiGia,
      browser,
    }, testInfo) => {
      test.setTimeout(300_000);
      await chayO(o, { page, apiGia, browser }, testInfo);
    });
  }

  // Ô 6a TREO (ADR-0176 quyết định 1.5): `Segmented` MỖI DÒNG của một bảng 100 dòng chỉ có ở màn Điểm danh của module Trung tâm, đã
  // gỡ; chưa màn Core nào có phần tử đó. Treo tới khi một màn nông nghiệp có `core-segmented` trong từng hàng của lưới — khi đó dựng
  // lại ô (nền `tat('thumb')`, hoạt cảnh phải thấy `transform`, ba dòng một vòng) theo thân cũ ở `git show ea5f502:` tệp này.
  test.fixme('o06a-segmented [Điểm danh]: TREO — chờ màn nông nghiệp có Segmented mỗi dòng (ADR-0176 quyết định 1.5)', async () => {
    // Chủ ý rỗng: ca chỉ giữ chỗ để báo cáo hiện "treo" và lý do, không đo gì.
  });

  test(`o08-tre: từ lúc bấm tới khung vẽ kế — bật và nền (page-enter về 0) xen kẽ, ${SO_BAM_MOI_LUOT} cú bấm thật × ${SO_LAN} lượt mỗi bên, CPU ${HE_SO_CPU}×`, async ({
    page,
    apiGia,
  }) => {
    test.setTimeout(600_000);
    await dangKyKhoiTaoMotLan(page, 'khoi-tao', scriptKhoiTao);
    await vaoMan(page, apiGia, '/trang-chu', [...kbDanhSach, danhSachNguoiDungCoDuLieu()]);
    await moNhomMenu(page);
    await dungNen(page, NEN_CHUYEN_TRANG);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: HE_SO_CPU });
    try {
      await page.bringToFront();
      await datNen(page, true);
      await doKhungVeKe(page); // làm nóng, bỏ
      const bat: number[][] = [];
      const nen: number[][] = [];
      for (let i = 0; i < SO_LAN; i++) {
        await datNen(page, true);
        bat.push(await doKhungVeKe(page));
        await datNen(page, false);
        nen.push(await doKhungVeKe(page));
      }
      const tvBat = lamTron(trungVi(bat.map(trungVi)));
      const tvNen = lamTron(trungVi(nen.map(trungVi)));
      const them = lamTron(tvBat - tvNen);
      ghiKetQua('o08-tre', {
        cpu: HE_SO_CPU,
        batTrungViMs: tvBat,
        nenTrungViMs: tvNen,
        themMs: them,
        nguongMs: lamTron(MOT_KHUNG_MS),
        vuot: them > MOT_KHUNG_MS,
        mauBat: bat,
        mauNen: nen,
      });
    } finally {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await cdp.detach();
    }
  });

  // Ca chuyển động riêng của chuyển trang (ADR-0173 quyết định 10): cú bấm ngay sau đổi màn tới được màn mới; khối chèn sau không
  // chạy lại; lần tải đầu chỉ trượt; điều hướng chỉ đổi query không chạy gì.
  for (const cpu of [HE_SO_CPU, 1]) {
    test(`o08-bam-sat [CPU ${cpu}×]: cú bấm thật 250/450/650 ms sau cú đổi màn tới được liên kết (không bị nuốt)`, async ({
      page,
      apiGia,
    }) => {
      test.setTimeout(300_000);
      await dangKyKhoiTaoMotLan(page, 'khoi-tao', scriptKhoiTao);
      await vaoMan(page, apiGia, '/trang-chu', [...kbDanhSach, danhSachNguoiDungCoDuLieu()]);
      await moNhomMenu(page);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
      try {
        await page.bringToFront();
        const ketQua: { sauMs: number; tuToi: boolean; suKien: string }[] = [];
        for (const d of [250, 450, 650]) {
          for (let lan = 0; lan < 3; lan++) {
            if ((await page.evaluate(() => location.pathname)) !== '/trang-chu') {
              await cuBamThat(page, LIEN_KET_TRANG_CHU);
              await page.waitForFunction(() => location.pathname === '/trang-chu', undefined, {
                timeout: 8000,
              });
            }
            await page.waitForTimeout(1800);
            await page.evaluate(() => {
              const w = window as unknown as { __ev?: string[]; __evGan?: boolean };
              w.__ev = [];
              if (w.__evGan) return;
              w.__evGan = true;
              for (const loai of ['pointerdown', 'click'])
                document.addEventListener(
                  loai,
                  (e) => w.__ev!.push(`${loai}:${(e.target as Element).tagName.toLowerCase()}`),
                  true,
                );
            });
            await cuBamThat(page, LIEN_KET_NGUOI_DUNG); // cú đổi màn
            await page.waitForTimeout(d);
            await page.evaluate(() => ((window as unknown as { __ev: string[] }).__ev = []));
            await cuBamThat(page, LIEN_KET_TRANG_CHU); // cú bấm sát
            const tuToi = await page
              .waitForFunction(() => location.pathname === '/trang-chu', undefined, {
                timeout: 3500,
              })
              .then(
                () => true,
                () => false,
              );
            const suKien = await page.evaluate(() =>
              (window as unknown as { __ev: string[] }).__ev.join(','),
            );
            ketQua.push({ sauMs: d, tuToi, suKien });
            await page.waitForTimeout(500);
          }
        }
        ghiKetQua(`o08-bam-sat.cpu${cpu}`, {
          cpu,
          theoMoc: [250, 450, 650].map((d) => ({
            sauMs: d,
            tuToi: ketQua.filter((k) => k.sauMs === d && k.tuToi).length,
            biNuot: ketQua.filter((k) => k.sauMs === d && !k.tuToi).length,
            suKien: ketQua.filter((k) => k.sauMs === d).map((k) => k.suKien),
          })),
        });
        expect(
          ketQua.filter((k) => !k.tuToi),
          'mọi cú bấm sát sau đổi màn phải tới được liên kết (không phần tử chụp ảnh trang nuốt)',
        ).toEqual([]);
      } finally {
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        await cdp.detach();
      }
    });
  }

  test('chuyển trang: lần tải đầu chỉ trượt; chuyển trang có khối lần lượt; khối chèn sau không chạy lại; đổi query không chạy gì', async ({
    page,
    apiGia,
  }) => {
    test.setTimeout(120_000);
    await dangKyKhoiTaoMotLan(page, 'khoi-tao', scriptKhoiTao);
    const doc = (): Promise<{ ten: string; tag: string; coDau: boolean; tre: string }[]> =>
      page.evaluate(() =>
        (
          window as unknown as {
            __nhatKy: { ten: string; tag: string; coDau: boolean; tre: string }[];
          }
        ).__nhatKy.slice(),
      );
    const xoa = async (): Promise<void> => {
      await page.evaluate(() => {
        (window as unknown as { __nhatKy: unknown[] }).__nhatKy.length = 0;
      });
    };

    // 1. Lần tải đầu (vào ứng dụng, F5): chỉ phần trượt của phần tử chủ, không khối lần lượt.
    await vaoMan(page, apiGia, '/trang-chu', [...kbDanhSach, danhSachNguoiDungCoDuLieu()]);
    const dau = await doc();
    expect(
      dau.some((e) => e.ten === 'core-trang-truot'),
      'lần tải đầu: phần tử chủ trượt',
    ).toBe(true);
    expect(
      dau.filter((e) => e.ten === 'core-trang-khoi'),
      'lần tải đầu: không khối lần lượt',
    ).toEqual([]);

    // 2. Chuyển trang: phần tử chủ trượt, các khối có mặt lúc đổi màn mờ vào lần lượt, mỗi khối mang dấu.
    await moNhomMenu(page);
    await xoa();
    await page.evaluate(() =>
      document
        .querySelector<HTMLElement>(
          'core-sidenav a.core-sidenav__item[href="/quan-tri/nguoi-dung"]',
        )
        ?.click(),
    );
    await page.waitForFunction(() => document.querySelector('core-data-grid') !== null, undefined, {
      timeout: 10_000,
    });
    // Khối chèn sau lần dấu được đặt: một phần tử mới là con trực tiếp của phần tử chủ, chèn ngay sau khi dấu đã đặt.
    await page.waitForFunction(
      () => document.querySelector('.core-app-shell__main [data-core-khoi-vao]') !== null,
      undefined,
      { timeout: 5000 },
    );
    await page.evaluate(() => {
      const chu = document.querySelector('.core-app-shell__main > router-outlet ~ *')!;
      const khoi = document.createElement('div');
      khoi.id = 'khoi-chen-sau';
      khoi.textContent = 'khối chèn sau';
      chu.appendChild(khoi);
    });
    await page.waitForTimeout(1500);
    const sau = await doc();
    expect(
      sau.some((e) => e.ten === 'core-trang-truot'),
      'chuyển trang: phần tử chủ của màn mới trượt',
    ).toBe(true);
    const khoi = sau.filter((e) => e.ten === 'core-trang-khoi');
    expect(khoi.length, 'chuyển trang: có khối mờ vào lần lượt').toBeGreaterThan(0);
    expect(
      khoi.every((e) => e.coDau),
      'mỗi khối chạy hoạt cảnh đều mang dấu `data-core-khoi-vao`',
    ).toBe(true);
    const chen = await page.evaluate(() => {
      const e = document.getElementById('khoi-chen-sau')!;
      return {
        coDau: e.hasAttribute('data-core-khoi-vao'),
        hoatCanh: e.getAnimations().map((a) => (a as CSSAnimation).animationName),
      };
    });
    expect(chen.coDau, 'khối chèn sau không mang dấu').toBe(false);
    expect(chen.hoatCanh, 'khối chèn sau không chạy hoạt cảnh của khối').not.toContain(
      'core-trang-khoi',
    );
    ghiKetQua('chuyen-trang-ca', {
      lanDau: { truot: true, khoi: 0 },
      chuyenTrang: { truot: true, soKhoi: khoi.length, tre: khoi.map((e) => e.tre) },
      khoiChenSau: chen,
    });

    // 3. Điều hướng chỉ đổi query (đổi cỡ trang): router dùng lại component — không trượt, không khối.
    await page.waitForTimeout(1200);
    await xoa();
    await page.locator('core-data-grid core-pagination select.chon').selectOption('50');
    await expect(page.locator(HANG)).toHaveCount(50);
    await page.waitForTimeout(1200);
    expect(
      (await doc()).filter((e) => e.ten.startsWith('core-trang-')),
      'đổi query: không chạy chuyển động chuyển trang',
    ).toEqual([]);
  });

  // eslint-disable-next-line no-empty-pattern -- Playwright đòi tham số đầu là mẫu destructuring, kể cả khi không dùng fixture nào
  test('tổng hợp: ô nào vượt cả ba lần chạy (luật quyết định 9 mục 4, bản 2026-11-26)', async ({}) => {
    const kq = docKetQua();
    const bang: Record<string, unknown>[] = [];
    const vuot: string[] = [];
    const chuaOnDinh: string[] = [];
    for (const o of O_DO) {
      const x = kq[o.id] as
        { lanChay: { bat: KetQuaDieuKien; nen: KetQuaDieuKien; phanDinh: PhanDinh }[] } | undefined;
      if (!x) continue;
      // Ba lần chạy gần nhất. Ít hơn ba lần thì chưa kết luận được: báo thiếu.
      const ba = x.lanChay.slice(-3);
      const soVuot = ba.filter((l) => l.phanDinh.ketLuan === 'vuot').length;
      const ketLuan =
        ba.length < 3
          ? `thieu-lan-chay (${ba.length}/3)`
          : soVuot === 3
            ? 'vuot'
            : soVuot > 0
              ? 'chua-on-dinh'
              : ba.every((l) => l.phanDinh.ketLuan === 'dat')
                ? 'dat'
                : 'chi-phi-o-man';
      if (ketLuan === 'vuot') vuot.push(o.id);
      if (ketLuan === 'chua-on-dinh') chuaOnDinh.push(o.id);
      bang.push({
        o: o.id,
        man: o.man,
        ketLuan,
        soLanVuot: `${soVuot}/${ba.length}`,
        tungLan: ba.map((l) => ({
          bat: { dat: l.bat.dat, ...l.bat.trungViCuaBaLan },
          nen: { dat: l.nen.dat, ...l.nen.trungViCuaBaLan },
          ...l.phanDinh,
        })),
      });
    }
    const tre = kq['o08-tre'] as { vuot: boolean } | undefined;
    if (tre?.vuot) vuot.push('o08-chuyen-trang-them');
    ghiKetQua('tong-hop', { oVuot: vuot, chuaOnDinh, bang });
    expect(
      vuot,
      `ô vượt cả ba lần chạy — giảm đúng chỗ đó theo thang ADR-0173 quyết định 9 mục 5: ${vuot.join(', ')}`,
    ).toEqual([]);
  });
});
