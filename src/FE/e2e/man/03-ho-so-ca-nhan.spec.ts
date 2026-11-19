import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { DUNG_SAI_PX, choTrangYen } from '../ha-tang/lop-a/chung';
import {
  hoSoChuoiDai,
  hoSoDayDu,
  hoSoLoiTai,
  hoSoMangCoDacQuyen,
  hoSoTrongTruong,
} from '../du-lieu-gia/ho-so';
import { kichBanQuanTriDonVi, kichBanVanHanhHeThong } from '../du-lieu-gia/kich-ban';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { a5ONhap, a7TuDien, a10OMatKhauDemPhai, a12FocusOLoiDau } from '../ha-tang/lop-a';
import { moManDangTai, moManVaoH1, phuManTrongKhung } from './ca-trong-khung';
import { lopA } from './ca-xac-thuc';
import type { MoTrangThai } from './ca-xac-thuc';

// Ca khói F2 cho docs/Design/Screens/03-ho-so-ca-nhan.md.
test.describe('hồ sơ cá nhân — ca khói', () => {
  test('hồ sơ đủ trường: vào được, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoDayDu());
    await vaoVaKiemMotH1(page, '/ho-so');
  });

  test('hồ sơ trống ba trường tuỳ chọn: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoTrongTruong());
    await vaoVaKiemMotH1(page, '/ho-so');
  });

  test('hồ sơ mang cờ đặc quyền: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoMangCoDacQuyen());
    await vaoVaKiemMotH1(page, '/ho-so');
  });

  test('hồ sơ chuỗi dài: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoChuoiDai());
    await vaoVaKiemMotH1(page, '/ho-so');
  });

  test('lỗi tải có chủ ý: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), hoSoLoiTai());
    await vaoVaKiemMotH1(page, '/ho-so');
  });

  test('tài khoản vận hành hệ thống cũng vào được hồ sơ, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong(), hoSoDayDu());
    await vaoVaKiemMotH1(page, '/ho-so');
  });
});

// --- Lưới giao diện, đợt 2 (T3 lượt b của ADR-0117) ----------------------------------------------------------------
// Trạng thái theo mục *Trạng thái* của 03-ho-so-ca-nhan.md: mặc định (cờ đặc quyền có/không), đang tải, lỗi tải,
// kiểm tra dữ liệu, hộp xác nhận từ bỏ cờ (lớp nổi). *Rỗng*: không áp dụng (spec). CHƯA có dữ liệu giả nên chưa
// bật: lỗi `PUT` (409, lỗi chung), lỗi đổi mật khẩu, lỗi từ bỏ cờ trong hộp — các ca POST/PUT của màn.
const MAN = '03-ho-so-ca-nhan';
const kb = kichBanQuanTriDonVi();
const FORM_THONG_TIN = 'form.form-thong-tin';
const FORM_MAT_KHAU = 'form.form-mat-khau';
// Nút gửi nằm ở chân thẻ `[coreCardFooter]`, NGOÀI thân `<form>`, và nối form bằng thuộc tính `form` (Screens/03,
// sơ đồ bố cục) — nên bộ chọn đi theo thuộc tính đó, không theo "con của form".
const ID_FORM_THONG_TIN = 'ho-so-form-thong-tin';
const ID_FORM_MAT_KHAU = 'ho-so-form-mat-khau';
const NUT_LUU = `button[type=submit][form="${ID_FORM_THONG_TIN}"]`;
const NUT_DOI_MAT_KHAU = `button[type=submit][form="${ID_FORM_MAT_KHAU}"]`;
// Thẻ cuối cột là thẻ "Cờ đặc quyền" khi hồ sơ mang cờ (hai thẻ kia luôn đứng trước nó).
const NUT_TU_BO_CO = '.cot-noi-dung > core-card:last-of-type [coreCardFooter] button';

/** Kiểm tra dữ liệu: xoá họ tên (bắt buộc) rồi bấm Lưu — FE chặn, không gọi API. */
const moKiemTraDuLieu: MoTrangThai = async (page, apiGia) => {
  await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
  await expect(page.locator('form.form-thong-tin input[autocomplete="name"]')).toBeVisible();
  await page.locator('form.form-thong-tin input[autocomplete="name"]').fill('');
  // Bàn phím, không chuột: ở `hep` khung `Sidebar` chưa thành drawer nên che một phần form (00-khung-ung-dung.md, bảng *Có thật hôm nay*), chuột không chạm tới nút.
  await page.locator(NUT_LUU).press('Enter');
  await expect(
    page.locator('form.form-thong-tin input[aria-invalid="true"]').first(),
  ).toBeVisible();
};

/** Kiểm tra dữ liệu của form đổi mật khẩu: bấm đổi khi cả ba ô còn trống — FE chặn, không gọi API. */
const moKiemTraDuLieuMatKhau: MoTrangThai = async (page, apiGia) => {
  await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
  await page.locator(NUT_DOI_MAT_KHAU).press('Enter');
  await expect(page.locator(`${FORM_MAT_KHAU} input[aria-invalid="true"]`).first()).toBeVisible();
};

/** Lớp nổi: bấm "Từ bỏ cờ đặc quyền" mở hộp xác nhận (`core-dialog-confirm`) `danger`. */
const moHopXacNhanTuBoCo: MoTrangThai = async (page, apiGia) => {
  await moManVaoH1('/ho-so', [...kb, hoSoMangCoDacQuyen()])(page, apiGia);
  await page.locator(NUT_TU_BO_CO).press('Enter');
  await expect(page.locator('[role="alertdialog"], [role="dialog"]').first()).toBeVisible();
};

phuManTrongKhung(MAN, [
  {
    ten: 'mặc định',
    macDinh: true,
    mo: moManVaoH1('/ho-so', [...kb, hoSoDayDu()]),
    phepDoThem: [
      {
        ten: 'A10 ô mật khẩu chừa chỗ nút hiện/ẩn',
        chay: (page) => a10OMatKhauDemPhai.kiem(page, FORM_MAT_KHAU),
      },
    ],
  },
  { ten: 'mặc định, mang cờ đặc quyền', mo: moManVaoH1('/ho-so', [...kb, hoSoMangCoDacQuyen()]) },
  { ten: 'ba trường tuỳ chọn trống', mo: moManVaoH1('/ho-so', [...kb, hoSoTrongTruong()]) },
  { ten: 'chuỗi dài', mo: moManVaoH1('/ho-so', [...kb, hoSoChuoiDai()]) },
  { ten: 'đang tải', mo: moManDangTai('/ho-so', kb, hoSoDayDu()) },
  { ten: 'lỗi tải hồ sơ', mo: moManVaoH1('/ho-so', [...kb, hoSoLoiTai()]) },
  {
    ten: 'kiểm tra dữ liệu (form thông tin)',
    mo: moKiemTraDuLieu,
    phepDoThem: [
      {
        ten: 'A12 focus về ô lỗi đầu tiên',
        chay: (page) => a12FocusOLoiDau.kiem(page, FORM_THONG_TIN),
      },
    ],
  },
  {
    ten: 'kiểm tra dữ liệu (form đổi mật khẩu)',
    mo: moKiemTraDuLieuMatKhau,
    phepDoThem: [
      {
        ten: 'A12 focus về ô lỗi đầu tiên',
        chay: (page) => a12FocusOLoiDau.kiem(page, FORM_MAT_KHAU),
      },
    ],
  },
  { ten: 'hộp xác nhận từ bỏ cờ (lớp nổi)', mo: moHopXacNhanTuBoCo },
]);

// --- Tương tác của ô nhập (`core-form-field`) — một lần, trên màn đầu tiên dùng nó (QC3 hàng 3): `password` (ba ô đổi mật khẩu) và `text` (họ tên)
// Nguồn: DESIGN.md §2.6 *Ô nhập chữ* và FormField.md §Trạng thái — phép đo ở khung ô `.core-form-field__control` của `core-form-field`.
lopA(MAN, 'tương tác ô nhập (mật khẩu)', '@tuong-tac', moManVaoH1('/ho-so', [...kb, hoSoDayDu()]), [
  {
    ten: 'A5 một đường biên hai trục',
    chay: (page) => a5ONhap.kiem(page, page.locator(NUT_DOI_MAT_KHAU), FORM_MAT_KHAU),
  },
  { ten: 'A7 ô tự điền giữ nền', chay: (page) => a7TuDien.kiem(page, FORM_MAT_KHAU) },
]);
lopA(MAN, 'tương tác ô nhập (văn bản)', '@tuong-tac', moManVaoH1('/ho-so', [...kb, hoSoDayDu()]), [
  {
    ten: 'A5 một đường biên hai trục',
    chay: (page) =>
      a5ONhap.kiem(
        page,
        page.locator(NUT_LUU),
        FORM_THONG_TIN,
        `${FORM_THONG_TIN} input[autocomplete="name"]`,
      ),
  },
]);

// --- Ca theo spec màn (F2 bổ sung, lô D): DOM mới của Screens/03 ---------------------------------------------------
// Chạy ở `rong-sang` (test không thẻ); khổ đặt bằng `setViewportSize` như phép đo A9, nên cho cùng kết quả ở mọi project.
const KHO_DUOI_XS = { width: 390, height: 844 } as const; // dưới `$bp-xs` (480)
const KHO_RONG = { width: 1280, height: 800 } as const;
const GHI_CHU_BAT_BUOC = 'Trường có dấu * là bắt buộc.';

test.describe('hồ sơ cá nhân — theo spec màn', () => {
  test('ghi chú "Trường có dấu * là bắt buộc" mở đầu CẢ HAI form, đứng trước ô nhập đầu tiên', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    for (const form of [FORM_THONG_TIN, FORM_MAT_KHAU]) {
      const ghiChu = page.locator(`${form} > p`).first();
      await expect(ghiChu, `${form}: phần tử đầu tiên của form là ghi chú`).toHaveText(
        GHI_CHU_BAT_BUOC,
      );
      const hop = await ghiChu.boundingBox();
      const o = await page.locator(`${form} core-form-field`).first().boundingBox();
      expect(
        hop && o && hop.y + hop.height <= o.y + DUNG_SAI_PX,
        `${form}: ghi chú nằm TRÊN ô đầu`,
      ).toBe(true);
    }
    // Mỗi form đúng một câu — không lặp ghi chú ở từng ô.
    await expect(page.getByText(GHI_CHU_BAT_BUOC, { exact: true })).toHaveCount(2);
  });

  test('họ tên bắt buộc mang dấu *; số điện thoại và ngôn ngữ thì không', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    const truong = page.locator(`${FORM_THONG_TIN} core-form-field`);
    await expect(truong).toHaveCount(3);
    await expect(truong.nth(0).locator('label')).toContainText('*');
    await expect(truong.nth(1).locator('label')).not.toContainText('*');
    await expect(truong.nth(2).locator('label')).not.toContainText('*');
  });

  test('tên đăng nhập và email hiện bằng Descriptions, không còn ô nhập chỉ đọc', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    const dl = page.locator('main dl');
    await expect(dl).toHaveCount(1);
    // Hai cặp nhãn–giá trị, đúng thứ tự spec: tên đăng nhập rồi email; giá trị lấy từ GET hồ sơ.
    await expect(dl.locator('dt')).toHaveCount(2);
    await expect(dl.locator('dd').nth(0)).toHaveText('an.nv');
    await expect(dl.locator('dd').nth(1)).toHaveText('an.nv@don-vi-mau.example');
    // Không ô nhập nào mang tên đăng nhập hay email; không ô `readonly` nào ở trang.
    await expect(
      page.locator('main input[readonly], main input[aria-readonly="true"]'),
    ).toHaveCount(0);
    await expect(page.locator('main input[value="an.nv"]')).toHaveCount(0);
    // Form thông tin chỉ còn ba trường sửa được: họ tên, số điện thoại, ngôn ngữ.
    await expect(page.locator(`${FORM_THONG_TIN} :is(input, select)`)).toHaveCount(3);
  });

  test('email chưa đặt: Descriptions vẫn đủ hai mục, giá trị email không rỗng và không lộ null', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoTrongTruong()])(page, apiGia);
    await expect(page.locator('main dl dd')).toHaveCount(2);
    const email = (await page.locator('main dl dd').nth(1).innerText()).trim();
    expect(email.length, 'giá trị email của hồ sơ không email không được rỗng').toBeGreaterThan(0);
    expect(email).not.toMatch(/null|undefined|NaN/);
  });

  test('nút Lưu và Đổi mật khẩu: ở chân thẻ, ngoài <form>, thuộc tính form trỏ đúng form, mỗi thẻ đúng một nút gửi', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    const caKiem = [
      { nut: NUT_LUU, form: FORM_THONG_TIN, id: ID_FORM_THONG_TIN },
      { nut: NUT_DOI_MAT_KHAU, form: FORM_MAT_KHAU, id: ID_FORM_MAT_KHAU },
    ];
    for (const { nut, form, id } of caKiem) {
      const n = page.locator(nut);
      await expect(n, `${id}: đúng một nút gửi nối form bằng thuộc tính form`).toHaveCount(1);
      await expect(
        n.locator('xpath=ancestor::form'),
        `${id}: nút nằm ngoài mọi <form>`,
      ).toHaveCount(0);
      await expect(
        n.locator('xpath=ancestor::*[@coreCardFooter]'),
        `${id}: nút ở chân thẻ`,
      ).toHaveCount(1);
      // Trình duyệt nối nút với form theo thuộc tính `form` (`HTMLButtonElement.form`), không theo cây DOM.
      const noiVoi = await n.evaluate((e) => (e as HTMLButtonElement).form?.id ?? null);
      expect(noiVoi, `${id}: HTMLButtonElement.form`).toBe(id);
      await expect(page.locator(form)).toHaveAttribute('id', id);
      // Form không còn nút nào bên trong.
      await expect(page.locator(`${form} button[type=submit]`)).toHaveCount(0);
      // Thẻ chứa nút có đúng một nút gửi.
      await expect(
        n.locator('xpath=ancestor::core-card[1]').locator('button[type=submit]'),
        `${id}: thẻ chỉ có một nút gửi`,
      ).toHaveCount(1);
    }
  });

  test('bấm nút Lưu ở chân thẻ chỉ gửi form thông tin: lỗi hiện ở họ tên, ô mật khẩu không bị đụng', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    // Xoá họ tên KHÔNG qua bàn phím/focus: rời ô bằng cách bấm sang nút đã tự làm ô "đã chạm" và hiện lỗi, nên lỗi
    // sẽ hiện dù nút có gửi đúng form hay không. Đặt giá trị trực tiếp để lỗi chỉ có thể đến từ lần gửi.
    const hoTen = page.locator(`${FORM_THONG_TIN} input[autocomplete="name"]`);
    await hoTen.evaluate((e: HTMLInputElement) => {
      e.value = '';
      e.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.locator(`${FORM_THONG_TIN} input[aria-invalid="true"]`)).toHaveCount(0);
    await page.locator(NUT_LUU).click();
    await expect(page.locator(`${FORM_THONG_TIN} input[aria-invalid="true"]`)).toHaveCount(1);
    await expect(page.locator(`${FORM_MAT_KHAU} input[aria-invalid="true"]`)).toHaveCount(0);
  });

  test('bấm nút Đổi mật khẩu ở chân thẻ chỉ gửi form mật khẩu: lỗi hiện ở ô mật khẩu, họ tên không bị đụng', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    await page.locator(NUT_DOI_MAT_KHAU).click();
    await expect(page.locator(`${FORM_MAT_KHAU} input[aria-invalid="true"]`).first()).toBeVisible();
    await expect(page.locator(`${FORM_THONG_TIN} input[aria-invalid="true"]`)).toHaveCount(0);
  });

  test('Enter trong ô họ tên gửi form thông tin dù nút gửi nằm ngoài form', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    const hoTen = page.locator(`${FORM_THONG_TIN} input[autocomplete="name"]`);
    await hoTen.fill('');
    await hoTen.press('Enter');
    await expect(hoTen).toHaveAttribute('aria-invalid', 'true');
  });

  test('dưới $bp-xs nút ở chân CẢ BA thẻ giãn hết bề rộng nội dung của chân thẻ', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoMangCoDacQuyen()])(page, apiGia);
    await page.setViewportSize(KHO_DUOI_XS);
    await choTrangYen(page);
    const d = await doNutChanThe(page);
    expect(d, 'ba thẻ, mỗi thẻ một nút ở chân').toHaveLength(3);
    for (const [i, k] of d.entries()) {
      expect(
        Math.abs(k.nut - k.chan),
        `thẻ ${i + 1}: nút rộng ${k.nut}px, nội dung chân thẻ rộng ${k.chan}px — spec đòi nút giãn hết`,
      ).toBeLessThanOrEqual(DUNG_SAI_PX);
    }
  });

  test('từ $bp-xs trở lên nút ở chân thẻ giữ bề rộng theo nội dung, không giãn', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoMangCoDacQuyen()])(page, apiGia);
    await page.setViewportSize(KHO_RONG);
    await choTrangYen(page);
    const d = await doNutChanThe(page);
    expect(d).toHaveLength(3);
    for (const [i, k] of d.entries()) {
      expect(k.nut, `thẻ ${i + 1}: nút ${k.nut}px so với chân thẻ ${k.chan}px`).toBeLessThan(
        k.chan / 2,
      );
    }
  });

  test('hồ sơ không mang cờ: chỉ hai thẻ, hai nút ở chân; không có thẻ cờ đặc quyền', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/ho-so', [...kb, hoSoDayDu()])(page, apiGia);
    await expect(page.locator('.cot-noi-dung > core-card')).toHaveCount(2);
    await expect(page.locator('[coreCardFooter] button')).toHaveCount(2);
  });
});

/**
 * Bề rộng nút ở chân từng thẻ và bề rộng NỘI DUNG của chân thẻ — vùng `[coreCardFooter]` của trang (khe chân của
 * `Card`, Card.md §API) trừ đệm ngang. `Card` sinh từ NXT chiếu khe này trực tiếp, không bọc thêm phần tử nào.
 */
async function doNutChanThe(page: Page): Promise<{ nut: number; chan: number }[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('.cot-noi-dung > core-card')).map((the) => {
      const nut = the.querySelector('[coreCardFooter] button') as HTMLElement;
      const chan = nut.closest('[coreCardFooter]') as HTMLElement;
      const s = getComputedStyle(chan);
      return {
        nut: Math.round(nut.getBoundingClientRect().width * 10) / 10,
        chan:
          Math.round(
            (chan.getBoundingClientRect().width -
              parseFloat(s.paddingLeft) -
              parseFloat(s.paddingRight)) *
              10,
          ) / 10,
      };
    }),
  );
}
