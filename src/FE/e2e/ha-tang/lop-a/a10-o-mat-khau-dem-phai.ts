import type { Page } from '@playwright/test';

import { DUNG_SAI_PX, choTrangYen, phepDo } from './chung';

/**
 * A10 — ô mật khẩu chừa chỗ cho nút hiện/ẩn: chữ gõ vào không chạy xuống dưới nút.
 * "Nút hiện/ẩn" của một ô = `<button>` đang hiện nằm TRONG khung ô (`.core-form-field__control`) cùng `<input>` — nút ở
 * ngoài khung ô thì chữ không thể chạy dưới nó, phép đo không có gì để báo. Điều kiện: mép phải của vùng chữ — mép
 * phải ô trừ viền phải và đệm phải — không vượt mép trái của nút. Spec giữ điều này BẰNG BỐ CỤC (nút cạnh ô nhập
 * trong khung, không chồng lên) nên phép đo vẫn hình học trên trang đã render: spec nói bằng kết quả ("chuỗi mật
 * khẩu dài không chạy xuống dưới nút"), cách xếp là việc của CSS.
 */
export const a10OMatKhauDemPhai = phepDo(
  {
    ma: 'A10',
    ten: 'ô mật khẩu: đệm phải chừa đủ chỗ cho nút hiện/ẩn, chữ không chạy dưới nút',
    nguon: [
      'docs/Design/Components/FormField.md:274 (hàng 18 — ô mật khẩu chừa chỗ cho nút: chữ gõ dài không chạy xuống dưới nút, giữ bằng bố cục: nút nằm trong khung ô cạnh ô nhập)',
    ],
  },
  async (page: Page, vung = 'main') => {
    await choTrangYen(page);
    const d = await page.evaluate((vung) => {
      const hien = (e: Element) => (e as HTMLElement).checkVisibility({ checkVisibilityCSS: true });
      const ten = (e: Element) => `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}>`;
      const ketQua: { o: string; chuaDuoc: number; nut: string; dem: number; canChua: number }[] =
        [];
      let soO = 0;
      for (const o of Array.from(
        document.querySelectorAll(`${vung} input`),
      ) as HTMLInputElement[]) {
        if (o.type === 'hidden' || !hien(o)) continue;
        const ro = o.getBoundingClientRect();
        // nút "của ô": cùng khung ô `.core-form-field__control` với <input>, không phải nút ngoài hàng
        const khungO = o.closest('.core-form-field__control');
        const nutDe = Array.from(khungO?.querySelectorAll('button') ?? []).filter(hien);
        if (nutDe.length === 0) continue;
        soO += 1;
        const s = getComputedStyle(o);
        const mepChuPhai = ro.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight);
        for (const nut of nutDe) {
          const rb = nut.getBoundingClientRect();
          ketQua.push({
            o: ten(o),
            chuaDuoc: mepChuPhai,
            nut: ten(nut),
            dem: parseFloat(s.paddingRight),
            canChua: rb.left,
          });
        }
      }
      return { soO, ketQua };
    }, vung);
    if (d.soO === 0)
      return {
        viPham: [
          `không có ô nhập nào trong "${vung}" mang nút hiện/ẩn chồng lên ô — phép đo không có gì để đo`,
        ],
      };
    const viPham = d.ketQua
      .filter((k) => k.chuaDuoc > k.canChua + DUNG_SAI_PX)
      .map(
        (k) =>
          `ô ${k.o}: vùng chữ kéo tới ${k.chuaDuoc.toFixed(1)}px nhưng nút ${k.nut} bắt đầu ở ${k.canChua.toFixed(1)}px (đệm phải ${k.dem}px) — chữ dài chạy xuống dưới nút`,
      );
    return { viPham };
  },
);
