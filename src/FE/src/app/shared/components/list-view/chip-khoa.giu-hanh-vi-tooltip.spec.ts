import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoreChipKhoa } from './chip-khoa.component';
import type { ChipLoc } from './chip-loc';

/**
 * GIỮ HÀNH VI TRƯỚC KHI GỠ PRIMENG — ADR-0131 quyết định 17, bước 2.0b, lượt B/6 (Tooltip).
 *
 * Chip chỉ đọc (`core-chip-khoa`) bọc một `<span tabindex="0" aria-disabled="true">` trong `coreTooltip`: đây là chỗ
 * DUY NHẤT mà tooltip có phần tử neo nhận focus được, nên là chỗ ghim hành vi bàn phím — hiện NGAY khi focus, `Escape`
 * ẩn mà KHÔNG lấy mất focus, rời focus thì ẩn — và hành vi chuột (hiện sau độ trễ). Mô tả có khi hộp hiện: phần tử
 * neo mang `aria-describedby` trỏ tới chữ lý do.
 *
 * Ca này từng đi qua màn "Vai trò"; từ 2026-11-17 hai màn danh sách không còn vẽ chip đơn vị (người dùng chốt), nên
 * hành vi được ghim thẳng ở component chip chỉ đọc — vẫn là mã của Core cho điều kiện hệ thống khác. Chỉ truy vấn theo
 * vai trò (`tooltip`), `aria-*`, `tabindex`, focus và trạng thái hiện/ẩn — không lớp `.p-*`.
 *
 * Độ trễ chuột: ghim "không hiện ngay, hiện trước 1,5 giây", không ghim đúng 320 ms (Tooltip.md ghi 320, NXT SPEC
 * ghi 300 — con số là quyết định của `design-expert`).
 */

const LY_DO = 'Khong doi duoc phan nay';
const CHIP: ChipLoc = {
  key: 'dk-he-thong',
  label: 'Dieu kien he thong',
  value: 'Cty A',
  removable: false,
  lockReason: LY_DO,
};

@Component({
  imports: [CoreChipKhoa],
  template: `<core-chip-khoa [chips]="chips" />`,
})
class Host {
  readonly chips: readonly ChipLoc[] = [CHIP];
}

const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));

describe('CoreChipKhoa — giữ hành vi Tooltip (chip chỉ đọc bị khoá)', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    fixture.destroy();
    el.remove();
  });

  /** Chip: phần tử nhận focus, báo khoá bằng `aria-disabled`, mang chữ "Dieu kien he thong: Cty A". */
  function chip(): HTMLElement {
    const c = Array.from(
      el.querySelectorAll<HTMLElement>('[tabindex="0"][aria-disabled="true"]'),
    ).find((e) => (e.textContent ?? '').includes('Dieu kien he thong: Cty A'));
    if (!c) throw new Error('Không thấy chip chỉ đọc');
    return c;
  }

  function moTa(dieuKhien: Element): string {
    return (dieuKhien.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => (document.getElementById(id)?.textContent ?? '').trim())
      .join(' ')
      .trim();
  }

  /** Rê chuột như trình duyệt thật (xem spec Ma trận phân quyền). */
  function reChuot(e: Element): void {
    for (let n: Element | null = e; n && n !== document.documentElement; n = n.parentElement) {
      n.dispatchEvent(new MouseEvent('pointerenter', { bubbles: false }));
      n.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    }
    e.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    e.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }));
  }

  /** Hộp lời chú NHÌN THẤY được (không tính phần tử `sr-only` 1px, nếu có). */
  function loiChuNhinThay(): Element | undefined {
    return Array.from(document.querySelectorAll('[role="tooltip"]')).find((e) => {
      const r = e.getBoundingClientRect();
      return (
        (e.textContent ?? '').trim() === LY_DO &&
        r.width >= 8 &&
        r.height >= 8 &&
        getComputedStyle(e).visibility !== 'hidden'
      );
    });
  }

  async function doDoTre(hanMs: number): Promise<number | null> {
    const batDau = performance.now();
    while (performance.now() - batDau < hanMs) {
      fixture.detectChanges();
      if (loiChuNhinThay()) return performance.now() - batDau;
      await cho(10);
    }
    return null;
  }

  async function choAn(): Promise<void> {
    for (let i = 0; i < 100 && loiChuNhinThay(); i++) {
      await cho(20);
      fixture.detectChanges();
    }
  }

  it('chip chỉ đọc: nhận focus bàn phím (tabindex=0) và báo khoá bằng aria-disabled, không phải disabled', () => {
    expect(chip().tabIndex).toBe(0);
    expect(chip().getAttribute('aria-disabled')).toBe('true');
    expect(chip().hasAttribute('disabled')).toBe(false);
  });

  // ĐỔI GIÁ TRỊ MONG ĐỢI theo Tooltip.md hàng 8 (đã duyệt): không còn "kênh nghe" thường trực — mô tả chỉ có
  // khi lời chú hiện; focus hiện đồng bộ nên mô tả đã có mặt khi trình đọc màn hình đọc chip.
  it('chip chỉ đọc: chưa tương tác thì chưa có mô tả; nhận focus → phần tử neo mang mô tả = lý do khoá', () => {
    expect(moTa(chip())).toBe('');

    chip().focus();

    expect(moTa(chip())).toBe(LY_DO);
  });

  it('chưa tương tác → chưa có hộp lời chú nhìn thấy', () => {
    expect(loiChuNhinThay()).toBeUndefined();
  });

  it('focus bàn phím vào chip → hộp lời chú hiện NGAY (không chờ độ trễ của chuột)', async () => {
    chip().focus();

    const doTre = await doDoTre(1500);

    expect(doTre, 'hộp lời chú phải hiện').not.toBeNull();
    expect(doTre!, 'hiện ngay, trong vài khung hình').toBeLessThan(120);
  });

  it('rê chuột lên chip → hộp lời chú hiện đúng lý do, KHÔNG hiện ngay mà sau một độ trễ', async () => {
    reChuot(chip());

    expect(loiChuNhinThay()).toBeUndefined();
    await cho(150);
    fixture.detectChanges();
    expect(loiChuNhinThay()).toBeUndefined();
    expect(await doDoTre(1500), 'hộp lời chú phải hiện trước 1,5 giây').not.toBeNull();
  });

  it('Escape khi hộp đang hiện → hộp ẩn nhưng focus VẪN ở chip', async () => {
    chip().focus();
    await doDoTre(1500);
    expect(loiChuNhinThay()).toBeDefined();

    chip().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
    );

    await choAn();
    expect(loiChuNhinThay()).toBeUndefined();
    expect(document.activeElement).toBe(chip());
  });

  it('rời focus khỏi chip → hộp lời chú ẩn', async () => {
    chip().focus();
    await doDoTre(1500);
    expect(loiChuNhinThay()).toBeDefined();

    chip().blur();

    await choAn();
    expect(loiChuNhinThay()).toBeUndefined();
  });
});
