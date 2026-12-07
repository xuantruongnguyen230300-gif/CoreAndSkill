import { Injectable, signal } from '@angular/core';

/** Ba trạng thái người dùng chọn được — DESIGN.md §8. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** CÙNG khoá mà script nội tuyến của index.html đọc trước khi trang vẽ (fe-ui-conventions.md §3.5). */
const KHOA_LUU_THEME = 'theme';

/**
 * Dấu tắt chuyển tiếp trên gốc, đứng đúng quãng đổi `data-core-color` (ADR-0173 quyết định 7). Luật CSS đi cùng ở
 * `src/styles/styles.scss` (lớp `core.reset`): có dấu thì mọi `transition` về `none`. Không có nó, các control mang chuyển
 * tiếp màu (nút, mục danh sách, chữ `Segmented`, `Tabs`) đổi màu chậm hơn phần còn lại khi bật sáng ↔ tối.
 */
const DAU_DOI_THEME = 'data-core-theme-switching';

/**
 * Đọc/ghi CÙNG khoá `localStorage` và CÙNG thuộc tính `data-core-color` mà script nội tuyến trong
 * `index.html` đã áp trước khung hình đầu tiên. KHÔNG áp lại thuộc tính lúc khởi tạo — script đã
 * áp; áp lại ở đây là dùng một cơ chế phản ứng chậm hơn (đợi Angular khởi động xong), gây đúng
 * cái nháy trắng mà script kia sinh ra để tránh (fe-ui-conventions.md §3.5, DESIGN.md §8).
 *
 * `setPreference` dành cho một `ThemeToggle` sẽ dựng ở pha có `platform/shell` — F1 chỉ cần cơ
 * chế, chưa có control nào gọi tới nó.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _preference = signal<ThemePreference>(this.docTuLuuTru());

  /** Mã hẹn gỡ dấu `DAU_DOI_THEME` ở khung kế; `null` khi không có dấu nào đang chờ gỡ. */
  private maGoDau: number | null = null;

  /** Lựa chọn HIỆN TẠI của người dùng — không phải chế độ đang hiển thị (`system` không lộ ra ở đây). */
  readonly preference = this._preference.asReadonly();

  setPreference(preference: ThemePreference): void {
    this.ghiVaoLuuTru(preference);
    this.apDungThuocTinh(preference);
    this._preference.set(preference);
  }

  /** Giá trị lạ hoặc đọc lỗi (chế độ riêng tư, dung lượng đầy) suy giảm êm về mặc định — DESIGN.md §8: mặc định là sáng. */
  private docTuLuuTru(): ThemePreference {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KHOA_LUU_THEME);
    } catch {
      raw = null;
    }
    return raw === 'dark' || raw === 'light' || raw === 'system' ? raw : 'light';
  }

  private ghiVaoLuuTru(preference: ThemePreference): void {
    try {
      localStorage.setItem(KHOA_LUU_THEME, preference);
    } catch {
      // Lưu thất bại — không chặn người dùng đổi giao diện, chỉ mất khả năng nhớ cho lần sau.
    }
  }

  /**
   * Hợp đồng theme của token sinh (ADR-0139 quyết định 11): `data-core-color` nhận `light`, `dark`, `auto`;
   * lựa chọn `system` đặt `auto` — khối `[data-core-color="auto"]` trong `@media (prefers-color-scheme: dark)` của
   * `sinh-ngu-nghia.css` quyết theo hệ điều hành.
   *
   * Đổi thật sự (giá trị mới khác giá trị đang áp) thì tắt chuyển tiếp trong một khung (ADR-0173 quyết định 7): gắn
   * `DAU_DOI_THEME`, đổi thuộc tính, ép trình duyệt tính lại kiểu khi dấu còn — kiểu mới áp thẳng, không chuyển tiếp —,
   * rồi gỡ dấu ở khung kế. Chỉ chặn được lần đổi do ứng dụng gọi; `auto` đổi theo hệ điều hành ở giữa chừng thì không.
   */
  private apDungThuocTinh(preference: ThemePreference): void {
    const goc = document.documentElement;
    const moi = preference === 'system' ? 'auto' : preference;
    if (goc.getAttribute('data-core-color') === moi) return;
    if (this.maGoDau !== null) cancelAnimationFrame(this.maGoDau);
    goc.setAttribute(DAU_DOI_THEME, '');
    goc.setAttribute('data-core-color', moi);
    // Đọc kiểu đã tính để ép tính lại ngay khi dấu còn; thiếu bước này, gỡ dấu ở khung kế vẫn có thể kịp thấy kiểu cũ.
    void getComputedStyle(goc).color;
    this.maGoDau = requestAnimationFrame(() => {
      this.maGoDau = null;
      goc.removeAttribute(DAU_DOI_THEME);
    });
  }
}
