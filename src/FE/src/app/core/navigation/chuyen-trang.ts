import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  type EnvironmentProviders,
  Injectable,
  Injector,
  afterNextRender,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * Đường dẫn của một URL KHÔNG kể query, fragment. Hai lần điều hướng có cùng chuỗi này chỉ khác query hay fragment — đúng loại
 * lần đổi trang, lọc, tìm, sắp xếp của lưới (`ListStateStore` điều hướng với `queryParamsHandling: 'merge'` mỗi lần).
 */
export function duongDanKhongQuery(url: string): string {
  return url.split(/[?#]/, 1)[0];
}

/** Dấu "khối của trang mới đang vào" — CSS (`src/styles/_chuyen-trang.scss`) chỉ chạy hoạt cảnh khối khi có dấu này. */
export const DAU_KHOI_VAO = 'data-core-khoi-vao';
/** Bậc lần lượt cao nhất: khối thứ mười trở đi hiện cùng khối thứ mười (DESIGN.md §7 *Trần*). */
const BAC_TOI_DA = 9;
/** Giữ dấu bấy lâu rồi gỡ — lớn hơn trần 700 ms của một lần dựng màn, nên gỡ không cắt hoạt cảnh nào đang chạy. */
const HAN_DAU_MS = 1000;
/** Phần tử chủ của màn: anh em đứng sau `<router-outlet>` trong vùng nội dung của khung. */
const CHU_MAN = '.core-app-shell__main > router-outlet ~ *';

/**
 * Dấu nhánh mờ thiết kế sẵn (ADR-0173 quyết định 6): chỉ riêng phần tử mang dấu ra khỏi khối giảm chuyển động F63, nên khi giảm
 * chuyển động khối vẫn mờ vào ngắn theo token `-duration-reduced` của vai `page-enter` — không trượt, không lần lượt.
 */
const DAU_MO_SAN = 'data-core-fade';

function danhDau(el: Element, bac: number): void {
  el.setAttribute(DAU_KHOI_VAO, '');
  el.setAttribute(DAU_MO_SAN, '');
  (el as HTMLElement).style.setProperty('--_bac-khoi', String(Math.min(bac, BAC_TOI_DA)));
  setTimeout(() => {
    el.removeAttribute(DAU_KHOI_VAO);
    el.removeAttribute(DAU_MO_SAN);
    (el as HTMLElement).style.removeProperty('--_bac-khoi');
  }, HAN_DAU_MS);
}

/**
 * Đánh dấu các khối của màn vừa được kích hoạt để chúng mờ vào lần lượt (DESIGN.md §7 hàng *Chuyển trang*). Khối là con trực
 * tiếp của phần tử chủ màn. Khối nào BỌC `core-card` thì dấu đặt lên từng thẻ ngoài cùng của nó, không đặt lên phần tử bọc:
 * `opacity` nhỏ hơn 1 trên tổ tiên của thẻ kính biến tổ tiên thành gốc phông nền (ADR-0171); bậc của thẻ = bậc khối cộng chỉ
 * số của thẻ trong cha. Chỉ đánh dấu phần tử ĐANG có mặt — khối chèn vào sau đó (dữ liệu về, thông báo bật lên) không chạy lại.
 */
export function danhDauKhoiTrang(goc: ParentNode): void {
  const chu = goc.querySelector(CHU_MAN);
  if (!chu) return;
  Array.from(chu.children).forEach((khoi, i) => {
    const the =
      khoi.localName === 'core-card'
        ? []
        : Array.from(khoi.querySelectorAll('core-card')).filter(
            (c) => !c.parentElement?.closest('core-card'),
          );
    if (the.length === 0) {
      danhDau(khoi, i);
      return;
    }
    for (const c of the) {
      danhDau(c, i + Array.from(c.parentElement?.children ?? []).indexOf(c));
    }
  });
}

/**
 * Chuyển trang (Design/DESIGN.md §7 hàng *Chuyển trang*; ADR-0173 phương án F): chỉ chiều vào, bằng CSS lúc dựng màn — không
 * View Transitions. Phần tử chủ của màn mới trượt lên khi nó được dựng (CSS thuần, `src/styles/_chuyen-trang.scss`); các khối
 * của nó mờ vào lần lượt, chỉ khi mang `DAU_KHOI_VAO`. Dịch vụ này đặt dấu đúng lúc tuyến kích hoạt: khi một lần điều hướng
 * xong mà đường dẫn (không kể query, fragment) khác lần trước, ngay sau lần vẽ kế — màn mới đã có mặt. Không đặt dấu ở:
 * lần điều hướng đầu (chỉ trượt) và điều hướng chỉ đổi query, fragment (router dùng lại component, lưới đổi trang, lọc, tìm
 * tức thì). Khối chèn vào sau đó không mang dấu nên không chạy lại.
 */
@Injectable({ providedIn: 'root' })
export class ChuyenTrangService {
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  /** `null` cho tới khi có lần điều hướng đầu. */
  private duongDanTruoc: string | null = null;

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((e) => this.khiDieuHuongXong(e.urlAfterRedirects));
  }

  private khiDieuHuongXong(url: string): void {
    const duongDan = duongDanKhongQuery(url);
    const doi = this.duongDanTruoc !== null && this.duongDanTruoc !== duongDan;
    this.duongDanTruoc = duongDan;
    if (!doi) return;
    // Sau lần vẽ kế: router đã dựng màn mới ở lần điều hướng này, khối của nó đã nằm trong DOM.
    afterNextRender(() => danhDauKhoiTrang(this.doc), { injector: this.injector });
  }
}

/**
 * Một lời gọi ở composition root: `provideChuyenTrang()` cạnh `provideRouter(routes)`. Dự án dựng trên Core không gọi thì
 * không có khối lần lượt (chỉ phần trượt của CSS), không vỡ gì.
 */
export function provideChuyenTrang(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      inject(ChuyenTrangService);
    }),
  ]);
}
