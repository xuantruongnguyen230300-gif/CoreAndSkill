import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CORE_ICONS, type CoreIconData, type CoreIconName } from './sinh-du-lieu-icon';

export type CoreIconSize = 'sm' | 'md' | 'lg';

// Bảng tra theo chuỗi: khoá `CoreIconName` chặt cho `name`, nhưng đường phòng thủ (Icon.md, trạng thái `error`)
// phải chịu được tên không có trong bảng. Gán thẳng, không ép kiểu.
const BANG_TRA: Readonly<Record<string, CoreIconData | undefined>> = CORE_ICONS;

/** Đường vẽ của một icon sau khi gộp: một `d` cho mọi đường nét, các `d` tô giữ riêng. */
export interface CoreIconDuongVe {
  /** Mọi đường nét của icon gộp thành MỘT `d` — nhiều đường con trong một `<path>`; `null` khi icon không có nét. */
  readonly net: string | null;
  readonly dac: readonly string[];
}

// Một số của cú pháp đường SVG: dấu tuỳ chọn, phần thập phân, số mũ (`-5.5`, `.5`, `1e-3`).
const SO = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?`;
const MOVETO_TUONG_DOI = new RegExp(String.raw`^m\s*(${SO})\s*,?\s*(${SO})\s*,?\s*`);

/**
 * Viết lại `m x y …` đầu một đường thành `M x y l …`. `m` đầu một đường là toạ độ tuyệt đối, nhưng khi đường đó đứng sau
 * một đường khác trong cùng `d` thì nó thành tương đối với điểm hiện tại — sai chỗ. Cặp toạ độ ngầm theo sau `m` là
 * `lineto` TƯƠNG ĐỐI, nên phải giữ nghĩa đó bằng `l` tường minh.
 */
function moTuyetDoi(d: string): string {
  const k = MOVETO_TUONG_DOI.exec(d);
  if (!k) return d;
  const con = d.slice(k[0].length);
  return `M${k[1]} ${k[2]}${/^[+\-.\d]/.test(con) ? 'l' : ''}${con}`;
}

/**
 * Gộp mọi đường nét thành một `d`. Nét không phụ thuộc quy tắc tô, nên một `<path>` nhiều đường con vẽ đúng như nhiều
 * `<path>` cùng kiểu nét — mà mỗi icon chỉ còn một phần tử `path` (ngân sách DOM của danh sách, ADR-0146 quyết định 2;
 * Icon.md mục *Ổn định bố cục, hiệu năng*). Đường tô giữ riêng từng `path`: gộp hình tô có thể đục lỗ theo quy tắc `nonzero`.
 */
export function gopDuongVe(du: CoreIconData): CoreIconDuongVe {
  return {
    net: du.paths.length ? du.paths.map(moTuyetDoi).join('') : null,
    dac: du.fills ?? [],
  };
}

// Gộp một lần cho mỗi tên, dùng chung cho mọi phần tử icon cùng tên (100 hàng lưới cùng một icon Sửa).
const DA_GOP = new Map<string, CoreIconDuongVe>();
function duongVeCua(ten: string): CoreIconDuongVe | null {
  const du = BANG_TRA[ten];
  if (!du) return null;
  let v = DA_GOP.get(ten);
  if (!v) {
    v = gopDuongVe(du);
    DA_GOP.set(ten, v);
  }
  return v;
}

/**
 * Design/Components/Icon.md, Icons.md §1. Mã riêng: vẽ một icon Lucide bằng `<svg viewBox="0 0 24 24">` — mọi đường nét
 * của dữ liệu gộp trong MỘT `<path>` (`gopDuongVe`), chấm đặc mỗi cái một `<path>`; nét `currentColor`, không tô, độ dày
 * nét là token (ADR-0144 quyết định 6). Ràng buộc thuộc tính `d`, không `innerHTML`.
 * Giữ hợp đồng mà mã sinh gọi tới: lớp `CoreIcon`, selector `core-icon`, lớp chủ `core-icon` (CSS sinh của
 * tag, form-field… chọn `> .core-icon`), input `name`/`size`/`label`, cỡ kế thừa qua `--core-icon-size`.
 * Trang trí theo mặc định (`aria-hidden`); `label` chỉ cho icon mang nghĩa mà không có chữ đi kèm.
 */
@Component({
  selector: 'core-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
  host: {
    class: 'core-icon',
    '[attr.data-icon]': 'name()',
    '[attr.data-size]': 'size() ?? null',
  },
})
export class CoreIcon {
  /** Tên icon — kiểu hợp các khoá của `CORE_ICONS`, nên gõ sai trong template tĩnh là lỗi lúc build. */
  readonly name = input.required<CoreIconName>();
  /** sm · md · lg. Không đặt thì kế thừa `--core-icon-size` của component chứa icon. */
  readonly size = input<CoreIconSize>();
  /** Tên truy cập, chuỗi đã dịch. Chỉ cho icon mang nghĩa mà không có chữ đi kèm. */
  readonly label = input<string | null>(null);

  /** Đường vẽ của tên; tên không có trong bảng (đường phòng thủ) thì `null` — vẽ `svg` rỗng, không ném lỗi. */
  protected readonly duongVe = computed<CoreIconDuongVe | null>(() => duongVeCua(this.name()));
}
