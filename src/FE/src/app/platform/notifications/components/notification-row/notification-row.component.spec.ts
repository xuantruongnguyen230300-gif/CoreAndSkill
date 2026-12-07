import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type { Notification } from '../../models/notification.model';
import { NotificationRowComponent } from './notification-row.component';

class FakeLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      khuThongBao: {
        dong: {
          chuaDoc: 'Chưa đọc',
          danhDauDaDoc: 'Đánh dấu đã đọc',
          danhDauDaDocNhan: 'Đánh dấu đã đọc: {{title}}',
        },
      },
    });
  }
}

const MOI: Notification = {
  id: 'abc',
  code: 'vi-du.mau.thong-bao',
  params: {},
  createdAt: '2026-11-28T03:00:00Z',
  read: false,
};

describe('NotificationRowComponent', () => {
  let fixture: ComponentFixture<NotificationRowComponent>;

  const dat = (input: Record<string, unknown>): void => {
    for (const [k, v] of Object.entries(input)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };
  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationRowComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(NotificationRowComponent);
  });

  it('panel, thu gọn: nút disclosure aria-expanded=false, không aria-controls; chấm kèm chữ ẩn "Chưa đọc"', () => {
    dat({ item: MOI, title: 'Họp', content: 'Họp lúc 8h', variant: 'panel', expanded: false });
    const nut = goc().querySelector('button')!;
    expect(nut.getAttribute('aria-expanded')).toBe('false');
    expect(nut.hasAttribute('aria-controls')).toBe(false);
    expect(nut.textContent).toContain('Chưa đọc');
    expect(goc().querySelector('.dong__cham')?.getAttribute('aria-hidden')).toBe('true');
    expect(goc().querySelector('.dong__noi-dung--gon')?.textContent).toContain('Họp lúc 8h');
  });

  it('panel, mở: aria-controls trỏ vùng nội dung đủ; bấm phát toggled', () => {
    dat({ item: MOI, title: 'Họp', content: 'Họp lúc 8h', variant: 'panel', expanded: true });
    const nut = goc().querySelector('button')!;
    const id = nut.getAttribute('aria-controls')!;
    expect(goc().querySelector(`#${id}`)?.textContent).toContain('Họp lúc 8h');
    expect(goc().querySelector('.dong__noi-dung--gon')).toBeNull();

    let phat = 0;
    fixture.componentInstance.toggled.subscribe(() => phat++);
    nut.click();
    expect(phat).toBe(1);
  });

  it('thông báo đã đọc: không chấm, không chữ ẩn', () => {
    dat({ item: { ...MOI, read: true }, title: 'Họp', content: 'x', variant: 'panel' });
    expect(goc().querySelector('.dong__cham')).toBeNull();
    expect(goc().textContent).not.toContain('Chưa đọc');
  });

  it('nội dung là chữ thuần: thẻ HTML hiện nguyên chuỗi, không thành phần tử', () => {
    dat({
      item: MOI,
      title: '<b>t</b>',
      content: '<img src=x onerror=alert(1)>\ndòng hai',
      variant: 'panel',
      expanded: true,
    });
    expect(goc().querySelector('img')).toBeNull();
    expect(goc().querySelector('b')).toBeNull();
    expect(goc().querySelector('.dong__noi-dung--du')?.textContent).toContain('<img src=x');
  });

  it('page: tiêu đề h2, nút "Đánh dấu đã đọc" mang tên nêu tiêu đề và phát markRead; đã đọc thì không nút', () => {
    dat({ item: MOI, title: 'Họp', content: 'x', variant: 'page' });
    expect(goc().querySelector('h2')?.textContent).toContain('Họp');
    const nut = goc().querySelector<HTMLButtonElement>('.dong__hanh-dong button')!;
    expect(nut.getAttribute('aria-label')).toBe('Đánh dấu đã đọc: Họp');
    let phat = 0;
    fixture.componentInstance.markRead.subscribe(() => phat++);
    nut.click();
    expect(phat).toBe(1);

    dat({ item: { ...MOI, read: true } });
    expect(goc().querySelector('.dong__hanh-dong')).toBeNull();
  });
});
