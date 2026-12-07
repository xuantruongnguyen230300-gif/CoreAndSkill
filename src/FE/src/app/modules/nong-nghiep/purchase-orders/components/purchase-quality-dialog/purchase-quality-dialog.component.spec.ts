import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { PurchaseQualityDialogComponent } from './purchase-quality-dialog.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Hộp Kiểm tra chất lượng (spec màn 68): tỉ lệ 0–100, trống thì lỗi; [Lưu] chỉ phát kết quả, không gọi máy chủ. */
describe('PurchaseQualityDialogComponent — spec màn 68, hộp Kiểm tra chất lượng', () => {
  let fixture: ComponentFixture<PurchaseQualityDialogComponent>;
  let saved: string[];

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    saved = [];
    await TestBed.configureTestingModule({
      imports: [PurchaseQualityDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PurchaseQualityDialogComponent);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('initial', '');
    fixture.componentInstance.saved.subscribe((v) => saved.push(v));
    await ve();
  });

  const field = (): HTMLInputElement =>
    document.getElementById('purchase-quality-rate') as HTMLInputElement;
  const submit = async (value: string): Promise<void> => {
    field().value = value;
    field().dispatchEvent(new Event('input'));
    (document.getElementById('purchase-quality-form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await ve();
  };

  it('tỉ lệ hợp lệ: phát kết quả đã chuẩn hoá dấu thập phân', async () => {
    await submit('72,5');
    expect(saved).toEqual(['72.5']);
  });

  it('trống thì lỗi dưới ô và không phát; ngoài 0–100 thì lỗi `rateRange` (PTM-TB-04)', async () => {
    await submit('');
    expect(saved).toEqual([]);
    expect(document.getElementById('purchase-quality-form')?.textContent ?? '').toContain(
      'CORE.CLIENT.VALIDATION_REQUIRED',
    );
    await submit('120');
    expect(saved).toEqual([]);
    expect(document.getElementById('purchase-quality-form')?.textContent ?? '').toContain(
      'nongNghiep.purchaseOrders.validation.rateRange',
    );
    await submit('0');
    expect(saved).toEqual(['0']);
  });

  it('chỉ chấp nhận tối đa hai chữ số lẻ', async () => {
    await submit('50.123');
    expect(saved).toEqual([]);
    await submit('50.12');
    expect(saved).toEqual(['50.12']);
  });
});
