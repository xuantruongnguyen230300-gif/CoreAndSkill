import {
  Component,
  DestroyRef,
  ErrorHandler,
  Injector,
  OnInit,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TRUY_VAN_DUOI_BP_SM } from '../../../../core/theme/diem-ngat';
import {
  CoreAppShell,
  CoreShellState,
  CoreTopbar,
  coreShellStateOf,
  type CoreDauTrangMuc,
} from '../../app-shell/public-api';
import { provideDichGia } from './dich.testing';
import { CorePageHeader } from './page-header';

/**
 * ADR-0172 quyết định 2, 3, 7 — đầu trang cấp 1 lên thẻ thanh đầu. Spec dựng khung THẬT (`core-app-shell` +
 * `core-topbar`) quanh `core-page-header` THẬT; không giả `CoreShellState`. Đặt ở thư mục page-header vì page-header đã
 * phụ thuộc app-shell (không đảo chiều).
 *
 * T12:cap-xanh-do — mỗi khẳng định xanh có ca đỏ cùng cơ chế dò (hàm `khangDinh…` dưới đây): cặp xanh = `DauTrangGia`
 * kiểu `dung` qua đúng các hàm đó, cặp đỏ = cùng thành phần giả với MỘT chỗ bị làm hỏng (`ve-tai-cho`,
 * `khong-huy-dang-ky`, `khong-huy-view`) — riêng `khangDinhHangTaiCho` là host thật với hàng chính đang ở thanh đầu;
 * chú thích "Cặp xanh:" / "Cặp đỏ:".
 */

@Component({ template: '' })
class Blank {}

// ---------------------------------------------------------------------------------------------------- matchMedia giả
/**
 * Truy vấn `$bp-sm` (dưới 600px) điều khiển được: ca đặt khớp hay không rồi phát `change` như trình duyệt, nên `mobile`
 * đổi qua đúng đường của `CoreAppShell` (đặt `mobile`, đóng dải phủ). Truy vấn khác vẫn là của trình duyệt.
 */
const MATCH_MEDIA_THAT = window.matchMedia.bind(window);
let smHep = false;
const ngheSm = new Set<(e: MediaQueryListEvent) => void>();
function matchMediaGia(truyVan: string): MediaQueryList {
  if (truyVan !== TRUY_VAN_DUOI_BP_SM) return MATCH_MEDIA_THAT(truyVan);
  return {
    media: truyVan,
    get matches() {
      return smHep;
    },
    addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => ngheSm.add(fn),
    removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => ngheSm.delete(fn),
  } as unknown as MediaQueryList;
}
function doiSm(hep: boolean): void {
  smHep = hep;
  ngheSm.forEach((fn) => fn({ matches: hep } as MediaQueryListEvent));
}

// ----------------------------------------------------------------------------------------------------------- host thật
@Component({
  imports: [CoreAppShell, CoreTopbar, CorePageHeader],
  template: `
    @if (khung()) {
      <core-app-shell>
        @if (coThanh()) {
          <core-topbar>
            <a coreTopbarStart href="/">Ứng dụng</a>
            <span coreTopbarEnd>Tài khoản</span>
          </core-topbar>
        }
        @if (dau1()) {
          <core-page-header
            #d1
            id="d1"
            title="Người dùng"
            [breadcrumb]="[{ label: 'Quản trị' }, { label: 'Người dùng' }]"
          >
            <button corePageActions type="button" id="them1">Thêm người dùng</button>
            <div id="noidung1">Nội dung mặc định 1</div>
          </core-page-header>
        }
        @if (dau2()) {
          <core-page-header
            #d2
            id="d2"
            title="Chi tiết"
            [breadcrumb]="[{ label: 'Quản trị' }, { label: 'Chi tiết' }]"
          >
            <button corePageActions type="button" id="them2">Lưu</button>
          </core-page-header>
        }
        @if (dauCap2()) {
          <core-page-header id="dc2" title="Phần phụ" [headingLevel]="2">
            <button corePageActions type="button" id="nutc2">Nút cấp 2</button>
            <div id="noidungc2">Nội dung mặc định cấp 2</div>
          </core-page-header>
        }
      </core-app-shell>
    }
    @if (dauNgoai()) {
      <core-page-header id="dn" title="Ngoài khung">
        <button corePageActions type="button" id="nutn">Nút ngoài khung</button>
      </core-page-header>
    }
  `,
})
class Host {
  readonly khung = signal(true);
  readonly coThanh = signal(true);
  readonly dau1 = signal(true);
  readonly dau2 = signal(false);
  readonly dauCap2 = signal(false);
  readonly dauNgoai = signal(false);
  readonly d1 = viewChild<CorePageHeader>('d1');
  readonly d2 = viewChild<CorePageHeader>('d2');
  private readonly injector = inject(Injector);

  /** Màn chi tiết thật: đổi view rồi gọi `focusTitle()` trong `afterNextRender` (ADR-0172 quyết định 3). */
  hienDau2VaFocus(): void {
    this.dau2.set(true);
    afterNextRender(() => this.d2()?.focusTitle(), { injector: this.injector });
  }
}

// ---------------------------------------------------------------------------------------------- đầu trang giả (cặp đỏ)
type KieuGia = 'dung' | 've-tai-cho' | 'khong-huy-dang-ky' | 'khong-huy-view';

/**
 * Đầu trang giả dùng đúng hợp đồng `CoreShellState` như `CorePageHeader`, mỗi kiểu hỏng MỘT chỗ so với kiểu `dung`:
 * `ve-tai-cho` không đăng ký (luôn tại chỗ), `khong-huy-dang-ky` huỷ view mà quên gỡ đăng ký, `khong-huy-view` gỡ
 * đăng ký mà quên huỷ view. Chỉ để chứng minh các hàm `khangDinh…` thất bại được.
 */
@Component({
  selector: 'core-page-header-gia',
  template: `
    <ng-container #taiCho />
    <ng-template #hang>
      <div class="core-page-header__row"><ng-content select="[corePageActions]" /></div>
    </ng-template>
  `,
  host: { class: 'core-page-header' },
})
class DauTrangGia implements OnInit {
  readonly kieu = input<KieuGia>('dung');
  private readonly taiCho = viewChild.required('taiCho', { read: ViewContainerRef });
  private readonly hang = viewChild.required<TemplateRef<unknown>>('hang');
  private readonly shell = inject(CoreShellState, { optional: true });
  private readonly huy = inject(DestroyRef);

  ngOnInit(): void {
    const kieu = this.kieu();
    const taiCho = this.taiCho();
    const view = this.hang().createEmbeddedView(null);
    const khung = this.shell;
    if (!khung || kieu === 've-tai-cho') {
      taiCho.insert(view);
      this.huy.onDestroy(() => view.destroy());
      return;
    }
    const muc: CoreDauTrangMuc = {
      view,
      taiCho,
      datViTri: (tren) => {
        for (const nut of view.rootNodes) {
          if (nut instanceof HTMLElement) nut.toggleAttribute('data-topbar', tren);
        }
      },
    };
    khung.dangKyDauTrang(muc);
    this.huy.onDestroy(() => {
      if (kieu !== 'khong-huy-dang-ky') khung.huyDauTrang(muc);
      if (kieu !== 'khong-huy-view') view.destroy();
    });
  }
}

@Component({
  imports: [CoreAppShell, CoreTopbar, DauTrangGia],
  template: `
    <core-app-shell>
      <core-topbar><a coreTopbarStart href="/">Ứng dụng</a></core-topbar>
      @if (dau1()) {
        <core-page-header-gia id="g1" [kieu]="kieu1()">
          <button corePageActions type="button" id="them1">Thêm 1</button>
        </core-page-header-gia>
      }
      @if (dau2()) {
        <core-page-header-gia id="g2" [kieu]="kieu2()">
          <button corePageActions type="button" id="them2">Thêm 2</button>
        </core-page-header-gia>
      }
    </core-app-shell>
  `,
})
class HostGia {
  readonly kieu1 = signal<KieuGia>('dung');
  readonly kieu2 = signal<KieuGia>('dung');
  readonly dau1 = signal(true);
  readonly dau2 = signal(false);
}

/** Để dựng một `EmbeddedViewRef` thật cho ca gọi thẳng `CoreShellState` (huỷ lần hai, khung huỷ trước). */
@Component({
  template: `
    <ng-container #cho />
    <ng-template #mau><span class="hang-gia">hàng</span></ng-template>
  `,
})
class HostView {
  readonly cho = viewChild.required('cho', { read: ViewContainerRef });
  readonly mau = viewChild.required<TemplateRef<unknown>>('mau');
}

// ----------------------------------------------------------------------------------------------- hàm khẳng định
const THE = '.core-topbar__the';
const HANG = '.core-page-header__row';

function the(goc: HTMLElement): HTMLElement {
  const e = goc.querySelector<HTMLElement>(THE);
  if (!e) throw new Error(`không có ${THE}: core-topbar chưa dựng`);
  return e;
}
function nutCua(goc: HTMLElement, id: string): HTMLElement {
  const e = goc.querySelector<HTMLElement>(`#${id}`);
  if (!e) throw new Error(`không còn nút #${id} trong DOM`);
  return e;
}

/** Hàng chính chứa `nut` đang ở thẻ thanh đầu, đúng một hàng ở đó, và không còn nằm trong `core-page-header`. */
function khangDinhHangTrenThanh(goc: HTMLElement, id: string): void {
  const nut = nutCua(goc, id);
  expect(the(goc).contains(nut), `nút #${id} phải nằm trong ${THE}`).toBe(true);
  expect(the(goc).querySelectorAll(HANG).length, `đúng một hàng chính trong ${THE}`).toBe(1);
  expect(
    nut.closest('.core-page-header'),
    `hàng chính của #${id} không còn trong đầu trang`,
  ).toBeNull();
  expect(nut.closest(HANG)?.hasAttribute('data-topbar'), 'hàng chính mang data-topbar').toBe(true);
}

/** Hàng chính chứa `nut` nằm trong đầu trang `idDau` (giữa đường dẫn và nội dung mặc định), không ở thanh đầu. */
function khangDinhHangTaiCho(goc: HTMLElement, idDau: string, id: string): void {
  const nut = nutCua(goc, id);
  const dau = goc.querySelector<HTMLElement>(`#${idDau}`);
  expect(dau, `đầu trang #${idDau} có mặt`).not.toBeNull();
  expect(dau?.contains(nut), `nút #${id} phải nằm trong đầu trang #${idDau}`).toBe(true);
  expect(goc.querySelector(THE)?.contains(nut) ?? false, `nút #${id} không được ở ${THE}`).toBe(
    false,
  );
  expect(
    nut.closest(HANG)?.hasAttribute('data-topbar'),
    'hàng chính tại chỗ không mang data-topbar',
  ).toBe(false);
}

function khangDinhThanhTrong(goc: HTMLElement): void {
  expect(the(goc).querySelectorAll(HANG).length, `${THE} không còn hàng chính nào`).toBe(0);
}

// ----------------------------------------------------------------------------------------------------- khung test
describe('ADR-0172 — hàng chính của core-page-header cấp 1 lên thẻ thanh đầu', () => {
  const loi: unknown[] = [];

  beforeEach(() => {
    smHep = false;
    loi.length = 0;
    window.matchMedia = matchMediaGia;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Blank }]),
        provideDichGia(),
        { provide: ErrorHandler, useValue: { handleError: (e: unknown) => loi.push(e) } },
      ],
    });
  });
  afterEach(() => {
    window.matchMedia = MATCH_MEDIA_THAT;
    ngheSm.clear();
    smHep = false;
  });

  async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await new Promise<void>((xong) =>
      requestAnimationFrame(() => requestAnimationFrame(() => xong())),
    );
    fixture.detectChanges();
  }

  async function dung(truoc?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    truoc?.(fixture.componentInstance);
    await settle(fixture);
    return { fixture, host: fixture.componentInstance, goc: fixture.nativeElement as HTMLElement };
  }

  async function dungGia(kieu1: KieuGia, kieu2: KieuGia = 'dung') {
    const fixture = TestBed.createComponent(HostGia);
    fixture.componentInstance.kieu1.set(kieu1);
    fixture.componentInstance.kieu2.set(kieu2);
    await settle(fixture);
    return { fixture, host: fixture.componentInstance, goc: fixture.nativeElement as HTMLElement };
  }

  // --------------------------------------------------------------------------------------------------------- (a)
  describe('(a) từ 600px', () => {
    it('hàng chính nằm trong .core-topbar__the; đường dẫn và nội dung mặc định ở lại core-page-header', async () => {
      const { goc } = await dung();

      khangDinhHangTrenThanh(goc, 'them1');
      const dau = goc.querySelector<HTMLElement>('#d1')!;
      const duongDan = dau.querySelector('core-breadcrumb');
      expect(duongDan, 'đường dẫn vẫn ở core-page-header').not.toBeNull();
      expect(the(goc).contains(duongDan), 'đường dẫn không lên thanh đầu').toBe(false);
      expect(
        dau.contains(nutCua(goc, 'noidung1')),
        'nội dung mặc định vẫn ở core-page-header',
      ).toBe(true);
      expect(
        the(goc).contains(nutCua(goc, 'noidung1')),
        'nội dung mặc định không lên thanh đầu',
      ).toBe(false);
    });

    it('<h1> duy nhất của trang nằm trong <header> của khung, không ở <main>', async () => {
      const { goc } = await dung();

      const h1 = goc.querySelectorAll('h1');
      expect(h1.length, 'đúng một <h1>').toBe(1);
      expect(h1[0].closest('header'), '<h1> trong <header> của khung').not.toBeNull();
      expect(h1[0].closest('main'), '<h1> không ở <main>').toBeNull();
    });

    it('hàng chính đứng đầu thẻ: trước khe giữa và khe cuối, nên thứ tự DOM trùng thứ tự nhìn', async () => {
      const { goc } = await dung();

      const hang = the(goc).querySelector(HANG)!;
      expect(the(goc).firstElementChild, 'hàng chính là phần tử đầu của thẻ').toBe(hang);
      const giua = the(goc).querySelector('.core-topbar__center')!;
      const cuoi = the(goc).querySelector('.core-topbar__end')!;
      expect(hang.compareDocumentPosition(giua) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(hang.compareDocumentPosition(cuoi) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    // Cặp xanh: ca đầu của nhóm này; cặp đỏ: ca `khangDinhHangTaiCho` trên host thật từ 600px ở nhóm "cặp đỏ" dưới
    // (hàng chính đang ở thanh đầu thì `khangDinhHangTaiCho` phải thất bại); phía `khangDinhThanhTrong` có ca (d).
    it('đầu trang dựng khi khổ đã hẹp (mobile = true): vẽ tại chỗ ngay từ lần đầu, thanh đầu không có hàng chính', async () => {
      smHep = true;
      const { goc } = await dung();

      khangDinhHangTaiCho(goc, 'd1', 'them1');
      khangDinhThanhTrong(goc);
    });
  });

  // --------------------------------------------------------------------------------------------------------- (b)
  describe('(b) đổi mobile qua 600px, cả hai chiều', () => {
    it('mobile đổi sang true: hàng chính về tại chỗ, nút còn nguyên phần tử, focus trên nút giữ nguyên', async () => {
      const { fixture, goc } = await dung();
      const nut = nutCua(goc, 'them1');
      khangDinhHangTrenThanh(goc, 'them1');
      nut.focus();
      expect(document.activeElement, 'điều kiện đầu: focus đang trên nút').toBe(nut);

      doiSm(true);
      await settle(fixture);

      khangDinhHangTaiCho(goc, 'd1', 'them1');
      khangDinhThanhTrong(goc);
      expect(nutCua(goc, 'them1'), 'cùng một phần tử nút (cùng view, không dựng lại)').toBe(nut);
      expect(document.activeElement, 'focus vẫn trên nút sau khi dời').toBe(nut);
    });

    it('mobile đổi về false: hàng chính lên lại thanh đầu, nút còn nguyên phần tử, focus trên nút giữ nguyên', async () => {
      smHep = true;
      const { fixture, goc } = await dung();
      const nut = nutCua(goc, 'them1');
      khangDinhHangTaiCho(goc, 'd1', 'them1');
      nut.focus();
      expect(document.activeElement, 'điều kiện đầu: focus đang trên nút').toBe(nut);

      doiSm(false);
      await settle(fixture);

      khangDinhHangTrenThanh(goc, 'them1');
      expect(nutCua(goc, 'them1'), 'cùng một phần tử nút').toBe(nut);
      expect(document.activeElement, 'focus vẫn trên nút sau khi dời').toBe(nut);
    });

    it('qua lại hai lần: vẫn đúng một hàng chính và đúng một nút, không dựng thể hiện thứ hai', async () => {
      const { fixture, goc } = await dung();
      const nut = nutCua(goc, 'them1');

      for (const hep of [true, false, true, false]) {
        doiSm(hep);
        await settle(fixture);
        expect(goc.querySelectorAll(HANG).length, `đúng một hàng chính khi mobile = ${hep}`).toBe(
          1,
        );
        expect(goc.querySelectorAll('#them1').length, `đúng một nút khi mobile = ${hep}`).toBe(1);
        expect(nutCua(goc, 'them1'), `cùng phần tử khi mobile = ${hep}`).toBe(nut);
      }
      khangDinhHangTrenThanh(goc, 'them1');
    });

    it('focus ở một phần tử NGOÀI hàng chính không bị kéo đi khi hàng chính dời', async () => {
      const { fixture, goc } = await dung();
      const lienKet = goc.querySelector<HTMLElement>('a[coreTopbarStart]')!;
      lienKet.focus();
      expect(document.activeElement, 'điều kiện đầu').toBe(lienKet);

      doiSm(true);
      await settle(fixture);

      expect(document.activeElement, 'focus ngoài hàng chính giữ nguyên').toBe(lienKet);
    });

    // Tiền đề của hai ca focus ở trên: nếu dời DOM thô KHÔNG làm mất focus thì chúng xanh rỗng.
    it('tiền đề: dời phần tử đang giữ focus bằng DOM thô làm focus rơi khỏi nó', () => {
      const a = document.createElement('div');
      const b = document.createElement('div');
      const nut = document.createElement('button');
      a.append(nut);
      document.body.append(a, b);
      try {
        nut.focus();
        expect(document.activeElement).toBe(nut);
        b.append(nut);
        expect(document.activeElement, 'sau khi dời thô, focus không còn ở nút').not.toBe(nut);
      } finally {
        a.remove();
        b.remove();
      }
    });
  });

  // --------------------------------------------------------------------------------------------------------- (c)
  describe('(c) đầu trang thứ hai xuất hiện rồi bị huỷ', () => {
    it('đầu trang sau cùng nhận thanh đầu, đầu trang trước vẽ tại chỗ; nút của cả hai còn trong DOM', async () => {
      const { fixture, host, goc } = await dung();
      host.dau2.set(true);
      await settle(fixture);

      khangDinhHangTrenThanh(goc, 'them2');
      khangDinhHangTaiCho(goc, 'd1', 'them1');
      expect(goc.querySelectorAll(HANG).length, 'đúng hai hàng chính trong cả trang').toBe(2);
    });

    it('đầu trang thứ hai bị huỷ: nút của đầu trang thứ nhất vẫn còn, cùng phần tử, và lên lại thanh đầu', async () => {
      const { fixture, host, goc } = await dung();
      const nut1 = nutCua(goc, 'them1');
      host.dau2.set(true);
      await settle(fixture);
      expect(nutCua(goc, 'them2'), 'điều kiện đầu: đầu trang hai đã có').toBeTruthy();

      host.dau2.set(false);
      await settle(fixture);

      expect(goc.querySelector('#them2'), 'nút đầu trang hai đã gỡ khỏi DOM').toBeNull();
      expect(nutCua(goc, 'them1'), 'nút đầu trang một vẫn còn, cùng phần tử').toBe(nut1);
      khangDinhHangTrenThanh(goc, 'them1');
      expect(goc.querySelectorAll(HANG).length, 'còn đúng một hàng chính').toBe(1);
    });

    it('đầu trang thứ nhất bị huỷ trước (thứ hai còn sống): nút đầu trang hai còn trên thanh đầu', async () => {
      const { fixture, host, goc } = await dung();
      host.dau2.set(true);
      await settle(fixture);

      host.dau1.set(false);
      await settle(fixture);

      expect(goc.querySelector('#them1'), 'nút đầu trang một đã gỡ').toBeNull();
      khangDinhHangTrenThanh(goc, 'them2');
    });
  });

  // --------------------------------------------------------------------------------------------------------- (d)
  describe('(d) huỷ đầu trang', () => {
    it('đầu trang bị huỷ: thanh đầu không còn hàng chính, không nút mồ côi ở vùng nội dung', async () => {
      const { fixture, host, goc } = await dung();
      khangDinhHangTrenThanh(goc, 'them1'); // Cặp dương: có hàng chính TRƯỚC khi huỷ, nên ca đếm 0 dưới không xanh rỗng.

      host.dau1.set(false);
      await settle(fixture);

      khangDinhThanhTrong(goc);
      expect(
        goc.querySelector('#them1'),
        'nút gỡ khỏi DOM, không hiện lại ở chỗ neo tại chỗ',
      ).toBeNull();
      expect(goc.querySelectorAll(HANG).length, 'không hàng chính nào còn trong trang').toBe(0);
    });

    it('huỷ đầu trang khi đang ở khổ hẹp (hàng chính tại chỗ): cũng không còn hàng chính nào', async () => {
      smHep = true;
      const { fixture, host, goc } = await dung();
      khangDinhHangTaiCho(goc, 'd1', 'them1');

      host.dau1.set(false);
      await settle(fixture);

      expect(goc.querySelectorAll(HANG).length).toBe(0);
    });
  });

  // --------------------------------------------------------------------------------------------------------- (e)
  describe('(e) focusTitle()', () => {
    it('đưa focus tới <h1> đang nằm trên thanh đầu', async () => {
      const { fixture, host, goc } = await dung();
      khangDinhHangTrenThanh(goc, 'them1');

      host.d1()!.focusTitle();
      await settle(fixture);

      const h1 = the(goc).querySelector('h1');
      expect(h1, '<h1> nằm trên thanh đầu').not.toBeNull();
      expect(document.activeElement, 'focus ở <h1> trên thanh đầu').toBe(h1);
      expect(h1?.textContent).toBe('Người dùng');
    });

    // Cặp dương của ca trên cùng cơ chế: dưới 600px <h1> ở <main>, focusTitle() vẫn tới đúng nó.
    it('dưới 600px (tại chỗ): focus tới <h1> trong <main>', async () => {
      smHep = true;
      const { fixture, host, goc } = await dung();

      host.d1()!.focusTitle();
      await settle(fixture);

      const h1 = goc.querySelector('h1');
      expect(h1?.closest('main'), '<h1> ở <main>').not.toBeNull();
      expect(document.activeElement).toBe(h1);
    });

    it('gọi trong afterNextRender ngay khi đầu trang dựng (màn chi tiết): focus tới <h1> trên thanh đầu', async () => {
      const { fixture, host, goc } = await dung();

      host.hienDau2VaFocus();
      await settle(fixture);

      const h1 = the(goc).querySelector('h1');
      expect(h1?.textContent, '<h1> trên thanh đầu là của đầu trang mới').toBe('Chi tiết');
      expect(document.activeElement, 'focus ở <h1> trên thanh đầu').toBe(h1);
    });

    it('focus đang ở <h1> trên thanh đầu, đổi khổ xuống dưới 600px: focus giữ trên <h1> sau khi dời', async () => {
      const { fixture, host, goc } = await dung();
      host.d1()!.focusTitle();
      await settle(fixture);
      const h1 = the(goc).querySelector('h1');
      expect(document.activeElement, 'điều kiện đầu').toBe(h1);

      doiSm(true);
      await settle(fixture);

      expect(goc.querySelector('h1')?.closest('main'), '<h1> đã về <main>').not.toBeNull();
      expect(document.activeElement, 'focus vẫn ở <h1>').toBe(h1);
    });
  });

  // --------------------------------------------------------------------------------------------------------- (f)
  describe('(f) khung bị huỷ trước đầu trang', () => {
    it('huỷ cả khung (đầu trang còn trong): không ném lỗi, không nút nào còn trong DOM', async () => {
      const { fixture, host, goc } = await dung();
      host.dau2.set(true);
      await settle(fixture);

      host.khung.set(false);
      await settle(fixture);

      expect(loi, 'không lỗi nào qua ErrorHandler').toEqual([]);
      expect(goc.querySelectorAll(HANG).length, 'không hàng chính nào còn').toBe(0);
    });

    it('huỷ fixture khi khung và hai đầu trang còn sống: không ném lỗi', async () => {
      const { fixture, host } = await dung();
      host.dau2.set(true);
      await settle(fixture);

      expect(() => fixture.destroy()).not.toThrow();
      expect(loi, 'không lỗi nào qua ErrorHandler').toEqual([]);
    });

    it('CoreShellState: gỡ đăng ký lần hai, gỡ sau ngOnDestroy, đăng ký sau ngOnDestroy — đều không ném lỗi', () => {
      const fixture = TestBed.createComponent(HostView);
      fixture.detectChanges();
      const { cho, mau } = fixture.componentInstance;
      const state = TestBed.runInInjectionContext(() => new CoreShellState());
      const muc = (): CoreDauTrangMuc => ({
        view: mau().createEmbeddedView(null),
        taiCho: cho(),
        datViTri: () => undefined,
      });
      const m1 = muc();

      state.dangKyDauTrang(m1); // không chỗ neo → tại chỗ
      expect(fixture.nativeElement.querySelectorAll('.hang-gia').length, 'đã chèn tại chỗ').toBe(1);
      state.huyDauTrang(m1);
      expect(() => state.huyDauTrang(m1), 'gỡ lần hai').not.toThrow();
      state.ngOnDestroy();
      expect(() => state.huyDauTrang(muc()), 'gỡ sau khi khung huỷ').not.toThrow();
      const m2 = muc();
      expect(() => state.dangKyDauTrang(m2), 'đăng ký sau khi khung huỷ').not.toThrow();
      expect(m2.view.destroyed, 'view đăng ký muộn không bị huỷ — nó được chèn tại chỗ').toBe(
        false,
      );
      expect(
        fixture.nativeElement.querySelectorAll('.hang-gia').length,
        'hàng đăng ký muộn hiện tại chỗ',
      ).toBe(2);
    });
  });

  // ------------------------------------------------------------------------- đầu trang không đủ điều kiện: tại chỗ
  describe('đầu trang không đủ điều kiện vẽ tại chỗ', () => {
    it('đầu trang cấp 2 trong khung: tại chỗ, thanh đầu vẫn giữ hàng chính của đầu trang cấp 1', async () => {
      const { fixture, host, goc } = await dung();
      host.dauCap2.set(true);
      await settle(fixture);

      khangDinhHangTaiCho(goc, 'dc2', 'nutc2');
      khangDinhHangTrenThanh(goc, 'them1');
      expect(goc.querySelector('#dc2 h2'), 'tiêu đề cấp 2 là <h2> ở tại chỗ').not.toBeNull();
      expect(
        goc.querySelector('#dc2')?.contains(nutCua(goc, 'noidungc2')),
        'nội dung mặc định cấp 2 ở đầu trang',
      ).toBe(true);
    });

    it('chỉ có đầu trang cấp 2 trong khung: thanh đầu trống', async () => {
      const { goc } = await dung((h) => {
        h.dau1.set(false);
        h.dauCap2.set(true);
      });

      khangDinhHangTaiCho(goc, 'dc2', 'nutc2');
      khangDinhThanhTrong(goc);
    });

    it('đầu trang ngoài khung: tại chỗ, không nối với khung nào', async () => {
      const { goc } = await dung((h) => h.dauNgoai.set(true));

      const dau = goc.querySelector<HTMLElement>('#dn')!;
      const nut = nutCua(goc, 'nutn');
      expect(dau.contains(nut), 'nút ở trong đầu trang ngoài khung').toBe(true);
      expect(nut.closest(HANG)?.hasAttribute('data-topbar')).toBe(false);
      expect(dau.closest('.core-app-shell'), 'đứng ngoài khung').toBeNull();
      // Đầu trang cấp 1 trong khung không bị đầu trang ngoài khung giành chỗ.
      khangDinhHangTrenThanh(goc, 'them1');
    });

    it('khung không có core-topbar: tại chỗ; core-topbar xuất hiện sau thì hàng chính lên thẻ', async () => {
      const { fixture, host, goc } = await dung((h) => h.coThanh.set(false));
      khangDinhHangTaiCho(goc, 'd1', 'them1');
      const nut = nutCua(goc, 'them1');

      host.coThanh.set(true);
      await settle(fixture);

      khangDinhHangTrenThanh(goc, 'them1');
      expect(nutCua(goc, 'them1'), 'cùng phần tử nút').toBe(nut);
    });

    // Canh: khi `core-topbar` bị huỷ lúc đầu trang còn sống, hàng chính về tại chỗ (cùng phần tử nút) chứ không biến
    // mất theo chỗ neo. Phần mã giữ điều đó là `CoreTopbarNhaNeo` (topbar.component.ts).
    it('core-topbar bị huỷ khi đầu trang còn sống: hàng chính về tại chỗ, nút còn', async () => {
      const { fixture, host, goc } = await dung();
      const nut = nutCua(goc, 'them1');
      khangDinhHangTrenThanh(goc, 'them1');

      host.coThanh.set(false);
      await settle(fixture);

      khangDinhHangTaiCho(goc, 'd1', 'them1');
      expect(nutCua(goc, 'them1'), 'cùng phần tử nút').toBe(nut);
      expect(loi, 'không lỗi nào').toEqual([]);
    });
  });

  // ------------------------------------------------------------------------------------- cặp đỏ: hàm khẳng định
  describe('cặp đỏ — các hàm khẳng định thất bại được trên đầu trang vi phạm', () => {
    // Cặp xanh của cả nhóm: cùng thành phần giả, kiểu `dung`, qua đúng các hàm đó.
    it('cặp xanh: đầu trang giả kiểu dung qua cả ba hàm khẳng định (lên thanh đầu, nhường chỗ, huỷ sạch)', async () => {
      const { fixture, host, goc } = await dungGia('dung', 'dung');
      khangDinhHangTrenThanh(goc, 'them1');

      host.dau2.set(true);
      await settle(fixture);
      khangDinhHangTrenThanh(goc, 'them2');
      khangDinhHangTaiCho(goc, 'g1', 'them1');

      host.dau2.set(false);
      await settle(fixture);
      khangDinhHangTrenThanh(goc, 'them1');

      host.dau1.set(false);
      await settle(fixture);
      khangDinhThanhTrong(goc);
    });

    it('cặp đỏ (a): đầu trang không đăng ký với khung (luôn tại chỗ) → khangDinhHangTrenThanh thất bại', async () => {
      const { goc } = await dungGia('ve-tai-cho');

      expect(() => khangDinhHangTrenThanh(goc, 'them1')).toThrow();
    });

    it('cặp đỏ (a, tại chỗ): hàng chính đang ở thanh đầu (host thật từ 600px) → khangDinhHangTaiCho thất bại', async () => {
      const { goc } = await dung();
      khangDinhHangTrenThanh(goc, 'them1'); // điều kiện đầu: hàng chính đúng là đang ở thanh đầu

      expect(() => khangDinhHangTaiCho(goc, 'd1', 'them1')).toThrow();
    });

    it('cặp đỏ (c): đầu trang hai huỷ view mà quên gỡ đăng ký → nút đầu trang một không lên lại thanh đầu', async () => {
      const { fixture, host, goc } = await dungGia('dung', 'khong-huy-dang-ky');
      host.dau2.set(true);
      await settle(fixture);
      khangDinhHangTrenThanh(goc, 'them2'); // điều kiện đầu: đầu trang hai đang giữ thanh đầu

      host.dau2.set(false);
      await settle(fixture);

      expect(() => khangDinhHangTrenThanh(goc, 'them1')).toThrow();
    });

    it('cặp đỏ (d): đầu trang gỡ đăng ký mà quên huỷ view → khangDinhThanhTrong thất bại', async () => {
      const { fixture, host, goc } = await dungGia('khong-huy-view');
      khangDinhHangTrenThanh(goc, 'them1');

      host.dau1.set(false);
      await settle(fixture);

      expect(() => khangDinhThanhTrong(goc)).toThrow();
    });
  });

  // Dùng để chắc `coreShellStateOf` vẫn tìm ra khung của host thật: hợp đồng mà mã sinh gọi tới (public-api).
  it('coreShellStateOf tìm ra CoreShellState của khung chứa đầu trang', async () => {
    const { goc } = await dung();

    const state = coreShellStateOf(goc.querySelector('#d1')!);
    expect(state, 'có trạng thái khung').not.toBeNull();
    expect(state?.mobile()).toBe(false);
  });
});
