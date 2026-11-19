import { errors } from '@playwright/test';
import type { Page } from '@playwright/test';

import { choTrangYen, phepDo } from './chung';

/** Hộp thông báo của `DialogService.notify` — kênh hiện lỗi của tầng `core/` (ADR-0142). */
const HOP_THONG_BAO = '[role="alertdialog"]';

/** Đợi vài khung hình: chỗ ứng dụng trả focus (CDK, trang) chạy trong `afterNextRender` và vi nhiệm sau đó. */
const choVaiKhungHinh = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((xong) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(() => xong())),
          ),
        ),
      ),
  );

/** Mô tả phần tử đang giữ focus cho câu vi phạm; `null` khi focus bỏ trống (`<body>`). */
const moTaFocus = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement as HTMLElement | null;
    if (!e || e === document.body) return null;
    return `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}>`;
  });

/**
 * A11 — lỗi của lớp xuyên suốt không làm mất chỗ đang gõ. Lỗi hiện bằng hộp thông báo, là hộp chặn nên NHẬN focus khi
 * mở (chốt M8 của lô 3 — ý của phép đo cũ "toast không cướp focus" là người dùng không mất chỗ đang gõ). Phép đo: ghi
 * phần tử đang giữ focus và giá trị của nó, gây lỗi (người gọi truyền — ví dụ Enter trong ô khi API trả 500
 * `CORE.SYSTEM.UNEXPECTED`), chờ hộp hiện và focus vào trong hộp, đóng hộp bằng Escape, rồi đòi focus về đúng phần tử cũ
 * với giá trị cũ. Không có hộp nào hiện thì phép đo không có gì để kết luận và báo vi phạm.
 */
export const a11HopLoiTraFocus = phepDo(
  {
    ma: 'A11',
    ten: 'hộp lỗi nhận focus khi mở; đóng hộp → focus về đúng ô đang gõ, nội dung gõ dở còn nguyên',
    nguon: [
      'docs/Design/Components/Dialog.md:159 (§Accessibility — Focus lúc mở, hộp thông báo: vào nút đầu của chân)',
      'docs/Design/Components/Dialog.md:161 (§Accessibility — Focus lúc đóng: về đúng phần tử đã mở, mọi đường đóng)',
      'docs/Design/Components/AuthCard.md:144 (§Accessibility — Focus sau khi gửi hỏng: về đúng phần tử giữ focus trước lúc gửi, không bao giờ ở <body>)',
    ],
  },
  async (page: Page, gayLoi: () => Promise<void>) => {
    const truoc = await page.evaluate(() => {
      const e = document.activeElement as HTMLInputElement | null;
      if (!e || e === document.body) return null;
      e.setAttribute('data-a11-truoc', '');
      return { the: `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}>`, giaTri: e.value ?? null };
    });
    if (!truoc) {
      return {
        viPham: ['trước khi gây lỗi không phần tử nào giữ focus — phép đo không có chỗ đang gõ để đo'],
      };
    }
    await gayLoi();
    try {
      await page.locator(HOP_THONG_BAO).first().waitFor({ state: 'visible', timeout: 5000 });
    } catch (e) {
      if (!(e instanceof errors.TimeoutError)) throw e;
      return {
        viPham: [`không thấy hộp thông báo nào (${HOP_THONG_BAO}) sau khi gây lỗi — phép đo không có gì để đo`],
      };
    }
    await choTrangYen(page);
    await choVaiKhungHinh(page);
    const viPham: string[] = [];
    const trongHop = await page.evaluate(
      (sel) => !!document.activeElement?.closest(sel),
      HOP_THONG_BAO,
    );
    if (!trongHop) {
      viPham.push(
        `hộp đang mở mà focus ở ${(await moTaFocus(page)) ?? '<body>'} — hộp chặn phải giữ focus`,
      );
    }

    await page.keyboard.press('Escape');
    try {
      await page.locator(HOP_THONG_BAO).first().waitFor({ state: 'detached', timeout: 5000 });
    } catch (e) {
      if (!(e instanceof errors.TimeoutError)) throw e;
      return { viPham: [...viPham, 'Escape không đóng hộp thông báo — phép đo không đo được bước trả focus'] };
    }
    await choVaiKhungHinh(page);
    const sau = await page.evaluate(() => {
      const e = document.activeElement as HTMLInputElement | null;
      const cu = document.querySelector<HTMLInputElement>('[data-a11-truoc]');
      cu?.removeAttribute('data-a11-truoc');
      return { dungPhanTu: !!cu && e === cu, giaTri: cu?.value ?? null };
    });
    if (!sau.dungPhanTu) {
      viPham.push(
        `đóng hộp xong focus ở ${(await moTaFocus(page)) ?? '<body>'}, spec đòi về ${truoc.the} — phần tử đang giữ focus trước lỗi`,
      );
    }
    if (sau.giaTri !== truoc.giaTri) {
      viPham.push(`${truoc.the} mất nội dung gõ dở: trước "${truoc.giaTri}", sau "${sau.giaTri}"`);
    }
    return { viPham };
  },
);
