import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { type Observable, of } from 'rxjs';

import { DialogHarness } from '../dialog/dialog.harness';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { choChuyenDongXong } from '../chuyen-dong.testing';
import { CoreToolbar } from './toolbar.component';
import { ToolbarHarness } from './toolbar.harness';
import {
  TOOLBAR_NO_SELECTION,
  type ToolbarActionEvent,
  type ToolbarColumnState,
  type ToolbarConfig,
  type ToolbarSelection,
} from './toolbar.types';

// Câu của bảng *Khoá i18n* ở Design/Components/Toolbar.md, cộng khoá của nơi dùng (`k.*`).
const BAN_DICH: TranslationObject = {
  chung: {
    timKiem: { goiY: 'Tìm kiếm' },
    thanhCongCu: {
      xuatN: 'Xuất {{n}}',
      xuatDinhDang: 'Xuất {{dinhDang}}',
      nhapGop: 'Nhập…',
      xuatGoiYBoLoc: 'Xuất theo bộ lọc hiện tại',
      xuatGoiYDaChon: 'Xuất {{n}} dòng đã chọn',
      xuatTrong: 'Không có dòng nào để xuất.',
      xuatVuotTran: 'Chỉ xuất được tối đa {{tran}} dòng đã chọn.',
      hangLoatChonTruoc: 'Chọn ít nhất một dòng.',
      hangLoatTatCa: 'Chỉ áp cho các dòng đã chọn theo mã, không áp cho tất cả kết quả.',
      daChon: '{{n}} đã chọn',
      tatCa: 'Tất cả {{n}} kết quả',
      boChon: 'Bỏ chọn',
      trangKhac: 'gồm {{n}} dòng ở trang khác',
      chonTatCaKetQua: 'Chọn tất cả {{n}} kết quả',
      boChonTatCaKetQua: 'Bỏ chọn tất cả kết quả',
      ghiChuTatCa: 'Chỉ áp cho xuất tệp.',
      menu: 'Thêm thao tác',
      cot: 'Cài đặt bảng',
      cotLuonHien: 'Luôn hiện',
      xacNhan: { huy: 'Huỷ' },
    },
  },
  k: {
    tao: 'Thêm',
    nhap: 'Nhập',
    xuat: 'Xuất',
    csv: 'CSV',
    xlsx: 'Excel',
    khoa: 'Khoá',
    hoiKhoa: 'Khoá {{n}} tài khoản?',
    mo: 'Mở khoá',
    hoiMo: 'Mở khoá {{n}} tài khoản?',
    moTaMo: 'Mở khoá {{n}} tài khoản để đăng nhập lại.',
    gan: 'Gắn nhãn',
    tim: 'Mã hoặc tên',
    nhanTim: 'Tìm theo mã hoặc tên',
    maTran: 'Ma trận phân quyền',
    trangKhac: 'Trang khác',
    ma: 'Mã',
    ten: 'Tên',
  },
};

class LoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

// Hai hành động hàng loạt neutral thêm cho ca hộp xác nhận: có confirmKey + confirmMessageKey, và không confirmKey.
const HANG_LOAT_NEUTRAL: ToolbarConfig = {
  bulk: [
    {
      id: 'mo',
      labelKey: 'k.mo',
      variant: 'neutral',
      confirmKey: 'k.hoiMo',
      confirmMessageKey: 'k.moTaMo',
    },
    { id: 'gan', labelKey: 'k.gan', variant: 'neutral' },
  ],
};

const DAY_DU: ToolbarConfig = {
  search: { placeholderKey: 'k.tim' },
  filter: true,
  columns: true,
  primary: { id: 'tao', labelKey: 'k.tao' },
  import: { id: 'nhap', labelKey: 'k.nhap' },
  export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true },
  bulk: [
    { id: 'khoa', labelKey: 'k.khoa', variant: 'danger', confirmKey: 'k.hoiKhoa', icon: 'locked' },
  ],
};

@Component({
  imports: [CoreToolbar],
  template: `
    <ng-template #loc><button type="button" class="nut-loc-gia">Lọc</button></ng-template>
    <ng-template #chipTpl>
      <ul class="ds-chip" style="display: flex; gap: 6px; margin: 0; padding: 0; list-style: none">
        @for (c of chip(); track c) {
          <li style="flex: none">
            <button type="button" class="chip-gia">{{ c }}</button>
          </li>
        }
      </ul>
    </ng-template>
    <div [style.width]="rong()">
      <core-toolbar
        [config]="cauHinh()"
        [selection]="chon()"
        [totalCount]="tong()"
        [bulkLimit]="tran()"
        [busy]="ban()"
        [columns]="cot"
        [(columnLayout)]="boCuc"
        [(searchText)]="tim"
        [filterTemplate]="loc"
        [chipsTemplate]="chip().length ? chipTpl : null"
        (actionTriggered)="suKien.push($event)"
        (clearSelection)="boChon = boChon + 1"
        (allResultsToggled)="tatCa.push($event)"
      />
    </div>
  `,
})
class Host {
  readonly rong = signal('1200px');
  readonly cauHinh = signal<ToolbarConfig>(DAY_DU);
  readonly chon = signal<ToolbarSelection>(TOOLBAR_NO_SELECTION);
  readonly tong = signal(120);
  readonly tran = signal<number | null>(null);
  readonly ban = signal<Record<string, boolean>>({});
  readonly chip = signal<string[]>([]);
  readonly cot = [
    { key: 'ma', labelKey: 'k.ma', locked: true },
    { key: 'ten', labelKey: 'k.ten' },
  ];
  readonly boCuc = signal<readonly ToolbarColumnState[]>([]);
  readonly tim = signal('');
  readonly suKien: ToolbarActionEvent[] = [];
  readonly tatCa: boolean[] = [];
  boChon = 0;
}

@Component({ template: '' })
class Rong {}

describe('CoreToolbar', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let thanh: ToolbarHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'ma-tran', component: Rong }]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderGia),
        }),
      ],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
    thanh = await TestbedHarnessEnvironment.loader(fixture).getHarness(ToolbarHarness);
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const khung = (): DOMRect => goc().querySelector('.khung')!.getBoundingClientRect();
  const chonKhoa = (count: number, extra: Partial<ToolbarSelection> = {}): void =>
    host.chon.set({
      ...TOOLBAR_NO_SELECTION,
      count,
      keys: Array.from({ length: count }, (_, i) => i + 1),
      ...extra,
    });

  it('chế độ thường: khu tìm role="search", ô lọc của nơi dùng, nút chính cuối; không role="toolbar", không aria-live', async () => {
    expect(goc().querySelector('[role="search"] core-search')).not.toBeNull();
    expect(goc().querySelector('.vung-loc .nut-loc-gia')).not.toBeNull();
    expect(goc().querySelector('[role="toolbar"]')).toBeNull();
    expect(goc().querySelector('[aria-live]')).toBeNull();
    const nut = [...goc().querySelectorAll('.phai [data-action]')].map((e) =>
      e.getAttribute('data-action'),
    );
    expect(nut).toEqual(['nhap', 'xuat', 'khoa', 'tao']);
    expect(await thanh.isSelectionMode()).toBe(false);
  });

  it('ô tìm phát searchText mỗi lần đổi, không chờ', async () => {
    await thanh.search('an');
    expect(host.tim()).toBe('an');
  });

  it('hành động hàng loạt luôn hiện ở chế độ thường nhưng vô hiệu, kèm lý do', async () => {
    expect(await thanh.isActionHidden('khoa')).toBe(false);
    expect(await thanh.isActionDisabled('khoa')).toBe(true);
    expect(await thanh.getActionDisabledReason('khoa')).toBe('Chọn ít nhất một dòng.');
    await thanh.clickAction('khoa');
    expect(host.suKien).toEqual([]);
  });

  it('nút chính, Nhập phát một sự kiện phạm vi none; Xuất theo bộ lọc', async () => {
    await thanh.clickAction('tao');
    await thanh.clickAction('nhap');
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([
      { id: 'tao', scope: { kind: 'none' } },
      { id: 'nhap', scope: { kind: 'none' } },
      { id: 'xuat', scope: { kind: 'none' } },
    ]);
  });

  it('Xuất chỉ icon: tên truy cập và tooltip là nhãn; Nhập cũng chỉ icon; display: "label" trả lại nút chữ', async () => {
    const xuat = (): HTMLElement => goc().querySelector<HTMLElement>('[data-action="xuat"]')!;
    expect(xuat().getAttribute('data-display')).toBe('icon');
    expect(xuat().getAttribute('aria-label')).toBe('Xuất');
    expect(xuat().hasAttribute('data-core-tooltip')).toBe(true);
    expect(xuat().querySelector('.chu')).toBeNull();
    expect(xuat().querySelector('core-icon')).not.toBeNull();
    const nhap = (): HTMLElement => goc().querySelector<HTMLElement>('[data-action="nhap"]')!;
    expect(nhap().getAttribute('data-display')).toBe('icon');
    expect(nhap().getAttribute('aria-label')).toBe('Nhập');
    expect(nhap().querySelector('.chu')).toBeNull();
    expect(nhap().querySelector('.mui-ten')).toBeNull();
    host.cauHinh.set({ ...DAY_DU, export: { id: 'xuat', labelKey: 'k.xuat', display: 'label' } });
    await fixture.whenStable();
    expect(xuat().hasAttribute('data-display')).toBe(false);
    expect(xuat().querySelector('.chu')?.textContent?.trim()).toBe('Xuất');
  });

  it('hidden: không vẽ, nhóm co lại; tổng 0 thì Xuất vô hiệu', async () => {
    host.cauHinh.set({ ...DAY_DU, primary: { id: 'tao', labelKey: 'k.tao', hidden: true } });
    host.tong.set(0);
    await fixture.whenStable();
    expect(await thanh.isActionHidden('tao')).toBe(true);
    expect(goc().querySelector('.vach')).toBeNull();
    expect(await thanh.getActionDisabledReason('xuat')).toBe('Không có dòng nào để xuất.');
  });

  it('busy theo id: aria-busy, bấm lặp bị bỏ qua', async () => {
    host.ban.set({ xuat: true });
    await fixture.whenStable();
    expect(await thanh.isActionBusy('xuat')).toBe(true);
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([]);
  });

  it('chế độ chọn theo khoá: đổi nội dung, ô tìm ẩn, Xuất N mang khoá', async () => {
    chonKhoa(3, { otherPagesCount: 1 });
    await fixture.whenStable();
    expect(await thanh.isSelectionMode()).toBe(true);
    expect(await thanh.getSelectionLabel()).toBe('3 đã chọn');
    expect(goc().querySelector('core-search')).toBeNull();
    expect(goc().querySelector('.chip-thong-tin')?.textContent?.trim()).toBe(
      'gồm 1 dòng ở trang khác',
    );
    expect(goc().querySelector('[data-action="xuat"] .chu')?.textContent?.trim()).toBe('Xuất 3');
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'keys', keys: [1, 2, 3] } }]);
  });

  it('dải Chọn tất cả N kết quả phát allResultsToggled; mọi kết quả: hàng loạt vô hiệu, Xuất theo bộ lọc', async () => {
    chonKhoa(20, { offerAllResults: true });
    await fixture.whenStable();
    const dai = goc().querySelector<HTMLElement>('[data-role="all-results-on"]')!;
    expect(dai.textContent?.trim()).toBe('Chọn tất cả 120 kết quả');
    dai.click();
    expect(host.tatCa).toEqual([true]);
    host.chon.set({ ...TOOLBAR_NO_SELECTION, count: 120, allResults: true });
    await fixture.whenStable();
    expect(await thanh.getSelectionLabel()).toBe('Tất cả 120 kết quả');
    expect(await thanh.getActionDisabledReason('khoa')).toBe(
      'Chỉ áp cho các dòng đã chọn theo mã, không áp cho tất cả kết quả.',
    );
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'all-results' } }]);
  });

  it('danger hỏi xác nhận có số lượng, focus vào Huỷ; huỷ không phát, xác nhận thì phát', async () => {
    chonKhoa(3);
    await fixture.whenStable();
    const goc2 = TestbedHarnessEnvironment.documentRootLoader(fixture);
    await thanh.clickAction('khoa');
    let hop = await goc2.getHarness(DialogHarness);
    expect(await hop.getTitle()).toBe('Khoá 3 tài khoản?');
    expect(await (await hop.getFocusedElement())?.text()).toBe('Huỷ');
    await hop.pressEscape();
    expect(host.suKien).toEqual([]);
    // Hộp huỷ còn ở chiều ra (còn trong DOM, inert): chờ gỡ rồi mới tìm hộp của lần bấm sau.
    await choChuyenDongXong();
    await thanh.clickAction('khoa');
    hop = await goc2.getHarness(DialogHarness);
    const nut = await hop.getFooterButtons();
    const chu = await Promise.all(nut.map((b) => b.getText()));
    await nut[chu.indexOf('Khoá')].click();
    // Sự kiện phát khi hộp phát `closed` — sau chiều ra.
    await choChuyenDongXong();
    expect(host.suKien).toEqual([{ id: 'khoa', scope: { kind: 'keys', keys: [1, 2, 3] } }]);
  });

  it('hộp xác nhận danger: mức danger, mô tả rỗng khi không khai confirmMessageKey', async () => {
    chonKhoa(3);
    await fixture.whenStable();
    const goc2 = TestbedHarnessEnvironment.documentRootLoader(fixture);
    await thanh.clickAction('khoa');
    const hop = await goc2.getHarness(DialogHarness);
    expect(await hop.getSeverity()).toBe('danger');
    expect(await hop.getDescription()).toBeNull();
    await hop.pressEscape();
  });

  const themNeutral = (): void =>
    host.cauHinh.set({ ...DAY_DU, bulk: [...DAY_DU.bulk!, ...HANG_LOAT_NEUTRAL.bulk!] });

  it('neutral có confirmKey: hộp warning, mô tả hậu quả từ confirmMessageKey nhận {{n}}, nút xác nhận primary; xác nhận thì phát', async () => {
    themNeutral();
    chonKhoa(2);
    await fixture.whenStable();
    const goc2 = TestbedHarnessEnvironment.documentRootLoader(fixture);
    await thanh.clickAction('mo');
    const hop = await goc2.getHarness(DialogHarness);
    expect(await hop.getSeverity()).toBe('warning');
    expect(await hop.getTitle()).toBe('Mở khoá 2 tài khoản?');
    expect(await hop.getDescription()).toBe('Mở khoá 2 tài khoản để đăng nhập lại.');
    expect(await hop.getRole()).toBe('alertdialog');
    expect(await (await hop.getFocusedElement())?.text()).toBe('Huỷ');
    expect(host.suKien).toEqual([]);
    const nut = await hop.getFooterButtons();
    const chu = await Promise.all(nut.map((b) => b.getText()));
    expect(chu).toEqual(['Huỷ', 'Mở khoá']);
    expect(await nut[1].getVariant()).toBe('primary');
    await nut[1].click();
    await choChuyenDongXong();
    expect(host.suKien).toEqual([{ id: 'mo', scope: { kind: 'keys', keys: [1, 2] } }]);
  });

  it('neutral không confirmKey: gửi ngay, không hộp', async () => {
    themNeutral();
    chonKhoa(2);
    await fixture.whenStable();
    await thanh.clickAction('gan');
    expect(document.querySelector('.cdk-dialog-container')).toBeNull();
    expect(host.suKien).toEqual([{ id: 'gan', scope: { kind: 'keys', keys: [1, 2] } }]);
  });

  it('chế độ chọn không vẽ Xuất khi export.bySelection tắt; chế độ thường vẫn có Xuất', async () => {
    host.cauHinh.set({ ...DAY_DU, export: { id: 'xuat', labelKey: 'k.xuat' } });
    await fixture.whenStable();
    expect(await thanh.isActionHidden('xuat')).toBe(false);
    chonKhoa(3);
    await fixture.whenStable();
    expect(await thanh.isSelectionMode()).toBe(true);
    expect(await thanh.isActionHidden('xuat')).toBe(true);
    expect(await thanh.isActionHidden('khoa')).toBe(false);
  });

  it('Xuất N vượt bulkLimit: vô hiệu kèm lý do; bấm không phát; allResults thì dùng được', async () => {
    host.tran.set(2);
    chonKhoa(3);
    await fixture.whenStable();
    expect(await thanh.isActionDisabled('xuat')).toBe(true);
    expect(await thanh.getActionDisabledReason('xuat')).toBe(
      'Chỉ xuất được tối đa 2 dòng đã chọn.',
    );
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([]);
    host.chon.set({ ...TOOLBAR_NO_SELECTION, count: 120, allResults: true });
    await fixture.whenStable();
    expect(await thanh.isActionDisabled('xuat')).toBe(false);
  });

  it('Bỏ chọn phát clearSelection; focus không rơi về body', async () => {
    chonKhoa(2);
    await fixture.whenStable();
    const nut = goc().querySelector<HTMLElement>('[data-role="clear-selection"]')!;
    nut.focus();
    await thanh.clearSelection();
    host.chon.set(TOOLBAR_NO_SELECTION);
    await fixture.whenStable();
    expect(host.boChon).toBe(1);
    expect(document.activeElement).not.toBe(document.body);
  });

  it('ổn định bố cục: khung cao cố định bằng --core-layout-toolbar-height ở cả hai chế độ, kể cả có chip', async () => {
    const truoc = khung();
    expect(`${truoc.height}px`).toBe(giaTriToken('height', '--core-layout-toolbar-height'));
    host.chip.set(Array.from({ length: 12 }, (_, i) => `Điều kiện ${i + 1}`));
    await fixture.whenStable();
    expect(khung()).toEqual(truoc);
    chonKhoa(5, { otherPagesCount: 2, offerAllResults: true });
    await fixture.whenStable();
    expect(khung()).toEqual(truoc);
  });

  it('chip tràn không xuống hàng; Toolbar không tự vẽ +n — Filter làm chủ', async () => {
    host.chip.set(Array.from({ length: 12 }, (_, i) => `Điều kiện số ${i + 1}`));
    await fixture.whenStable();
    const vung = goc().querySelector<HTMLElement>('.vung-chip')!;
    expect(vung.getBoundingClientRect().height).toBeLessThanOrEqual(khung().height);
    const dinh = new Set(
      [...vung.querySelectorAll('li')].map((li) => li.getBoundingClientRect().top),
    );
    expect(dinh.size).toBe(1);
    expect(goc().querySelector('.chip-them')).toBeNull();
  });

  it('chip ở trang khác cao --core-toolbar-chip-height, mặc định 1.5rem (DESIGN.md §12.4)', async () => {
    chonKhoa(2, { otherPagesCount: 1 });
    await fixture.whenStable();
    const chip = goc().querySelector<HTMLElement>('.chip-thong-tin')!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(chip.getBoundingClientRect().height).toBe(1.5 * rem);
  });

  it('vùng chứa hẹp (≤ 980px): Nhập, Xuất, hàng loạt gộp vào menu …; chiều cao không đổi', async () => {
    const cao = khung().height;
    host.rong.set('800px');
    await fixture.whenStable();
    expect(getComputedStyle(goc().querySelector('.nhom-phu')!).display).toBe('none');
    expect(khung().height).toBe(cao);
    await thanh.clickAction('xuat');
    expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'none' } }]);
  });

  it('Cài đặt cột: ô tick (không công tắc) đổi columnLayout; cột locked là ô đã chọn chỉ đọc; mọi ô tick thẳng một cột', async () => {
    goc().querySelector<HTMLElement>('[data-role="columns"]')!.click();
    await fixture.whenStable();
    const dong = (k: string): HTMLInputElement =>
      document.querySelector<HTMLInputElement>(`[data-column="${k}"] input[type="checkbox"]`)!;
    expect(document.querySelector('[data-column] [role="switch"]')).toBeNull();
    expect(dong('ma').checked).toBe(true);
    expect(dong('ma').getAttribute('aria-readonly')).toBe('true');
    expect(dong('ma').getBoundingClientRect().left).toBe(dong('ten').getBoundingClientRect().left);
    dong('ten').click();
    await fixture.whenStable();
    expect(host.boCuc()).toEqual([
      { key: 'ma', visible: true },
      { key: 'ten', visible: false },
    ]);
  });

  describe('menu … và liên kết phụ (Toolbar.md, mục Menu … và liên kết phụ)', () => {
    const LIEN_KET = [
      { id: 'ma-tran', labelKey: 'k.maTran', route: '/ma-tran' },
      { id: 'khac', labelKey: 'k.trangKhac', route: '/ma-tran', hidden: true },
    ] as const;
    const voiLienKet = (cfg: Partial<ToolbarConfig> = {}): ToolbarConfig => ({
      ...DAY_DU,
      links: LIEN_KET,
      ...cfg,
    });
    const menuMo = (): string[] =>
      [
        ...document.querySelectorAll(
          '[role="menu"] [role="menuitem"], [role="menu"] [role="separator"]',
        ),
      ].map((e) =>
        e.getAttribute('role') === 'separator'
          ? '|'
          : (e.getAttribute('data-link') ?? e.getAttribute('data-action') ?? ''),
      );
    const moMenu = async (): Promise<void> => {
      await thanh.openOverflowMenu();
      await fixture.whenStable();
    };

    it('không khai links: > 980px không có nút …; ≤ 980px có (mục gộp)', async () => {
      expect(await thanh.isOverflowVisible()).toBe(false);
      host.rong.set('800px');
      await fixture.whenStable();
      expect(await thanh.isOverflowVisible()).toBe(true);
    });

    it('> 980px có liên kết hiện: nút … hiện, menu CHỈ chứa liên kết (mục hidden không vẽ), href từ routerLink', async () => {
      host.cauHinh.set(voiLienKet());
      await fixture.whenStable();
      expect(await thanh.isOverflowVisible()).toBe(true);
      expect(await thanh.getOverflowLinks()).toEqual([
        { id: 'ma-tran', text: 'Ma trận phân quyền', href: '/ma-tran' },
      ]);
      await moMenu();
      expect(menuMo()).toEqual(['ma-tran']);
      expect(document.querySelector('[role="menu"]')!.getAttribute('aria-label')).toBe(
        'Thêm thao tác',
      );
    });

    it('≤ 980px có cả hai nhóm: mục gộp trước, MỘT vạch ngăn, liên kết sau', async () => {
      host.cauHinh.set(voiLienKet());
      host.rong.set('800px');
      await fixture.whenStable();
      await moMenu();
      expect(menuMo()).toEqual(['nhap', 'xuat', 'khoa', '|', 'ma-tran']);
    });

    // Kiểm HIG T4: mục menu có nhãn thấy được thì không gắn chú giải gợi ý — chú giải "Xuất theo bộ lọc hiện tại" nổi lên
    // đè nút chính khi menu mở; chỉ lý do vô hiệu mới cần chú giải (Toolbar.md *Trạng thái*, `disabled`).
    it('mục Xuất trong menu …: focus không bật chú giải gợi ý (không đè lên nút chính)', async () => {
      host.rong.set('800px');
      await fixture.whenStable();
      await moMenu();
      const xuat = document.querySelector<HTMLElement>('[role="menu"] [data-action="xuat"]')!;
      xuat.focus();
      await new Promise((r) => setTimeout(r, 700));
      await fixture.whenStable();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });

    it('≤ 980px chỉ có liên kết (không mục gộp): không vạch ngăn', async () => {
      host.cauHinh.set({ search: { placeholderKey: 'k.tim' }, links: LIEN_KET });
      host.rong.set('800px');
      await fixture.whenStable();
      await moMenu();
      expect(menuMo()).toEqual(['ma-tran']);
    });

    it('mọi liên kết hidden và không có mục gộp: không vẽ nút …, không giữ khe', async () => {
      host.cauHinh.set({
        search: { placeholderKey: 'k.tim' },
        primary: { id: 'tao', labelKey: 'k.tao' },
        links: [{ id: 'a', labelKey: 'k.maTran', route: '/ma-tran', hidden: true }],
      });
      host.rong.set('800px');
      await fixture.whenStable();
      expect(goc().querySelector('[data-role="overflow"]')).toBeNull();
      expect(goc().querySelector('.vach')).toBeNull();
    });

    it('nút … đứng sau Cài đặt cột, ngay trước vạch ngăn dẫn tới nút chính', async () => {
      host.cauHinh.set(voiLienKet());
      await fixture.whenStable();
      const con = [...goc().querySelectorAll('.phai > *')].map(
        (e) => e.getAttribute('data-role') ?? e.tagName.toLowerCase(),
      );
      expect(con.slice(-4)).toEqual(['core-toolbar-columns', 'overflow', 'span', 'primary']);
    });

    it('vạch ngăn trước nút chính có khi chỉ có liên kết hiện', async () => {
      host.cauHinh.set({
        search: { placeholderKey: 'k.tim' },
        primary: { id: 'tao', labelKey: 'k.tao' },
        links: LIEN_KET,
      });
      await fixture.whenStable();
      expect(goc().querySelector('.vach')).not.toBeNull();
    });

    it('chọn liên kết là điều hướng thật của router, không phát actionTriggered', async () => {
      host.cauHinh.set(voiLienKet());
      await fixture.whenStable();
      await thanh.clickLink('ma-tran');
      await fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/ma-tran');
      expect(host.suKien).toEqual([]);
    });

    it('chế độ chọn không vẽ nút …', async () => {
      host.cauHinh.set(voiLienKet());
      chonKhoa(2);
      await fixture.whenStable();
      expect(goc().querySelector('[data-role="overflow"]')).toBeNull();
    });

    it('nhãn truy cập của ô tìm: labelKey, thiếu thì placeholderKey', async () => {
      const nhan = (): string => goc().querySelector('core-search label')!.textContent!.trim();
      expect(nhan()).toBe('Mã hoặc tên');
      host.cauHinh.set({ ...DAY_DU, search: { placeholderKey: 'k.tim', labelKey: 'k.nhanTim' } });
      await fixture.whenStable();
      expect(nhan()).toBe('Tìm theo mã hoặc tên');
    });
  });

  describe('chọn định dạng Xuất (ADR-0158 quyết định 33)', () => {
    const CSV = { id: 'csv', labelKey: 'k.csv' };
    const XLSX = { id: 'xlsx', labelKey: 'k.xlsx' };
    const voiDinhDang = (
      formats: readonly { id: string; labelKey: string }[],
      them: Partial<NonNullable<ToolbarConfig['export']>> = {},
    ): ToolbarConfig => ({
      ...DAY_DU,
      export: { id: 'xuat', labelKey: 'k.xuat', bySelection: true, formats, ...them },
    });
    const nutXuat = (): HTMLElement =>
      goc().querySelector<HTMLElement>('.nhom-phu [data-role="export"]')!;

    it('một định dạng: bấm phát ngay, `format` mang id đó; không mũi tên, không menu', async () => {
      host.cauHinh.set(voiDinhDang([XLSX]));
      await fixture.whenStable();
      expect(goc().querySelector('.mui-ten')).toBeNull();
      expect(await thanh.getExportFormats()).toEqual([]);
      await thanh.clickAction('xuat');
      expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'none' }, format: 'xlsx' }]);
    });

    it('từ hai định dạng: nút vẫn chỉ icon, có mũi tên; bấm mở menu theo thứ tự khai, chưa phát gì', async () => {
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      await fixture.whenStable();
      const nut = nutXuat();
      expect(nut.getAttribute('data-display')).toBe('icon');
      expect(nut.getAttribute('aria-label')).toBe('Xuất');
      expect(nut.querySelector('.mui-ten')).not.toBeNull();
      expect(nut.querySelector('.chu')).toBeNull();
      expect(await thanh.getExportFormats()).toEqual([
        { id: 'csv', text: 'CSV' },
        { id: 'xlsx', text: 'Excel' },
      ]);
      expect(host.suKien).toEqual([]);
    });

    it('chọn một mục: menu đóng, focus về nút Xuất, rồi phát kèm `format` của mục', async () => {
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      await fixture.whenStable();
      await thanh.chooseExportFormat('xlsx');
      await fixture.whenStable();
      expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'none' }, format: 'xlsx' }]);
      expect(document.querySelector('[role="menu"]')).toBeNull();
      expect(document.activeElement).toBe(nutXuat());
    });

    it('Xuất N và Xuất ở allResults: cùng menu, `scope` suy như cũ, `format` đi kèm', async () => {
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      chonKhoa(3);
      await fixture.whenStable();
      expect(goc().querySelector('.phai--chon [data-role="export"] .mui-ten')).not.toBeNull();
      await thanh.chooseExportFormat('csv');
      host.chon.set({ ...TOOLBAR_NO_SELECTION, count: 3, allResults: true });
      await fixture.whenStable();
      await thanh.chooseExportFormat('xlsx');
      expect(host.suKien).toEqual([
        { id: 'xuat', scope: { kind: 'keys', keys: [1, 2, 3] }, format: 'csv' },
        { id: 'xuat', scope: { kind: 'all-results' }, format: 'xlsx' },
      ]);
    });

    it('≤ 980px: mỗi định dạng một mục "Xuất {dinhDang}" trong menu …, không menu con', async () => {
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      host.rong.set('800px');
      await fixture.whenStable();
      expect(await thanh.getExportFormats()).toEqual([
        { id: 'csv', text: 'Xuất CSV' },
        { id: 'xlsx', text: 'Xuất Excel' },
      ]);
      await thanh.chooseExportFormat('csv');
      expect(host.suKien).toEqual([{ id: 'xuat', scope: { kind: 'none' }, format: 'csv' }]);
    });

    it('vô hiệu hay đang chạy: nút không mở menu', async () => {
      host.cauHinh.set(
        voiDinhDang([CSV, XLSX], {
          disabled: true,
          disabledReasonKey: 'chung.thanhCongCu.xuatTrong',
        }),
      );
      await fixture.whenStable();
      nutXuat().click();
      await fixture.whenStable();
      expect(document.querySelector('[role="menu"]')).toBeNull();
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      host.ban.set({ xuat: true });
      await fixture.whenStable();
      nutXuat().click();
      await fixture.whenStable();
      expect(document.querySelector('[role="menu"]')).toBeNull();
      expect(host.suKien).toEqual([]);
    });

    it('thêm mũi tên không đổi chiều cao khung', async () => {
      const truoc = khung().height;
      host.cauHinh.set(voiDinhDang([CSV, XLSX]));
      await fixture.whenStable();
      expect(khung().height).toBe(truoc);
    });
  });

  describe('nút Nhập chỉ icon (ADR-0158 quyết định 21)', () => {
    const nutNhap = (): HTMLElement =>
      goc().querySelector<HTMLElement>('.nhom-phu [data-role="import"]')!;

    it('chỉ icon upload, không ▾, không menu; tooltip và tên truy cập là "Nhập"', () => {
      const nut = nutNhap();
      expect(nut.getAttribute('data-display')).toBe('icon');
      expect(nut.getAttribute('aria-label')).toBe('Nhập');
      expect(nut.hasAttribute('data-core-tooltip')).toBe(true);
      expect(nut.querySelector('.mui-ten')).toBeNull();
      expect(nut.getAttribute('aria-haspopup')).toBeNull();
    });

    it('bấm phát sự kiện như hành động thường — không importAction, không format', async () => {
      await thanh.clickAction('nhap');
      expect(host.suKien).toEqual([{ id: 'nhap', scope: { kind: 'none' } }]);
      expect(document.querySelector('[role="menu"]')).toBeNull();
    });

    it('≤ 980px: vào menu … thành một mục "Nhập…"; chọn phát sự kiện', async () => {
      host.rong.set('800px');
      await fixture.whenStable();
      await thanh.openOverflowMenu();
      const muc = [...document.querySelectorAll('[role="menu"] [data-action="nhap"]')];
      expect(muc.map((e) => e.textContent?.trim())).toEqual(['Nhập…']);
      (muc[0] as HTMLElement).click();
      await fixture.whenStable();
      expect(host.suKien).toEqual([{ id: 'nhap', scope: { kind: 'none' } }]);
    });

    it('đang chạy (busy): bấm bị bỏ qua', async () => {
      host.ban.set({ nhap: true });
      await fixture.whenStable();
      nutNhap().click();
      await fixture.whenStable();
      expect(host.suKien).toEqual([]);
      expect(nutNhap().getAttribute('aria-busy')).toBe('true');
    });
  });
});
