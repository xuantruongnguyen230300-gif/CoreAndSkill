// Hộp thông báo của `DialogService.notify` — Fiori `MessageBox` (Design/Components/Dialog.md *Biến thể*, ADR-0142).
// Lỗi do tầng `core/` tự phát hiện (lớp lỗi xuyên suốt của interceptor, tải phần mã hỏng) hiện bằng hộp này qua cổng
// `BEN_HIEN_LOI`, không bằng toast: vai `alertdialog`, tên là tiêu đề "Lỗi", mô tả là câu lỗi, `traceId` trong vùng
// "Xem chi tiết", chân dồn phải — nút Đóng trước, nút hành động (nếu có) sau (Dialog.md §Chân hộp). Truy vấn theo vai, tên truy cập, chữ đọc từ
// `vi.json` — không lớp CSS.
import type { Locator, Page } from '@playwright/test';

import { expect } from '../ha-tang/fixture';
import { t } from './dich';

/** Mọi hộp thông báo đang mở — kể cả hộp mà vai đã bị che (đếm "đúng một" phải thấy cả hộp thứ hai nếu có). */
export const moiHopThongBao = (page: Page): Locator => page.locator('[role="alertdialog"]');

/** Hộp thông báo lỗi đang mở, tìm theo vai và tên truy cập (tiêu đề `chung.thongBao.loi`). */
export const hopLoi = (page: Page): Locator =>
  page.getByRole('alertdialog', { name: t('chung.thongBao.loi'), exact: true });

/** Nút Đóng ở chân hộp — nút đầu của chân, nhận focus lúc mở (Dialog.md §Focus lúc mở — hộp thông báo). */
export const nutDongHop = (hop: Locator): Locator =>
  hop.getByRole('button', { name: t('chung.dong'), exact: true });

/**
 * Nút "Đã hiểu" của hộp thông báo `warning` không kèm hành động: MỘT nút chính thay "Đóng" (Dialog.md, bảng *Hộp thông báo*,
 * hàng `warning`). Nhận focus lúc mở như nút Đóng.
 */
export const nutDaHieuHop = (hop: Locator): Locator =>
  hop.getByRole('button', { name: t('chung.daHieu'), exact: true });

/** Câu của hộp: phần tử mà `aria-describedby` của hộp trỏ tới — đúng câu trình đọc màn hình đọc khi hộp mở. */
export async function cauCuaHop(hop: Locator): Promise<string> {
  return hop.evaluate((h) => {
    const ids = (h.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    return ids.map((id) => document.getElementById(id)?.textContent?.trim() ?? '').join(' ');
  });
}

/** Mở vùng "Xem chi tiết" (mẫu APG disclosure) rồi trả vùng đó; vùng đã mở thì nút báo `aria-expanded="true"`. */
export async function moChiTietHop(hop: Locator): Promise<Locator> {
  const nut = hop.getByRole('button', { name: t('chung.xemChiTiet'), exact: true });
  await nut.click();
  await expect(nut).toHaveAttribute('aria-expanded', 'true');
  const vung = hop.getByRole('region', { name: t('chung.xemChiTiet'), exact: true });
  await expect(vung).toBeVisible();
  return vung;
}

/**
 * Khẳng định đúng một hộp lỗi đang mở, mang câu đã dịch (không khoá thô, không lẫn mã theo dõi), và — khi có —
 * `traceId` nằm trong vùng chi tiết kèm nhãn `chung.thongBao.maTheoDoi`. Trả hộp để ca gọi bấm tiếp.
 */
export async function kiemMotHopLoi(page: Page, traceId: string | null): Promise<Locator> {
  const hop = hopLoi(page);
  await expect(hop).toBeVisible();
  await expect(moiHopThongBao(page)).toHaveCount(1);
  await expect(hop).toHaveAttribute('aria-modal', 'true');
  const cau = await cauCuaHop(hop);
  expect(cau.length, 'câu lỗi đã dịch, không rỗng').toBeGreaterThan(10);
  expect(cau).not.toMatch(/loi\.CORE\./);
  if (traceId === null) {
    await expect(hop.getByRole('button', { name: t('chung.xemChiTiet'), exact: true })).toHaveCount(0);
    return hop;
  }
  expect(cau, 'mã theo dõi không nằm trong câu — nằm ở vùng chi tiết').not.toContain(traceId);
  const chiTiet = await moChiTietHop(hop);
  await expect(chiTiet).toHaveText(t('chung.thongBao.maTheoDoi', { traceId }));
  return hop;
}
