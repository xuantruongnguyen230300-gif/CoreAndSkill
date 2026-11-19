#!/usr/bin/env node
// Bộ dò giá trị viết cứng của luật F71 (docs/RULES-FE.md) — màu literal và `px` khác 0, 1.
// Luật, phạm vi, vì sao: docs/adr/0132 quyết định 8. Bảng miễn trừ theo tệp: docs/wiki-core/fe/trien-khai/05-gate.md §8.4.
// Đường dẫn tệp này nằm trong khối core-paths của docs/kien-truc-core-module.md: nới một mẫu dò là tắt một luật Core.
//
// Cách dùng (thường do section F71 của scripts/fe-gate.sh gọi, bảng miễn trừ do section đó đọc):
//   node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE [--mien-mau <đường dẫn>]... [--mien-px <đường dẫn>]...
//   node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE --chi backdrop-filter     (section F79; xem dưới)
//
//   --goc        thư mục FE gốc; đọc <goc>/src
//   --mien-mau   tệp được miễn màu literal; đường dẫn tính từ --goc, `*` khớp trong một tên tệp, không vượt `/`
//   --mien-px    tệp được miễn `px`; cùng quy ước
//   --chi backdrop-filter   chỉ chạy phép dò F79 (ADR-0146 quyết định 7: Core FE không dùng `backdrop-filter` ở bất kỳ đâu) trên
//                cùng phạm vi tệp, cùng phép bỏ chú thích; KHÔNG dò màu, px. Mọi khai báo đều tính — kể cả `backdrop-filter: none`,
//                `-webkit-backdrop-filter`, `el.style.backdropFilter = …`, `setProperty('backdrop-filter', …)`. Không có miễn trừ nào.
//                Lời nhắc tên thuộc tính trong chú thích hay chuỗi không phải khai báo thì không tính.
//
// Phạm vi: mọi *.scss, *.css dưới <goc>/src (kể cả styles/); chuỗi style trong *.ts, *.html dưới <goc>/src/app; trừ *.spec.ts.
// Không có lối miễn từng dòng: miễn trừ chỉ theo tệp, ở bảng chủ.
//
// Thoát 0 = sạch · 1 = có vi phạm · 2 = không chạy được (thiếu thư mục, tham số sai, không tệp nào để quét).

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
let goc = null;
let chiBackdrop = false;
const mienMau = [];
const mienPx = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--goc' || a === '--mien-mau' || a === '--mien-px') {
    const v = argv[++i];
    if (v === undefined) die(`thiếu giá trị sau ${a}`);
    if (a === '--goc') goc = v;
    else (a === '--mien-mau' ? mienMau : mienPx).push(v);
  } else if (a === '--chi') {
    const v = argv[++i];
    if (v !== 'backdrop-filter') die(`--chi chỉ nhận backdrop-filter (nhận: ${v})`);
    chiBackdrop = true;
  } else {
    die(`tham số lạ: ${a}`);
  }
}
function die(msg) {
  console.error(`fe-do-gia-tri-viet-cung: ${msg}`);
  process.exit(2);
}
if (!goc) die('thiếu --goc');
const dirSrc = path.join(goc, 'src');
const dirApp = path.join(dirSrc, 'app');
if (!fs.existsSync(dirSrc) || !fs.statSync(dirSrc).isDirectory()) die(`không thấy thư mục ${dirSrc}`);

const norm = (p) => p.split(path.sep).join('/');
const gocNorm = norm(path.normalize(goc)).replace(/\/$/, '');
const rel = (file) => norm(file).slice(gocNorm.length + 1);

// `*` khớp trong một tên tệp. Mọi ký tự khác khớp nguyên văn.
function mauDuongDan(p) {
  const re = p.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*');
  return new RegExp(`^${re}$`);
}
const reMienMau = mienMau.map(mauDuongDan);
const reMienPx = mienPx.map(mauDuongDan);
const duocMien = (res, relPath) => res.some((re) => re.test(relPath));

// Hàm màu CSS. `color(` cho không gian màu tuỳ chọn; lookbehind loại `background-color(`, `mixin-color(`, `color.adjust(`.
const COLOR_FN = /(?<![\w.-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const HEX_ANY = /(?<![\w&#-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
// Trong TS/HTML, hex chỉ tính là màu khi là cả một chuỗi có nháy, hoặc đứng sau `thuộc-tính:`.
const HEX_IN_CODE = /(['"`])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\1|:\s*#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
// Số px có thể mang dấu âm (`-12px`); không khớp khi dính sau chữ, số, dấu chấm hay `chữ-` (tên như `--gap-12px`).
const PX = /(?<![\w.]|\w-)(-?\d*\.?\d+)px\b/g;
// Miễn trừ theo CÚ PHÁP (fe-ui-conventions.md §3.2): rgb(var(--x) / a) — gỡ khỏi dòng TRƯỚC khi hỏi lại phần còn lại,
// để một dòng có cả dạng được tha lẫn literal trần vẫn đỏ. Phần alpha cho phép hai tầng ngoặc lồng (calc(var(--x) * 2)).
const DANG_DUOC_THA = /rgba?\(\s*var\(--[A-Za-z0-9_-]+\)\s*\/(?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g;

function lietKe(thuMuc, ketThuc) {
  const out = [];
  if (!fs.existsSync(thuMuc)) return out;
  const duyet = (p) => {
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      for (const name of fs.readdirSync(p)) duyet(path.join(p, name));
    } else if (ketThuc(p)) {
      out.push(p);
    }
  };
  duyet(thuMuc);
  return out;
}

const laSpec = (p) => /\.spec\.ts$/.test(p);
const tepStyle = lietKe(dirSrc, (p) => /\.(s?css)$/.test(p));
const tepMa = lietKe(dirApp, (p) => /\.(ts|html)$/.test(p) && !laSpec(p));
const tepQuet = [...tepStyle, ...tepMa];
if (tepQuet.length === 0) die(`không có tệp nào để quét dưới ${dirSrc}`);

// Bỏ chú thích khỏi một dòng; `state.inBlock` giữ trạng thái khối nhiều dòng. HTML: <!-- -->; còn lại: /* */ và // .
function boChuThich(line, state, ext) {
  const html = ext === '.html';
  const [mo, dong] = html ? ['<!--', '-->'] : ['/*', '*/'];
  let s = line;
  let out = '';
  while (s.length) {
    if (state.inBlock) {
      const end = s.indexOf(dong);
      if (end < 0) return out;
      state.inBlock = false;
      s = s.slice(end + dong.length);
      continue;
    }
    const start = s.indexOf(mo);
    const lineC = ext === '.scss' || ext === '.ts' ? s.search(/(?<![:'"])\/\//) : -1;
    if (lineC >= 0 && (start < 0 || lineC < start)) return out + s.slice(0, lineC);
    if (start < 0) return out + s;
    out += s.slice(0, start);
    state.inBlock = true;
    s = s.slice(start + mo.length);
  }
  return out;
}

// F79 — khai báo `backdrop-filter`. Style: tên thuộc tính CSS theo sau là dấu hai chấm. Mã: dạng CSS trong chuỗi style, dạng camelCase
// được gán (`= `, không `==`/`===`) hay đứng làm khoá (`:`), và tên thuộc tính làm đối số đầu của setProperty.
const BACKDROP_CSS = /(?<![\w-])(?:-webkit-)?backdrop-filter\s*:/i;
const BACKDROP_CAMEL = /(?<![\w$])(?:webkit)?backdropFilter\s*(?:=(?!=)|:)/i;
const BACKDROP_SETPROP = /setProperty\(\s*['"`]-?(?:webkit-)?backdrop-filter['"`]/i;

const loi = [];
const them = (file, dong, cot, loai, msg) => loi.push({ file: rel(file), dong, cot, loai, msg });

for (const file of tepQuet) {
  const ext = path.extname(file);
  const isStyle = ext === '.css' || ext === '.scss';
  if (chiBackdrop) {
    const state = { inBlock: false };
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((raw, i) => {
      const code = boChuThich(raw, state, ext);
      if (!code.trim()) return;
      const re = isStyle ? [BACKDROP_CSS] : [BACKDROP_CSS, BACKDROP_CAMEL, BACKDROP_SETPROP];
      for (const r of re) {
        const m = code.match(r);
        if (m) {
          them(file, i + 1, m.index + 1, 'backdrop-filter', 'backdrop-filter — Core FE cấm ở bất kỳ đâu (ADR-0146 quyết định 7)');
          break;
        }
      }
    });
    continue;
  }
  const relPath = rel(file);
  const xetMau = !duocMien(reMienMau, relPath);
  const xetPx = !duocMien(reMienPx, relPath);
  if (!xetMau && !xetPx) continue;
  const state = { inBlock: false };
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((raw, i) => {
    // Chú thích bị bỏ trước; dạng rgb(var(--x) / a) gỡ ngay sau đó, trước mọi phép hỏi.
    const code = boChuThich(raw, state, ext).replace(DANG_DUOC_THA, '');
    if (!code.trim()) return;
    const ln = i + 1;
    if (/^\s*import\s/.test(code)) return;

    if (xetMau) {
      const hexRe = isStyle ? HEX_ANY : HEX_IN_CODE;
      for (const m of code.matchAll(hexRe)) them(file, ln, m.index + 1, 'màu', `màu literal ${m[0].trim()} — đọc token`);
      const fn = code.match(COLOR_FN);
      if (fn && (isStyle || /['"`:]/.test(code))) them(file, ln, fn.index + 1, 'màu', `hàm màu ${fn[1]}() literal — đọc token`);
    }

    if (!xetPx) return;
    if (!isStyle && !/style|\[style|ngStyle/.test(code)) return;
    // Điểm ngắt trên dòng @media, @container được phép; |giá trị| = 0 hoặc 1 (đường kẻ mảnh) được phép.
    if (/@(media|container)\b/.test(code)) return;
    for (const m of code.matchAll(PX)) {
      const v = Math.abs(parseFloat(m[1]));
      if (v !== 0 && v !== 1) them(file, ln, m.index + 1, 'px', `px literal ${m[0]} — đọc token khoảng cách, cỡ, bo góc`);
    }
  });
}

for (const f of loi) console.log(`${f.file}:${f.dong}:${f.cot}  ${f.loai}  ${f.msg}`);
const nMau = loi.filter((f) => f.loai === 'màu').length;
const nPx = loi.length - nMau;
if (chiBackdrop) {
  console.log(`fe-do-gia-tri-viet-cung: ${tepQuet.length} tệp đã quét (${tepStyle.length} style, ${tepMa.length} ts/html) — backdrop-filter: ${loi.length}`);
} else {
  console.log(`fe-do-gia-tri-viet-cung: ${tepQuet.length} tệp đã quét (${tepStyle.length} style, ${tepMa.length} ts/html) — màu: ${nMau} · px: ${nPx}`);
}
process.exit(loi.length ? 1 : 0);
