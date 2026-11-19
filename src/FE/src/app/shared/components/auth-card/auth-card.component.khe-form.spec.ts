import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CoreButton } from '../button/public-api';
import { CoreFormField } from '../form-field/public-api';
import { CoreInput } from '../form-field/public-api';
import { CoreAuthCard } from './auth-card.component';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/**
 * Trang xác thực KHÔNG khai stylesheet nào — mô phỏng đúng cách hai trang thật dùng `AuthCard`:
 * một `<form>` trần với các `core-form-field` và một `button[coreButton]` ở cuối.
 */
@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CoreAuthCard, CoreFormField, CoreInput, CoreButton],
  template: `
    <core-auth-card title="Đăng nhập">
      <form [formGroup]="form">
        <core-form-field label="Một" [error]="loi1()">
          <input
            coreInput
            id="khe-1"
            type="text"
            autocomplete="username"
            [formControl]="form.controls.mot"
          />
        </core-form-field>
        <core-form-field label="Hai" [error]="loi2()" [hint]="goiY2() ?? undefined">
          <input
            coreInput
            id="khe-2"
            type="password"
            autocomplete="current-password"
            [formControl]="form.controls.hai"
          />
        </core-form-field>
        <button coreButton variant="primary" type="submit">Gửi</button>
      </form>
    </core-auth-card>
  `,
})
class HostComponent {
  readonly form = new FormGroup({ mot: new FormControl(''), hai: new FormControl('') });
  readonly loi1 = signal<string | null>(null);
  readonly loi2 = signal<string | null>(null);
  readonly goiY2 = signal<string | null>(null);
}

/**
 * AuthCard.md §Kích thước (viết đè theo NXT): MỘT khe `--core-auth-card-form-gap` (6px) cho cả hai
 * trường liền nhau lẫn trường cuối → nút chính, đo từ phần tử cuối của trường (dòng lỗi/gợi ý nếu
 * đang hiện). Khe là của khung — host trên không tự khai gì. Đo bằng `getBoundingClientRect` trên
 * Chrome thật.
 */
describe('CoreAuthCard — khe trong form là của khung', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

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
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rect = (el: Element): DOMRect => el.getBoundingClientRect();
  const truong = (): HTMLElement[] => Array.from(goc().querySelectorAll('core-form-field'));
  const nut = (): HTMLElement => goc().querySelector('button[coreButton]')!;

  it('canary: khe lấy từ token --core-auth-card-form-gap (6px) — token không tải thì các số dưới đây không có nghĩa', () => {
    expect(getComputedStyle(goc().querySelector('form') as HTMLElement).rowGap).toBe('6px');
  });

  const chan = (t: HTMLElement) => t.querySelector('.core-form-field__footer')!;

  // AuthCard.md *Kích thước*: khu lỗi thuộc form — khối tiêu đề → khu lỗi và khu lỗi → trường đầu đều là khe trong form
  // `--core-auth-card-form-gap`, không phải khe vùng `--core-auth-card-gap`; chỗ giữ cao một dòng giữ nguyên.
  it('khu lỗi: khe hai phía là khe trong form (--core-auth-card-form-gap), không phải khe giữa các vùng', () => {
    const kheForm = parseFloat(getComputedStyle(goc().querySelector('form') as HTMLElement).rowGap);
    const dau = goc().querySelector('.auth-card__dau')!;
    const cho = goc().querySelector('.auth-card__cho-loi')!;
    const form = goc().querySelector('form')!;
    expect(rect(cho).top - rect(dau).bottom).toBeCloseTo(kheForm, 1);
    expect(rect(form).top - rect(cho).bottom).toBeCloseTo(kheForm, 1);
  });

  it('khe tính từ dòng chân giữ chỗ của trường: dòng chân trường trên → nhãn trường dưới = 6px; dòng chân trường cuối → nút = 6px', () => {
    const [t1, t2] = truong();
    expect(
      rect(t2.querySelector('.core-form-field__label')!).top - rect(chan(t1)).bottom,
    ).toBeCloseTo(6, 1);
    expect(rect(nut()).top - rect(chan(t2)).bottom).toBeCloseTo(6, 1);
  });

  it('trường trên đang lỗi: thông điệp nằm trong dòng chân giữ chỗ nên không đổi khe, không đẩy trường dưới', () => {
    const [t1, t2] = truong();
    const topTruoc = rect(t2.querySelector('.core-form-field__label')!).top;
    host.loi1.set('Sai rồi');
    fixture.detectChanges();
    const loi = t1.querySelector('.core-form-field__message')!;
    expect(rect(loi).top).toBeGreaterThanOrEqual(
      rect(t1.querySelector('.core-form-field__control')!).bottom - 0.5,
    );
    expect(rect(t2.querySelector('.core-form-field__label')!).top).toBeCloseTo(topTruoc, 1);
    expect(
      rect(t2.querySelector('.core-form-field__label')!).top - rect(chan(t1)).bottom,
    ).toBeCloseTo(6, 1);
  });

  it('trường cuối có gợi ý hay lỗi: dòng chân vẫn một dòng giữ chỗ, khe tới nút vẫn 6px và nút không dịch', () => {
    const t2 = truong()[1];
    const topNut = rect(nut()).top;
    host.goiY2.set('Gợi ý chính sách');
    fixture.detectChanges();
    expect(rect(nut()).top).toBeCloseTo(topNut, 1);
    expect(rect(nut()).top - rect(chan(t2)).bottom).toBeCloseTo(6, 1);

    host.loi2.set('Sai rồi');
    fixture.detectChanges();
    expect(rect(nut()).top).toBeCloseTo(topNut, 1);
    expect(t2.querySelector('.core-form-field__message')).not.toBeNull();
    expect(rect(nut()).top - rect(chan(t2)).bottom).toBeCloseTo(6, 1);
  });
});
