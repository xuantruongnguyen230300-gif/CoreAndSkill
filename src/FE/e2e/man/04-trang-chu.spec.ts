import type { Locator, Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { DUNG_SAI_PX, choTrangYen, docToken } from '../ha-tang/lop-a/chung';
import {
  kichBanChaoCore,
  kichBanQuanTriDonVi,
  kichBanVanHanhHeThong,
} from '../du-lieu-gia/kich-ban';
import {
  dangXuatThanhCong,
  menuLoiTai,
  menuLoiTatNhieuDang,
  menuQuanTriDonVi,
  menuRong,
  meDaDangNhap,
  phienQuanTriDonVi,
  QUYEN_QUAN_TRI_DON_VI,
} from '../du-lieu-gia/phien';
import {
  kichBanTrangNongHo,
  tongQuanNongNghiep,
  tongQuanNongNghiepDto,
} from '../du-lieu-gia/trang-chu-nong-nghiep';
import { danhSachDonViDangNhap } from '../du-lieu-gia/don-vi-dang-nhap';
import { hoSoDayDu } from '../du-lieu-gia/ho-so';
import { TRACE_ID_GIA } from '../ha-tang/envelope';
import { vaoVaKiemMotH1 } from './ca-khoi';
import { kiemMotHopLoi, moiHopThongBao, nutDongHop } from './ca-hop-thong-bao';
import { t } from './dich';
import { moManDangTai, moManVaoH1, phuManTrongKhung } from './ca-trong-khung';

// Ca khói F2 cho docs/Design/Screens/04-trang-chu.md và khung ứng dụng (00-khung-ung-dung.md): trang chủ
// luôn nằm trong khung, nên các ca ở đây cũng chạy khung với các trạng thái menu.
test.describe('trang chủ và khung ứng dụng — ca khói', () => {
  test('quản trị đơn vị: vào /trang-chu, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await vaoVaKiemMotH1(page, '/trang-chu');
  });

  // Trang chủ Nông nghiệp (Screens/79, ADR-0175 quyết định 3): người dùng đơn vị không liên kết nông hộ thấy dashboard
  // đơn vị — khối nào vẽ do máy chủ quyết (khối thiếu quyền nguồn là `null`), trang không đòi quyền riêng.
  test('quản trị đơn vị (không liên kết nông hộ): /trang-chu là dashboard đơn vị — bảy thẻ số, ba biểu đồ, bảng việc quá hạn', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await vaoVaKiemMotH1(page, '/trang-chu');
    await expect(page.locator('h1')).toHaveText('Trang chủ');
    await expect(page.locator('main core-stat')).toHaveCount(7);
    await expect(page.locator('main core-chart')).toHaveCount(3);
    const bang = page.locator('main app-home-overdue-block');
    await expect(bang).toHaveCount(1);
    await expect(bang.locator('h2')).toHaveText('Công việc quá hạn nhiều nhất');
    await expect(bang).toContainText('Bón phân');
    await expect(bang).toContainText('Tưới nước');
    // Không còn trang chào của Core cho người dùng đơn vị: không <nav> lối tắt.
    await expect(page.locator('main nav[aria-label="Lối tắt"]')).toHaveCount(0);
  });

  test('thiếu quyền mọi nguồn (mọi khối null): rơi về trang chào của Core, có <nav> lối tắt', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(
      ...kichBanQuanTriDonVi(),
      tongQuanNongNghiep({
        ...tongQuanNongNghiepDto(),
        seasonsRunning: null,
        overdueTasks: null,
        pendingTasks: null,
        pendingRequisitions: null,
        pendingProduceReceipts: null,
        households: null,
        plotAreaHa: null,
        tasksByStatus: null,
        seasonsByStatus: null,
        diaryMonths: null,
        topOverdueTasks: null,
      }),
    );
    await vaoVaKiemMotH1(page, '/trang-chu');
    await expect(page.locator('main core-stat')).toHaveCount(0);
    await expect(page.locator('main core-chart')).toHaveCount(0);
    await expect(page.locator('main nav[aria-label="Lối tắt"]')).toHaveCount(1);
  });

  test('tài khoản Nông hộ (liên kết một hộ): /trang-chu là trang của hộ — năm thẻ số, bảng việc cần làm, không biểu đồ', async ({
    page,
    apiGia,
  }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), ...kichBanTrangNongHo());
    await vaoVaKiemMotH1(page, '/trang-chu');
    await expect(page.locator('h1')).toHaveText('Trang chủ');
    await expect(page.getByText('Số liệu của nông hộ Nguyễn Thị Xuân.')).toHaveCount(1);
    await expect(page.locator('main core-stat')).toHaveCount(5);
    await expect(page.locator('main core-chart')).toHaveCount(0);
    const viec = page.locator('main app-home-todo-block');
    await expect(viec).toHaveCount(1);
    await expect(viec.locator('h2')).toHaveText('Việc cần làm của tôi');
    await expect(viec).toContainText('Bón phân');
    await expect(viec).toContainText('Làm cỏ');
  });

  test('URL gốc / chuyển sang trang chủ, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi());
    await vaoVaKiemMotH1(page, '/');
    await page.waitForURL('**/trang-chu');
  });

  test('tài khoản vận hành hệ thống: vào /trang-chu, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanVanHanhHeThong());
    await vaoVaKiemMotH1(page, '/trang-chu');
  });

  test('họ tên và tên đơn vị rất dài: đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(
      ...kichBanQuanTriDonVi(),
      meDaDangNhap(
        phienQuanTriDonVi({
          fullName:
            'Nguyễn Thị Thuỳ Dương Phương Anh Bảo Châu Minh Khuê Thanh Tâm Hồng Ngọc Diễm Quỳnh Như Ý Lan Chi Hoa',
          tenantName:
            'Ban Quản lý các dự án đầu tư xây dựng công trình giao thông và hạ tầng kỹ thuật đô thị khu vực phía Nam',
        }),
      ),
    );
    await vaoVaKiemMotH1(page, '/trang-chu');
  });

  test('menu rỗng: khung vẫn dựng, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), menuRong());
    await vaoVaKiemMotH1(page, '/trang-chu');
  });

  test('menu lỗi tải có chủ ý: khung vẫn dựng, đúng một h1', async ({ page, apiGia }) => {
    apiGia.khaiBao(...kichBanQuanTriDonVi(), menuLoiTai());
    await vaoVaKiemMotH1(page, '/trang-chu');
  });
});

// --- Lưới giao diện, đợt 2 (T3 lượt b của ADR-0117): trang chủ và khung ứng dụng -----------------------------------
// Trạng thái lấy từ mục *Trạng thái* của 00-khung-ung-dung.md (Sidebar theo menu: đang tải · rỗng · lỗi) — trang chủ
// đi theo trạng thái menu của khung — nên các trạng thái dưới đây dựng khối lối tắt thật của trang (thẻ lối tắt, `Card`
// đang tải, `EmptyState` rỗng/lỗi) và chạy lớp A + axe trên chính chúng; cấu trúc của từng trạng thái kiểm ở describe
// *trang chủ — theo spec màn* cuối tệp. Phép đo riêng của Sidebar/Topbar (khung đầy đủ từ `vua` = 1024px = `$bp-lg`,
// drawer ở `hep`) chưa bật: AppShell.md §Responsive khai một điểm ngắt duy nhất `$bp-lg`.
const MAN = '04-trang-chu';

phuManTrongKhung(MAN, [
  {
    ten: 'mặc định (quản trị đơn vị)',
    macDinh: true,
    mo: moManVaoH1('/trang-chu', kichBanQuanTriDonVi()),
  },
  { ten: 'mặc định (vận hành hệ thống)', mo: moManVaoH1('/trang-chu', kichBanVanHanhHeThong()) },
  {
    ten: 'họ tên và tên đơn vị rất dài',
    mo: moManVaoH1('/trang-chu', [
      ...kichBanQuanTriDonVi(),
      meDaDangNhap(
        phienQuanTriDonVi({
          fullName:
            'Nguyễn Thị Thuỳ Dương Phương Anh Bảo Châu Minh Khuê Thanh Tâm Hồng Ngọc Diễm Quỳnh Như Ý Lan Chi Hoa',
          tenantName:
            'Ban Quản lý các dự án đầu tư xây dựng công trình giao thông và hạ tầng kỹ thuật đô thị khu vực phía Nam',
        }),
      ),
    ]),
  },
  {
    ten: 'khung đang tải menu',
    mo: moManDangTai('/trang-chu', kichBanChaoCore(), menuQuanTriDonVi(), {
      chiBao: 'core-sidenav [aria-busy="true"]',
    }),
  },
  { ten: 'khung menu rỗng', mo: moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuRong()]) },
  {
    ten: 'khung lỗi tải menu',
    mo: moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTai()]),
  },
]);

// --- Ca theo spec màn (F2 bổ sung, lô D): Screens/04-trang-chu.md — PageHeader, lối tắt theo menu, các trạng thái -----
// Chạy ở `rong-sang` (test không thẻ); khổ đặt bằng `setViewportSize` nên cho cùng kết quả ở mọi project.
const LOI_TAT = 'main nav[aria-label="Lối tắt"]';
const THE_LOI_TAT = `${LOI_TAT} core-card`;
const KHO_RONG = { width: 1280, height: 800 } as const;
const KHO_HEP = { width: 390, height: 844 } as const;

/** `href` của mọi liên kết trong một thẻ lối tắt, theo thứ tự DOM. */
const hrefTrongThe = (the: Locator) =>
  the.locator('ul a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));

// Thương hiệu ở thanh trên cùng (AppShell.md mục *Thương hiệu*, người dùng chốt 2026-11-17): ô logo vuông bo góc mang
// chữ viết tắt, tên sản phẩm đậm, tên đơn vị nhỏ bên dưới; dải thu hẹp thì chỉ còn ô logo. Khổ cố định 1280px để dải
// đầy đủ (từ 1100px) — dưới đó dải tự thu hẹp và ca "đủ chữ" không đo được.
test.describe('khung ứng dụng — thương hiệu ở thanh trên cùng', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('ô logo vuông mang chữ viết tắt, tên sản phẩm, tên đơn vị; bấm ☰ thu dải thì chỉ còn ô logo, tên vẫn là tên truy cập', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    const brand = page.locator('core-topbar core-brand');
    const o = brand.locator('.core-brand__mark');
    // Khẳng định quan hệ, không giá trị: tệp Core không mang tên sản phẩm (ADR-0176).
    await expect(o).toHaveText(/^\S{1,3}$/);
    const tenSanPham = ((await brand.locator('.core-brand__name').textContent()) ?? '').trim();
    expect(tenSanPham, 'tên sản phẩm khác rỗng').not.toBe('');
    await expect(brand.locator('.core-brand__subtitle')).toHaveText('Đơn vị mẫu');
    const hop = (await o.boundingBox())!;
    expect(hop.width).toBe(hop.height);
    await expect(brand).not.toHaveAttribute('data-compact', /.*/);

    await page.getByRole('button', { name: t('khung.dieuHuong.thuGon') }).click();

    await expect(brand).toHaveAttribute('data-compact', 'true');
    await expect(o).toBeVisible();
    const ten = (await brand.locator('.core-brand__name').boundingBox())!;
    expect(ten.width).toBeLessThanOrEqual(1);
    // Tên truy cập của liên kết trang chủ chứa đúng chuỗi tên sản phẩm đọc ở trên.
    const thoat = tenSanPham.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(page.locator('core-topbar a[href="/trang-chu"]')).toHaveAccessibleName(
      new RegExp(thoat),
    );
  });
});

test.describe('trang chủ — theo spec màn', () => {
  test('PageHeader: <h1> là tiêu đề tuyến, lời chào hai tham số (họ tên, tên đơn vị) nằm ở mô tả', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    await expect(page.locator('h1')).toHaveText('Trang chủ');
    await expect(
      page.getByText('Xin chào, Nguyễn Văn An. Bạn đang làm việc tại Đơn vị mẫu.', { exact: true }),
    ).toHaveCount(1);
    // Lời chào không nằm trong <h1> (spec: phương án "h1 là lời chào" bị loại).
    await expect(page.locator('h1')).not.toContainText('Xin chào');
  });

  test('lối tắt là landmark <nav> riêng, tên khác tên của dải điều hướng chính', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    await expect(page.locator(LOI_TAT)).toHaveCount(1);
    const nhan = await page
      .locator('nav[aria-label]')
      .evaluateAll((n) => n.map((x) => x.getAttribute('aria-label')));
    expect(nhan, 'có đủ hai landmark điều hướng').toContain('Lối tắt');
    expect(new Set(nhan).size, `hai vùng điều hướng phải phân biệt được: ${nhan.join(' | ')}`).toBe(
      nhan.length,
    );
  });

  test('quản trị đơn vị: MỘT thẻ "Quản trị" (h2) với hai liên kết đúng thứ tự máy chủ, không có lối tắt về chính trang chủ', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    const the = page.locator(THE_LOI_TAT);
    await expect(the).toHaveCount(1);
    await expect(the.locator('h2')).toHaveText('Quản trị');
    expect(await hrefTrongThe(the)).toEqual(['/quan-tri/nguoi-dung', '/quan-tri/vai-tro']);
    await expect(page.locator(`${LOI_TAT} a[href="/trang-chu"]`)).toHaveCount(0);
    // Nhãn lối tắt là bản dịch của labelKey, không phải khoá thô.
    await expect(the.locator('ul a')).toHaveText(['Người dùng', 'Vai trò']);
  });

  test('mỗi lối tắt có icon trang trí (aria-hidden) khi mục menu có icon', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    const lienKet = page.locator(`${THE_LOI_TAT} ul a`);
    await expect(lienKet).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      const icon = lienKet.nth(i).locator('core-icon');
      await expect(icon, `liên kết ${i + 1}`).toHaveCount(1);
      await expect(icon.locator('svg').first()).toHaveAttribute('aria-hidden', 'true');
    }
  });

  test('menu nhiều dạng: thẻ không heading cho mục gốc có route, thẻ có heading cho nhóm, mục cha không con có route thì KHÔNG vẽ thẻ', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTatNhieuDang()])(page, apiGia);
    const the = page.locator(THE_LOI_TAT);
    await expect(
      the,
      'hai thẻ: mục gốc có route, nhóm Quản trị — không có thẻ "Nhật ký hoạt động"',
    ).toHaveCount(2);
    // Thẻ đầu: nhóm "mục gốc có route", KHÔNG heading; thẻ sau: nhóm có heading h2.
    await expect(the.nth(0).locator('h2, h3, h4')).toHaveCount(0);
    expect(await hrefTrongThe(the.nth(0))).toEqual(['/he-thong/don-vi']);
    await expect(the.nth(1).locator('h2')).toHaveText('Quản trị');
    expect(await hrefTrongThe(the.nth(1))).toEqual(['/quan-tri/nguoi-dung', '/quan-tri/vai-tro']);
    await expect(page.locator(`${LOI_TAT} a[href="/trang-chu"]`)).toHaveCount(0);
    await expect(page.locator(`${LOI_TAT} :text("Nhật ký hoạt động")`)).toHaveCount(0);
  });

  test('mục menu `icon: null`: liên kết vẽ đúng một core-icon mặc định `record` (aria-hidden)', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTatNhieuDang()])(page, apiGia);
    for (const href of ['/he-thong/don-vi', '/quan-tri/vai-tro']) {
      const icon = page.locator(`${LOI_TAT} a[href="${href}"] core-icon`);
      await expect(icon, href).toHaveCount(1);
      await expect(icon, href).toHaveAttribute('data-icon', 'record');
      await expect(icon.locator('svg').first(), href).toHaveAttribute('aria-hidden', 'true');
    }
    const coTen = page.locator(`${LOI_TAT} a[href="/quan-tri/nguoi-dung"] core-icon`);
    await expect(coTen).toHaveCount(1);
    // Tên SAP-icons của mục trong dữ liệu giả (`menuLoiTatNhieuDang`) — vẽ đúng tên máy chủ trả.
    await expect(coTen).toHaveAttribute('data-icon', 'group');
  });

  test('lưới lối tắt: hai thẻ cạnh nhau ở khổ rộng, xếp một cột ở khổ hẹp', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTatNhieuDang()])(page, apiGia);
    const hop = async () => {
      await choTrangYen(page);
      const the = page.locator(THE_LOI_TAT);
      const [a, b] = [await the.nth(0).boundingBox(), await the.nth(1).boundingBox()];
      if (!a || !b) throw new Error('không đo được hai thẻ lối tắt');
      return { a, b };
    };
    await page.setViewportSize(KHO_RONG);
    const rong = await hop();
    expect(rong.b.x, 'khổ rộng: thẻ thứ hai bên phải thẻ thứ nhất').toBeGreaterThan(
      rong.a.x + rong.a.width - 1,
    );
    expect(Math.abs(rong.b.y - rong.a.y), 'khổ rộng: hai thẻ cùng hàng').toBeLessThanOrEqual(
      DUNG_SAI_PX,
    );
    await page.setViewportSize(KHO_HEP);
    const hep = await hop();
    expect(Math.abs(hep.b.x - hep.a.x), 'khổ hẹp: hai thẻ thẳng cột').toBeLessThanOrEqual(
      DUNG_SAI_PX,
    );
    expect(hep.b.y, 'khổ hẹp: thẻ thứ hai nằm DƯỚI thẻ thứ nhất').toBeGreaterThanOrEqual(
      hep.a.y + hep.a.height - DUNG_SAI_PX,
    );
  });

  test('đang tải: một thẻ state=loading (aria-busy) cạnh vùng ẩn đọc "Đang tải…", chưa có EmptyState, chưa có <nav> lối tắt', async ({
    page,
    apiGia,
  }) => {
    const don = await moManDangTai('/trang-chu', kichBanChaoCore(), menuQuanTriDonVi(), {
      chiBao: `main core-card [aria-busy="true"], main core-card[aria-busy="true"]`,
    })(page, apiGia);
    try {
      await expect(page.locator('main core-card')).toHaveCount(1);
      await expect(page.locator('main core-empty-state')).toHaveCount(0);
      await expect(page.locator(LOI_TAT)).toHaveCount(0);
      await expect(
        page.locator('main [aria-live="polite"]').filter({ hasText: 'Đang tải' }),
      ).toHaveCount(1);
      // PageHeader vẫn hiện ngay: phiên đã có trước khi vào khung.
      await expect(page.locator('h1')).toHaveText('Trang chủ');
    } finally {
      if (don) don();
    }
    // Menu về thì khối đổi sang lối tắt.
    await expect(page.locator(THE_LOI_TAT)).toHaveCount(1);
  });

  test('rỗng (menu về nhưng chỉ có mục trang chủ): EmptyState no-permission, h2, KHÔNG có nút, không có <nav> lối tắt', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanVanHanhHeThong())(page, apiGia);
    const rong = page.locator('main core-empty-state');
    await expect(rong).toHaveCount(1);
    await expect(rong).toHaveAttribute('data-variant', 'no-permission');
    await expect(rong.locator('h2')).toHaveText('Chưa có chức năng nào được cấp');
    await expect(rong).toContainText('Liên hệ quản trị viên của đơn vị để được cấp quyền.');
    await expect(rong.locator('button, a')).toHaveCount(0);
    await expect(page.locator(LOI_TAT)).toHaveCount(0);
  });

  test('rỗng (menu rỗng hẳn): cũng EmptyState no-permission', async ({ page, apiGia }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuRong()])(page, apiGia);
    await expect(page.locator('main core-empty-state')).toHaveAttribute(
      'data-variant',
      'no-permission',
    );
    await expect(page.locator(LOI_TAT)).toHaveCount(0);
  });

  test('lỗi tải menu (500): hộp lỗi kèm traceId; đóng hộp → EmptyState error, h2, nút "Thử lại"; không có <nav> lối tắt', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTai()])(page, apiGia);
    // 5xx thuộc lớp lỗi xuyên suốt: hộp thông báo lỗi kèm traceId (ADR-0142), khối lỗi của trang không lặp câu.
    await nutDongHop(await kiemMotHopLoi(page, TRACE_ID_GIA)).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);
    const loi = page.locator('main core-empty-state');
    await expect(loi).toHaveCount(1);
    await expect(loi).toHaveAttribute('data-variant', 'error');
    await expect(loi.locator('h2')).toHaveText('Không tải được danh sách chức năng');
    await expect(loi.getByRole('button', { name: 'Thử lại' })).toHaveCount(1);
    await expect(page.locator(LOI_TAT)).toHaveCount(0);
  });

  test('lỗi tải menu → bấm "Thử lại" ở trang: cả trang và dải điều hướng cùng về loading, rồi lối tắt hiện', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanChaoCore(), menuLoiTai()])(page, apiGia);
    await nutDongHop(await kiemMotHopLoi(page, TRACE_ID_GIA)).click();
    let giaiPhong!: () => void;
    const cho = new Promise<void>((xong) => (giaiPhong = xong));
    apiGia.khaiBao({ ...menuQuanTriDonVi(), cho });
    try {
      await page.locator('main core-empty-state').getByRole('button', { name: 'Thử lại' }).click();
      await expect(page.locator('main core-card')).toHaveCount(1);
      await expect(page.locator('main core-empty-state')).toHaveCount(0);
      await expect(page.locator('core-sidenav [aria-busy="true"]').first()).toBeAttached();
    } finally {
      giaiPhong();
    }
    await expect(page.locator(THE_LOI_TAT)).toHaveCount(1);
    await expect(page.locator('main core-empty-state')).toHaveCount(0);
  });
});

// --- Khung: menu tài khoản theo `ui5-user-menu` (Screens/00 *Sơ đồ bố cục*; AppShell.md mục *Menu tài khoản*) ---------
// Nghiệp vụ giữ: Hồ sơ → `/ho-so`, Đăng xuất luôn cuối; chọn thì lớp nổi đóng, focus về nút. Hình theo Fiori: lớp nổi có
// tên, đầu (ảnh đại diện, họ tên h2, tên đơn vị) không bấm được, danh sách `role="menu"`, chân là nút "Đăng xuất" không đỏ.
test.describe('khung — menu tài khoản', () => {
  const HO_TEN = 'Nguyễn Văn An';
  const DON_VI = 'Đơn vị mẫu';
  const nhan = () => t('khung.taiKhoan.moMenu', { hoTen: HO_TEN, tenDonVi: DON_VI });
  const nutTaiKhoan = (page: Page) =>
    page.getByRole('banner').getByRole('button', { name: nhan(), exact: true });
  const lopNoi = (page: Page) => page.getByRole('dialog', { name: nhan(), exact: true });

  test('mở: lớp nổi có tên; đầu là ảnh đại diện lg, họ tên (h2), tên đơn vị; danh sách role=menu có "Hồ sơ cá nhân"; chân là nút "Đăng xuất" không đỏ', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', kichBanChaoCore())(page, apiGia);
    const nut = nutTaiKhoan(page);
    await expect(nut).toHaveAttribute('aria-haspopup', 'dialog');

    await nut.click();

    const lop = lopNoi(page);
    await expect(lop).toBeVisible();
    await expect(nut).toHaveAttribute('aria-expanded', 'true');
    await expect(lop.locator('core-avatar')).toHaveAttribute('data-size', 'lg');
    await expect(lop.getByRole('heading', { level: 2 })).toHaveText(HO_TEN);
    await expect(lop.getByText(DON_VI, { exact: true })).toBeVisible();
    const menu = lop.getByRole('menu');
    await expect(menu.getByRole('menuitem')).toHaveText([t('hoSo.tieuDe')]);
    const dangXuat = lop.getByRole('button', { name: t('xacThuc.dangXuat'), exact: true });
    await expect(dangXuat).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: t('xacThuc.dangXuat') })).toHaveCount(0);
    // Đăng xuất đứng cuối lớp nổi, sau danh sách.
    const [hMenu, hNut] = [await menu.boundingBox(), await dangXuat.boundingBox()];
    expect(hNut!.y, 'nút chân nằm dưới danh sách').toBeGreaterThanOrEqual(hMenu!.y + hMenu!.height);
    const mauNut = await dangXuat.evaluate((e) => getComputedStyle(e).color);
    expect(mauNut, 'nút Đăng xuất không tô đỏ').not.toBe(
      await docToken(page, 'color', 'var(--core-color-text-danger)'),
    );
  });

  test('Escape đóng lớp nổi, focus về nút tài khoản; chọn "Hồ sơ cá nhân" → đóng, tới /ho-so', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1('/trang-chu', [...kichBanQuanTriDonVi(), hoSoDayDu()])(page, apiGia);
    const nut = nutTaiKhoan(page);
    await nut.click();
    await expect(lopNoi(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(lopNoi(page)).toHaveCount(0);
    await expect(nut).toHaveAttribute('aria-expanded', 'false');
    await expect(nut).toBeFocused();

    await nut.click();
    await lopNoi(page)
      .getByRole('menuitem', { name: t('hoSo.tieuDe') })
      .click();
    await expect(lopNoi(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/ho-so$/);
  });

  test('bấm "Đăng xuất" ở chân: gửi đăng xuất rồi về màn đăng nhập', async ({ page, apiGia }) => {
    // Về màn đăng nhập là màn gọi `GET /core/auth/tenants` ngay (ADR-0162): ca đó phải có, không thì lưới đỏ vì request chưa khai.
    await moManVaoH1('/trang-chu', [
      ...kichBanQuanTriDonVi(),
      dangXuatThanhCong(),
      danhSachDonViDangNhap(),
    ])(page, apiGia);
    await nutTaiKhoan(page).click();

    await lopNoi(page)
      .getByRole('button', { name: t('xacThuc.dangXuat'), exact: true })
      .click();

    await expect(page).toHaveURL(/\/dang-nhap$/);
    await expect(page.locator('h1')).toHaveText(t('xacThuc.dangNhap.tieuDe'));
  });
});
