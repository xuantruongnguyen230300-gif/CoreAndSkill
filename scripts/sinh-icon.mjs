#!/usr/bin/env node
// scripts/sinh-icon.mjs — bộ sinh dữ liệu icon của Core (ADR-0144 quyết định 6, 8; docs/Design/Icons.md §1, §5.2).
// Node thuần, không gói npm nào. Gói `lucide` là dữ liệu KHÔNG TIN CẬY: bộ sinh chỉ ĐỌC tệp văn bản của nó, không
// `import`, không chạy mã trong gói.
//
// Đọc bảng §5.2 của Icons.md (cột Tên ổn định · Lucide · Khớp · Ghi chú) và các tệp icon của Lucide, phát một tệp:
//   src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts — kiểu `CoreIconName` (khoá = tên ổn định) và bảng
//   `CORE_ICONS` (mỗi mục: tên tệp Lucide nguồn + các đường vẽ). Ánh xạ tên → Lucide là MỘT CỘT của chính bảng.
// Mỗi phần tử SVG của Lucide (path, circle, rect, line, polyline, polygon, ellipse) thành một đường `d` tuyệt đối
// khép kín — icon là nét nên hình không đổi; component vẽ mỗi `d` bằng một `<path>`, không `innerHTML`.
//
// Dấu mốc: bảng §5.2 nằm giữa cặp `<!-- icon:anh-xa:bat-dau -->` … `<!-- icon:anh-xa:ket-thuc -->`, mỗi dấu đứng một
// dòng riêng (như `<!-- token:… -->` của sinh-token.mjs); thiếu, trùng hay dòng tiêu đề bảng đổi thì dừng (mã 2),
// không đoán. Hàng khớp `✗` (chưa có tương đương) bị bỏ khỏi tập và in ra, không tự chọn thay.
//
// Cách dùng (từ gốc repo):
//   node scripts/sinh-icon.mjs --lucide <thư-mục-icon>   ghi tệp; <thư-mục-icon> là `package/dist/esm/icons` của gói lucide
//   node scripts/sinh-icon.mjs --kiem --lucide <thư-mục> sinh vào bộ nhớ, so từng byte với tệp trên đĩa
//   node scripts/sinh-icon.mjs --kiem                    không có --lucide: chỉ so TÊN (tên ổn định + tên Lucide) giữa
//                                                        bảng §5.2 và tệp trên đĩa; không so đường vẽ
//   [--icons-md <tệp>] [--ra <tệp>]                      đổi nguồn bảng và tệp đầu ra (dùng cho canary)
// Mã thoát: 0 = đã ghi / khớp · 1 = --kiem thấy khác · 2 = bảng sai khuôn, thiếu tệp Lucide hay không chạy được
// (dừng, không đoán). Tất định: cùng đầu vào cho cùng từng byte; xuống dòng LF.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const TEN = 'scripts/sinh-icon.mjs';

// ------------------------------------------------------------------ tham số
const argv = process.argv.slice(2);
let kiem = false;
let thuMucLucide = null;
let duongIconsMd = 'docs/Design/Icons.md';
let duongRa = 'src/FE/src/app/shared/components/icon/sinh-du-lieu-icon.ts';
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--kiem') kiem = true;
  else if (a === '--lucide' || a === '--icons-md' || a === '--ra') {
    const v = argv[++i];
    if (v === undefined) dung(`thiếu giá trị sau ${a}`);
    if (a === '--lucide') thuMucLucide = v;
    else if (a === '--icons-md') duongIconsMd = v;
    else duongRa = v;
  } else dung(`tham số lạ: ${a}`);
}

function dung(msg) {
  console.error(`${TEN}: DỪNG — ${msg}`);
  process.exit(2);
}

if (!existsSync(duongIconsMd)) dung(`không thấy ${duongIconsMd} — chạy từ gốc repo`);
if (!kiem && thuMucLucide === null) dung('thiếu --lucide <thư mục icon của gói lucide> (package/dist/esm/icons)');
if (thuMucLucide !== null && !existsSync(thuMucLucide)) dung(`không thấy thư mục Lucide ${thuMucLucide}`);

// ------------------------------------------------------------------ đọc bảng §5.2
// Bảng nằm giữa đúng một cặp dấu mốc `<!-- icon:anh-xa:bat-dau -->` … `<!-- icon:anh-xa:ket-thuc -->`. Dấu mốc chỉ tính
// khi nó đứng MỘT MÌNH trên một dòng (sau khi bỏ khoảng trắng hai đầu): cùng chuỗi đó trích trong backtick hay giữa
// văn xuôi không phải dấu mốc — như sinh-token.mjs.
const MO_DAU = '<!-- icon:anh-xa:bat-dau -->';
const MO_CUOI = '<!-- icon:anh-xa:ket-thuc -->';
const TIEU_DE_BANG = ['Tên ổn định', 'Lucide', 'Khớp', 'Ghi chú'];

function tachO(dong) {
  return dong
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((o) => o.trim());
}

const md = readFileSync(duongIconsMd, 'utf8').replace(/\r\n?/g, '\n').split('\n');
const dongMd = md.map((d) => d.trim());
const viTriMo = dongMd.flatMap((d, i) => (d === MO_DAU ? [i] : []));
const viTriDong = dongMd.flatMap((d, i) => (d === MO_CUOI ? [i] : []));
if (viTriMo.length !== 1 || viTriDong.length !== 1)
  dung(`dấu mốc ${MO_DAU} / ${MO_CUOI} (dòng riêng): cần đúng một cặp, thấy ${viTriMo.length} / ${viTriDong.length}`);
if (viTriDong[0] < viTriMo[0]) dung('dấu mốc kết thúc của bảng §5.2 đứng trước dấu mốc bắt đầu');
const dongBang = md.slice(viTriMo[0] + 1, viTriDong[0]).filter((d) => d.trim() !== '');
for (const d of dongBang) if (!d.trim().startsWith('|')) dung(`bảng §5.2: dòng không phải hàng bảng giữa hai dấu mốc: ${d}`);
if (dongBang.length < 2) dung('bảng §5.2: thiếu dòng tiêu đề hoặc dòng phân cách');
if (tachO(dongBang[0]).join('|') !== TIEU_DE_BANG.join('|'))
  dung(`tiêu đề bảng §5.2 "${tachO(dongBang[0]).join(' | ')}", cần "${TIEU_DE_BANG.join(' | ')}" — khuôn bảng đổi thì sửa bộ sinh`);
if (!tachO(dongBang[1]).every((o) => /^:?-{3,}:?$/.test(o))) dung('dòng hai của bảng §5.2 không phải dòng phân cách');

const hangBang = [];
for (const d of dongBang.slice(2)) {
  const o = tachO(d);
  if (o.length !== TIEU_DE_BANG.length) dung(`bảng §5.2: hàng có ${o.length} ô, cần ${TIEU_DE_BANG.length}: ${d}`);
  hangBang.push(o);
}
if (hangBang.length === 0) dung('bảng §5.2: 0 hàng');

const muc = new Map(); // tên ổn định -> tên tệp Lucide
const thieu = []; // hàng ✗
for (const [oTen, oLucide, oKhop] of hangBang) {
  const ten = /^`([a-z0-9]+(?:-[a-z0-9]+)*)`$/.exec(oTen)?.[1];
  if (!ten) dung(`bảng §5.2: ô tên không phải \`tên-ổn-định\`: ${oTen}`);
  if (muc.has(ten) || thieu.includes(ten)) dung(`bảng §5.2: trùng tên ổn định ${ten}`);
  if (oKho(oKhop)) {
    thieu.push(ten);
    continue;
  }
  const lucide = /^`([a-z0-9]+(?:-[a-z0-9]+)*)`$/.exec(oLucide)?.[1];
  if (!lucide) dung(`bảng §5.2: hàng ${ten} không phải ✗ nhưng ô Lucide không phải \`tên-tệp\`: ${oLucide}`);
  muc.set(ten, lucide);
}
function oKho(oKhop) {
  return oKhop.includes('✗');
}
const cacTen = [...muc.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
if (cacTen.length === 0) dung('bảng §5.2: 0 hàng dùng được');

// ------------------------------------------------------------------ chế độ chỉ so tên
const DONG_DAU_MAU = '// TỆP SINH — KHÔNG SỬA TAY · sinh bởi scripts/sinh-icon.mjs từ docs/Design/Icons.md + Lucide ';

if (kiem && thuMucLucide === null) {
  if (!existsSync(duongRa)) dung(`không thấy ${duongRa}`);
  const tep = readFileSync(duongRa, 'utf8').replace(/\r\n?/g, '\n');
  const loi = [];
  if (!tep.startsWith(DONG_DAU_MAU)) loi.push('dòng đầu không phải dòng TỆP SINH');
  const trongTep = new Map();
  for (const m of tep.matchAll(/^ {2}(?:'([a-z0-9-]+)'|([a-z0-9]+)): \{\n {4}lucide: '([a-z0-9-]+)',/gm)) {
    trongTep.set(m[1] ?? m[2], m[3]);
  }
  for (const t of cacTen) if (!trongTep.has(t)) loi.push(`tệp thiếu tên ${t}`);
  for (const [t, l] of trongTep) {
    if (!muc.has(t)) loi.push(`tệp thừa tên ${t} (bảng §5.2 không có)`);
    else if (muc.get(t) !== l) loi.push(`${t}: tệp ghi Lucide ${l}, bảng ghi ${muc.get(t)}`);
  }
  if (loi.length > 0) {
    const hien = loi.length > 20 ? [...loi.slice(0, 20), `… và ${loi.length - 20} chỗ nữa`] : loi;
    console.error(`${TEN}: --kiem (chỉ tên) — LỆCH:\n  ${hien.join('\n  ')}\n  chạy lại: node ${TEN} --lucide <thư mục>`);
    process.exit(1);
  }
  console.log(`${TEN}: --kiem (chỉ tên) khớp ${trongTep.size} tên; chưa so đường vẽ (không có --lucide)`);
  process.exit(0);
}

// ------------------------------------------------------------------ đọc tệp Lucide (văn bản, không chạy)
const cacTepCo = new Set(readdirSync(thuMucLucide).filter((t) => t.endsWith('.mjs')).map((t) => t.slice(0, -4)));
const cacLucide = [...new Set(muc.values())].sort();
const khongThay = cacLucide.filter((l) => !cacTepCo.has(l));
if (khongThay.length > 0)
  dung(`thiếu tệp Lucide (bí danh không có tệp riêng? Icons.md §1): ${khongThay.join(', ')}`);

const phienBan = new Set();

// Tệp icon là một literal JS thuần: `const X = [ ["path", { d: "…" }], … ];`. Đổi khoá trần thành khoá có nháy
// (chuỗi giữ nguyên) rồi `JSON.parse` — gặp thứ lạ thì JSON.parse ném lỗi và bộ sinh dừng.
function docIcon(lucide) {
  const goc = readFileSync(join(thuMucLucide, `${lucide}.mjs`), 'utf8').replace(/\r\n?/g, '\n');
  const giayPhep = /@license lucide v([0-9]+\.[0-9]+\.[0-9]+) - ISC\b/.exec(goc);
  if (!giayPhep) dung(`${lucide}.mjs: không thấy dòng @license lucide v<phiên bản> - ISC`);
  phienBan.add(giayPhep[1]);
  const m = /\nconst [A-Za-z0-9_$]+ = (\[[\s\S]*?\]);\n/.exec(goc);
  if (!m) dung(`${lucide}.mjs: không thấy literal \`const X = [...];\``);
  const json = m[1].replace(/"(?:[^"\\]|\\.)*"|([A-Za-z_][\w-]*)(?=\s*:)/g, (t, khoa) => (khoa ? `"${khoa}"` : t));
  let cay;
  try {
    cay = JSON.parse(json);
  } catch (e) {
    dung(`${lucide}.mjs: không đọc được literal (${e.message})`);
  }
  if (!Array.isArray(cay) || cay.length === 0) dung(`${lucide}.mjs: không có phần tử nào`);
  return cay.map((pt) => {
    if (!Array.isArray(pt) || pt.length !== 2 || typeof pt[0] !== 'string' || typeof pt[1] !== 'object')
      dung(`${lucide}.mjs: phần tử sai khuôn [tên, thuộc tính]`);
    return { d: phanTuThanhDuong(lucide, pt[0], pt[1]), dac: pt[1].fill === 'currentColor' };
  });
}

// ------------------------------------------------------------------ phần tử SVG -> đường d tuyệt đối
function so(x) {
  return String(+Number(x).toFixed(4));
}
function lay(lucide, ten, a, khoa, macDinh) {
  const v = a[khoa] ?? macDinh;
  if (v === undefined || !Number.isFinite(Number(v))) dung(`${lucide}.mjs: <${ten}> thiếu/sai thuộc tính số ${khoa}`);
  return Number(v);
}
function phanTuThanhDuong(lucide, ten, a) {
  const cho = {
    path: ['d'],
    circle: ['cx', 'cy', 'r'],
    ellipse: ['cx', 'cy', 'rx', 'ry'],
    rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
    line: ['x1', 'y1', 'x2', 'y2'],
    polyline: ['points'],
    polygon: ['points'],
  }[ten];
  if (!cho) dung(`${lucide}.mjs: phần tử <${ten}> chưa hỗ trợ`);
  for (const k of Object.keys(a))
    if (k !== 'key' && k !== 'fill' && !cho.includes(k)) dung(`${lucide}.mjs: <${ten}> có thuộc tính lạ ${k}`);
  if (a.fill !== undefined && a.fill !== 'currentColor') dung(`${lucide}.mjs: <${ten}> fill="${a.fill}" chưa hỗ trợ`);
  const L = (k, md_) => lay(lucide, ten, a, k, md_);
  switch (ten) {
    case 'path':
      if (typeof a.d !== 'string' || a.d === '') dung(`${lucide}.mjs: <path> thiếu d`);
      return a.d;
    case 'circle': {
      const [cx, cy, r] = [L('cx'), L('cy'), L('r')];
      return `M${so(cx - r)} ${so(cy)}a${so(r)} ${so(r)} 0 1 0 ${so(2 * r)} 0a${so(r)} ${so(r)} 0 1 0 ${so(-2 * r)} 0z`;
    }
    case 'ellipse': {
      const [cx, cy, rx, ry] = [L('cx'), L('cy'), L('rx'), L('ry')];
      return `M${so(cx - rx)} ${so(cy)}a${so(rx)} ${so(ry)} 0 1 0 ${so(2 * rx)} 0a${so(rx)} ${so(ry)} 0 1 0 ${so(-2 * rx)} 0z`;
    }
    case 'rect': {
      const [x, y, w, h] = [L('x', 0), L('y', 0), L('width'), L('height')];
      let rx = a.rx === undefined && a.ry === undefined ? 0 : L('rx', a.ry);
      let ry = a.rx === undefined && a.ry === undefined ? 0 : L('ry', a.rx);
      rx = Math.min(rx, w / 2);
      ry = Math.min(ry, h / 2);
      if (rx === 0 || ry === 0) return `M${so(x)} ${so(y)}h${so(w)}v${so(h)}h${so(-w)}z`;
      return (
        `M${so(x + rx)} ${so(y)}h${so(w - 2 * rx)}a${so(rx)} ${so(ry)} 0 0 1 ${so(rx)} ${so(ry)}` +
        `v${so(h - 2 * ry)}a${so(rx)} ${so(ry)} 0 0 1 ${so(-rx)} ${so(ry)}` +
        `h${so(-(w - 2 * rx))}a${so(rx)} ${so(ry)} 0 0 1 ${so(-rx)} ${so(-ry)}` +
        `v${so(-(h - 2 * ry))}a${so(rx)} ${so(ry)} 0 0 1 ${so(rx)} ${so(-ry)}z`
      );
    }
    case 'line':
      return `M${so(L('x1'))} ${so(L('y1'))}L${so(L('x2'))} ${so(L('y2'))}`;
    default: {
      // polyline | polygon
      const diem = String(a.points ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (diem.length < 4 || diem.length % 2 !== 0 || diem.some((n) => !Number.isFinite(n)))
        dung(`${lucide}.mjs: <${ten}> points sai`);
      let d = `M${so(diem[0])} ${so(diem[1])}`;
      for (let i = 2; i < diem.length; i += 2) d += `L${so(diem[i])} ${so(diem[i + 1])}`;
      return ten === 'polygon' ? `${d}z` : d;
    }
  }
}

const theoLucide = new Map(cacLucide.map((l) => [l, docIcon(l)]));
if (phienBan.size !== 1) dung(`các tệp Lucide mang nhiều phiên bản: ${[...phienBan].join(', ')}`);
const [bang] = [...phienBan];

// ------------------------------------------------------------------ phát tệp
const q = (s) => `'${s}'`;
const khoaTs = (t) => (/^[a-z0-9]+$/.test(t) && !/^[0-9]/.test(t) ? t : q(t));

const dong = [
  `${DONG_DAU_MAU}${bang}`,
  '// Lucide (ISC; icon dẫn xuất Feather: MIT) — giấy phép: src/FE/public/giay-phep/lucide.txt. Khoá = tên ổn định (Icons.md §5.2);',
  '// `lucide` = tên tệp của gói nguồn. Thêm tên: Icons.md §6 — sửa bảng §5.2 rồi chạy lại bộ sinh.',
  '',
  '/**',
  ' * Một icon: tên tệp Lucide nguồn và các đường vẽ (thuộc tính `d`, tuyệt đối) trong `viewBox` 24. `paths` vẽ bằng nét;',
  ' * `fills` (chỉ vài icon có chấm đặc) vẽ tô `currentColor`, như thuộc tính `fill` của chính tệp Lucide.',
  ' */',
  'export interface CoreIconData {',
  '  readonly lucide: string;',
  '  readonly paths: readonly string[];',
  '  readonly fills?: readonly string[];',
  '}',
  '',
  '/** Tên icon ổn định của Core — kiểu hợp các khoá của CORE_ICONS. */',
  'export type CoreIconName =',
  ...cacTen.map((t, i) => `  | ${q(t)}${i === cacTen.length - 1 ? ';' : ''}`),
  '',
  'export const CORE_ICONS: Readonly<Record<CoreIconName, CoreIconData>> = {',
  ...cacTen.flatMap((t) => [
    `  ${khoaTs(t)}: {`,
    `    lucide: ${q(muc.get(t))},`,
    '    paths: [',
    ...theoLucide.get(muc.get(t)).filter((p) => !p.dac).map((p) => `      ${q(p.d)},`),
    '    ],',
    ...(theoLucide.get(muc.get(t)).some((p) => p.dac)
      ? ['    fills: [', ...theoLucide.get(muc.get(t)).filter((p) => p.dac).map((p) => `      ${q(p.d)},`), '    ],']
      : []),
    '  },',
  ]),
  '};',
  '',
];
const vanBan = dong.join('\n');

if (kiem) {
  const tren = existsSync(duongRa) ? readFileSync(duongRa, 'utf8') : null;
  if (tren !== vanBan) {
    console.error(`${TEN}: --kiem — ${duongRa} KHÁC bản sinh từ bảng §5.2 + Lucide ${bang}. Chạy lại: node ${TEN} --lucide ${thuMucLucide}`);
    process.exit(1);
  }
  console.log(`${TEN}: --kiem khớp từng byte — ${cacTen.length} tên, Lucide ${bang}`);
} else {
  writeFileSync(duongRa, vanBan);
  console.log(`${TEN}: đã ghi ${duongRa} — ${cacTen.length} tên, ${cacLucide.length} hình Lucide ${bang}`);
}
if (thieu.length > 0) console.log(`${TEN}: bỏ ${thieu.length} hàng ✗ (chưa có tương đương, chờ chốt): ${thieu.join(', ')}`);
