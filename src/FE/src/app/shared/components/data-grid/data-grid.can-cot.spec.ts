import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, TOOLBAR_KHONG_HANG_LOAT, cauHinhThu } from './data-grid-host.testing';

/**
 * DataGrid.md mục *Cột ghim, tiêu đề dính, vùng cuộn*: ô tiêu đề thẳng hàng tuyệt đối với ô thân — cùng `left`, cùng
 * `width` — ở mọi cột, kể cả khi cuộn ngang và sau khi đổi cỡ cột (ADR-0150). Ca chạy trong Chromium của bộ unit
 * test: số đo là `getBoundingClientRect` thật, không đọc style. Chạy ở CẢ HAI chế độ của cột chọn (ADR-0152 quyết
 * định 7): có hành động hàng loạt → cột chọn ghim đầu, định danh ghim sau nó; không có → định danh ghim đầu, offset 0.
 */
for (const coChon of [true, false]) {
  describe(`CoreDataGrid — ô tiêu đề thẳng hàng với ô thân, ${coChon ? 'có' : 'không'} cột chọn`, () => {
    let fixture: ComponentFixture<ChuLuoi>;
    let host: ChuLuoi;

    beforeEach(async () => {
      cauHinhThu();
      fixture = TestBed.createComponent(ChuLuoi);
      host = fixture.componentInstance;
      host.cao.set('600px');
      if (!coChon) host.toolbar.set(TOOLBAR_KHONG_HANG_LOAT);
      await fixture.whenStable();
    });

    const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
    const xong = async (): Promise<void> => {
      await fixture.whenStable();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    };
    const hop = (el: Element): string => {
      const r = el.getBoundingClientRect();
      return `${Math.round(r.left * 100) / 100}+${Math.round(r.width * 100) / 100}`;
    };
    /** Mỗi cột: [nhãn, hộp ô tiêu đề, hộp ô thân đầu tiên] — theo thứ tự DOM của hai hàng. */
    const cap = (): { nhan: string; th: string; o: string }[] => {
      const th = [...goc().querySelectorAll('thead th')];
      const o = [...goc().querySelectorAll('tbody tr[data-row]:first-child > *')];
      expect(o.length).toBe(th.length);
      return th.map((t, i) => ({
        nhan: (t.textContent ?? '').trim() || `#${i}`,
        th: hop(t),
        o: hop(o[i]),
      }));
    };
    const khop = (): void => {
      for (const c of cap()) expect(c.th, `cột ${c.nhan}`).toBe(c.o);
    };
    /** Khoảng từ mép trái vùng cuộn tới ô định danh (ô ghim thứ hai) — đúng offset ghim. */
    const offsetDinhDanh = (): { tieuDe: number; than: number } => {
      const vung = goc().querySelector<HTMLElement>('.vung-cuon')!.getBoundingClientRect().left;
      const lech = (s: string): number =>
        goc().querySelector(s)!.getBoundingClientRect().left - vung;
      return {
        tieuDe: lech('thead th[data-col="userName"]'),
        than: lech('tbody tr[data-row]:first-child > [data-col="userName"]'),
      };
    };
    /** Cột chọn rộng bao nhiêu (0 khi vắng) — offset ghim của cột định danh phải đúng bằng nó. */
    const beRongCotChon = (): number =>
      goc().querySelector('thead th.o-chon')?.getBoundingClientRect().width ?? 0;
    const khopOffsetGhim = (): void => {
      const mong = beRongCotChon();
      if (coChon) expect(mong, 'có cột chọn thì nó có bề rộng thật').toBeGreaterThan(1);
      else expect(mong).toBe(0);
      const o = offsetDinhDanh();
      expect(o.tieuDe, 'ô tiêu đề định danh').toBeCloseTo(mong, 1);
      expect(o.than, 'ô thân định danh').toBeCloseTo(mong, 1);
    };

    it('bảng vừa khung: mọi ô tiêu đề cùng left, width với ô thân', async () => {
      host.rong.set('1800px');
      await xong();
      expect(goc().querySelector<HTMLElement>('.vung-cuon')!.scrollWidth).toBeLessThanOrEqual(
        goc().querySelector<HTMLElement>('.vung-cuon')!.clientWidth,
      );
      khop();
      khopOffsetGhim();
    });

    it('bảng cuộn ngang: thẳng hàng ở đầu và khi đã cuộn, ô ghim vẫn dính đúng offset', async () => {
      host.rong.set('700px');
      await xong();
      const vung = goc().querySelector<HTMLElement>('.vung-cuon')!;
      expect(vung.scrollWidth).toBeGreaterThan(vung.clientWidth);
      khop();
      khopOffsetGhim();
      vung.scrollLeft = 150;
      await xong();
      expect(vung.scrollLeft).toBeGreaterThan(0);
      khop();
      khopOffsetGhim();
      vung.scrollLeft = vung.scrollWidth;
      await xong();
      khop();
      khopOffsetGhim();
      // Ô ghim ở tiêu đề phải dính như ô ghim ở thân (không bị luật `thead th` đổi về `relative`).
      const ghim = coChon
        ? ['thead th.ghim-dau', 'thead th.ghim-hai', 'thead th.ghim-cuoi']
        : ['thead th.ghim-hai', 'thead th.ghim-cuoi'];
      for (const s of ghim) {
        expect(getComputedStyle(goc().querySelector(s)!).position, s).toBe('sticky');
      }
      if (!coChon) expect(goc().querySelector('thead th.ghim-dau')).toBeNull();
    });

    it('đổi cỡ cột: vẫn thẳng hàng, kể cả cột trước cột ghim', async () => {
      host.rong.set('1800px');
      host.beRong.set({ userName: 260, email: 360 });
      await xong();
      khop();
      khopOffsetGhim();
      host.rong.set('700px');
      await xong();
      khop();
      khopOffsetGhim();
    });
  });
}
