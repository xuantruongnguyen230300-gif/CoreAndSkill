#!/usr/bin/env node
// scripts/sinh-token.mjs — bộ sinh CSS token của Core (ADR-0144 quyết định 2). Node thuần, không gói npm nào.
//
// Đọc hai bảng máy đọc ở docs/Design/DESIGN.md §12 (khuôn ở §12.1), phát ba tệp dưới src/FE/src/styles/:
//   sinh-nguyen-thuy.css — tầng nguyên thuỷ: tệp DUY NHẤT trong src/ mang literal giá trị token;
//   sinh-ngu-nghia.css   — tầng ngữ nghĩa: sáng ở `:root`, tối ở `:root[data-core-color='dark']` và trong
//                          `@media (prefers-color-scheme: dark)` cho `:root[data-core-color='auto']`;
//   sinh-chuyen-dong.css — giảm chuyển động theo hệ điều hành (DESIGN.md §7, §12.1): giá trị theo loại token `--core-motion-*`.
// Tầng component KHÔNG do bộ sinh phát: mặc định nằm ở partial `_token.scss` của component (ADR-0138).
//
// Cách dùng (từ gốc repo):
//   node scripts/sinh-token.mjs            ghi ba tệp
//   node scripts/sinh-token.mjs --kiem     sinh vào bộ nhớ, so từng byte với tệp trên đĩa; khác là thoát 1
//   [--design <tệp>] [--ra <thư mục>]      đổi nguồn và thư mục đầu ra (dùng cho canary)
// Mã thoát: 0 = đã ghi / khớp · 1 = --kiem thấy khác · 2 = bảng sai khuôn hay không chạy được (dừng, không đoán).
// Tất định: cùng bảng cho cùng từng byte; xuống dòng LF.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const TEN = "scripts/sinh-token.mjs";
const DONG_DAU =
  "/* TỆP SINH — KHÔNG SỬA TAY · sinh bởi scripts/sinh-token.mjs từ docs/Design/DESIGN.md · sửa bảng §12 rồi chạy lại */";

// ------------------------------------------------------------------ tham số
const argv = process.argv.slice(2);
let kiem = false;
let duongDesign = "docs/Design/DESIGN.md";
let thuMucRa = "src/FE/src/styles";
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--kiem") kiem = true;
  else if (a === "--design" || a === "--ra") {
    const v = argv[++i];
    if (v === undefined) dung(`thiếu giá trị sau ${a}`);
    if (a === "--design") duongDesign = v;
    else thuMucRa = v;
  } else dung(`tham số lạ: ${a}`);
}

function dung(msg) {
  console.error(`${TEN}: DỪNG — ${msg}`);
  process.exit(2);
}

if (!existsSync(duongDesign))
  dung(`không thấy ${duongDesign} — chạy từ gốc repo`);
if (!existsSync(thuMucRa)) dung(`không thấy thư mục đầu ra ${thuMucRa}`);
const design = readFileSync(duongDesign, "utf8").replace(/\r\n?/g, "\n");

// ------------------------------------------------------------------ đọc bảng
// Một bảng nằm giữa đúng một cặp dấu mốc; dòng đầu tiêu đề, dòng hai phân cách, mỗi dòng sau một token.
// Dấu mốc chỉ tính khi nó đứng MỘT MÌNH trên một dòng (sau khi bỏ khoảng trắng hai đầu): cùng chuỗi đó trích trong
// backtick hay giữa văn xuôi — như bảng khuôn §12.1 — không phải dấu mốc.
const dongDesign = design.split("\n").map((d) => d.trim());
function docBang(tang, tieuDeMongDoi) {
  const moDau = `<!-- token:${tang}:bat-dau -->`;
  const ketThuc = `<!-- token:${tang}:ket-thuc -->`;
  const viTri = (moc) => dongDesign.flatMap((d, i) => (d === moc ? [i] : []));
  const mo = viTri(moDau);
  const dong_ = viTri(ketThuc);
  if (mo.length !== 1 || dong_.length !== 1)
    dung(
      `dấu mốc ${moDau} / ${ketThuc} (dòng riêng): cần đúng một cặp, thấy ${mo.length} / ${dong_.length}`,
    );
  if (dong_[0] < mo[0])
    dung(`dấu mốc kết thúc của ${tang} đứng trước dấu mốc bắt đầu`);
  const dong = dongDesign.slice(mo[0] + 1, dong_[0]).filter((d) => d !== "");
  for (const d of dong)
    if (!d.startsWith("|"))
      dung(`bảng ${tang}: dòng không phải hàng bảng giữa hai dấu mốc: ${d}`);
  if (dong.length < 2)
    dung(`bảng ${tang}: thiếu dòng tiêu đề hoặc dòng phân cách`);
  const tieuDe = tachO(dong[0]);
  if (tieuDe.join("|") !== tieuDeMongDoi.join("|"))
    dung(
      `bảng ${tang}: tiêu đề "${tieuDe.join(" | ")}", cần "${tieuDeMongDoi.join(" | ")}" — khuôn bảng đổi thì sửa bộ sinh`,
    );
  if (!tachO(dong[1]).every((o) => /^:?-{3,}:?$/.test(o)))
    dung(`bảng ${tang}: dòng hai không phải dòng phân cách`);
  const hang = dong.slice(2).map((d) => {
    const o = tachO(d);
    if (o.length !== tieuDeMongDoi.length)
      dung(
        `bảng ${tang}: hàng có ${o.length} ô, cần ${tieuDeMongDoi.length}: ${d}`,
      );
    return o;
  });
  if (hang.length === 0) dung(`bảng ${tang}: 0 hàng`);
  return hang;
}

// Tách ô theo `|`, không tách bên trong cặp backtick.
function tachO(dong) {
  const o = [];
  let cur = "";
  let trongMa = false;
  const noiDung = dong.replace(/^\|/, "").replace(/\|$/, "");
  for (const c of noiDung) {
    if (c === "`") trongMa = !trongMa;
    if (c === "|" && !trongMa) {
      o.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  o.push(cur.trim());
  return o;
}

// Ô mang đúng một đoạn mã trong backtick.
function ma(o, ngữCảnh) {
  const m = /^`([^`]+)`$/.exec(o);
  if (!m)
    dung(`${ngữCảnh}: ô "${o}" phải là đúng một giá trị trong dấu backtick`);
  return m[1];
}

const TEN_TOKEN = /^--core-[a-z0-9]+(?:-[a-z0-9]+)*$/;
function tenToken(o, ngữCảnh) {
  const t = ma(o, ngữCảnh);
  if (!TEN_TOKEN.test(t))
    dung(`${ngữCảnh}: tên "${t}" không đúng dạng --core-<nhóm>-…`);
  return t;
}

// ------------------------------------------------------------------ cú pháp giá trị nguyên thuỷ (§12.1)
const SO = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
const MAU_HEX = /^#[0-9a-f]{6}$/;
const KENH = String.raw`(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)`;
const ALPHA = String.raw`(?:0|1|0?\.\d+|1\.0+)`;
const MAU_RGBA = new RegExp(`^rgba\\(${KENH}, ${KENH}, ${KENH}, ${ALPHA}\\)$`);
const laMau = (v) => MAU_HEX.test(v) || MAU_RGBA.test(v) || v === "transparent";
const DO_DAI_PX = new RegExp(`^(?:0|${SO}px)$`);
// Bốn số cách nhau bằng dấu phẩy và một dấu cách; x1, x2 trong đoạn 0–1 (cùng khuôn ALPHA), y1, y2 không giới hạn.
const CUBIC_BEZIER = new RegExp(
  `^cubic-bezier\\((${ALPHA}), (${SO}), (${ALPHA}), (${SO})\\)$`,
);

// px chỉ cho viền, bóng, vòng focus, nét icon, bán kính tròn tối đa (§12.1, ngoại lệ cú pháp người dùng chốt).
// Vòng focus là `--core-border-width-3`; nét icon không đơn vị. Bán kính tròn tối đa là một tên, nên nêu tên.
const choPhepPx = (ten) =>
  ten.startsWith("--core-border-width-") || ten === "--core-radius-full";

function tachLop(v) {
  // Tách theo dấu phẩy ở tầng ngoài cùng (ngoài mọi ngoặc).
  const lop = [];
  let sau = 0;
  let cur = "";
  for (const c of v) {
    if (c === "(") sau++;
    if (c === ")") sau--;
    if (c === "," && sau === 0) {
      lop.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  lop.push(cur.trim());
  return lop;
}

function kiemNguyenThuy(ten, v) {
  const ngữCảnh = `nguyên thuỷ ${ten}`;
  if (ten.startsWith("--core-shadow-")) {
    const lop = tachLop(v);
    if (lop.length > 2) dung(`${ngữCảnh}: bóng ${lop.length} lớp, tối đa 2`);
    for (const l of lop) {
      const m = /^(.*) (rgba\([^)]*\)|#[0-9a-f]{6})$/.exec(l);
      if (!m || !laMau(m[2]))
        dung(`${ngữCảnh}: lớp bóng "${l}" phải là <2–4 độ dài> <màu>`);
      const doDai = m[1].split(" ");
      if (
        doDai.length < 2 ||
        doDai.length > 4 ||
        !doDai.every((d) => DO_DAI_PX.test(d))
      )
        dung(`${ngữCảnh}: lớp bóng "${l}" phải có 2–4 độ dài 0 hoặc <số>px`);
    }
    return;
  }
  if (ten.startsWith("--core-font-stack-")) {
    const phan = tachLop(v);
    if (
      !phan.every((p) => /^(?:[A-Za-z][A-Za-z0-9-]*|"[A-Za-z0-9 -]+")$/.test(p))
    )
      dung(
        `${ngữCảnh}: chồng chữ "${v}" — mỗi phần là một tên trần hoặc một tên trong nháy kép`,
      );
    return;
  }
  if (laMau(v)) return;
  if (new RegExp(`^${SO}rem$`).test(v)) return;
  if (new RegExp(`^${SO}px$`).test(v)) {
    if (!choPhepPx(ten))
      dung(
        `${ngữCảnh}: "${v}" — px chỉ cho viền, vòng focus, bán kính tròn tối đa (§12.1)`,
      );
    return;
  }
  if (/^\d+ms$/.test(v)) return;
  if (new RegExp(`^${SO}$`).test(v)) return;
  if (v === "ease" || v === "ease-in-out" || v === "linear") return;
  // `cubic-bezier(x1, y1, x2, y2)` (ADR-0173 quyết định 8, §12.1): chỉ cho nhóm `ease`; x trong đoạn 0–1, y tuỳ ý.
  if (CUBIC_BEZIER.test(v)) {
    if (!ten.startsWith("--core-ease-"))
      dung(`${ngữCảnh}: "${v}" — cubic-bezier chỉ cho nhóm --core-ease-*`);
    return;
  }
  // Giãn chữ đọc theo cỡ chữ: `em`, chỉ cho nhóm tracking (bảng §12.2 có `--core-tracking-tight`).
  if (ten.startsWith("--core-tracking-") && new RegExp(`^${SO}em$`).test(v))
    return;
  dung(`${ngữCảnh}: giá trị "${v}" ngoài cú pháp §12.1`);
}

// ------------------------------------------------------------------ dựng mô hình
const hangNT = docBang("nguyen-thuy", ["tên", "giá trị", "ghi chú"]);
const hangNN = docBang("ngu-nghia", ["tên", "sáng", "tối", "vai"]);

const nguyenThuy = new Map(); // tên -> literal
for (const [oTen, oGiaTri] of hangNT) {
  const ten = tenToken(oTen, "bảng nguyên thuỷ");
  if (nguyenThuy.has(ten)) dung(`tên trùng: ${ten}`);
  const v = ma(oGiaTri, `nguyên thuỷ ${ten}`);
  kiemNguyenThuy(ten, v);
  nguyenThuy.set(ten, v);
}

const TOI_KHONG = "—";
const canToi = (ten) =>
  ten.startsWith("--core-color-") ||
  ten.startsWith("--core-elevation-") ||
  ten === "--core-focus-ring-color";
const laTokenMau = (ten) =>
  ten.startsWith("--core-color-") || ten === "--core-focus-ring-color";

const nguNghia = new Map(); // tên -> { sang, toi } ; mỗi giá trị { kieu: 'nt'|'bd'|'mix', ... }
for (const [oTen, oSang, oToi] of hangNN) {
  const ten = tenToken(oTen, "bảng ngữ nghĩa");
  if (nguNghia.has(ten) || nguyenThuy.has(ten)) dung(`tên trùng: ${ten}`);
  const sang = docGiaTriNN(ten, ma(oSang, `ngữ nghĩa ${ten} (sáng)`));
  let toi = null;
  if (oToi === TOI_KHONG) {
    if (canToi(ten))
      dung(`ngữ nghĩa ${ten}: token màu, bóng, vòng focus phải có giá trị tối`);
  } else {
    if (!canToi(ten))
      dung(
        `ngữ nghĩa ${ten}: token không theo theme không được có giá trị tối (ô tối phải là —)`,
      );
    toi = docGiaTriNN(ten, ma(oToi, `ngữ nghĩa ${ten} (tối)`));
  }
  nguNghia.set(ten, { sang, toi });
}

// Dạng giá trị ngữ nghĩa: tên nguyên thuỷ; riêng token màu: bí danh (tên ngữ nghĩa) hoặc mix(<tên> N%, <nguyên thuỷ>).
function docGiaTriNN(ten, v) {
  const mix =
    /^mix\((--core-[a-z0-9-]+) (\d{1,3})%, (--core-[a-z0-9-]+)\)$/.exec(v);
  if (mix) {
    if (!laTokenMau(ten)) dung(`ngữ nghĩa ${ten}: mix() chỉ cho token màu`);
    const n = Number(mix[2]);
    if (n <= 0 || n >= 100)
      dung(`ngữ nghĩa ${ten}: tỉ lệ trộn ${n}% phải nằm giữa 0 và 100`);
    return { kieu: "mix", a: mix[1], n, b: mix[3] };
  }
  if (!TEN_TOKEN.test(v))
    dung(`ngữ nghĩa ${ten}: giá trị "${v}" ngoài cú pháp §12.1`);
  return { kieu: "ten", ten: v };
}

// Kiểm tham chiếu: tên phải có; bí danh chỉ cho token màu; vế hai của mix phải là nguyên thuỷ.
for (const [ten, { sang, toi }] of nguNghia) {
  for (const [giaTri, theme] of [
    [sang, "sáng"],
    [toi, "tối"],
  ]) {
    if (!giaTri) continue;
    const ngữCảnh = `ngữ nghĩa ${ten} (${theme})`;
    if (giaTri.kieu === "mix") {
      if (!nguyenThuy.has(giaTri.a) && !nguNghia.has(giaTri.a))
        dung(`${ngữCảnh}: mix trỏ tên không có ${giaTri.a}`);
      if (nguNghia.has(giaTri.a) && !laTokenMau(giaTri.a))
        dung(`${ngữCảnh}: mix trộn token không phải màu ${giaTri.a}`);
      if (!nguyenThuy.has(giaTri.b))
        dung(
          `${ngữCảnh}: vế hai của mix phải là tên nguyên thuỷ, thấy ${giaTri.b}`,
        );
    } else if (nguyenThuy.has(giaTri.ten)) {
      // tên nguyên thuỷ — hợp lệ với mọi token
    } else if (nguNghia.has(giaTri.ten)) {
      if (!laTokenMau(ten))
        dung(
          `${ngữCảnh}: bí danh sang token ngữ nghĩa chỉ cho token màu (${giaTri.ten})`,
        );
      if (!laTokenMau(giaTri.ten))
        dung(`${ngữCảnh}: bí danh trỏ token không phải màu ${giaTri.ten}`);
    } else dung(`${ngữCảnh}: trỏ tên không có ${giaTri.ten}`);
  }
}

// Bí danh quay vòng: dò trên đồ thị phụ thuộc ngữ nghĩa → ngữ nghĩa, riêng từng theme (khối tối chỉ ghi đè token có giá
// trị tối; token không có thì giữ giá trị sáng).
for (const theme of ["sang", "toi"]) {
  const phuThuoc = (ten) => {
    const t = nguNghia.get(ten);
    const g = theme === "toi" && t.toi ? t.toi : t.sang;
    const ref = g.kieu === "mix" ? g.a : g.ten;
    return nguNghia.has(ref) ? [ref] : [];
  };
  const trangThai = new Map(); // 1 = đang duyệt, 2 = xong
  const duyet = (ten, duong) => {
    if (trangThai.get(ten) === 2) return;
    if (trangThai.get(ten) === 1)
      dung(
        `bí danh quay vòng (${theme === "toi" ? "tối" : "sáng"}): ${[...duong, ten].join(" → ")}`,
      );
    trangThai.set(ten, 1);
    for (const p of phuThuoc(ten)) duyet(p, [...duong, ten]);
    trangThai.set(ten, 2);
  };
  for (const ten of nguNghia.keys()) duyet(ten, []);
}

// ------------------------------------------------------------------ phát CSS
const giaTriCss = (g) =>
  g.kieu === "mix"
    ? `color-mix(in srgb, var(${g.a}) ${g.n}%, var(${g.b}))`
    : `var(${g.ten})`;

function tepNguyenThuy() {
  const d = [
    DONG_DAU,
    "/* Tầng nguyên thuỷ (DESIGN.md §12.2): chỉ tầng ngữ nghĩa đọc các tên này. */",
    ":root {",
  ];
  for (const [ten, v] of nguyenThuy) d.push(`  ${ten}: ${v};`);
  d.push("}");
  return d.join("\n") + "\n";
}

function tepNguNghia() {
  const d = [
    DONG_DAU,
    "/* Tầng ngữ nghĩa (DESIGN.md §12.3; theme theo `data-core-color` trên <html>, DESIGN.md §8). */",
    ":root {",
    "  color-scheme: light;",
  ];
  for (const [ten, { sang }] of nguNghia)
    d.push(`  ${ten}: ${giaTriCss(sang)};`);
  d.push("}");
  const khoiToi = (thut) => {
    const k = [`${thut}  color-scheme: dark;`];
    for (const [ten, { toi }] of nguNghia)
      if (toi) k.push(`${thut}  ${ten}: ${giaTriCss(toi)};`);
    return k;
  };
  d.push("", ":root[data-core-color='dark'] {", ...khoiToi(""), "}");
  d.push(
    "",
    "@media (prefers-color-scheme: dark) {",
    "  :root[data-core-color='auto'] {",
    ...khoiToi("  "),
    "  }",
    "}",
  );
  return d.join("\n") + "\n";
}

// Giảm chuyển động (DESIGN.md §7, §12.1 *Chuyển động — loại theo tiền tố*; ADR-0173 quyết định 6, 8). Mỗi token
// `--core-motion-*` thuộc đúng một loại — anh em nhận ra bằng đuôi `-duration-reduced`, loại khác bằng chữ ngay sau
// `--core-motion-` — và mỗi loại có giá trị khi giảm chuyển động. Chỗ đọc giữ tên token; chỉ giá trị đổi theo chế độ.
//   anh em    (`<x>-duration-reduced`)  không phát: là giá trị của token thời lượng ghép
//   duration  → giá trị của anh em nếu có, không thì của `--core-motion-duration-instant` (chính nó không phát)
//   stagger   → giá trị của `--core-motion-duration-instant`
//   scale     → `--core-scale-100`
//   distance  → `--core-space-0`
//   ease      → `--core-motion-ease-standard` nếu đường cong nảy (`cubic-bezier` có y1 hay y2 ngoài 0–1), không thì không phát
//   delay     → không phát (chờ không phải chuyển động)
const BAC_TUC_THI = "--core-motion-duration-instant";
const DUONG_CONG_CHUAN = "--core-motion-ease-standard";
const TIEN_TO_MOTION = "--core-motion-";
const BAC_CHAM = /^--core-motion-([a-z0-9-]+)-duration-reduced$/;
// Loại theo tiền tố: nhóm nguyên thuỷ mà giá trị của loại phải trỏ tới.
const LOAI_MOTION = new Map([
  ["duration", "--core-duration-"],
  ["stagger", "--core-duration-"],
  ["scale", "--core-scale-"],
  ["distance", "--core-space-"],
  ["ease", "--core-ease-"],
  ["delay", "--core-duration-"],
]);
const DICH_SCALE = "--core-scale-100";
const DICH_DISTANCE = "--core-space-0";

// Đường cong nảy: `cubic-bezier` có y1 hay y2 ngoài đoạn 0–1. Đọc giá trị nguyên thuỷ mà token ngữ nghĩa trỏ tới.
function laDuongCongNay(giaTriNguyenThuy) {
  const m = CUBIC_BEZIER.exec(giaTriNguyenThuy);
  if (!m) return false;
  return [Number(m[2]), Number(m[4])].some((y) => y < 0 || y > 1);
}

function tepChuyenDong() {
  const tucThi = nguNghia.get(BAC_TUC_THI);
  if (!tucThi)
    dung(
      `bảng ngữ nghĩa thiếu ${BAC_TUC_THI} — khối giảm chuyển động không có đích`,
    );
  for (const dich of [DICH_SCALE, DICH_DISTANCE])
    if (!nguyenThuy.has(dich))
      dung(
        `bảng nguyên thuỷ thiếu ${dich} — khối giảm chuyển động không có đích`,
      );

  // Phân loại. Token ngữ nghĩa chuyển động chỉ khai một giá trị, là tên nguyên thuỷ (không theme, không bí danh).
  const theoLoai = new Map(); // tên loại (hay "anh-em") -> [token]
  const cham = new Map(); // bậc -> token chậm
  for (const [t, { sang }] of nguNghia) {
    if (!t.startsWith(TIEN_TO_MOTION)) continue;
    const phan = t.slice(TIEN_TO_MOTION.length);
    const anhEm = BAC_CHAM.exec(t);
    const loai = anhEm
      ? "anh-em"
      : [...LOAI_MOTION.keys()].find((k) => phan.startsWith(`${k}-`));
    if (!loai)
      dung(
        `${t}: token --core-motion-* không thuộc loại nào (duration, stagger, scale, distance, ease, delay, anh em -duration-reduced)`,
      );
    const nhom = anhEm ? "--core-duration-" : LOAI_MOTION.get(loai);
    if (
      sang.kieu !== "ten" ||
      !nguyenThuy.has(sang.ten) ||
      !sang.ten.startsWith(nhom)
    )
      dung(
        `${t}: loại ${loai} phải trỏ một nguyên thuỷ ${nhom}*, thấy "${sang.kieu === "ten" ? sang.ten : "mix()"}"`,
      );
    if (!theoLoai.has(loai)) theoLoai.set(loai, []);
    theoLoai.get(loai).push(t);
    if (anhEm) {
      // Token chậm phải ghép được với một bậc thời lượng có thật.
      const bac = `${TIEN_TO_MOTION}duration-${anhEm[1]}`;
      if (!nguNghia.has(bac) || bac === BAC_TUC_THI)
        dung(`${t}: không có bậc ${bac} để làm chậm khi giảm chuyển động`);
      cham.set(bac, t);
    }
  }
  const thoiLuong = (theoLoai.get("duration") ?? []).filter(
    (t) => t !== BAC_TUC_THI,
  );
  if (thoiLuong.length === 0)
    dung("bảng ngữ nghĩa không có bậc --core-motion-duration-* nào để giảm");

  // Đích của đường cong nảy phải có và không tự nảy.
  const chuan = nguNghia.get(DUONG_CONG_CHUAN);
  const coNay = (theoLoai.get("ease") ?? []).filter((t) =>
    laDuongCongNay(nguyenThuy.get(nguNghia.get(t).sang.ten)),
  );
  if (coNay.length > 0) {
    if (!chuan)
      dung(
        `bảng ngữ nghĩa thiếu ${DUONG_CONG_CHUAN} — đường cong nảy không có đích khi giảm chuyển động`,
      );
    if (laDuongCongNay(nguyenThuy.get(chuan.sang.ten)))
      dung(`${DUONG_CONG_CHUAN} là đường cong nảy — không thể làm đích`);
  }

  const dong = [];
  for (const t of thoiLuong) {
    const dich = cham.has(t) ? nguNghia.get(cham.get(t)).sang : tucThi.sang;
    dong.push(`    ${t}: ${giaTriCss(dich)};`);
  }
  for (const t of theoLoai.get("stagger") ?? [])
    dong.push(`    ${t}: ${giaTriCss(tucThi.sang)};`);
  for (const t of theoLoai.get("scale") ?? [])
    dong.push(`    ${t}: var(${DICH_SCALE});`);
  for (const t of theoLoai.get("distance") ?? [])
    dong.push(`    ${t}: var(${DICH_DISTANCE});`);
  for (const t of coNay) dong.push(`    ${t}: var(${DUONG_CONG_CHUAN});`);

  const d = [
    DONG_DAU,
    "/* Giảm chuyển động theo hệ điều hành (DESIGN.md §7, §12.1; ADR-0173 quyết định 6): thời lượng về 0, riêng bậc có token",
    "   `-duration-reduced` về đó (mờ 100 ms; chỉ báo bận chậm lại); bước lần lượt về 0, độ phóng về 1, khoảng trượt về 0,",
    "   đường cong nảy về đường cong chuẩn. Khối toàn cục ở styles.scss (luật F63) đưa chuyển động CSS khác về gần 0. */",
    "@media (prefers-reduced-motion: reduce) {",
    "  :root {",
  ];
  d.push(...dong, "  }", "}");
  return d.join("\n") + "\n";
}

const dauRa = [
  ["sinh-nguyen-thuy.css", tepNguyenThuy()],
  ["sinh-ngu-nghia.css", tepNguNghia()],
  ["sinh-chuyen-dong.css", tepChuyenDong()],
];

// ------------------------------------------------------------------ ghi hoặc kiểm
if (kiem) {
  let khac = 0;
  for (const [ten, noiDung] of dauRa) {
    const p = join(thuMucRa, ten);
    if (!existsSync(p)) {
      console.log(`THIẾU ${p}`);
      khac++;
      continue;
    }
    // Chỉ bỏ CR của bản làm việc trên Windows (core.autocrlf): khác xuống dòng không phải khác nội dung.
    const tren = readFileSync(p, "utf8").replace(/\r\n/g, "\n");
    if (tren !== noiDung) {
      const a = tren.split("\n");
      const b = noiDung.split("\n");
      let i = 0;
      while (i < Math.max(a.length, b.length) && a[i] === b[i]) i++;
      console.log(
        `KHÁC  ${p} — dòng ${i + 1}: trên đĩa "${a[i] ?? "(hết tệp)"}", bảng sinh ra "${b[i] ?? "(hết tệp)"}"`,
      );
      khac++;
    }
  }
  const tong = `${nguyenThuy.size} nguyên thuỷ, ${nguNghia.size} ngữ nghĩa`;
  if (khac > 0) {
    console.log(
      `${TEN} --kiem: ${khac} tệp lệch bảng (${tong}) — sửa bảng ở DESIGN.md rồi chạy lại bộ sinh, không sửa tay CSS`,
    );
    process.exit(1);
  }
  console.log(`${TEN} --kiem: ${dauRa.length} tệp khớp bảng (${tong})`);
} else {
  for (const [ten, noiDung] of dauRa)
    writeFileSync(join(thuMucRa, ten), noiDung, "utf8");
  console.log(
    `${TEN}: đã ghi ${dauRa.length} tệp vào ${thuMucRa} (${nguyenThuy.size} nguyên thuỷ, ${nguNghia.size} ngữ nghĩa)`,
  );
}
