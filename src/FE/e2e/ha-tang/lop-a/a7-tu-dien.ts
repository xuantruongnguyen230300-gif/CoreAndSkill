import type { Page } from '@playwright/test';

import { choTrangYen, phepDo } from './chung';
import { docDiemAnh } from './png';

/**
 * A7 — ô được trình duyệt tự điền trông Y NHƯ chính ô đó khi không tự điền: cùng nền, cùng chữ — cả khi ô đang vô hiệu
 * (vô hiệu là cả khung mờ, `DESIGN.md` §2.6; tự điền không được thêm lớp nào lên trên). Đối chứng đo trên CÙNG ô, cùng
 * trạng thái khoá, ngay trước khi ép tự điền — không chép giá trị token, không phụ thuộc theme. Nền, chữ lúc nghỉ có
 * đúng token không là việc của A5 và tầng 2; A7 chỉ khẳng định tự điền không đổi gì.
 *
 * CÁCH TÁI HIỆN (đo 2026-10-06, Playwright 1.63.0 + Chromium kèm theo): Chromium không giao diện không tự điền, nhưng
 * `CSS.forcePseudoState` của DevTools Protocol nhận `autofill` và khiến stylesheet của TRÌNH DUYỆT (nền xanh nhạt,
 * `color: FieldText`, cả hai `!important`) cùng stylesheet của app đều thấy ô khớp `:autofill`. Phép đo lấy mẫu một điểm
 * ảnh THẬT trong ô (computed style không đủ: nền tự điền do UA khai `!important` nên `background-color` luôn là xanh nhạt;
 * thứ người dùng thấy là lớp phủ app đặt lên) và đọc `-webkit-text-fill-color` — màu chữ thật (UA khoá `color`).
 * GIỚI HẠN: kiểm CSS của app, không kiểm hành vi tự điền của trình duyệt thật — ca đó vẫn kiểm tay.
 */
export const a7TuDien = phepDo(
  {
    ma: 'A7',
    ten: 'ô tự điền giữ nền và chữ như khi không tự điền — cả khi ô vô hiệu (mờ cả ô)',
    nguon: [
      'docs/Design/DESIGN.md:184 (§2.6 Ô nhập chữ — Trình duyệt tự điền: giữ nền và chữ của trạng thái nghỉ, không dấu hiệu riêng)',
      'docs/Design/DESIGN.md:181 (§2.6 — Vô hiệu: cả ô mờ --core-opacity-disabled)',
      'docs/Design/Components/FormField.md:287 (hàng 23 — ô tự điền giữ nền và chữ của trạng thái nghỉ ở cả hai theme; disabled thắng)',
    ],
  },
  async (page: Page, vung = 'main form') => {
    await choTrangYen(page);
    const o = page.locator(
      `${vung} input:not([type=hidden]):not([type=checkbox]):not([type=radio])`,
    );
    const n = await o.count();
    if (n === 0)
      return { viPham: [`không có ô nhập nào trong "${vung}" — phép đo không có gì để đo`] };
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const viPham: string[] = [];
    try {
      for (let i = 0; i < n; i++) {
        const id = await o.nth(i).evaluate((e) => e.id || e.getAttribute('name') || e.tagName);
        for (const khoa of [false, true]) {
          await o.nth(i).fill('abc');
          await o.nth(i).evaluate((e, k) => {
            (e as HTMLInputElement).disabled = k;
            (e as HTMLInputElement).blur();
          }, khoa);
          await page.mouse.move(0, 0);
          const cho = () =>
            o.nth(i).evaluate((e) =>
              Promise.all(
                (e.closest('.core-form-field__control') ?? e)
                  .getAnimations({ subtree: true })
                  .map((a) => a.finished.catch(() => undefined)),
              ),
            );
          const h = await o.nth(i).boundingBox();
          if (!h) throw new Error(`ô #${id} không có hộp bao`);
          const x = Math.floor(h.x + h.width * 0.6);
          const y = Math.floor(h.y) + 6; // dưới mép ô, trên dòng chữ — vùng nền thuần
          const doDiem = async () => ({
            nen: docDiemAnh(await page.screenshot({ clip: { x, y, width: 1, height: 1 } })),
            chu: await o
              .nth(i)
              .evaluate((e) => getComputedStyle(e).getPropertyValue('-webkit-text-fill-color')),
          });
          await cho();
          const doiChung = await doDiem();

          const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
          const { nodeId } = await cdp.send('DOM.querySelector', {
            nodeId: root.nodeId,
            selector: `input[id="${id}"]`,
          });
          await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['autofill'] });
          try {
            const khop = await o.nth(i).evaluate((e) => e.matches(':autofill'));
            if (!khop) {
              viPham.push(
                `ô #${id}: ép :autofill qua CDP không có tác dụng — hạ tầng đo hỏng, không phải lỗi của ô`,
              );
              continue;
            }
            await cho();
            const tuDien = await doDiem();
            const trangThai = khoa ? 'tự điền + vô hiệu' : 'tự điền';
            if (tuDien.nen !== doiChung.nen)
              viPham.push(
                `ô #${id} · ${trangThai}: nền thật ${tuDien.nen}, khi không tự điền ${doiChung.nen} — spec đòi giữ nền`,
              );
            if (tuDien.chu !== doiChung.chu)
              viPham.push(
                `ô #${id} · ${trangThai}: chữ ${tuDien.chu}, khi không tự điền ${doiChung.chu} — spec đòi giữ chữ`,
              );
          } finally {
            await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
            if (khoa) await o.nth(i).evaluate((e) => ((e as HTMLInputElement).disabled = false));
          }
        }
      }
    } finally {
      await cdp.detach();
    }
    return { viPham };
  },
);
