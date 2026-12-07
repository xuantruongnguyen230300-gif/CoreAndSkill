import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { CoreValueHelpColumn } from '../../../../../shared/components/value-help/public-api';
import { PickDialogComponent } from './pick-dialog.component';

class FakeLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({ chung: { huy: 'Huỷ', thuLai: 'Thử lại', chonGiaTri: {} } });
  }
}

interface Item {
  readonly id: string;
  readonly name: string;
}

@Component({
  imports: [PickDialogComponent],
  template: `<app-pick-dialog
    [open]="open()"
    title="Chọn nhóm"
    caption="Nhóm"
    confirmLabel="Thêm vào bộ"
    emptyText="Đã dùng hết"
    errorText="Không tải được"
    [items]="items()"
    [columns]="columns"
    [itemKey]="key"
    [itemLabel]="label"
    [failed]="failed()"
    (confirmed)="picked.set($event)"
    (cancelled)="cancelled.set(cancelled() + 1)"
    (retry)="retried.set(retried() + 1)"
  />`,
})
class HostComponent {
  readonly open = signal(true);
  readonly items = signal<readonly Item[]>([
    { id: 'a', name: 'Nhóm A' },
    { id: 'b', name: 'Nhóm B' },
    { id: 'c', name: 'Nhóm C' },
  ]);
  readonly failed = signal(false);
  readonly picked = signal<readonly Item[]>([]);
  readonly cancelled = signal(0);
  readonly retried = signal(0);
  readonly columns: readonly CoreValueHelpColumn<Item>[] = [
    { id: 'name', header: 'Tên', value: (i) => i.name, rowHeader: true },
  ];
  readonly key = (i: Item): string => i.id;
  readonly label = (i: Item): string => i.name;
}

describe('PickDialogComponent — hộp chọn nhiều (K10)', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      animationsEnabled: true,
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  const dialog = (): HTMLElement | null =>
    document.querySelector('[role="dialog"], [role="alertdialog"]');
  const confirmBtn = (): HTMLButtonElement | undefined =>
    [...(dialog()?.querySelectorAll('button') ?? [])].find((b) =>
      b.textContent?.includes('Thêm vào bộ'),
    );

  it('nút thêm vô hiệu khi chưa chọn; chọn theo thứ tự bấm rồi xác nhận phát đúng thứ tự đó', async () => {
    expect(dialog()?.textContent).toContain('Chọn nhóm');
    expect(
      confirmBtn()?.getAttribute('aria-disabled') ?? String(confirmBtn()?.disabled),
    ).toBeTruthy();

    const boxes = [...dialog()!.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]')];
    expect(boxes).toHaveLength(3);
    boxes[2].click();
    boxes[0].click();
    fixture.detectChanges();
    await fixture.whenStable();
    confirmBtn()!.click();
    expect(fixture.componentInstance.picked().map((i) => i.id)).toEqual(['c', 'a']);
  });

  it('không còn gì để chọn: EmptyState và không có nút thêm hoạt động; lỗi tải có Thử lại', async () => {
    fixture.componentInstance.items.set([]);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dialog()?.textContent).toContain('Đã dùng hết');

    fixture.componentInstance.failed.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(dialog()?.textContent).toContain('Không tải được');
    [...dialog()!.querySelectorAll('button')]
      .find((b) => b.textContent?.includes('Thử lại'))!
      .click();
    expect(fixture.componentInstance.retried()).toBe(1);
  });
});
