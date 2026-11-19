import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  chonDong,
  chonTrang,
  luaChonChoToolbar,
  trangThaiTrang,
  boChonKhiDoiPhamVi,
  dayGiuCho,
  khoangDangHien,
  nhanCacDong,
} from './data-grid-selection';

/** DataGrid.md mục *Chọn nhiều dòng* — theo khoá, giữ qua trang (ADR-0145 quyết định 7, 8). */
describe('data-grid-selection', () => {
  const rong = new Map<number, unknown>();

  it('chonDong: thêm kèm ảnh chụp, bỏ đúng khoá; không sửa Map cũ', () => {
    const a = chonDong(rong, 7, { version: 3 }, true);
    expect([...a]).toEqual([[7, { version: 3 }]]);
    expect(rong.size).toBe(0);
    expect(chonDong(a, 7, null, false).size).toBe(0);
  });

  it('chonTrang: chỉ đụng khoá của trang đang xem; khoá trang khác giữ', () => {
    const daCo = new Map<number, unknown>([[99, 'x']]);
    const chon = chonTrang(
      daCo,
      [
        [1, 'a'],
        [2, 'b'],
      ],
      true,
    );
    expect([...chon.keys()]).toEqual([99, 1, 2]);
    expect([
      ...chonTrang(
        chon,
        [
          [1, 'a'],
          [2, 'b'],
        ],
        false,
      ).keys(),
    ]).toEqual([99]);
  });

  it('trangThaiTrang: none · some · all; trang rỗng là none', () => {
    const sel = new Map<number, unknown>([[1, null]]);
    expect(trangThaiTrang(sel, [])).toBe('none');
    expect(trangThaiTrang(sel, [2, 3])).toBe('none');
    expect(trangThaiTrang(sel, [1, 2])).toBe('some');
    expect(trangThaiTrang(sel, [1])).toBe('all');
  });

  it('luaChonChoToolbar: số ở trang khác; mời chọn tất cả khi cả trang đã chọn và N lớn hơn trang', () => {
    const sel = new Map<number, unknown>([
      [1, null],
      [2, null],
      [50, null],
    ]);
    expect(luaChonChoToolbar(sel, [1, 2], 120, false)).toEqual({
      count: 3,
      otherPagesCount: 1,
      offerAllResults: true,
      allResults: false,
      keys: [1, 2, 50],
    });
    expect(luaChonChoToolbar(sel, [1, 2], 2, false).offerAllResults).toBe(false);
    expect(luaChonChoToolbar(sel, [1, 2, 3], 120, false).offerAllResults).toBe(false);
  });

  it('mọi kết quả: count là tổng, không mời lại, không đếm trang khác', () => {
    const sel = new Map<number, unknown>([[1, null]]);
    expect(luaChonChoToolbar(sel, [1], 120, true)).toMatchObject({
      count: 120,
      otherPagesCount: 0,
      offerAllResults: false,
      allResults: true,
    });
  });
});

describe('data-grid-selection — trợ giúp theo trang', () => {
  it('khoangDangHien: a–b trên N theo trang và số dòng', () => {
    const so = (n: number): string => String(n);
    expect(khoangDangHien(3, 20, 20, 125, so)).toEqual({ tu: '41', den: '60', tong: '125' });
    expect(khoangDangHien(7, 20, 5, 125, so)).toEqual({ tu: '121', den: '125', tong: '125' });
  });

  it('nhanCacDong: một nhãn mỗi khoá, dịch một lần mỗi dòng', () => {
    const dich = vi.fn((t: string) => `Chọn ${t}`);
    const m = nhanCacDong(
      [
        { id: 1, ten: 'an' },
        { id: 2, ten: 'binh' },
      ],
      (r) => r.id,
      (r) => r.ten,
      dich,
    );
    expect([...m]).toEqual([
      [1, 'Chọn an'],
      [2, 'Chọn binh'],
    ]);
    expect(dich).toHaveBeenCalledTimes(2);
  });

  it('dayGiuCho: không quá cỡ trang, trần 20', () => {
    expect(dayGiuCho(5).length).toBe(5);
    expect(dayGiuCho(100).length).toBe(20);
  });

  it('boChonKhiDoiPhamVi: không gọi ở giá trị đầu, gọi khi đổi, không gọi khi giữ nguyên', () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const pv = signal('a');
    const bo = vi.fn();
    TestBed.runInInjectionContext(() => boChonKhiDoiPhamVi(pv, bo));
    TestBed.tick();
    expect(bo).not.toHaveBeenCalled();
    pv.set('b');
    TestBed.tick();
    pv.set('b');
    TestBed.tick();
    expect(bo).toHaveBeenCalledTimes(1);
  });
});
