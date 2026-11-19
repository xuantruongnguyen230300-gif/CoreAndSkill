import type { Page } from '@playwright/test';

import type { ApiGia } from '../ha-tang/api-gia';
import { TRACE_ID_GIA } from '../ha-tang/envelope';
import { expect, test } from '../ha-tang/fixture';
import { loiHeThongKhongLuong } from '../du-lieu-gia/chung';
import { kichBanChuaDangNhap, kichBanQuanTriDonVi } from '../du-lieu-gia/kich-ban';
import { chanChunkLazy } from '../man/ca-chunk-loi';
import { t } from '../man/dich';
import {
  cauCuaHop,
  hopLoi,
  kiemMotHopLoi,
  moiHopThongBao,
  nutDongHop,
} from '../man/ca-hop-thong-bao';

// CA GHIM HÀNH VI CỦA KÊNH LỖI DO TẦNG `core/` PHÁT HIỆN — lập từ bước 2.0b của lô gỡ PrimeNG (ADR-0131 quyết định
// 17), đổi kênh theo ADR-0142: lỗi của lớp xuyên suốt và lỗi tải phần mã hiện bằng HỘP THÔNG BÁO (Fiori
// `MessageBox.error`, `DialogService.notify` qua cổng `BEN_HIEN_LOI`), không bằng toast. Toast chỉ còn cho tin
// thành công/thông tin (Toast.md). Ý nghĩa giữ: đúng một thông điệp mỗi lỗi, câu đã dịch, `traceId` tới tay người
// dùng, lỗi không tự biến mất, nút "Tải lại trang" kèm lỗi tải phần mã. Đổi có chủ đích (Dialog.md, chốt M8 của lô 3):
// hộp là hộp chặn nên NHẬN focus khi mở; ý nghĩa của ca "không cướp focus" cũ — người dùng không mất chỗ đang gõ —
// chuyển thành "đóng hộp thì focus về đúng ô đang gõ, nội dung gõ dở còn nguyên". Hai lỗi liên tiếp không còn hai
// thông điệp cùng hiện: mỗi lúc một hộp, lỗi tới sau xếp hàng (ADR-0142 quyết định 5).
//
// Truy vấn theo vai, tên truy cập, chữ đọc từ `vi.json` — không lớp CSS (`e2e/man/ca-hop-thong-bao.ts`).
const O_TEN = '#dang-nhap-ten-dang-nhap';
const O_MAT_KHAU = '#dang-nhap-mat-khau';
const GO_DO = 'mat-khau-dang-go';

const duongDanHienTai = (url: string): string => {
  const u = new URL(url);
  return u.pathname + u.search;
};

// --- Lỗi xuyên suốt (500) ở đăng nhập: hộp lỗi kèm traceId ------------------------------------------------------

// Máy đã nhớ đơn vị `SO-GD` (khoá `core.last-tenant-code`) nên ô Đơn vị chọn sẵn và form chỉ thiếu tên đăng nhập, mật khẩu —
// gõ hai ô đó rồi Enter là gửi được (ADR-0162: ô Đơn vị bắt buộc, FE chặn gửi khi chưa chọn).
async function moDangNhapVoiLoi500(page: Page, apiGia: ApiGia): Promise<void> {
  apiGia.khaiBao(...kichBanChuaDangNhap(), {
    phuongThuc: 'POST',
    duongDan: '/core/auth/login',
    phanHoi: loiHeThongKhongLuong(),
    loiCoChuY: true,
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('core.last-tenant-code', 'SO-GD');
    } catch {
      // Trang about:blank không có localStorage — không phải lỗi.
    }
  });
  await page.goto('/dang-nhap');
  await expect(page.locator('h1')).toBeVisible();
  // Danh sách đơn vị về thì form mới mở khoá; gõ trước đó thì ô còn `disabled`.
  await expect(page.locator(O_TEN)).toBeEnabled();
  await page.locator(O_TEN).fill('nguoi-dung');
  await page.locator(O_MAT_KHAU).fill(GO_DO);
}

test.describe('hộp thông báo lỗi xuyên suốt — 500 ở đăng nhập', () => {
  test('hiện đúng một hộp: vai alertdialog, tiêu đề "Lỗi", câu lỗi đã dịch, traceId ở vùng chi tiết', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);

    await page.locator(O_MAT_KHAU).press('Enter');

    await kiemMotHopLoi(page, TRACE_ID_GIA);
    // Khu lỗi của khung xác thực không hiện lần hai cùng lỗi đó (lớp xuyên suốt → câu của màn là `null`).
    await expect(page.locator('main core-alert')).toHaveCount(0);
  });

  test('trình đọc màn hình nghe được lỗi: hộp có tên (tiêu đề) và mô tả (câu lỗi), focus vào trong hộp', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);

    await page.locator(O_MAT_KHAU).press('Enter');

    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    await expect(hop).toHaveAccessibleName(t('chung.thongBao.loi'));
    expect((await cauCuaHop(hop)).length, 'aria-describedby trỏ tới câu lỗi').toBeGreaterThan(10);
    // Vai `alertdialog` được đọc khi focus đi vào hộp — focus ở nút đầu của chân.
    await expect(nutDongHop(hop)).toBeFocused();
  });

  test('hai lần lỗi liên tiếp → mỗi lần đúng một hộp, hộp sau chỉ mở khi hộp trước đã đóng; nút đóng mang tên', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);

    await page.locator(O_MAT_KHAU).press('Enter');
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    await expect(moiHopThongBao(page)).toHaveCount(1);
    await expect(nutDongHop(hop)).toHaveAccessibleName(/\S/);
    await nutDongHop(hop).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);

    await page.locator(O_MAT_KHAU).fill(GO_DO);
    await page.locator(O_MAT_KHAU).press('Enter');

    await expect(hopLoi(page)).toBeVisible();
    await expect(moiHopThongBao(page)).toHaveCount(1);
  });

  test('bấm "Đóng" → hộp biến mất, không hộp nào khác hiện; Escape cũng đóng hộp', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);
    await page.locator(O_MAT_KHAU).press('Enter');
    await expect(hopLoi(page)).toBeVisible();

    await nutDongHop(hopLoi(page)).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);

    await page.locator(O_MAT_KHAU).fill(GO_DO);
    await page.locator(O_MAT_KHAU).press('Enter');
    await expect(hopLoi(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(moiHopThongBao(page)).toHaveCount(0);
  });

  test('🛑 hộp lỗi KHÔNG tự đóng: vẫn còn sau 8,5 giây, chỉ nút đóng mới đóng được', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);
    await page.locator(O_MAT_KHAU).press('Enter');
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();

    await page.waitForTimeout(8500);
    await expect(hop).toBeVisible();

    await nutDongHop(hop).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);
  });

  test('hộp mở thì nhận focus (hộp chặn); đóng hộp → focus về đúng ô đang gõ, nội dung gõ dở còn nguyên', async ({
    page,
    apiGia,
  }) => {
    await moDangNhapVoiLoi500(page, apiGia);
    await page.locator(O_MAT_KHAU).focus();

    await page.keyboard.press('Enter');
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();
    await page.waitForTimeout(300);
    await expect(hop.locator(':focus')).toHaveCount(1);

    await page.keyboard.press('Escape');
    await expect(moiHopThongBao(page)).toHaveCount(0);
    await expect(page.locator(O_MAT_KHAU)).toBeFocused();
    await expect(page.locator(O_MAT_KHAU)).toHaveValue(GO_DO);
    await expect(page.locator(O_TEN)).toHaveValue('nguoi-dung');
  });
});

// --- Không tải được phần mã khi đã có màn: hộp lỗi kèm nút "Tải lại trang" --------------------------------------

test.describe('hộp "Tải lại trang" — phần mã hỏng khi đã có màn đang hiện', () => {
  const LIEN_KET_TRANG_CHU = 'a[href="/trang-chu"]';
  const TIEU_DE_KHONG_CO_QUYEN = 'Không có quyền truy cập';
  const NUT_TAI_LAI = () => t('trangLoi.khongTaiDuoc.taiLai');

  async function vaoManRoiChan(page: Page, apiGia: ApiGia) {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    const chan = await chanChunkLazy(page, apiGia);
    await page.goto('/khong-co-quyen');
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    chan.bat();
    return chan;
  }

  test('hộp lỗi (alertdialog) mang câu và nút "Tải lại trang"; màn giữ nguyên, URL ở lại', async ({
    page,
    apiGia,
  }) => {
    await vaoManRoiChan(page, apiGia);

    await page.locator(LIEN_KET_TRANG_CHU).first().click();

    const hop = await kiemMotHopLoi(page, null);
    await expect(hop.getByRole('button', { name: NUT_TAI_LAI() })).toBeVisible();
    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen');
  });

  test('focus vào nút "Đóng" (nút đầu của chân) khi hộp mở, Tab tới nút "Tải lại trang"; đóng hộp → focus về liên kết đã bấm', async ({
    page,
    apiGia,
  }) => {
    await vaoManRoiChan(page, apiGia);
    const lienKet = page.locator(LIEN_KET_TRANG_CHU).first();
    await lienKet.focus();
    await page.keyboard.press('Enter');
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();

    const nuts = hop.getByRole('button');
    await expect(nuts).toHaveCount(2);
    // Dialog.md §Chân hộp, §Focus lúc mở — hộp thông báo: nút Đóng đứng TRƯỚC, nút hành động sau; focus vào nút Đóng.
    await expect(nuts.nth(0)).toHaveAccessibleName(t('chung.dong'));
    await expect(nuts.nth(1)).toHaveAccessibleName(NUT_TAI_LAI());
    await expect(nuts.nth(0)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(nuts.nth(1)).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(nutDongHop(hop)).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(moiHopThongBao(page)).toHaveCount(0);
    await expect(lienKet).toBeFocused();
  });

  test('bấm "Tải lại trang" → tải lại toàn trang tại địa chỉ hiện tại, hộp biến mất cùng trang cũ', async ({
    page,
    apiGia,
  }) => {
    const chan = await vaoManRoiChan(page, apiGia);
    await page.locator(LIEN_KET_TRANG_CHU).first().click();
    const hop = hopLoi(page);
    await expect(hop).toBeVisible();

    chan.tat();
    await Promise.all([
      page.waitForEvent('load'),
      hop.getByRole('button', { name: NUT_TAI_LAI() }).click(),
    ]);

    await expect(page.locator('h1')).toHaveText(TIEU_DE_KHONG_CO_QUYEN);
    await expect(moiHopThongBao(page)).toHaveCount(0);
    expect(duongDanHienTai(page.url())).toBe('/khong-co-quyen');
  });
});
