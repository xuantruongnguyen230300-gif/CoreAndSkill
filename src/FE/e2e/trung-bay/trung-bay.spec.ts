import { a1MotH1, a2ChuHienThi, a4HoFont } from '../ha-tang/lop-a';
import { expect, test } from '../ha-tang/fixture';
import type { ThemeLuoi } from '../ha-tang/fixture';
import { LOP_NOI, MUC_TRUNG_BAY, quetLopNoi, quetVung, vaoTrungBay } from './ca-trung-bay';

// Lưới giao diện của trang trưng bày `/trung-bay` (ADR-0131 quyết định 15, F56 ngoại lệ có tên, F68): trang là đích
// quét axe cho component chưa màn nào dùng. Mỗi section quét axe WCAG A/AA ở sáng và tối, nhắm theo `#<id>`;
// lớp nổi mở bằng nút thật rồi quét vùng lớp nổi; phép đo lớp A áp được cho trang: A1, A2, A4.
// Không áp: A3, A6, A9 (luật của khung xác thực), A5, A12 (trạng thái ô nhập của màn có form — cần nút gửi, trang
// không có form gửi đi), A8 (không có spec màn nên không có bảng *Cố ý không có*). Chưa áp, đo được nếu thêm ca:
// A7 (nhận `vung`, không cần form), A10 (nguồn FormField.md — trang có ô mật khẩu ở #form-field), A11 (nguồn
// Toast.md — trang có nút bật toast); hôm nay ba phép đo này chạy trên các màn ở `e2e/man/`.
//
// Lỗi đã biết (F57 — `test.fail()` nêu tên dòng spec; sửa xong mà quên gỡ thì Playwright đỏ vì xanh ngoài dự kiến).
// Hiện không có: bảng đang tải lại (Table.md *Cần chốt* 9) và hộp header rỗng của ObjectPage (*Độ lệch* 13) đã sửa.

/** Lỗi axe đã biết theo (section, theme), khoá `<id>|<theme>`. Khoá không có ở đây ⇒ section phải sạch. */
const LOI_AXE_DA_BIET: Readonly<Record<string, string>> = {};

const CAC_THEME: readonly ThemeLuoi[] = ['sang', 'toi'];

for (const theme of CAC_THEME) {
  test.describe(`trung-bay · theme ${theme}`, () => {
    test.use({ theme });

    test('trang có đúng các section đã khai, mục lục trỏ đúng từng section', async ({
      page,
      apiGia,
    }) => {
      await vaoTrungBay(page, apiGia, theme);
      const ids = await page
        .locator('main section.muc[id]')
        .evaluateAll((es) => es.map((e) => e.id));
      expect(ids, 'section của trang so với MUC_TRUNG_BAY của lưới').toEqual([...MUC_TRUNG_BAY]);
      const neo = await page
        .locator('nav.trang__muc-luc a')
        .evaluateAll((es) =>
          es.map((e) => decodeURIComponent((e as HTMLAnchorElement).hash.replace(/^#/, ''))),
        );
      expect(neo, 'liên kết của mục lục so với MUC_TRUNG_BAY của lưới').toEqual([...MUC_TRUNG_BAY]);
      for (const id of ids) {
        await expect(page.locator(`#${id}-tieu-de`), `h2 của section ${id}`).toHaveCount(1);
      }
    });

    for (const id of MUC_TRUNG_BAY) {
      test(`${id} · axe WCAG A/AA không vi phạm`, async ({ page, apiGia }) => {
        const loiDaBiet = LOI_AXE_DA_BIET[`${id}|${theme}`];
        if (loiDaBiet) test.fail(true, `lỗi đã biết — ${loiDaBiet}`);
        await vaoTrungBay(page, apiGia, theme, id);
        const ketQua = await quetVung(page, `#${id}`, theme);
        if (ketQua) throw new Error(`axe WCAG A/AA không sạch ở #${id} (${theme}):\n${ketQua}`);
      });
    }

    for (const cau of LOP_NOI) {
      test(`${cau.id} · lớp nổi mở bằng nút thật · axe WCAG A/AA không vi phạm`, async ({
        page,
        apiGia,
      }) => {
        // Mỗi mẫu là một lần mở + quét + đóng (hộp thoại có hàng chục mẫu): hạn chờ mặc định 30 giây không đủ.
        test.setTimeout(180_000);
        await vaoTrungBay(page, apiGia, theme, cau.id);
        const { daMo, loi } = await quetLopNoi(page, apiGia, cau, theme);
        test.info().annotations.push({ type: 'lop-noi-da-mo', description: String(daMo) });
        expect(daMo, `không mẫu nào của #${cau.id} mở được lớp nổi — ca quét rỗng`).toBeGreaterThan(
          0,
        );
        if (loi.length)
          throw new Error(`axe không sạch ở lớp nổi của #${cau.id} (${theme}):\n${loi.join('\n')}`);
      });
    }

    test('A1 · đúng một h1 đang hiện', async ({ page, apiGia }) => {
      await vaoTrungBay(page, apiGia, theme);
      await a1MotH1.kiem(page);
    });

    test('A2 · không null/undefined/NaN và không khoá dịch trong chữ hiển thị', async ({
      page,
      apiGia,
    }) => {
      await vaoTrungBay(page, apiGia, theme);
      await a2ChuHienThi.kiem(page);
    });

    test('A4 · mọi phần tử có chữ dùng họ đầu của --font-sans', async ({ page, apiGia }) => {
      await vaoTrungBay(page, apiGia, theme);
      await a4HoFont.kiem(page);
    });
  });
}

test.describe('trung-bay · công tắc sáng/tối', () => {
  test.use({ theme: 'sang' });

  test('chọn tối rồi sáng đổi data-core-color của trang theo từng lần chọn', async ({
    page,
    apiGia,
  }) => {
    await vaoTrungBay(page, apiGia, 'sang');
    const html = page.locator('html');
    const cuaCongTac = page.locator('header.trang__dau core-segmented');
    await cuaCongTac.locator('input[type="radio"][value="dark"]').check({ force: true });
    await expect(html).toHaveAttribute('data-core-color', 'dark');
    await cuaCongTac.locator('input[type="radio"][value="light"]').check({ force: true });
    await expect(html).toHaveAttribute('data-core-color', 'light');
  });
});

// Hộp header của ObjectPage khi không chiếu `[coreObjectPageHeader]` — ObjectPage.md "Không có `[coreObjectPageHeader]`:
// không có hộp header". Trang có hai mẫu như vậy; phép đo: phần tử `.core-object-page__header` của mẫu đó không được hiện.
test.describe('trung-bay · object-page', () => {
  test('mẫu không chiếu header không vẽ hộp header nhìn thấy', async ({ page, apiGia }) => {
    await vaoTrungBay(page, apiGia, 'sang', 'object-page');
    const mau = await page.locator('#object-page core-object-page').evaluateAll((es) =>
      es.map((e) => {
        const coHeader = e.querySelector('[coreObjectPageHeader]') !== null;
        const hop = e.querySelector('.core-object-page__header') as HTMLElement | null;
        const r = hop?.getBoundingClientRect();
        return { coHeader, hop: hop !== null, rong: r?.width ?? 0, cao: r?.height ?? 0 };
      }),
    );
    expect(
      mau.some((m) => !m.coHeader),
      'trang có mẫu object-page không chiếu header',
    ).toBe(true);
    for (const m of mau.filter((x) => !x.coHeader)) {
      expect(m.hop && m.rong > 0 && m.cao > 0, 'hộp header rỗng đang hiện có kích thước').toBe(
        false,
      );
    }
  });
});
