import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { CoreAuthCard } from './auth-card.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { thongBao: { loi: 'Lỗi' } } });
  }
}

/**
 * Style của khối form bọc trong khối `core-auth-card { … }` (fe-ui-conventions.md §4.2 luật 4), nên phép
 * kiểm phải dựng khối qua CHÍNH phần tử `<core-auth-card>` — host mặc định của TestBed là `<div>`.
 */
@Component({
  standalone: true,
  imports: [CoreAuthCard],
  template: `<core-auth-card title="Đăng nhập" [description]="moTa()" [errorMessage]="loi()">
    <form id="form-chieu"><input id="o-chieu" /></form>
  </core-auth-card>`,
})
class HostComponent {
  readonly loi = signal<string | null>(null);
  readonly moTa = signal<string | null>('Mô tả');
}

/**
 * quy-uoc/fe-ui-conventions.md §6.2: câu của `applyFormFailure` mang mỗi mã một dòng, nối bằng
 * `\n`; màn xác thực đưa câu đó vào khu lỗi của `AuthCard` qua `errorMessage`. Khu lỗi phải giữ
 * ngắt dòng — không thì hai lý do dính thành một câu.
 */
describe('CoreAuthCard — khu lỗi', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const khuLoi = (): HTMLElement | null => goc().querySelector('core-alert');
  const vungDocLen = (): HTMLElement => goc().querySelector('[role="alert"]') as HTMLElement;

  it('errorMessage = null → không có core-alert trong DOM; vùng đọc-lên rỗng vẫn có mặt', () => {
    fixture.detectChanges();
    expect(khuLoi()).toBeNull();
    const vung = vungDocLen();
    expect(vung, 'vùng role="alert" luôn có từ lúc khối form dựng').not.toBeNull();
    expect(vung.children.length).toBe(0);
  });

  it('vùng đọc-lên rỗng không chiếm chỗ nhưng không display:none', () => {
    fixture.detectChanges();
    const cs = getComputedStyle(vungDocLen());
    expect(cs.position).toBe('absolute');
    expect(cs.display).not.toBe('none');
  });

  it('câu nhiều dòng → khu lỗi nằm trong vùng role=alert, giữ ngắt dòng (white-space: pre-line)', () => {
    fixture.componentInstance.loi.set('Lý do một\nLý do hai');
    fixture.detectChanges();

    const vung = vungDocLen();
    expect(vung.querySelector('core-alert')).not.toBeNull();
    const cau = khuLoi()?.querySelector('.core-alert__message') as HTMLElement;
    expect(cau.textContent).toBe('Lý do một\nLý do hai');
    // Phần tử trực tiếp mang nút chữ — Alert sinh không giữ ngắt dòng nên khối form bọc câu trong phần tử của nó.
    const nutChu = document.createTreeWalker(cau, NodeFilter.SHOW_TEXT).nextNode() as Text;
    const giuChu = nutChu.parentElement as HTMLElement;
    expect(getComputedStyle(giuChu).whiteSpace, 'phần tử mang chữ của khu lỗi giữ ngắt dòng').toBe(
      'pre-line',
    );
  });

  it('khu lỗi là Alert tone danger một dòng, chữ "Lỗi" chỉ cho trình đọc màn hình, đứng TRƯỚC form trong DOM; chính Alert không tự đặt role', () => {
    fixture.componentInstance.loi.set('Sai');
    fixture.detectChanges();
    const khu = khuLoi() as HTMLElement;
    expect(khu.getAttribute('data-tone')).toBe('danger');
    expect(khu.querySelector('.core-alert__title')).toBeNull();
    expect(vungDocLen().querySelector('.sr-only')?.textContent?.trim()).toBe('Lỗi:');
    expect(khu.hasAttribute('role')).toBe(false);
    const form = goc().querySelector('form') as Node;
    expect(khu.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(khu.compareDocumentPosition(goc().querySelector('h1') as Node)).toBe(
      Node.DOCUMENT_POSITION_PRECEDING,
    );
  });

  it('lỗi xoá đi → core-alert gỡ khỏi DOM, không ẩn bằng CSS', () => {
    fixture.componentInstance.loi.set('Sai');
    fixture.detectChanges();
    expect(khuLoi()).not.toBeNull();
    fixture.componentInstance.loi.set(null);
    fixture.detectChanges();
    expect(khuLoi()).toBeNull();
  });
});

describe('CoreAuthCard — khối form', () => {
  let fixture: ComponentFixture<HostComponent>;
  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('đúng một h1 mang tiêu đề; khối form KHÔNG có <main> riêng — <main> do core-auth-page vẽ', () => {
    expect(goc().querySelectorAll('h1').length).toBe(1);
    expect(goc().querySelector('h1')?.textContent).toBe('Đăng nhập');
    expect(goc().querySelector('main')).toBeNull();
  });

  it('khối form không còn dòng thương hiệu — brandName đã chuyển sang core-auth-page', () => {
    expect(goc().querySelector('core-auth-card p')?.textContent).toBe('Mô tả');
    expect(goc().querySelectorAll('core-auth-card p').length).toBe(1);
  });

  it('mô tả: có thì hiện sau h1, null thì không có trong DOM', () => {
    const h1 = goc().querySelector('h1') as Node;
    const moTa = goc().querySelector('.auth-card__mo-ta') as Node;
    expect(h1.compareDocumentPosition(moTa)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    fixture.componentInstance.moTa.set(null);
    fixture.detectChanges();
    expect(goc().querySelector('.auth-card__mo-ta')).toBeNull();
  });

  it('aria-busy KHÔNG nằm trên khung — nó thuộc <form> của trang', () => {
    expect(goc().querySelector('[aria-busy]')).toBeNull();
  });

  it('khe tiêu đề → mô tả = --core-auth-card-head-gap (2px), không phải khe giữa các vùng (8px)', () => {
    const khe =
      (goc().querySelector('.auth-card__mo-ta') as HTMLElement).getBoundingClientRect().top -
      (goc().querySelector('h1') as HTMLElement).getBoundingClientRect().bottom;
    expect(khe).toBeCloseTo(2, 1);
  });

  it('khối form là thẻ nổi: nền bề mặt, bo --core-radius-container, bóng --core-elevation-card, không viền', () => {
    const cs = getComputedStyle(goc().querySelector('.auth-card') as HTMLElement);
    expect(cs.borderTopWidth).toBe('0px');
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-container'),
    );
    expect(cs.boxShadow).not.toBe('none');
    expect(cs.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('khu lỗi có chỗ giữ sẵn cố định: lỗi hiện hay mất, form KHÔNG dịch; lỗi dài thì cắt một dòng', () => {
    const form = (): HTMLElement => goc().querySelector('#form-chieu') as HTMLElement;
    const cho = (): HTMLElement => goc().querySelector('.auth-card__cho-loi') as HTMLElement;
    const truoc = form().getBoundingClientRect().top;
    const caoCho = cho().getBoundingClientRect().height;
    expect(caoCho).toBeGreaterThan(0);
    // Khe gọn: cao một dòng Alert (viền + đệm + một dòng câu ≈ 34px), không phải hai dòng (≈ 52px).
    expect(caoCho).toBeLessThan(40);
    fixture.componentInstance.loi.set('Dòng một\nDòng hai\nDòng ba '.repeat(20));
    fixture.detectChanges();
    expect(form().getBoundingClientRect().top).toBe(truoc);
    expect(cho().getBoundingClientRect().height).toBe(caoCho);
    const cau = goc().querySelector('.auth-card__loi') as HTMLElement;
    expect(getComputedStyle(cau).overflow).toBe('hidden');
    expect(cau.textContent, 'chuỗi đầy đủ vẫn nằm trong vùng đọc-lên').toContain('Dòng ba');
  });

  it('bề rộng cố định theo --core-auth-card-width khi cột đủ rộng', () => {
    fixture.nativeElement.style.width = '900px';
    const rong = (goc().querySelector('core-auth-card') as HTMLElement).getBoundingClientRect()
      .width;
    expect(rong).toBeCloseTo(380, 0);
  });
});
