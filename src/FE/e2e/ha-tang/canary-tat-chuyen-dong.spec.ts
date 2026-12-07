// Canary của chính tệp style tắt chuyển động của lưới (ADR-0173 quyết định 10; test-engineer: mọi cổng phải có test kiểm
// chính nó — một tệp style không áp được là hạ tầng xanh giả, phép đo lớp A lại bắt giữa lúc mờ 100 ms).
//
// Trang giả dựng bằng `page.route` (cùng origin app, không cần dev server hay màn nào của sản phẩm), nên hai ca đỏ/xanh
// không phụ thuộc mã sản phẩm. Mỗi khẳng định có ca đối chứng ngược: cùng trang, cùng phần tử, chỉ đổi `tatChuyenDong`.
import type { Page } from '@playwright/test';

import { expect, test } from './fixture';

const TRANG = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>canary</title>
<style>
  @keyframes quay { to { transform: rotate(1turn); } }
  #thuong { animation: quay 5s linear 3s; }
  #mo-san { animation: quay 5s linear 3s; }
  #lap { animation: quay 5s linear 3s infinite; }
  #con-cua-lap { animation: quay 5s linear 3s; }
  #lap-khong-dau { animation: quay 5s linear 3s infinite; }
  #chuyen-tiep { color: rgb(0, 0, 0); transition: color 5s linear 3s; }
  #chuyen-tiep.doi { color: rgb(255, 0, 0); }
  #gia::before { content: 'x'; animation: quay 5s linear 3s; }
</style></head><body>
<div id="thuong">thường</div>
<div id="mo-san" data-core-fade>mờ sẵn (ra khỏi khối giảm chuyển động của sản phẩm, KHÔNG ra khỏi tệp của lưới)</div>
<div id="lap" data-core-loop><span id="con-cua-lap">con của vòng lặp</span></div>
<div id="lap-khong-dau">lặp vô hạn nhưng không mang dấu (như skeleton)</div>
<div id="chuyen-tiep">màu</div>
<div id="gia">giả</div>
</body></html>`;

async function moTrang(page: Page): Promise<void> {
  await page.route('**/__canary-chuyen-dong', (route) =>
    route.fulfill({ contentType: 'text/html', body: TRANG }),
  );
  await page.goto('/__canary-chuyen-dong');
}

/** Thời lượng, độ trễ tính ra của một phần tử (giây): `animation` và `transition`, kèm `::before` khi `gia`. */
async function dauDo(page: Page, id: string, gia = false) {
  return page.evaluate(
    ([i, g]) => {
      const giay = (s: string): number => {
        const v = s.split(',')[0]!.trim();
        return v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v);
      };
      const el = document.getElementById(i!)!;
      const k = getComputedStyle(el, g ? '::before' : null);
      return {
        thoiLuong: giay(k.animationDuration),
        doTre: giay(k.animationDelay),
        lap: k.animationIterationCount.split(',')[0]!.trim(),
        chuyenTiep: giay(k.transitionDuration),
        chuyenTiepTre: giay(k.transitionDelay),
      };
    },
    [id, gia] as const,
  );
}

test.describe('tệp style tắt chuyển động của lưới — mặc định bật', () => {
  test('phần tử thường: thời lượng và độ trễ về gần 0, chỉ chạy một lần', async ({ page }) => {
    await moTrang(page);
    const d = await dauDo(page, 'thuong');
    expect(d.thoiLuong, 'thời lượng animation').toBeLessThan(0.001);
    expect(d.thoiLuong, 'thời lượng animation phải > 0 để animationend còn bắn').toBeGreaterThan(0);
    expect(d.doTre, 'độ trễ animation').toBe(0);
  });

  test('phần tử mang data-core-fade: vẫn về gần 0 — tệp của lưới đè cả phần tử ra khỏi khối giảm chuyển động của sản phẩm', async ({
    page,
  }) => {
    await moTrang(page);
    const d = await dauDo(page, 'mo-san');
    expect(d.thoiLuong).toBeLessThan(0.001);
    expect(d.doTre).toBe(0);
  });

  test('::before của phần tử thường: cũng về gần 0', async ({ page }) => {
    await moTrang(page);
    const d = await dauDo(page, 'gia', true);
    expect(d.thoiLuong).toBeLessThan(0.001);
    expect(d.doTre).toBe(0);
  });

  test('data-core-loop và con cháu được chừa: giữ nguyên thời lượng, độ trễ, vòng lặp (như F63)', async ({
    page,
  }) => {
    await moTrang(page);
    const lap = await dauDo(page, 'lap');
    expect(lap.thoiLuong).toBe(5);
    expect(lap.doTre).toBe(3);
    expect(lap.lap).toBe('infinite');
    const con = await dauDo(page, 'con-cua-lap');
    expect(con.thoiLuong, 'con cháu của data-core-loop').toBe(5);
    expect(con.doTre).toBe(3);
  });

  test('hoạt cảnh lặp vô hạn của phần tử KHÔNG mang data-core-loop bị ép chạy một lần (skeleton không thành vòng 0,01 ms vô tận)', async ({
    page,
  }) => {
    await moTrang(page);
    const d = await dauDo(page, 'lap-khong-dau');
    expect(d.lap).toBe('1');
    expect(d.thoiLuong).toBeLessThan(0.001);
  });

  test('transition về gần 0 nên transitionend vẫn bắn gần như ngay', async ({ page }) => {
    await moTrang(page);
    const d = await dauDo(page, 'chuyen-tiep');
    expect(d.chuyenTiep).toBeLessThan(0.001);
    expect(d.chuyenTiepTre).toBe(0);
    const batDuoc = await page.evaluate(
      () =>
        new Promise<boolean>((xong) => {
          const el = document.getElementById('chuyen-tiep')!;
          el.addEventListener('transitionend', () => xong(true), { once: true });
          setTimeout(() => xong(false), 1000);
          el.classList.add('doi');
        }),
    );
    expect(batDuoc, 'transitionend phải bắn trong 1 giây').toBe(true);
  });
});

test.describe('tệp style tắt chuyển động của lưới — tắt (ca chuyển động riêng)', () => {
  test.use({ tatChuyenDong: false });

  test('đối chứng: không nạp tệp thì phần tử thường giữ nguyên thời lượng, độ trễ của chính nó', async ({
    page,
  }) => {
    await moTrang(page);
    await expect(page.locator('style#e2e-tat-chuyen-dong')).toHaveCount(0);
    const d = await dauDo(page, 'thuong');
    expect(d.thoiLuong).toBe(5);
    expect(d.doTre).toBe(3);
    const mo = await dauDo(page, 'mo-san');
    expect(mo.thoiLuong, 'phần tử data-core-fade').toBe(5);
    const ct = await dauDo(page, 'chuyen-tiep');
    expect(ct.chuyenTiep).toBe(5);
    const lap = await dauDo(page, 'lap-khong-dau');
    expect(lap.lap, 'đối chứng của ca ép lặp').toBe('infinite');
  });
});
