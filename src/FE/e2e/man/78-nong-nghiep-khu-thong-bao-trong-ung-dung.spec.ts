import type { Page } from '@playwright/test';

import { expect, test } from '../ha-tang/fixture';
import { TRACE_ID_GIA } from '../ha-tang/envelope';
import { kichBanChaoCore } from '../du-lieu-gia/kich-ban';
import { chuongKhongCoThongBao } from '../du-lieu-gia/khoi-dong';
import {
  SO_CHUA_DOC_MAU,
  THONG_BAO_MAU,
  danhSachThongBaoCoDuLieu,
  danhSachThongBaoLoiTai,
  danhSachThongBaoRong,
} from '../du-lieu-gia/thong-bao';
import { kiemMotHopLoi, moiHopThongBao, nutDongHop } from './ca-hop-thong-bao';
import { moManDangTai, moManVaoH1, phuManTrongKhung } from './ca-trong-khung';
import { t } from './dich';

// Lưới giao diện và ca theo spec cho docs/Design/Screens/78-nong-nghiep-khu-thong-bao-trong-ung-dung.md: trang
// `/thong-bao` (mục *Trang thông báo* → *Trạng thái*) và badge của chuông ở thanh đầu (mục *Chuông thông báo* → *Câu chữ*,
// "99+" khi từ 100). Dữ liệu giả theo docs/contracts/notifications.md. Truy vấn theo vai trò ARIA và chữ đọc từ vi.json —
// không bám bộ chọn của component trang.
const MAN = '78-nong-nghiep-khu-thong-bao-trong-ung-dung';
const DS = '/thong-bao';
/** Số chưa đọc vượt ngưỡng hiển thị của badge (99). */
const NHIEU_CHUA_DOC = 150;

const tieuDeMau = (i: number): string => t(`khuThongBao.mau.${THONG_BAO_MAU[i]!.code}.tieuDe`);

/** Nút chuông ở thanh đầu, tìm theo tên truy cập (có số chưa đọc thì tên mang số). */
const nutChuong = (page: Page, chuaDoc: number) =>
  page.getByRole('banner').getByRole('button', {
    name:
      chuaDoc > 0
        ? t('khuThongBao.chuong.nhanChuaDoc', { count: chuaDoc })
        : t('khuThongBao.chuong.nhan'),
    exact: true,
  });

phuManTrongKhung(MAN, [
  {
    ten: 'trang · mặc định (có dữ liệu)',
    macDinh: true,
    mo: moManVaoH1(DS, [
      ...kichBanChaoCore(),
      chuongKhongCoThongBao(SO_CHUA_DOC_MAU),
      danhSachThongBaoCoDuLieu(),
    ]),
  },
  {
    // Lần tải đầu: thân thẻ ở `aria-busy`, khung giữ chỗ sau khoảng trễ LW14.
    ten: 'trang · đang tải',
    mo: moManDangTai(DS, kichBanChaoCore(), danhSachThongBaoCoDuLieu(), {
      chiBao: 'main [aria-busy="true"]',
    }),
  },
  {
    ten: 'trang · rỗng — chưa có thông báo nào',
    mo: moManVaoH1(DS, [...kichBanChaoCore(), danhSachThongBaoRong()]),
  },
  {
    ten: 'trang · rỗng — đã đọc hết',
    mo: moManVaoH1(`${DS}?chuaDoc=true`, [...kichBanChaoCore(), danhSachThongBaoRong()]),
  },
  {
    ten: 'trang · lỗi tải',
    mo: moManVaoH1(DS, [...kichBanChaoCore(), danhSachThongBaoLoiTai()]),
  },
  {
    ten: 'chuông · badge 99+',
    mo: moManVaoH1(DS, [
      ...kichBanChaoCore(),
      chuongKhongCoThongBao(NHIEU_CHUA_DOC),
      danhSachThongBaoCoDuLieu(),
    ]),
  },
]);

test.describe('khu thông báo — theo spec màn', () => {
  test('trang có dữ liệu: h1 là tiêu đề trang; mỗi thông báo một h2 dựng từ mã; chỉ thông báo chưa đọc có nút "Đánh dấu đã đọc"', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(DS, [
      ...kichBanChaoCore(),
      chuongKhongCoThongBao(SO_CHUA_DOC_MAU),
      danhSachThongBaoCoDuLieu(),
    ])(page, apiGia);
    const main = page.getByRole('main');
    await expect(page.locator('h1')).toHaveText(t('khuThongBao.trang.tieuDe'));
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([tieuDeMau(0), tieuDeMau(1)]);
    await expect(
      main.getByRole('button', {
        name: t('khuThongBao.dong.danhDauDaDocNhan', { title: tieuDeMau(0) }),
        exact: true,
      }),
    ).toHaveCount(1);
    await expect(
      main.getByRole('button', {
        name: t('khuThongBao.dong.danhDauDaDocNhan', { title: tieuDeMau(1) }),
        exact: true,
      }),
    ).toHaveCount(0);
    // Có thông báo chưa đọc → nút "Đánh dấu tất cả đã đọc" hiện.
    await expect(
      page.getByRole('button', { name: t('khuThongBao.panel.danhDauTatCa'), exact: true }),
    ).toHaveCount(1);
  });

  test('rỗng — chưa có thông báo nào ("Tất cả"): một h2 câu trang.rong, không nút, không nút "Đánh dấu tất cả"', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(DS, [...kichBanChaoCore(), danhSachThongBaoRong()])(page, apiGia);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(t('khuThongBao.trang.rong'));
    await expect(
      main.getByRole('button', { name: t('khuThongBao.trang.xemTatCa'), exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: t('khuThongBao.panel.danhDauTatCa'), exact: true }),
    ).toHaveCount(0);
  });

  test('rỗng — đã đọc hết ("Chưa đọc"): câu khác ca "Tất cả", nút "Xem tất cả thông báo" về bộ lọc "Tất cả"', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(`${DS}?chuaDoc=true`, [...kichBanChaoCore(), danhSachThongBaoRong()])(
      page,
      apiGia,
    );
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(
      t('khuThongBao.panel.hetChuaDoc'),
    );
    expect(t('khuThongBao.panel.hetChuaDoc')).not.toBe(t('khuThongBao.trang.rong'));
    const nut = main.getByRole('button', { name: t('khuThongBao.trang.xemTatCa'), exact: true });
    await expect(nut).toHaveCount(1);
    await nut.click();
    await expect(page).not.toHaveURL(/chuaDoc=true/);
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(t('khuThongBao.trang.rong'));
  });

  test('lỗi tải (500): hộp lỗi kèm traceId; đóng hộp → khối lỗi h2 và nút "Thử lại"', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(DS, [...kichBanChaoCore(), danhSachThongBaoLoiTai()])(page, apiGia);
    await nutDongHop(await kiemMotHopLoi(page, TRACE_ID_GIA)).click();
    await expect(moiHopThongBao(page)).toHaveCount(0);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(t('khuThongBao.panel.loi'));
    await expect(main.getByRole('button', { name: t('chung.thuLai'), exact: true })).toHaveCount(1);
  });

  test(`chuông: từ 100 chưa đọc thì badge hiện "${t('khuThongBao.chuong.nhieu')}", tên truy cập mang đủ số`, async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(DS, [
      ...kichBanChaoCore(),
      chuongKhongCoThongBao(NHIEU_CHUA_DOC),
      danhSachThongBaoCoDuLieu(),
    ])(page, apiGia);
    const nut = nutChuong(page, NHIEU_CHUA_DOC);
    await expect(nut).toHaveCount(1);
    await expect(nut.getByText(t('khuThongBao.chuong.nhieu'), { exact: true })).toBeVisible();
    await expect(nut.getByText(String(NHIEU_CHUA_DOC), { exact: true })).toHaveCount(0);
  });

  test('chuông: không có chưa đọc thì tên truy cập là "Thông báo", không badge', async ({
    page,
    apiGia,
  }) => {
    await moManVaoH1(DS, [...kichBanChaoCore(), danhSachThongBaoRong()])(page, apiGia);
    const nut = nutChuong(page, 0);
    await expect(nut).toHaveCount(1);
    await expect(nut.getByText(t('khuThongBao.chuong.nhieu'), { exact: true })).toHaveCount(0);
  });
});
