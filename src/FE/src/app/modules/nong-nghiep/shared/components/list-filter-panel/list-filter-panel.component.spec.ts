import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { ListFilterDef } from '../../state/list-filter.state';
import { ListFilterPanelComponent } from './list-filter-panel.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const DEFS: readonly ListFilterDef[] = [
  { key: 'productionGroupId', labelKey: 'l.group' },
  { key: 'period', labelKey: 'l.period', kind: 'dateRange' },
  { key: 'status', labelKey: 'l.status', kind: 'multi' },
];
const OPTIONS = {
  productionGroupId: [{ key: 'g1', label: 'Nhóm 1' }],
  status: [
    { key: 'CREATED', label: 'Khởi tạo' },
    { key: 'IN_SEASON', label: 'Trong mùa vụ' },
    { key: 'COMPLETED', label: 'Hoàn thành' },
    { key: 'CANCELLED', label: 'Đã huỷ' },
  ],
};

describe('ListFilterPanelComponent — ô chọn, nhóm ô đánh dấu, ô khoảng ngày (spec màn 52, C4)', () => {
  let fixture: ComponentFixture<ListFilterPanelComponent>;

  async function ve(draft: Record<string, string> = {}): Promise<void> {
    fixture.componentRef.setInput('defs', DEFS);
    fixture.componentRef.setInput('draft', draft);
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListFilterPanelComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ListFilterPanelComponent);
  });

  it('mỗi tiêu chí một khối đúng loại: ô chọn, ô khoảng ngày trong FormField có nhãn thật, nhóm bốn ô đánh dấu', async () => {
    await ve();
    expect(root().querySelectorAll('core-combobox')).toHaveLength(1);
    const range = root().querySelector('core-form-field core-date-range-picker');
    expect(range).not.toBeNull();
    expect(root().textContent).toContain('l.period');
    expect(root().querySelectorAll('core-checkbox-group core-checkbox')).toHaveLength(4);
    expect(root().querySelector('core-checkbox-group')?.textContent).toContain('l.status');
  });

  it('nhóm ô đánh dấu theo bản nháp: ô nào trong chuỗi nối dấu phẩy thì được tick', async () => {
    await ve({ status: 'CREATED,CANCELLED' });
    const checked = Array.from(
      root().querySelectorAll<HTMLInputElement>('core-checkbox-group input[type="checkbox"]'),
    ).map((c) => c.checked);
    expect(checked).toEqual([true, false, false, true]);
  });

  it('tick một ô thì phát chuỗi nối dấu phẩy cùng các ô đang tick; bỏ ô cuối thì phát null', async () => {
    await ve({ status: 'CREATED' });
    const emitted: { key: string; value: string | null }[] = [];
    fixture.componentInstance.valueChange.subscribe((e) => emitted.push(e));
    const boxes = root().querySelectorAll<HTMLInputElement>(
      'core-checkbox-group input[type="checkbox"]',
    );
    boxes[1].click();
    expect(emitted.at(-1)).toEqual({ key: 'status', value: 'CREATED,IN_SEASON' });
    boxes[0].click();
    expect(emitted.at(-1)).toEqual({ key: 'status', value: null });
  });

  it('ô khoảng ngày chỉ hiện giá trị khi có CẢ hai đầu (một đầu — từ địa chỉ liên kết — ô để trống)', async () => {
    await ve({ from: '2027-06-01', to: '2027-08-31' });
    const input = (): HTMLInputElement =>
      root().querySelector<HTMLInputElement>('core-date-range-picker input') as HTMLInputElement;
    expect(input().value).toBe('01/06/2027 – 31/08/2027');
    fixture = TestBed.createComponent(ListFilterPanelComponent);
    await ve({ from: '2027-06-01' });
    expect(input().value).toBe('');
  });

  it('gõ khoảng ngày vào ô thì phát `rangeChange` hai đầu ISO; xoá ô thì phát hai `null`', async () => {
    await ve();
    const emitted: { key: string; from: string | null; to: string | null }[] = [];
    fixture.componentInstance.rangeChange.subscribe((e) => emitted.push(e));
    const input = root().querySelector<HTMLInputElement>(
      'core-date-range-picker input',
    ) as HTMLInputElement;
    input.value = '01/06/2027 - 31/08/2027';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    expect(emitted.at(-1)).toEqual({ key: 'period', from: '2027-06-01', to: '2027-08-31' });
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    expect(emitted.at(-1)).toEqual({ key: 'period', from: null, to: null });
  });
});
