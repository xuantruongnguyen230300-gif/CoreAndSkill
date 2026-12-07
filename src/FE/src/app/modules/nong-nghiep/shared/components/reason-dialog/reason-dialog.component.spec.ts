import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import { ReasonDialogStore, type ReasonRequest } from '../../state/reason-dialog.store';
import { ReasonDialogComponent } from './reason-dialog.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — câu của hộp do nơi dùng đưa vào nên hiện nguyên. */
describe('ReasonDialogComponent — hộp nhập lý do (spec màn 52, C6)', () => {
  let fixture: ComponentFixture<ReasonDialogComponent>;
  let store: ReasonDialogStore;
  let root: HarnessLoader;
  const run = vi.fn((reason: string) => of(reason));
  const done = vi.fn();

  const request: ReasonRequest = {
    title: 'Huỷ mùa vụ Tía tô?',
    message: 'Công việc chưa xong sẽ không thực hiện được nữa. Không hoàn tác.',
    label: 'Lý do',
    confirmLabel: 'Huỷ mùa vụ',
    closeLabel: 'Đóng',
    run: (reason) => run(reason),
    success: 'Đã huỷ',
    done,
  };

  beforeEach(async () => {
    run.mockClear();
    done.mockClear();
    await TestBed.configureTestingModule({
      imports: [ReasonDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        ReasonDialogStore,
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    store = TestBed.inject(ReasonDialogStore);
    fixture = TestBed.createComponent(ReasonDialogComponent);
    fixture.componentRef.setInput('store', store);
    root = TestbedHarnessEnvironment.documentRootLoader(fixture);
    fixture.detectChanges();
  });

  async function mo(): Promise<DialogHarness> {
    store.ask(request);
    fixture.detectChanges();
    await fixture.whenStable();
    return root.getHarness(DialogHarness.with({ title: 'Huỷ mùa vụ Tía tô?' }));
  }

  const body = (): HTMLElement => document.body;
  const textarea = (): HTMLTextAreaElement =>
    body().querySelector<HTMLTextAreaElement>(
      'textarea#reason-dialog-reason',
    ) as HTMLTextAreaElement;

  it('mở hộp: tiêu đề nêu hành động và tên đối tượng, mô tả nêu hậu quả, MỘT ô lý do bắt buộc kèm bộ đếm 500 ký tự', async () => {
    const dialog = await mo();
    expect(await dialog.getTitle()).toBe('Huỷ mùa vụ Tía tô?');
    expect(await dialog.getDescription()).toContain('Không hoàn tác');
    expect(textarea()).not.toBeNull();
    expect(textarea().getAttribute('maxlength')).toBe('500');
    expect(body().querySelector('.core-form-field__counter')?.textContent).toContain('0/500');
  });

  it('chân hộp: [Đóng] rồi nút hành động mang tên chính hành động (nền đặc `danger`), không "Xác nhận"', async () => {
    const dialog = await mo();
    const [dong, hanhDong] = await dialog.getFooterButtons();
    expect(await dong.getText()).toBe('Đóng');
    expect(await hanhDong.getText()).toBe('Huỷ mùa vụ');
    expect(await hanhDong.getVariant()).toBe('danger');
  });

  it('bấm hành động khi lý do trống: không gửi, lỗi dưới ô, ô được đánh dấu sai', async () => {
    const dialog = await mo();
    const [, hanhDong] = await dialog.getFooterButtons();
    await hanhDong.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(run).not.toHaveBeenCalled();
    expect(body().querySelector('.core-form-field__message')?.textContent).toContain(
      'nongNghiep.chung.validation.required',
    );
    expect(textarea().getAttribute('aria-invalid')).toBe('true');
  });

  it('gõ lý do rồi bấm hành động: gửi lý do, đóng hộp, nơi dùng tải lại', async () => {
    const dialog = await mo();
    const el = textarea();
    el.value = 'Mất mùa do úng';
    el.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const [, hanhDong] = await dialog.getFooterButtons();
    await hanhDong.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(run).toHaveBeenCalledWith('Mất mùa do úng');
    expect(done).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
  });

  it('[Đóng] đóng hộp mà không gọi lệnh', async () => {
    const dialog = await mo();
    const [dong] = await dialog.getFooterButtons();
    await dong.click();
    expect(store.open()).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });
});
