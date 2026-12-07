import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CoreActionBar } from './action-bar/public-api';
import type { CoreMessage } from './action-bar/public-api';
import { CoreButton } from './button/public-api';
import { CoreIcon } from './icon/public-api';
import { CorePopover } from './popover/public-api';
import { CorePopoverTrigger } from './popover/public-api';
import { giaTriToken } from '../../core/theme/do-token.testing';

/**
 * ADR-0138 quyết định 5: đường ghi đè token tầng component của dự án hạ nguồn vẫn chạy sau khi Core không còn khai
 * token đó ở `:root` hay `:host`. Spec đặt dưới `shared/components/` vì `core/` không import `shared/` (F1).
 *
 * Mỗi ca dùng giá trị ghi đè khác hẳn mặc định và so giá trị ĐÃ TÍNH (`getComputedStyle`), không so chuỗi khai —
 * token tầng component không có giá trị khai nên phần tử dò đặt ngoài component không giải được chúng. Mặc định
 * được so với token NGỮ NGHĨA (bí danh ở DESIGN.md §12.5), vốn vẫn khai ở `:root`.
 *
 * CSS ghi đè của dự án KHÔNG nằm trong lớp nào (ADR-0132 quyết định 10): chèn bằng `<style>` vào `document.head`,
 * dọn sau mỗi ca.
 */

const BAN_DICH: TranslationObject = {
  chung: {
    thanhThaoTac: {
      nhan: 'Thanh thao tác',
      tieuDeCoSo: 'Thông báo ({{tong}})',
      tomTat: 'Thông báo: {{chiTiet}}',
      dem: {
        loi: '{{so}} lỗi',
        canhBao: '{{so}} cảnh báo',
        thongTin: '{{so}} thông tin',
        thanhCong: '{{so}} thành công',
      },
      loai: { loi: 'Lỗi', canhBao: 'Cảnh báo', thongTin: 'Thông tin', thanhCong: 'Thành công' },
      nhomCoSo: '{{loai}} ({{so}})',
    },
  },
};

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

const LOI: CoreMessage = { id: 'l1', type: 'error', title: 'Nhập ngày kết thúc hợp đồng.' };

@Component({
  imports: [CoreActionBar, CoreButton, CoreIcon, CorePopover, CorePopoverTrigger],
  template: `
    <div id="vung-nut">
      <button coreButton id="nut-chinh" variant="primary">Lưu hồ sơ</button>
      <button coreButton id="nut-phu">Xuất tệp</button>
      <button coreButton id="nut-ghost" variant="ghost">Bỏ qua</button>
      <button coreButton id="nut-nguy-hiem" variant="danger">Xoá hồ sơ</button>
    </div>
    <div id="vung-icon-ngoai"><core-icon id="icon-roi" name="error" /></div>
    <div id="vung-icon-nut">
      <button coreButton id="nut-icon">
        <core-icon id="icon-trong-nut" name="error" />Cảnh báo
      </button>
      <button coreButton id="nut-icon-khac">
        <core-icon id="icon-trong-nut-khac" name="error" />Thông tin
      </button>
      <button coreButton id="nut-icon-boc">
        <span id="boc-icon"><core-icon id="icon-boc" name="error" /></span>Bọc
      </button>
    </div>
    <button id="neo" type="button" [corePopoverTriggerFor]="the">Mở popover</button>
    <core-popover #the title="Nguyễn Thị Ngọc Diệp">
      <button coreButton id="nut-trong-popover" variant="primary">Xác nhận</button>
    </core-popover>
    <core-action-bar [messages]="tin"><button coreButton id="nut-huy">Huỷ</button></core-action-bar>
  `,
})
class HostComponent {
  readonly tin: readonly CoreMessage[] = [LOI];
}

async function dung(): Promise<{ fixture: ComponentFixture<HostComponent>; goc: HTMLElement }> {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideTranslateService({ lang: 'vi', loader: provideTranslateLoader(TranslateLoaderGia) }),
    ],
  });
  const fixture = TestBed.createComponent(HostComponent);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, goc: fixture.nativeElement as HTMLElement };
}

type ThuocTinh =
  | 'backgroundColor'
  | 'color'
  | 'columnGap'
  | 'width'
  | 'minHeight'
  | 'borderTopLeftRadius'
  | 'borderTopColor';

/**
 * Giá trị đã tính của một thuộc tính. Nút có `transition` trên màu nền, viền, chữ: đổi CSS lúc chạy mở một chuyển
 * tiếp, và `getComputedStyle` giữa chừng trả màu trung gian — nên kết thúc chuyển tiếp trước khi đọc.
 */
function daTinh(el: Element, prop: ThuocTinh): string {
  getComputedStyle(el);
  for (const a of el.getAnimations()) if (a instanceof CSSTransition) a.finish();
  return getComputedStyle(el)[prop];
}

/** CSS của dự án hạ nguồn: không lớp. */
function chenCssDuAn(css: string): void {
  const el = document.createElement('style');
  el.setAttribute('data-ghi-de-token', '');
  el.textContent = css;
  document.head.appendChild(el);
}

const GOC = document.documentElement;
let themeTruoc: string | null = null;

beforeEach(() => {
  themeTruoc = GOC.getAttribute('data-core-color');
});

afterEach(() => {
  document.head.querySelectorAll('style[data-ghi-de-token]').forEach((el) => el.remove());
  if (themeTruoc === null) GOC.removeAttribute('data-core-color');
  else GOC.setAttribute('data-core-color', themeTruoc);
  document.body.innerHTML = '';
});

const lay = (id: string): HTMLElement => document.getElementById(id)!;
const NUT_THONG_BAO = (goc: HTMLElement): HTMLElement =>
  goc.querySelector<HTMLElement>('.core-action-bar__messages')!;

async function moPopover(fixture: ComponentFixture<HostComponent>): Promise<HTMLElement> {
  lay('neo').click();
  await fixture.whenStable();
  // Panel của popover mang lớp `core-popover` (lớp `.popover` cũ không còn): chọn sai thì `panel` null và các ca (b), (f) đỏ.
  return document.querySelector<HTMLElement>('.core-popover')!;
}

describe('ADR-0138 quyết định 5 — ghi đè token tầng component khi Core không khai chúng', () => {
  describe('(a) không ghi đè: thuộc tính của nút giải bằng bí danh ngữ nghĩa', () => {
    const THEO_BIEN_THE = [
      ['primary', 'nut-chinh', '--core-color-bg-primary', '--core-color-text-on-primary'],
      ['secondary', 'nut-phu', '--core-color-bg-subtle', '--core-color-text-default'],
      ['ghost', 'nut-ghost', '--core-color-bg-transparent', '--core-color-text-subtle'],
      ['danger', 'nut-nguy-hiem', '--core-color-bg-danger-subtle', '--core-color-text-danger'],
    ] as const;

    it.each(THEO_BIEN_THE)(
      'nút %s: màu nền và màu chữ đã tính bằng đúng bí danh ngữ nghĩa',
      async (_bienThe, id, nen, chu) => {
        await dung();
        expect(daTinh(lay(id), 'backgroundColor')).toBe(giaTriToken('backgroundColor', nen));
        expect(daTinh(lay(id), 'color')).toBe(giaTriToken('color', chu));
      },
    );

    it('nút: khe, bo góc viên thuốc và chiều cao tối thiểu đã tính bằng đúng bí danh ngữ nghĩa', async () => {
      await dung();
      expect(daTinh(lay('nut-phu'), 'columnGap')).toBe(
        giaTriToken('columnGap', '--core-space-gap-md'),
      );
      expect(daTinh(lay('nut-phu'), 'borderTopLeftRadius')).toBe(
        giaTriToken('borderTopLeftRadius', '--core-radius-pill'),
      );
      expect(daTinh(lay('nut-phu'), 'minHeight')).toBe(
        giaTriToken('minHeight', '--core-size-control-md'),
      );
    });

    it('phép dò tự kiểm: giá trị mặc định khác giá trị ghi đè dùng ở các ca dưới', async () => {
      await dung();
      expect(daTinh(lay('nut-chinh'), 'backgroundColor')).not.toBe('rgb(11, 22, 33)');
      expect(daTinh(lay('nut-chinh'), 'columnGap')).not.toBe('23px');
    });
  });

  describe('(b) ghi đè ở :root bằng CSS không lớp: mọi nút đổi', () => {
    it('--core-button-gap ở :root: nút của cả bốn biến thể đổi khe', async () => {
      await dung();
      chenCssDuAn(':root { --core-button-gap: 23px; }');
      for (const id of ['nut-chinh', 'nut-phu', 'nut-ghost', 'nut-nguy-hiem']) {
        expect(daTinh(lay(id), 'columnGap')).toBe('23px');
      }
    });

    it('--core-button-primary-bg ở :root: mọi nút primary đổi nền, kể cả nút trong lớp nổi', async () => {
      const { fixture } = await dung();
      const panel = await moPopover(fixture);
      expect(panel).toBeTruthy();
      chenCssDuAn(':root { --core-button-primary-bg: rgb(11, 22, 33); }');
      expect(daTinh(lay('nut-chinh'), 'backgroundColor')).toBe('rgb(11, 22, 33)');
      expect(daTinh(lay('nut-trong-popover'), 'backgroundColor')).toBe('rgb(11, 22, 33)');
    });

    it('--core-button-primary-bg ở :root: nút không phải primary giữ nguyên nền', async () => {
      await dung();
      const truoc = daTinh(lay('nut-phu'), 'backgroundColor');
      chenCssDuAn(':root { --core-button-primary-bg: rgb(11, 22, 33); }');
      expect(daTinh(lay('nut-phu'), 'backgroundColor')).toBe(truoc);
      expect(daTinh(lay('nut-nguy-hiem'), 'backgroundColor')).toBe(
        giaTriToken('backgroundColor', '--core-color-bg-danger-subtle'),
      );
    });
  });

  describe('(c) :where(button[coreButton]) không lớp thắng phép gán của thanh hành động', () => {
    it('chưa ghi đè: nút thông báo lỗi mang màu nền của loại lỗi, khác nền nút phụ thường', async () => {
      const { goc } = await dung();
      const nen = daTinh(NUT_THONG_BAO(goc), 'backgroundColor');
      expect(nen).toBe(giaTriToken('backgroundColor', '--core-color-bg-danger-subtle'));
      expect(nen).not.toBe(daTinh(lay('nut-phu'), 'backgroundColor'));
    });

    it('ghi đè --core-button-secondary-bg bằng :where(button[coreButton]) không lớp: nút thông báo đổi nền', async () => {
      const { goc } = await dung();
      chenCssDuAn(':where(button[coreButton]) { --core-button-secondary-bg: rgb(11, 22, 33); }');
      expect(daTinh(NUT_THONG_BAO(goc), 'backgroundColor')).toBe('rgb(11, 22, 33)');
    });

    it('ghi đè --core-button-secondary-text bằng :where(button[coreButton]) không lớp: nút thông báo đổi màu chữ', async () => {
      const { goc } = await dung();
      chenCssDuAn(':where(button[coreButton]) { --core-button-secondary-text: rgb(44, 55, 66); }');
      expect(daTinh(NUT_THONG_BAO(goc), 'color')).toBe('rgb(44, 55, 66)');
    });
  });

  describe('(d) --core-icon-size: thứ tự ưu tiên giữa tổ tiên, nút và phần tử chen giữa', () => {
    const CO = '37px';
    const CO_NUT = '43px';

    it('icon ngoài nút, chưa ai gán: cỡ md', async () => {
      await dung();
      expect(daTinh(lay('icon-roi'), 'width')).toBe(giaTriToken('width', '--core-size-icon-md'));
    });

    it('icon ngoài nút, tổ tiên gán --core-icon-size: icon nhận cỡ đó', async () => {
      await dung();
      chenCssDuAn(`#vung-icon-ngoai { --core-icon-size: ${CO}; }`);
      expect(daTinh(lay('icon-roi'), 'width')).toBe(CO);
    });

    it('icon chiếu vào nút, chưa ai gán: cỡ md của nút (--core-button-icon-size → --core-size-icon-md)', async () => {
      await dung();
      expect(daTinh(lay('icon-trong-nut'), 'width')).toBe(
        giaTriToken('width', '--core-size-icon-md'),
      );
    });

    it('--core-button-icon-size ở :root: icon chiếu vào mọi nút đổi cỡ', async () => {
      await dung();
      chenCssDuAn(`:root { --core-button-icon-size: ${CO_NUT}; }`);
      expect(daTinh(lay('icon-trong-nut'), 'width')).toBe(CO_NUT);
      expect(daTinh(lay('icon-trong-nut-khac'), 'width')).toBe(CO_NUT);
    });

    it('--core-button-icon-size gán trên một nút: chỉ icon của nút đó đổi cỡ', async () => {
      await dung();
      chenCssDuAn(`#nut-icon { --core-button-icon-size: ${CO_NUT}; }`);
      expect(daTinh(lay('icon-trong-nut'), 'width')).toBe(CO_NUT);
      expect(daTinh(lay('icon-trong-nut-khac'), 'width')).toBe(
        giaTriToken('width', '--core-size-icon-md'),
      );
    });

    it('--core-icon-size gán trên tổ tiên CỦA nút: icon chiếu vào nút không đổi, vì nút đã gán --core-icon-size gần hơn', async () => {
      await dung();
      chenCssDuAn(`#vung-icon-nut { --core-icon-size: ${CO}; }`);
      expect(daTinh(lay('icon-trong-nut'), 'width')).toBe(
        giaTriToken('width', '--core-size-icon-md'),
      );
    });

    it('--core-icon-size gán trên phần tử chen giữa nút và icon: icon chiếu vào nút nhận cỡ đó', async () => {
      await dung();
      chenCssDuAn(`#boc-icon { --core-icon-size: ${CO}; }`);
      expect(daTinh(lay('icon-boc'), 'width')).toBe(CO);
    });
  });

  describe('(e) đổi data-core-color trên <html>', () => {
    it('token tầng component không bị ghi đè: màu nền đã giải của nút đổi theo theme, mỗi theme đúng bí danh ngữ nghĩa của nó', async () => {
      await dung();
      GOC.setAttribute('data-core-color', 'light');
      const sang = daTinh(lay('nut-phu'), 'backgroundColor');
      expect(sang).toBe(giaTriToken('backgroundColor', '--core-color-bg-subtle'));

      GOC.setAttribute('data-core-color', 'dark');
      const toi = daTinh(lay('nut-phu'), 'backgroundColor');
      expect(toi).toBe(giaTriToken('backgroundColor', '--core-color-bg-subtle'));

      expect(toi).not.toBe(sang);
    });

    it('token tầng component không bị ghi đè: màu chữ đã giải của nút đổi theo theme', async () => {
      await dung();
      GOC.setAttribute('data-core-color', 'light');
      const sang = daTinh(lay('nut-phu'), 'color');
      GOC.setAttribute('data-core-color', 'dark');
      const toi = daTinh(lay('nut-phu'), 'color');
      expect(toi).toBe(giaTriToken('color', '--core-color-text-default'));
      expect(toi).not.toBe(sang);
    });
  });

  describe('(f) nội dung lớp nổi vẽ qua TemplatePortal — popover', () => {
    it('chưa ghi đè: panel nhận mặc định bằng bí danh ngữ nghĩa', async () => {
      const { fixture } = await dung();
      const panel = await moPopover(fixture);
      expect(daTinh(panel, 'backgroundColor')).toBe(
        giaTriToken('backgroundColor', '--core-color-bg-surface-raised'),
      );
      expect(daTinh(panel, 'color')).toBe(giaTriToken('color', '--core-color-text-default'));
      expect(daTinh(panel, 'borderTopLeftRadius')).toBe(
        giaTriToken('borderTopLeftRadius', '--core-radius-overlay'),
      );
    });

    it('--core-popover-bg và --core-popover-radius ghi đè ở :root: panel dựng ngoài phần tử chủ nhận cả hai', async () => {
      const { fixture } = await dung();
      const panel = await moPopover(fixture);
      expect(panel.closest('core-popover')).toBeNull();
      chenCssDuAn(':root { --core-popover-bg: rgb(11, 22, 33); --core-popover-radius: 17px; }');
      expect(daTinh(panel, 'backgroundColor')).toBe('rgb(11, 22, 33)');
      expect(daTinh(panel, 'borderTopLeftRadius')).toBe('17px');
    });

    it('--core-popover-text ghi đè ở :root: màu chữ panel đổi (panel không còn viền — token `--core-popover-border` đã gỡ)', async () => {
      const { fixture } = await dung();
      const panel = await moPopover(fixture);
      chenCssDuAn(':root { --core-popover-text: rgb(44, 55, 66); }');
      expect(daTinh(panel, 'color')).toBe('rgb(44, 55, 66)');
    });
  });
});
