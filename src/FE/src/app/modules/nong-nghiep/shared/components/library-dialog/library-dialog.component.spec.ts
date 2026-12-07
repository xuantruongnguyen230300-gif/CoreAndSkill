import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { HarnessLoader } from '@angular/cdk/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import type { PagedList } from '../../../../../core/http/paged.model';
import { provideFormat } from '../../../../../shared/pipes/format/format-pipes';
import { ButtonHarness } from '../../../../../shared/components/button/button.harness';
import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import { SegmentedHarness } from '../../../../../shared/components/segmented/segmented.harness';
import type { LibraryItem } from '../../models/library.model';
import { LibraryService } from '../../services/library.service';
import { LibraryDialogStore } from '../../state/library-dialog.store';
import { LibraryDialogComponent } from './library-dialog.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function item(key: string, group: string, added = false): LibraryItem {
  return {
    key,
    code: key.toUpperCase(),
    name: `Tên ${key}`,
    fields: { cropGroupName: group },
    added,
  };
}
const trang = (items: readonly LibraryItem[]): PagedList<LibraryItem> => ({
  items,
  page: 1,
  pageSize: 200,
  totalCount: items.length,
});

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('LibraryDialogComponent — hộp Thêm từ hệ thống dùng chung (K10)', () => {
  let service: Mocked<Pick<LibraryService, 'list' | 'copy'>>;
  let fixture: ComponentFixture<LibraryDialogComponent>;
  let store: LibraryDialogStore;
  let root: HarnessLoader;
  const hooks = { added: vi.fn() };

  beforeEach(async () => {
    hooks.added.mockClear();
    service = {
      list: vi.fn().mockReturnValue(of(trang([item('a', 'Nhóm 1'), item('b', 'Nhóm 2')]))),
      copy: vi.fn().mockReturnValue(of({ addedCount: 1, items: [{ key: 'a', id: 'i1' }] })),
    };
    await TestBed.configureTestingModule({
      imports: [LibraryDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideFormat({ locale: 'vi-VN' }),
        LibraryDialogStore,
        { provide: LibraryService, useValue: service },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    store = TestBed.inject(LibraryDialogStore);
    fixture = TestBed.createComponent(LibraryDialogComponent);
    fixture.componentRef.setInput('store', store);
    fixture.componentRef.setInput('title', 'Thêm nhóm từ hệ thống');
    fixture.componentRef.setInput('caption', 'Thư viện nhóm');
    fixture.componentRef.setInput('nothingToAddText', 'Đã có đủ');
    fixture.componentRef.setInput('extraColumns', [{ field: 'cropGroupName', header: 'Nhóm cây' }]);
    root = TestbedHarnessEnvironment.documentRootLoader(fixture);
    fixture.detectChanges();
  });

  async function mo(): Promise<DialogHarness> {
    store.openFor('crop-species', hooks);
    fixture.detectChanges();
    await fixture.whenStable();
    return root.getHarness(DialogHarness.with({ title: 'Thêm nhóm từ hệ thống' }));
  }

  const body = (): HTMLElement => document.body;

  it('mở hộp: tiêu đề do màn truyền, hai hàng bản mẫu, cột phụ có tiêu đề, [Thêm] vô hiệu khi chưa chọn', async () => {
    const dialog = await mo();
    expect(await dialog.getTitle()).toBe('Thêm nhóm từ hệ thống');
    expect(body().querySelectorAll('core-value-help [data-row]')).toHaveLength(2);
    expect(body().textContent).toContain('Nhóm cây');
    expect(body().textContent).toContain('Nhóm 1');

    const [, them] = await dialog.getFooterButtons();
    expect(await them.isDisabled()).toBe(true);
  });

  it('đánh dấu một hàng thì [Thêm] dùng được; bấm thì gửi đúng khoá, đóng hộp, báo trang', async () => {
    const dialog = await mo();
    body()
      .querySelector<HTMLInputElement>('core-value-help [data-row] input[type="checkbox"]')
      ?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(store.selected()).toStrictEqual(['a']);
    const [, them] = await dialog.getFooterButtons();
    expect(await them.isDisabled()).toBe(false);
    await them.click();
    await fixture.whenStable();

    expect(service.copy).toHaveBeenCalledWith('crop-species', ['a']);
    expect(hooks.added).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
  });

  it('chuyển sang "đã thêm": bảng chỉ đọc không có ô đánh dấu, [Thêm] vô hiệu', async () => {
    service.list.mockReturnValue(of(trang([item('x', 'Nhóm 1', true)])));
    const dialog = await mo();
    const phanDoan = await root.getHarness(SegmentedHarness);
    await phanDoan.select({ value: 'added' });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(body().querySelector('core-value-help')).toBeNull();
    expect(body().querySelectorAll('table tbody tr')).toHaveLength(1);
    expect(body().querySelector('table input[type="checkbox"]')).toBeNull();
    const [, them] = await dialog.getFooterButtons();
    expect(await them.isDisabled()).toBe(true);
  });

  it('hết bản để thêm: hiện câu do màn truyền thay cho bảng', async () => {
    service.list.mockReturnValue(of(trang([])));
    await mo();
    expect(body().textContent).toContain('Đã có đủ');
    expect(body().querySelector('core-value-help')).toBeNull();
  });

  it('tải hỏng: khối lỗi kèm nút Thử lại, bấm thì tải lại', async () => {
    service.list.mockReturnValueOnce(throwError(() => new Error('x')));
    const dialog = await mo();
    expect(body().textContent).toContain('nongNghiep.chung.tuHeThong.loiTai');

    const thuLai = await root.getHarness(ButtonHarness.with({ text: /chung\.thuLai/ }));
    await thuLai.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.list).toHaveBeenCalledTimes(2);
    expect(body().textContent).not.toContain('nongNghiep.chung.tuHeThong.loiTai');
    expect(await dialog.getTitle()).toBe('Thêm nhóm từ hệ thống');
  });

  it('[Huỷ] đóng hộp', async () => {
    const dialog = await mo();
    const [huy] = await dialog.getFooterButtons();
    await huy.click();
    await fixture.whenStable();
    expect(store.open()).toBe(false);
  });
});
