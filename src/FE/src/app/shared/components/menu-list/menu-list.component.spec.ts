import { CdkMenuTrigger } from '@angular/cdk/menu';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestKey } from '@angular/cdk/testing';
import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CoreButton } from '../button/public-api';
import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreMenuList } from './menu-list.component';
import { MenuTriggerHarness } from './menu.harness';
import { MenuHarness } from './menu.harness';
import { CoreMenuTrigger } from '../menu/public-api';
import type { UiMenuItem } from './ui-menu-item';

// Bản dịch inline của spec — khoá và câu theo bảng khoá i18n ở Design/Components/Menu.md.
const BAN_DICH: TranslationObject = { chung: { menu: { trong: 'Không có hành động nào' } } };

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

const LY_DO = 'Vai trò đang có 3 người dùng nên không xoá được';

const MUC_HANG: UiMenuItem[] = [
  { key: 'doi-ten', label: 'Đổi tên vai trò', icon: 'edit' },
  { key: 'nhan-ban', label: 'Nhân bản vai trò' },
  {
    key: 'xoa',
    label: 'Xoá vai trò',
    icon: 'delete',
    danger: true,
    disabled: true,
    disabledReason: LY_DO,
  },
];

const MUC_THEME: UiMenuItem[] = [
  { key: 'sang', label: 'Sáng' },
  { key: 'toi', label: 'Tối' },
  { key: 'he-thong', label: 'Theo hệ thống' },
];

@Component({
  imports: [CoreButton, CoreMenuTrigger, CoreMenuList],
  template: `
    <button coreButton id="mo-a" [coreMenuTriggerFor]="a" aria-label="Mở menu Kế toán" #ta>
      Thao tác
    </button>
    <button coreButton id="mo-b" [coreMenuTriggerFor]="b" aria-label="Mở menu Nhân sự">Khác</button>
    <button id="ngoai" type="button" (click)="ngoai = ngoai + 1">Ngoài</button>
    <ng-template #a>
      <core-menu-list
        ariaLabel="Menu Kế toán"
        [items]="items()"
        [selectedKey]="khoa()"
        (selected)="daChon.push($event)"
      />
    </ng-template>
    <ng-template #b>
      <core-menu-list ariaLabel="Menu Nhân sự" [items]="[{ key: 'mot', label: 'Một' }]" />
    </ng-template>
  `,
})
class HostComponent {
  readonly items = signal<UiMenuItem[]>(MUC_HANG);
  readonly khoa = signal<string | null>(null);
  readonly daChon: string[] = [];
  ngoai = 0;
  readonly trigger = viewChild.required('ta', { read: CdkMenuTrigger });
}

/** Hai khung hình liền nhau: đủ cho hoạt ảnh, cho `afterNextRender` và cho các bộ hẹn của lớp nổi. */
const haiKhungHinh = (): Promise<void> =>
  new Promise((xong) => requestAnimationFrame(() => requestAnimationFrame(() => xong())));

/** Design/Components/Menu.md — bảng hành vi (hàng giữ), §Accessibility, §Trạng thái, §API dự kiến. */
describe('CoreMenuList + CoreMenuTrigger', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function dung() {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    await ve();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const goc = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const trigA = await loader.getHarness(
      MenuTriggerHarness.with({ ariaLabel: 'Mở menu Kế toán' }),
    );
    const trigB = await loader.getHarness(
      MenuTriggerHarness.with({ ariaLabel: 'Mở menu Nhân sự' }),
    );
    const nutA = fixture.nativeElement.querySelector('#mo-a') as HTMLButtonElement;
    const cacMenu = () => goc.getAllHarnesses(MenuHarness);
    const moA = async () => {
      await trigA.open();
      await haiKhungHinh();
      return (await trigA.getMenu())!;
    };
    return { loader, goc, trigA, trigB, nutA, cacMenu, moA };
  }

  const vachNgan = (): number =>
    document.querySelectorAll('[role="menu"] [role="separator"]').length;

  describe('menu theo dữ liệu', () => {
    it('mục sinh từ mảng: nhãn theo thứ tự mảng, mục thường trước, mục danger cuối', async () => {
      const { moA } = await dung();
      const menu = await moA();

      const muc = await menu.getItems();
      expect(await Promise.all(muc.map((m) => m.getText()))).toStrictEqual([
        'Đổi tên vai trò',
        'Nhân bản vai trò',
        'Xoá vai trò',
      ]);
    });

    it('mục danger đặt ĐẦU mảng vẫn bị dồn xuống CUỐI, sau đúng một vạch ngăn', async () => {
      const { moA } = await dung();
      host.items.set([
        { key: 'ngung', label: 'Ngưng', danger: true },
        { key: 'sua', label: 'Sửa' },
        { key: 'xem', label: 'Xem' },
      ]);
      await ve();
      const menu = await moA();

      const muc = await menu.getItems();
      expect(await Promise.all(muc.map((m) => m.getText()))).toStrictEqual(['Sửa', 'Xem', 'Ngưng']);
      const dom = [...document.querySelectorAll('[role="menu"] > *')].map(
        (e) => e.getAttribute('role') ?? e.tagName,
      );
      expect(dom.filter((r) => r === 'separator')).toHaveLength(1);
      expect(dom.indexOf('separator')).toBe(dom.length - 2);
      expect(
        document.querySelector('[role="menuitem"][data-tone="danger"]')!.textContent,
      ).toContain('Ngưng');
    });

    it('chỉ có một nhóm — chỉ mục thường hay chỉ mục danger — thì không có vạch ngăn', async () => {
      const { moA, trigA } = await dung();
      host.items.set([
        { key: 'a', label: 'A' },
        { key: 'b', label: 'B' },
      ]);
      await ve();
      await moA();
      expect(vachNgan()).toBe(0);

      await trigA.close();
      host.items.set([{ key: 'x', label: 'X', danger: true }]);
      await ve();
      await moA();
      expect(vachNgan()).toBe(0);
    });

    it('hình thức: hộp không viền, bo --core-radius-overlay, rộng tối thiểu --core-size-menu-md, không backdrop-filter; mục khoá mờ --core-opacity-disabled', async () => {
      const { moA } = await dung();
      await moA();
      const cs = getComputedStyle(document.querySelector<HTMLElement>('.core-menu')!);
      expect(cs.borderTopWidth).toBe('0px');
      expect(cs.borderTopLeftRadius).toBe(
        giaTriToken('borderTopLeftRadius', '--core-radius-overlay'),
      );
      expect(parseFloat(cs.minWidth)).toBe(
        parseFloat(giaTriToken('minWidth', '--core-size-menu-md')),
      );
      expect(cs.backdropFilter).toBe('none');
      expect(cs.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-pop'));
      const khoa = document.querySelector<HTMLElement>('[role="menuitem"][aria-disabled="true"]')!;
      expect(getComputedStyle(khoa).opacity).toBe(
        giaTriToken('opacity', '--core-opacity-disabled'),
      );
    });

    it('không tiêu đề trong hộp; ariaLabel mang tên đối tượng là tên truy cập của hộp', async () => {
      const { moA } = await dung();
      const menu = await moA();

      expect(await menu.getHeader()).toBeNull();
      expect(await menu.getLabel()).toBe('Menu Kế toán');
    });

    it('chọn mục bật → phát selected(key), menu đóng, nút aria-expanded=false, focus về nút mở', async () => {
      const { moA, trigA, nutA } = await dung();
      const menu = await moA();

      await (await menu.getItems({ text: 'Đổi tên vai trò' }))[0].click();
      await haiKhungHinh();

      expect(host.daChon).toStrictEqual(['doi-ten']);
      expect(await trigA.isOpen()).toBe(false);
      expect(nutA.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(nutA);
    });

    it('icon của mục là core-icon trang trí, đứng trước chữ', async () => {
      const { moA } = await dung();
      await moA();

      const muc = document.querySelector('[role="menuitem"]')!;
      expect(muc.firstElementChild!.tagName).toBe('CORE-ICON');
      expect(muc.querySelector('core-icon')!.getAttribute('data-icon')).toBe('edit');
      expect(muc.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('mục khoá', () => {
    it('vẫn hiện, aria-disabled="true", và nhận focus bằng ↓ — nằm trong vòng ↑ ↓', async () => {
      const { moA } = await dung();
      const menu = await moA();
      const [doiTen, nhanBan, xoa] = await menu.getItems();

      expect(await doiTen.isFocused()).toBe(true);
      expect(await xoa.isDisabled()).toBe(true);
      await menu.pressKey(TestKey.DOWN_ARROW);
      expect(await nhanBan.isFocused()).toBe(true);
      await menu.pressKey(TestKey.DOWN_ARROW);

      expect(await xoa.isFocused()).toBe(true);
      expect(document.activeElement!.getAttribute('aria-disabled')).toBe('true');
    });

    it('vòng lại khi hết: ↓ từ mục cuối (khoá) về mục đầu; ↑ từ mục đầu tới mục khoá; Home, End', async () => {
      const { moA } = await dung();
      const menu = await moA();
      const [doiTen, , xoa] = await menu.getItems();

      await menu.pressKey(TestKey.END);
      expect(await xoa.isFocused()).toBe(true);
      await menu.pressKey(TestKey.DOWN_ARROW);
      expect(await doiTen.isFocused()).toBe(true);
      await menu.pressKey(TestKey.UP_ARROW);
      expect(await xoa.isFocused()).toBe(true);
      await menu.pressKey(TestKey.HOME);
      expect(await doiTen.isFocused()).toBe(true);
    });

    it('bấm mục khoá → không phát selected', async () => {
      const { moA } = await dung();
      const menu = await moA();

      await (await menu.getItems({ text: 'Xoá vai trò' }))[0].click();

      expect(host.daChon).toStrictEqual([]);
    });

    it('lý do khoá hiện bằng lời chú khi focus, kèm aria-describedby; mục đang bật không có lời chú', async () => {
      const { moA } = await dung();
      const menu = await moA();
      const [doiTen, nhanBan, xoa] = await menu.getItems();

      expect(await doiTen.getDescription()).toBeNull();
      await menu.pressKey(TestKey.END);
      await haiKhungHinh();

      expect(await xoa.isFocused()).toBe(true);
      expect(await xoa.getDescription()).toBe(LY_DO);
      expect(document.querySelector('[role="tooltip"]')!.textContent!.trim()).toBe(LY_DO);

      await menu.pressKey(TestKey.UP_ARROW);
      await haiKhungHinh();
      expect(await nhanBan.getDescription()).toBeNull();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });

    it('lý do rỗng → không có lời chú', async () => {
      const { moA } = await dung();
      host.items.set([{ key: 'a', label: 'A', disabled: true, disabledReason: '' }]);
      await ve();
      const menu = await moA();

      const [a] = await menu.getItems();
      expect(await a.isDisabled()).toBe(true);
      expect(await a.getDescription()).toBeNull();
      expect(document.querySelector('[role="tooltip"]')).toBeNull();
    });
  });

  describe('mở, đóng, lớp nổi', () => {
    it('mở xong còn mở: role=menu, aria-haspopup, aria-expanded, đúng một hộp, mục đầu giữ focus', async () => {
      const { moA, trigA, nutA, cacMenu } = await dung();
      const menu = await moA();
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(true);
      expect(nutA.getAttribute('aria-haspopup')).toBe('menu');
      expect(await cacMenu()).toHaveLength(1);
      expect(await (await menu.getItems())[0].isFocused()).toBe(true);
    });

    it('lớp nổi nằm NGOÀI cây của nút mở (không bị khung của trang cắt)', async () => {
      const { moA } = await dung();
      await moA();

      const hop = document.querySelector('[role="menu"]')!;
      expect(fixture.nativeElement.contains(hop)).toBe(false);
      expect(document.querySelector('.cdk-overlay-container')!.contains(hop)).toBe(true);
    });

    it('bấm lại đúng nút đang mở menu → menu đóng, không sót lớp nổi', async () => {
      const { moA, trigA, cacMenu } = await dung();
      await moA();

      await (await trigA.host()).click();
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
      expect(await cacMenu()).toHaveLength(0);
      expect(document.querySelectorAll('.cdk-overlay-pane')).toHaveLength(0);
    });

    it('hủy khi đang mở (huỷ cây chứa nút) → không sót lớp nổi nào', async () => {
      const { moA } = await dung();
      await moA();
      expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1);

      fixture.destroy();

      expect(document.querySelectorAll('[role="menu"]')).toHaveLength(0);
    });

    it('Escape đóng menu, nút aria-expanded=false và focus trở về nút đã mở', async () => {
      const { moA, trigA, nutA } = await dung();
      const menu = await moA();

      await menu.pressKey(TestKey.ESCAPE);
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
      expect(nutA.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(nutA);
    });

    it('Tab đóng menu và trả focus về nút để Tab đi tiếp theo thứ tự trang', async () => {
      const { moA, trigA, nutA } = await dung();
      const menu = await moA();

      await menu.pressKey(TestKey.TAB);
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
      expect(document.activeElement).toBe(nutA);
    });

    it('↓ trên nút mở menu và trỏ mục đầu; ↑ mở và trỏ mục cuối', async () => {
      const { trigA, trigB, goc } = await dung();

      await (await trigA.host()).sendKeys(TestKey.DOWN_ARROW);
      await haiKhungHinh();
      const menuA = (await trigA.getMenu())!;
      expect(await (await menuA.getItems())[0].isFocused()).toBe(true);

      await trigA.close();
      await (await trigB.host()).sendKeys(TestKey.UP_ARROW);
      await haiKhungHinh();
      expect(await trigB.isOpen()).toBe(true);
      expect((await goc.getAllHarnesses(MenuHarness)).length).toBe(1);
    });

    it('không mở khi rê chuột — menu mở bằng chủ ý', async () => {
      const { trigA } = await dung();

      await (await trigA.host()).hover();
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
    });

    it('mở menu hàng B khi A đang mở → còn ĐÚNG MỘT menu, là của B, và nó ở lại', async () => {
      const { moA, trigA, trigB, cacMenu } = await dung();
      await moA();

      await trigB.open();
      await haiKhungHinh();
      await haiKhungHinh();

      const hop = await cacMenu();
      expect(hop).toHaveLength(1);
      expect(await hop[0].getLabel()).toBe('Menu Nhân sự');
      expect(await trigA.isOpen()).toBe(false);
      expect(await trigB.isOpen()).toBe(true);
    });

    it('bấm ra ngoài đóng menu; cú bấm KHÔNG bị chặn tới đích của nó', async () => {
      const { moA, trigA } = await dung();
      await moA();

      (fixture.nativeElement.querySelector('#ngoai') as HTMLButtonElement).click();
      await haiKhungHinh();

      expect(host.ngoai).toBe(1);
      expect(await trigA.isOpen()).toBe(false);
    });

    it('open() và close() của CoreMenuTrigger mở, đóng bằng mã', async () => {
      const { trigA } = await dung();
      // `CdkMenuTrigger` phát "chồng menu mất focus" một lần, hoãn một nhịp, ngay lúc dựng — rơi SAU một `open()` gọi
      // liền sau khi dựng thì đóng menu vừa mở. Ở ứng dụng nút mở đã sống lâu trước lời gọi; ca chờ hết nhịp đó.
      await haiKhungHinh();

      host.trigger().open();
      await ve();
      await haiKhungHinh();
      expect(await trigA.isOpen()).toBe(true);

      host.trigger().close();
      await ve();
      await haiKhungHinh();
      expect(await trigA.isOpen()).toBe(false);
    });

    it('hai lớp nổi nối tiếp (không lồng): đóng menu này bằng mã rồi mở menu kia', async () => {
      const { moA, trigA, trigB, cacMenu } = await dung();
      await moA();

      host.trigger().close();
      await ve();
      await trigB.open();
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
      expect(await cacMenu()).toHaveLength(1);
    });
  });

  describe('menu chọn một giá trị (selectedKey)', () => {
    async function dungMenuTheme(khoa: string) {
      const ctx = await dung();
      host.items.set(MUC_THEME);
      host.khoa.set(khoa);
      await ve();
      return ctx;
    }

    it('mọi mục là menuitemradio, đúng mục trùng khoá mang aria-checked=true', async () => {
      const { moA } = await dungMenuTheme('toi');
      const menu = await moA();

      const muc = await menu.getItems();
      expect(document.querySelectorAll('[role="menuitem"]')).toHaveLength(0);
      expect(document.querySelectorAll('[role="menuitemradio"]')).toHaveLength(3);
      expect(await Promise.all(muc.map((m) => m.isChecked()))).toStrictEqual([false, true, false]);
    });

    it('khi menu mở, focus đứng sẵn ở mục đang chọn (focus thật)', async () => {
      const { moA } = await dungMenuTheme('he-thong');
      const menu = await moA();

      const muc = await menu.getItems();
      expect(await Promise.all(muc.map((m) => m.isFocused()))).toStrictEqual([false, false, true]);
      expect(document.activeElement!.getAttribute('aria-checked')).toBe('true');
    });

    it('chọn một giá trị KHÁC → phát selected, menu đóng, focus về nút', async () => {
      const { moA, trigA, nutA } = await dungMenuTheme('sang');
      const menu = await moA();

      await (await menu.getItems({ text: 'Tối' }))[0].click();
      await haiKhungHinh();

      expect(host.daChon).toStrictEqual(['toi']);
      expect(await trigA.isOpen()).toBe(false);
      expect(document.activeElement).toBe(nutA);
    });

    it('chọn lại GIÁ TRỊ ĐANG ÁP → không phát selected, menu đóng', async () => {
      const { moA, trigA } = await dungMenuTheme('sang');
      const menu = await moA();

      await (await menu.getItems({ text: 'Sáng' }))[0].click();
      await haiKhungHinh();

      expect(host.daChon).toStrictEqual([]);
      expect(await trigA.isOpen()).toBe(false);
    });

    it('không có selectedKey → mục là menuitem thường, không aria-checked', async () => {
      const { moA } = await dung();
      await moA();

      expect(document.querySelectorAll('[role="menuitemradio"]')).toHaveLength(0);
      expect(document.querySelector('[role="menuitem"]')!.hasAttribute('aria-checked')).toBe(false);
    });
  });

  describe('menu rỗng', () => {
    it('items rỗng → đúng MỘT dòng chữ là mục menuitem khoá (aria-required-children), không kích hoạt được', async () => {
      const { moA } = await dung();
      host.items.set([]);
      await ve();
      const menu = await moA();

      const hop = document.querySelector('[role="menu"]')!;
      const muc = hop.querySelectorAll('[role="menuitem"]');
      expect(muc).toHaveLength(1);
      expect(muc[0].getAttribute('aria-disabled')).toBe('true');
      expect(muc[0].textContent!.trim()).toBe('Không có hành động nào');
      expect(hop.textContent!.trim()).toBe('Không có hành động nào');
      expect(hop.querySelectorAll('button')).toHaveLength(0);
      expect(await menu.getItems()).toHaveLength(1);
      (muc[0] as HTMLElement).click();
      await ve();
      expect(host.daChon).toEqual([]);
      expect(document.querySelector('[role="menu"]')).not.toBeNull();
    });

    it('menu rỗng: focus ở mục chữ khoá (roving như mục khoá khác) nên Escape vẫn đóng và trả focus về nút', async () => {
      const { moA, trigA, nutA } = await dung();
      host.items.set([]);
      await ve();
      const menu = await moA();

      expect(document.activeElement).toBe(
        document.querySelector('[role="menu"] [role="menuitem"]'),
      );
      await menu.pressKey(TestKey.ESCAPE);
      await haiKhungHinh();

      expect(await trigA.isOpen()).toBe(false);
      expect(document.activeElement).toBe(nutA);
    });
  });
});
