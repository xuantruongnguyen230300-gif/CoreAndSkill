// Chữ hiển thị đọc từ `public/i18n/vi.json`, không gõ chuỗi tiếng Việt vào phép đo (hướng khoá K21).
// Một bản cho mọi spec màn dưới `e2e/man/` — trước đây `10-nguoi-dung.spec.ts` và `20-don-vi.spec.ts` mỗi tệp chép một hàm.
import { readFileSync } from 'node:fs';

interface CayDich {
  readonly [khoa: string]: string | CayDich;
}

const vi = JSON.parse(readFileSync('public/i18n/vi.json', 'utf-8')) as CayDich;

/** Chuỗi dịch tiếng Việt của một khoá (`a.b.c`), thay `{{ten}}` bằng `tham`. Thiếu khoá thì ném lỗi, không trả rỗng. */
export function t(khoa: string, tham: Readonly<Record<string, string | number>> = {}): string {
  let nut: string | CayDich = vi;
  for (const doan of khoa.split('.')) {
    if (typeof nut === 'string' || !(doan in nut)) throw new Error(`vi.json thiếu khoá ${khoa}`);
    nut = nut[doan]!;
  }
  if (typeof nut !== 'string') throw new Error(`vi.json: ${khoa} không phải chuỗi`);
  return nut.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => String(tham[k]));
}
