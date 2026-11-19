import type { Page } from '@playwright/test';

import { choTrangYen, phepDo } from './chung';

/**
 * A12 — bấm gửi khi còn ô lỗi thì focus về ô lỗi ĐẦU TIÊN của form. Gọi SAU khi trạng thái "kiểm tra dữ liệu" đã
 * dựng (đã bấm gửi, lỗi đã hiện). Ô lỗi = phần tử hiện mang `aria-invalid="true"` trong `vung`, theo thứ tự DOM.
 * Không có ô lỗi nào thì phép đo không có gì để đo và báo vi phạm — không xanh rỗng.
 */
export const a12FocusOLoiDau = phepDo(
  {
    ma: 'A12',
    ten: 'gửi form còn lỗi: focus về ô lỗi đầu tiên',
    nguon: [
      'docs/Design/Components/FormField.md:140 (§Accessibility — Lỗi: gửi form còn lỗi thì focus về ô mang aria-invalid đầu tiên)',
      'docs/Design/Components/FormField.md:286 (hàng 30 — gửi form còn lỗi, focus về ô lỗi đầu tiên; aria-invalid do field đặt)',
      'docs/Design/Screens/01-dang-nhap.md:226 (kiểm tra dữ liệu — bấm gửi khi còn ô thiếu: focus về ô lỗi đầu tiên)',
    ],
  },
  async (page: Page, vung = 'main form') => {
    await choTrangYen(page);
    const d = await page.evaluate((vung) => {
      const hien = (e: Element) => (e as HTMLElement).checkVisibility({ checkVisibilityCSS: true });
      const ten = (e: Element | null) =>
        e
          ? `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.getAttribute('name') ? `[name=${e.getAttribute('name')}]` : ''}>`
          : 'không phần tử nào';
      const loi = Array.from(document.querySelectorAll(`${vung} [aria-invalid="true"]`)).filter(
        hien,
      );
      return {
        soLoi: loi.length,
        dau: ten(loi[0] ?? null),
        trungDau: !!loi[0] && document.activeElement === loi[0],
        dangGiu: ten(document.activeElement),
      };
    }, vung);
    if (d.soLoi === 0)
      return {
        viPham: [
          `không có ô lỗi nào trong "${vung}" — chưa dựng được trạng thái kiểm tra dữ liệu để đo`,
        ],
      };
    return {
      viPham: d.trungDau
        ? []
        : [`focus đang ở ${d.dangGiu}, spec đòi ô lỗi đầu tiên ${d.dau} (trong ${d.soLoi} ô lỗi)`],
    };
  },
);
