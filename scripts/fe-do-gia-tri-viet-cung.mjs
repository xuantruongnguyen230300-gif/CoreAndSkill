#!/usr/bin/env node
// Bộ dò giá trị viết cứng của luật F71 (docs/RULES-FE.md) — màu literal và `px` khác 0, 1.
// Luật, phạm vi, vì sao: docs/adr/0132 quyết định 8. Bảng miễn trừ theo tệp: docs/wiki-core/fe/trien-khai/05-gate.md §8.4.
// Đường dẫn tệp này nằm trong khối core-paths của docs/kien-truc-core-module.md: nới một mẫu dò là tắt một luật Core.
//
// Cách dùng (thường do section F71 của scripts/fe-gate.sh gọi, bảng miễn trừ do section đó đọc):
//   node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE [--mien-mau <đường dẫn>]... [--mien-px <đường dẫn>]...
//   node scripts/fe-do-gia-tri-viet-cung.mjs --goc src/FE --chi backdrop-filter [--kinh <thư mục>]...   (section F79; xem dưới)
//
//   --goc        thư mục FE gốc; đọc <goc>/src
//   --mien-mau   tệp được miễn màu literal; đường dẫn tính từ --goc, `*` khớp trong một tên tệp, không vượt `/`
//   --mien-px    tệp được miễn `px`; cùng quy ước
//   --chi backdrop-filter   chỉ chạy phép dò F79 (ADR-0146 quyết định 7, nới bởi ADR-0171: `backdrop-filter` chỉ ở thư mục thẻ,
//                tầng lưới đã lùi nền đặc) trên cùng phạm vi tệp, cùng phép bỏ chú thích; KHÔNG dò màu, px.
//   --kinh       (chỉ đi với --chi backdrop-filter; lặp được) thư mục được phép mang kính mờ; đường dẫn tương đối tính từ --goc.
//                Tuyệt đối hay có `..` thì thoát 2. Chỉ *.scss, *.css dưới thư mục đó được miễn; so theo tiền tố có `/` cuối
//                (`card-khac/` không khớp `card/`); *.ts, *.html dưới đó vẫn đỏ.
//
// F79, ba vế:
//   Vế 1 — ngoài phạm vi miễn: mọi khai báo đều đỏ — kể cả `backdrop-filter: none`, `-webkit-backdrop-filter`,
//          `el.style.backdropFilter = …`, `setProperty('backdrop-filter', …)`, kể cả trong `@supports`. Lời nhắc tên thuộc tính
//          trong chú thích hay chuỗi không phải khai báo thì không tính.
//   Vế 2 — trong tệp style được miễn: khai báo `backdrop-filter` / `-webkit-backdrop-filter` có giá trị khác `none` phải nằm, ở tầng
//          nào cũng được, trong khối có phần mở đầu bắt đầu bằng `@supports`, chứa `backdrop-filter`, không chứa `not`. Điều kiện
//          `@supports (backdrop-filter: …)` nằm ở phần mở đầu khối nên không phải khai báo.
//   Vế 3 — tệp có khai báo thuộc vế 2 phải có ít nhất một `backdrop-filter: none` nằm trong khối `@media` không chứa `not`, chứa nguyên cụm
//          `prefers-reduced-transparency: reduce` (khoảng trắng quanh dấu hai chấm tuỳ ý).
//   Không kiểm: phần tử con có mang kính không; nền ngoài `@supports` có đục không — việc của review.
//
// Phạm vi: mọi *.scss, *.css dưới <goc>/src (kể cả styles/); chuỗi style trong *.ts, *.html dưới <goc>/src/app; trừ *.spec.ts.
// Không có lối miễn từng dòng: miễn trừ chỉ theo tệp, ở bảng chủ (F71) hay danh sách `--kinh` của section F79.
//
// Thoát 0 = sạch · 1 = có vi phạm · 2 = không chạy được (thiếu thư mục, tham số sai, không tệp nào để quét).

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
let goc = null;
let chiBackdrop = false;
const mienMau = [];
const mienPx = [];
const kinhTho = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--goc' || a === '--mien-mau' || a === '--mien-px' || a === '--kinh') {
    const v = argv[++i];
    if (v === undefined) die(`thiếu giá trị sau ${a}`);
    if (a === '--goc') goc = v;
    else if (a === '--kinh') kinhTho.push(v);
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
if (kinhTho.length && !chiBackdrop) die('--kinh chỉ đi với --chi backdrop-filter');

// --kinh: đường dẫn tương đối tính từ --goc, không `..`, không tuyệt đối; chuẩn hoá về dạng `a/b/` để so tiền tố.
const kinhThuMuc = kinhTho.map((v) => {
  if (!v.trim()) die('--kinh rỗng');
  if (/^[\\/]/.test(v) || /^[A-Za-z]:/.test(v)) die(`--kinh phải là đường dẫn tương đối tính từ --goc (nhận: ${v})`);
  const doan = v.split(/[\\/]/);
  if (doan.includes('..')) die(`--kinh không được chứa '..' (nhận: ${v})`);
  const n = path.posix.normalize(doan.join('/')).replace(/\/+$/, '');
  if (n === '.' || n === '') die(`--kinh không được là chính --goc (nhận: ${v})`);
  const dir = path.join(goc, n);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) die(`--kinh: không thấy thư mục ${dir}`);
  return `${n}/`;
});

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

// Vế 2, 3 của F79 — đọc style như dãy câu lệnh theo ngăn xếp khối. Trên mã đã bỏ chú thích, mỗi `{` đẩy phần mở đầu của khối
// (chữ kể từ `;`, `{`, `}` gần nhất, có thể nhiều dòng), mỗi `}` lấy ra. Câu kết thúc bằng `;` hay `}` là khai báo; câu kết thúc bằng `{`
// là phần mở đầu khối, không phải khai báo — nên điều kiện `@supports (backdrop-filter: …)` không bị tính là khai báo.
// `#{…}` (nội suy SCSS) được giữ nguyên trong câu, không đẩy khối.
const RE_SUPPORTS_MO = /^@supports\b/i;
const RE_MEDIA_MO = /^@media\b/i;
const tu = (s) => new RegExp(`(?<![\\w-])${s}(?![\\w-])`, 'i');
const RE_NOT = tu('not');
// Nguyên cụm điều kiện, không hai chuỗi rời: chữ `reduce` nằm sẵn trong `prefers-reduced-transparency`, nên `no-preference` sẽ lọt.
const RE_GIAM_TRONG_SUOT = /prefers-reduced-transparency\s*:\s*reduce(?![\w-])/i;

function phanTichStyle(codeLines) {
  const text = codeLines.join('\n');
  const khaiBao = [];
  const nganXep = [];
  let cur = '';
  let dongCau = 1; // dòng của ký tự đầu tiên của câu hiện tại
  let dong = 1;
  let noiSuy = 0;
  const ketCau = () => {
    const m = cur.match(BACKDROP_CSS);
    if (m) {
      const giaTri = cur.slice(m.index + m[0].length).replace(/!important\s*$/i, '').trim().toLowerCase();
      khaiBao.push({
        dong: dongCau + (cur.slice(0, m.index).match(/\n/g) || []).length,
        cot: 1,
        coTienTo: /^-webkit-/i.test(m[0]),
        laNone: giaTri === 'none',
        giaTri,
        khoi: [...nganXep],
      });
    }
    cur = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (noiSuy > 0) {
      if (c === '{') noiSuy++;
      else if (c === '}') noiSuy--;
      cur += c;
    } else if (c === '#' && text[i + 1] === '{') {
      noiSuy = 1;
      cur += '#{';
      i++;
    } else if (c === '{') {
      nganXep.push(cur.replace(/\s+/g, ' ').trim());
      cur = '';
      dongCau = dong;
    } else if (c === '}') {
      if (cur.trim()) ketCau();
      nganXep.pop();
      cur = '';
      dongCau = dong;
    } else if (c === ';') {
      ketCau();
      dongCau = dong;
    } else {
      if (!cur.trim() && !/\s/.test(c)) dongCau = dong; // câu bắt đầu từ ký tự đầu không phải khoảng trắng
      cur += c;
    }
    if (c === '\n') dong++;
  }
  if (cur.trim()) ketCau();
  return khaiBao;
}

const loi = [];
const them = (file, dong, cot, loai, msg) => loi.push({ file: rel(file), dong, cot, loai, msg });
let nKinh = 0; // khai báo kính (giá trị khác none) trong tệp được miễn
let nTepKinh = 0; // số tệp mang chúng
const MSG_NGOAI = 'vế 1: backdrop-filter — chỉ được ở thư mục thẻ (ADR-0146 quyết định 7, ADR-0171)';

for (const file of tepQuet) {
  const ext = path.extname(file);
  const isStyle = ext === '.css' || ext === '.scss';
  if (chiBackdrop) {
    const state = { inBlock: false };
    const codeLines = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((raw) => boChuThich(raw, state, ext));
    const duocPhep = isStyle && kinhThuMuc.some((k) => rel(file).startsWith(k));
    if (!duocPhep) {
      // Vế 1 — giữ nguyên: mọi lần khớp đều đỏ.
      codeLines.forEach((code, i) => {
        if (!code.trim()) return;
        const re = isStyle ? [BACKDROP_CSS] : [BACKDROP_CSS, BACKDROP_CAMEL, BACKDROP_SETPROP];
        for (const r of re) {
          const m = code.match(r);
          if (m) {
            them(file, i + 1, m.index + 1, 'backdrop-filter', MSG_NGOAI);
            break;
          }
        }
      });
      continue;
    }
    // Vế 2 và 3 — tệp style trong thư mục được miễn.
    const kb = phanTichStyle(codeLines);
    const kinh = kb.filter((d) => !d.laNone);
    for (const d of kinh) {
      const trongSupports = d.khoi.some((p) => RE_SUPPORTS_MO.test(p) && /backdrop-filter/i.test(p) && !RE_NOT.test(p));
      if (!trongSupports) {
        them(file, d.dong, d.cot, 'backdrop-filter', `vế 2: backdrop-filter: ${d.giaTri} nằm ngoài khối @supports (backdrop-filter: …) không có not — kính chỉ khai trong @supports, nền ngoài khối phải đục`);
      }
    }
    if (kinh.length) {
      nKinh += kinh.length;
      nTepKinh++;
      const coNone = kb.some(
        (d) => d.laNone && !d.coTienTo && d.khoi.some((p) => RE_MEDIA_MO.test(p) && RE_GIAM_TRONG_SUOT.test(p) && !RE_NOT.test(p)),
      );
      if (!coNone) {
        them(file, kinh[0].dong, kinh[0].cot, 'backdrop-filter', 'vế 3: có khai báo kính nhưng thiếu `backdrop-filter: none` trong khối @media (prefers-reduced-transparency: reduce)');
      }
    }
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
  console.log(`fe-do-gia-tri-viet-cung: ${tepQuet.length} tệp đã quét (${tepStyle.length} style, ${tepMa.length} ts/html) — backdrop-filter: ${loi.length} vi phạm · ${nKinh} khai báo kính ở ${nTepKinh} tệp`);
} else {
  console.log(`fe-do-gia-tri-viet-cung: ${tepQuet.length} tệp đã quét (${tepStyle.length} style, ${tepMa.length} ts/html) — màu: ${nMau} · px: ${nPx}`);
}
process.exit(loi.length ? 1 : 0);
