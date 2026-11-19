import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import {
  ChuLuoi,
  TOOLBAR_GIA,
  TOOLBAR_KHONG_HANG_LOAT,
  cauHinhThu,
  taoDong,
} from './data-grid-host.testing';
import { DataGridHarness } from './data-grid.harness';

/** Design/Components/DataGrid.md — trạng thái, sắp xếp, chọn theo khoá qua trang, vùng báo kết quả. */
describe('CoreDataGrid', () => {
  let fixture: ComponentFixture<ChuLuoi>;
  let host: ChuLuoi;
  let luoi: DataGridHarness;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    host = fixture.componentInstance;
    await fixture.whenStable();
    luoi = await TestbedHarnessEnvironment.loader(fixture).getHarness(DataGridHarness);
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const xong = async (): Promise<void> => {
    await fixture.whenStable();
  };

  it('bảng thật: caption, th scope="col", ô định danh th scope="row"; không role="grid"', async () => {
    expect(goc().querySelector('caption')?.textContent?.trim()).toBe('Danh sách thử');
    expect(goc().querySelectorAll('thead th[scope="col"]').length).toBe(8);
    expect(goc().querySelector('tbody tr th[scope="row"][data-col="userName"]')).not.toBeNull();
    expect(goc().querySelector('[role="grid"]')).toBeNull();
    expect((await luoi.getRows()).length).toBe(20);
    expect(await luoi.getCell(0, 'userName')).toBe('nguoi.dung.1');
    expect(goc().querySelector('tbody [data-col="trangThai"] .nhan')).not.toBeNull();
  });

  it('một vùng role="status" duy nhất, đọc khoảng đang hiện', async () => {
    expect(goc().querySelectorAll('[role="status"]').length).toBe(1);
    expect(goc().querySelectorAll('[aria-live]').length).toBe(0);
    expect(await luoi.getStatusText()).toBe('Đang hiện 1 đến 20 trên tổng 120');
  });

  describe('loading-first — trễ LW14 (DataGrid.md dòng `loading`, Skeleton.md *Thời gian*)', () => {
    // Đồng hồ giả chỉ khai `toFake` hàm thời gian mà `deferredLoading()` dùng — không đụng nhịp của TestBed.
    beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }));
    afterEach(() => vi.useRealTimers());

    const hangGiuCho = (): number => goc().querySelectorAll('tbody[data-core-loop] tr').length;
    const tienToi = async (ms: number): Promise<void> => {
      vi.advanceTimersByTime(ms);
      await xong();
    };

    it('aria-busy có ngay, thân trống: chưa hàng giữ chỗ, không dòng dữ liệu, tiêu đề cột giữ', async () => {
      host.trangThai.set('loading-first');
      await xong();
      expect(await luoi.isBusy()).toBe(true);
      expect(hangGiuCho()).toBe(0);
      expect(goc().querySelectorAll('tbody[data-core-loop]').length).toBe(1);
      expect(goc().querySelectorAll('thead th[scope="col"]').length).toBe(8);
      expect((await luoi.getRows()).length).toBe(0);
      expect(await luoi.getStatusText()).toBe('Đang tải…');
    });

    it('quá 1000ms: hàng giữ chỗ hiện', async () => {
      host.trangThai.set('loading-first');
      await tienToi(999);
      expect(hangGiuCho()).toBe(0);
      await tienToi(1);
      expect(hangGiuCho()).toBe(20);
      expect((await luoi.getRows()).length).toBe(0);
    });

    it('tải nhanh hơn trễ: dòng thật hiện thẳng, không nháy hàng giữ chỗ', async () => {
      host.trangThai.set('loading-first');
      await tienToi(400);
      host.trangThai.set('ready');
      await xong();
      expect(hangGiuCho()).toBe(0);
      expect((await luoi.getRows()).length).toBe(20);
    });

    it('đã hiện thì giữ tối thiểu 500ms dù dữ liệu đã về', async () => {
      host.trangThai.set('loading-first');
      await tienToi(1000);
      host.trangThai.set('ready');
      await tienToi(499);
      expect(hangGiuCho()).toBe(20);
      expect((await luoi.getRows()).length).toBe(0);
      await tienToi(1);
      expect(hangGiuCho()).toBe(0);
      expect((await luoi.getRows()).length).toBe(20);
    });
  });

  it('loading (tải lại): giữ dòng cũ, thân mờ, aria-busy', async () => {
    host.trangThai.set('loading');
    await xong();
    expect((await luoi.getRows()).length).toBe(20);
    expect(goc().querySelector('tbody[data-ban]')).not.toBeNull();
    expect(await luoi.isBusy()).toBe(true);
  });

  it('hai ca rỗng khác câu chữ; tiêu đề cột giữ; phân trang 0 / 0', async () => {
    host.trangThai.set('empty');
    await xong();
    expect(goc().querySelector('.trang-thai')?.textContent).toContain('Chưa có dữ liệu');
    expect(goc().querySelectorAll('thead th').length).toBe(8);
    expect(await (await luoi.pagination()).getSummary()).toBe('0 / 0');
    host.trangThai.set('empty-filtered');
    await xong();
    expect(goc().querySelector('.trang-thai')?.textContent).toContain(
      'Không có kết quả khớp bộ lọc hiện tại',
    );
    expect(await luoi.getStatusText()).toBe('Không có kết quả');
  });

  it('emptyTemplate nhận ngữ cảnh state', async () => {
    host.mauRong.set(true);
    host.trangThai.set('empty-filtered');
    await xong();
    expect(goc().querySelector('.rong-rieng')?.textContent).toBe('empty-filtered');
  });

  it('lỗi: dòng cũ biến mất, Thử lại phát retry, phân trang vô hiệu', async () => {
    host.trangThai.set('error');
    await xong();
    expect((await luoi.getRows()).length).toBe(0);
    expect(await luoi.getStatusText()).toBe('Không tải được danh sách.');
    await luoi.retry();
    expect(host.thuLai).toBe(1);
    expect(await (await luoi.pagination()).isNextDisabled()).toBe(true);
  });

  it('sắp xếp: tăng → giảm → bỏ, aria-sort theo chiều', async () => {
    await luoi.sortBy('fullName');
    expect(host.sapXep()).toBe('fullName');
    expect(await luoi.getSort()).toEqual({ key: 'fullName', direction: 'ascending' });
    await luoi.sortBy('fullName');
    expect(host.giam()).toBe(true);
    expect(await luoi.getSort()).toEqual({ key: 'fullName', direction: 'descending' });
    await luoi.sortBy('fullName');
    expect(host.sapXep()).toBeNull();
    expect(await luoi.getSort()).toBeNull();
    expect(goc().querySelector('th[data-col="email"]')?.hasAttribute('aria-sort')).toBe(false);
  });

  it('sắp xếp phát MỘT sortChange mỗi lần bấm, mang cả sortBy và sortDescending', async () => {
    await luoi.sortBy('fullName');
    await luoi.sortBy('fullName');
    await luoi.sortBy('fullName');
    await luoi.sortBy('userName');
    expect(host.sapXepDo).toEqual([
      { sortBy: 'fullName', sortDescending: false },
      { sortBy: 'fullName', sortDescending: true },
      { sortBy: null, sortDescending: false },
      { sortBy: 'userName', sortDescending: false },
    ]);
  });

  it('đổi trang, đổi cỡ trang: MỘT pageStateChange mỗi thao tác (cỡ trang kèm page = 1)', async () => {
    const pt = await luoi.pagination();
    await pt.goToPage(3);
    expect(host.doiTrangDo).toEqual([{ page: 3, pageSize: 20 }]);
    await pt.setPageSize(50);
    expect(host.doiTrangDo).toEqual([
      { page: 3, pageSize: 20 },
      { page: 1, pageSize: 50 },
    ]);
  });

  it('chọn một dòng: khoá kèm ảnh chụp, aria-selected, Toolbar sang chế độ chọn, vùng báo đọc số đã chọn', async () => {
    await luoi.selectRow(1);
    expect([...host.chon()]).toEqual([[2, { version: 1 }]]);
    expect(await luoi.getSelectedCount()).toBe(1);
    const tb = await luoi.toolbar();
    expect(await tb.isSelectionMode()).toBe(true);
    expect(await tb.getSelectionLabel()).toBe('1 đã chọn');
    expect(await luoi.getStatusText()).toContain('1 đã chọn');
  });

  it('chọn cả trang → mời Chọn tất cả N kết quả → mọi kết quả', async () => {
    await luoi.selectPage();
    expect(host.chon().size).toBe(20);
    await luoi.selectAllResults();
    expect(host.tatCa()).toBe(true);
    expect(await (await luoi.toolbar()).getSelectionLabel()).toBe('Tất cả 120 kết quả');
    await luoi.selectRow(0);
    expect(host.tatCa()).toBe(false);
  });

  it('lựa chọn giữ qua trang; ô tiêu đề theo trang đang xem', async () => {
    await luoi.selectRow(0);
    host.trang.set(2);
    host.dong.set(taoDong(21, 20));
    await xong();
    expect(host.chon().has(1)).toBe(true);
    expect(await luoi.getSelectedCount()).toBe(0);
    expect(goc().querySelector('.chip-thong-tin')?.textContent?.trim()).toBe(
      'gồm 1 dòng ở trang khác',
    );
    const tieuDe = goc().querySelector<HTMLInputElement>('thead .o-chon input')!;
    expect(tieuDe.checked).toBe(false);
    await luoi.selectRow(0);
    expect(tieuDe.indeterminate).toBe(true);
  });

  it('selectionScope đổi: bỏ chọn và phát selectionReset với số dòng bị bỏ', async () => {
    await luoi.selectRow(0);
    await luoi.selectRow(1);
    host.phamVi.set('q=an');
    await xong();
    expect(host.chon().size).toBe(0);
    expect(host.boChonDo).toEqual([2]);
    host.phamVi.set('q=anh');
    await xong();
    expect(host.boChonDo).toEqual([2]);
  });

  it('chuyển tiếp hành động Toolbar với phạm vi theo khoá', async () => {
    host.toolbar.set({
      ...TOOLBAR_GIA,
      export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true },
    });
    await xong();
    await luoi.selectRow(2);
    const tb = await luoi.toolbar();
    await tb.clickAction('xuat');
    expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'keys', keys: [3] } }]);
  });

  it('columnLayout ẩn cột; cột định danh luôn hiện', async () => {
    host.boCuc.set([
      { key: 'email', visible: false },
      { key: 'userName', visible: false },
    ]);
    await xong();
    const cot = [...goc().querySelectorAll('thead th[data-col]')].map((e) =>
      e.getAttribute('data-col'),
    );
    // Cột chưa có trong bố cục đứng ngay sau cột khai liền trước nó; cột định danh luôn đầu.
    expect(cot).toEqual(['userName', 'vaiTro', 'trangThai', 'createdAt', 'fullName']);
  });

  it('rowActionsTemplate null thì không có cột hành động, kể cả th', async () => {
    host.coHanhDong.set(false);
    await xong();
    expect(goc().querySelector('.o-hanh-dong')).toBeNull();
  });

  it('toolbarConfig null thì không vẽ Toolbar', async () => {
    host.toolbar.set(null);
    await xong();
    expect(goc().querySelector('core-toolbar')).toBeNull();
  });

  describe('cột chọn chỉ có khi toolbarConfig.bulk có mục không hidden (ADR-0152 quyết định 7)', () => {
    it('có bulk: cột chọn ở tiêu đề, thân, colgroup', async () => {
      expect(await luoi.hasSelectionColumn()).toBe(true);
      expect(goc().querySelector('col.cot-chon')).not.toBeNull();
      expect(goc().querySelectorAll('tbody td.o-chon').length).toBe(20);
      expect(goc().querySelector('core-data-grid')?.hasAttribute('data-chon')).toBe(true);
    });

    for (const [ten, cauHinh] of [
      ['toolbarConfig không khai bulk', TOOLBAR_KHONG_HANG_LOAT],
      ['bulk rỗng', { ...TOOLBAR_GIA, bulk: [] }],
      [
        'mọi mục bulk hidden',
        { ...TOOLBAR_GIA, bulk: [{ ...TOOLBAR_GIA.bulk![0], hidden: true }] },
      ],
      ['toolbarConfig null', null],
    ] as const) {
      it(`${ten}: không cột chọn, không chế độ chọn, không dải, định danh ghim đầu`, async () => {
        host.toolbar.set(cauHinh);
        await xong();
        expect(await luoi.hasSelectionColumn()).toBe(false);
        expect(goc().querySelector('col.cot-chon')).toBeNull();
        expect(goc().querySelector('.o-chon')).toBeNull();
        expect(goc().querySelector('.hop-chon')).toBeNull();
        expect(goc().querySelectorAll('thead th').length).toBe(7);
        expect(
          goc().querySelector('tbody tr[data-row]:first-child > *')?.matches('th[scope="row"]'),
        ).toBe(true);
        expect(goc().querySelector('tbody tr[data-row]')?.hasAttribute('aria-selected')).toBe(
          false,
        );
        expect(goc().querySelector('[data-role="all-results-on"]')).toBeNull();
      });
    }

    it('một mục hidden, một mục hiện: vẫn có cột chọn', async () => {
      host.toolbar.set({
        ...TOOLBAR_GIA,
        bulk: [
          { ...TOOLBAR_GIA.bulk![0], hidden: true },
          { id: 'mo', labelKey: 'k.mo', variant: 'neutral' },
        ],
      });
      await xong();
      expect(await luoi.hasSelectionColumn()).toBe(true);
    });

    it('chỉ export.bySelection (không bulk): có cột chọn; chế độ chọn chỉ còn Xuất N, không nút hàng loạt', async () => {
      host.toolbar.set({
        ...TOOLBAR_KHONG_HANG_LOAT,
        export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true },
      });
      await xong();
      expect(await luoi.hasSelectionColumn()).toBe(true);
      expect(goc().querySelectorAll('tbody td.o-chon').length).toBe(20);
      await luoi.selectRow(2);
      const tb = await luoi.toolbar();
      expect(await tb.isSelectionMode()).toBe(true);
      expect(await tb.isActionHidden('khoa')).toBe(true);
      expect(await tb.isActionHidden('xuat')).toBe(false);
      await tb.clickAction('xuat');
      expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'keys', keys: [3] } }]);
    });

    it('export.bySelection nhưng export hidden, hay bySelection false: không cột chọn', async () => {
      for (const xuat of [
        { id: 'xuat', labelKey: 'k.xuat', hidden: true, bySelection: true },
        { id: 'xuat', labelKey: 'k.xuat', bySelection: false },
      ]) {
        host.toolbar.set({ ...TOOLBAR_KHONG_HANG_LOAT, export: xuat });
        await xong();
        expect(await luoi.hasSelectionColumn()).toBe(false);
      }
    });

    it('vắng cột chọn: lựa chọn cũ không tác dụng, đổi selectionScope không phát selectionReset', async () => {
      host.toolbar.set(TOOLBAR_KHONG_HANG_LOAT);
      host.chon.set(new Map([[1, null]]));
      await xong();
      expect(await luoi.getStatusText()).not.toContain('đã chọn');
      expect(await (await luoi.toolbar()).isSelectionMode()).toBe(false);
      host.phamVi.set('loc-moi');
      await xong();
      expect(host.boChonDo).toEqual([]);
      expect(host.chon().size).toBe(1);
    });

    it('vắng cột chọn: trạng thái rỗng, lỗi vẫn phủ đủ số cột (colspan)', async () => {
      host.toolbar.set(TOOLBAR_KHONG_HANG_LOAT);
      host.trangThai.set('empty');
      await xong();
      expect(goc().querySelector('td.o-trang-thai')?.getAttribute('colspan')).toBe('7');
    });

    it('loading-first không cột chọn: không ô chọn ở hàng giữ chỗ', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
      try {
        host.toolbar.set(TOOLBAR_KHONG_HANG_LOAT);
        host.trangThai.set('loading-first');
        await xong();
        vi.advanceTimersByTime(1000);
        await xong();
        expect(goc().querySelectorAll('tbody[data-core-loop] tr').length).toBe(20);
        expect(goc().querySelector('tbody[data-core-loop] .o-chon')).toBeNull();
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
