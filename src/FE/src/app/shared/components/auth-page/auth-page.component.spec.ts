import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreAuthCard } from '../auth-card/auth-card.component';
import { CoreFooter } from '../footer/footer.component';
import { CoreAuthPage } from './auth-page.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({
  selector: 'core-thu-auth-page',
  standalone: true,
  imports: [CoreAuthPage, CoreAuthCard, CoreFooter],
  template: `
    <core-auth-page [brandName]="brandName">
      <p coreAuthBrand id="chu-them">Câu giới thiệu của dự án</p>
      <core-auth-card title="Đăng nhập">
        <div [style.height.px]="noiDung">nội dung</div>
      </core-auth-card>
      <core-footer coreAuthFooter variant="auth" size="sm" copyright="© 2026 X" />
    </core-auth-page>
  `,
})
class ThuHost {
  noiDung = 40;
  brandName: string | null = 'Sản phẩm X';
}

interface TuyChon {
  readonly noiDung?: number;
  readonly brandName?: string | null;
}

/**
 * AuthCard.md §Responsive: một cột `min-height: 100dvh` bọc `main` (căn giữa dọc và ngang) và `Footer`. Trình chạy test có khung nhìn nhỏ và cố định, nên component được dựng trong một iframe cùng nguồn
 * có kích thước tuỳ ý (chép style của trang vào, đợi stylesheet toàn cục nạp xong) — `dvh` trong iframe là
 * chiều cao của chính iframe.
 */
describe('CoreAuthPage', () => {
  let iframe: HTMLIFrameElement;

  async function dung(rong: number, cao: number, tuyChon: TuyChon = {}) {
    // Nhiều ca dựng nhiều lần trong một `it`: dọn module test của lần trước.
    TestBed.resetTestingModule();
    iframe = document.createElement('iframe');
    iframe.style.cssText = `width:${rong}px;height:${cao}px;border:0;position:absolute;top:0;left:0`;
    document.body.appendChild(iframe);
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
    const fixture = TestBed.createComponent(ThuHost);
    fixture.componentInstance.noiDung = tuyChon.noiDung ?? 40;
    if (tuyChon.brandName !== undefined) {
      fixture.componentInstance.brandName = tuyChon.brandName;
    }
    fixture.detectChanges();
    const d = iframe.contentDocument as Document;
    // Tệp style toàn cục khai đường dẫn tương đối: iframe about:blank cần `<base>` của trang mẹ.
    const base = d.createElement('base');
    base.href = document.baseURI;
    d.head.appendChild(base);
    const doiNap: Promise<void>[] = [];
    document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => {
      const ban = n.cloneNode(true) as HTMLElement;
      if (ban.tagName === 'LINK') {
        doiNap.push(
          new Promise<void>((xong) => {
            ban.addEventListener('load', () => xong());
            ban.addEventListener('error', () => xong());
          }),
        );
      }
      d.head.appendChild(ban);
    });
    d.body.style.margin = '0';
    const el = fixture.nativeElement as HTMLElement;
    d.body.appendChild(d.adoptNode(el));
    await Promise.all(doiNap);
    return {
      d,
      khung: iframe.contentWindow as Window,
      cot: el.querySelector('core-auth-page') as HTMLElement,
      footer: el.querySelector('footer') as HTMLElement,
      main: el.querySelector('main') as HTMLElement,
      el,
    };
  }

  afterEach(() => iframe.remove());

  describe('Footer trong khung nhìn', () => {
    it('canary: token của khung đã nạp trong iframe — không thì mọi số đo dưới đây vô nghĩa', async () => {
      const { khung, cot } = await dung(1280, 900);
      // Token tầng component không có giá trị khai (ADR-0138): đọc bí danh ngữ nghĩa của `--core-auth-page-bg`.
      expect(
        khung.getComputedStyle(cot).getPropertyValue('--core-color-bg-canvas').trim(),
      ).not.toBe('');
    });

    it('đủ chỗ (1280×900): cột đúng bằng khung nhìn, Footer sát đáy, không thanh cuộn', async () => {
      const { d, khung, cot, footer } = await dung(1280, 900);
      expect(cot.getBoundingClientRect().height).toBeCloseTo(khung.innerHeight, 0);
      expect(footer.getBoundingClientRect().bottom).toBeCloseTo(
        khung.innerHeight -
          parseFloat(khung.getComputedStyle(footer.closest('.auth-page')!).paddingBottom),
        0,
      );
      expect(d.documentElement.scrollHeight).toBeLessThanOrEqual(khung.innerHeight);
    });

    it('thiếu chỗ (1280×300): cột cao theo nội dung, Footer ngay sau khung cách đúng --core-auth-page-panel-gap, trang cuộn, không bị cắt', async () => {
      const { d, khung, cot, footer, main } = await dung(1280, 300, { noiDung: 600 });
      const hCot = cot.getBoundingClientRect().height;
      expect(hCot).toBeGreaterThan(khung.innerHeight);
      expect(d.documentElement.scrollHeight).toBeGreaterThanOrEqual(hCot - 1);
      expect(
        footer.getBoundingClientRect().top - main.getBoundingClientRect().bottom,
        'khe tới Footer = --core-auth-page-panel-gap (section-md = 12px)',
      ).toBeCloseTo(12, 0);
      expect(khung.getComputedStyle(footer).position).not.toBe('fixed');
    });
  });

  describe('landmark và thứ tự DOM', () => {
    it('đúng một main chứa khối form; Footer đứng NGOÀI main', async () => {
      const { el, footer, main } = await dung(1280, 900);
      expect(el.querySelectorAll('main').length).toBe(1);
      expect(main.querySelector('core-auth-card')).not.toBeNull();
      expect(footer.closest('main')).toBeNull();
    });

    it('tên sản phẩm đứng TRƯỚC <h1> trong main và là <p>, không phải heading', async () => {
      const { el } = await dung(700, 900);
      const ten = el.querySelector('main .auth-page__ten') as HTMLElement;
      expect(ten.tagName).toBe('P');
      expect(ten.textContent?.trim()).toBe('Sản phẩm X');
      expect(ten.compareDocumentPosition(el.querySelector('h1') as Node)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
  });

  describe('bố cục một thẻ (AuthCard.md §Responsive)', () => {
    it('không còn panel thương hiệu, không còn hai cột — ở mọi bề rộng', async () => {
      for (const rong of [1280, 700, 390]) {
        const { el, khung } = await dung(rong, 900);
        expect(el.querySelector('.auth-page__panel'), `${rong}`).toBeNull();
        expect(el.querySelector('.auth-page__dong-thuong-hieu'), `${rong}`).toBeNull();
        expect(
          khung.getComputedStyle(el.querySelector('.auth-page') as HTMLElement).display,
          `${rong}`,
        ).toBe('flex');
        iframe.remove();
      }
    });

    it('brandName = null: không có khối thương hiệu, không có [coreAuthBrand] trong DOM', async () => {
      const { el } = await dung(1280, 900, { brandName: null });
      expect(el.querySelector('.auth-page__thuong-hieu')).toBeNull();
      expect(el.querySelector('.auth-page__ten')).toBeNull();
      expect(el.querySelector('#chu-them')).toBeNull();
    });

    it('có brandName: chữ do dự án chiếu vào [coreAuthBrand] nằm trong khối thương hiệu, dưới tên', async () => {
      const { el } = await dung(1280, 900);
      expect(el.querySelector('.auth-page__thuong-hieu #chu-them')?.textContent).toBe(
        'Câu giới thiệu của dự án',
      );
    });

    it('khối form là thẻ nổi ở mọi bề rộng: không viền, bo --core-radius-container, có bóng', async () => {
      for (const rong of [1280, 700, 390]) {
        const { khung, el } = await dung(rong, 900);
        const cs = khung.getComputedStyle(el.querySelector('.auth-card') as HTMLElement);
        expect(cs.borderTopWidth, `${rong}`).toBe('0px');
        expect(cs.borderTopLeftRadius, `${rong}`).toBe(
          giaTriToken('borderTopLeftRadius', '--core-radius-container'),
        );
        expect(cs.boxShadow, `${rong}`).not.toBe('none');
        iframe.remove();
      }
    });

    it('căn dọc của main: giữa dọc ở mọi bề rộng — khoảng trống trên và dưới nhóm (tên + thẻ) bằng nhau', async () => {
      for (const rong of [1280, 700, 390]) {
        const { khung, main, el } = await dung(rong, 900);
        expect(khung.getComputedStyle(main).justifyContent, `${rong}`).toBe('center');
        const dau = (
          el.querySelector('.auth-page__thuong-hieu') as HTMLElement
        ).getBoundingClientRect();
        const the = (el.querySelector('core-auth-card') as HTMLElement).getBoundingClientRect();
        const m = main.getBoundingClientRect();
        expect(dau.top - m.top, `${rong}`).toBeGreaterThan(0);
        expect(dau.top - m.top, `${rong}`).toBeCloseTo(m.bottom - the.bottom, 0);
        iframe.remove();
      }
    });

    it('thẻ căn giữa ngang trong khung, rộng đúng --core-auth-card-width khi khung đủ rộng', async () => {
      const { el } = await dung(1280, 900);
      const card = el.querySelector('core-auth-card') as HTMLElement;
      const khung = el.querySelector('.auth-page') as HTMLElement;
      const r = card.getBoundingClientRect();
      const c = khung.getBoundingClientRect();
      expect(r.width).toBeCloseTo(380, 0);
      expect(r.left + r.width / 2).toBeCloseTo(c.left + c.width / 2, 0);
    });

    it('tên sản phẩm căn giữa ngang trên thẻ', async () => {
      const { el } = await dung(1280, 900);
      const ten = (el.querySelector('.auth-page__ten') as HTMLElement).getBoundingClientRect();
      const the = (el.querySelector('core-auth-card') as HTMLElement).getBoundingClientRect();
      expect(ten.left + ten.width / 2).toBeCloseTo(the.left + the.width / 2, 0);
    });
  });
});
