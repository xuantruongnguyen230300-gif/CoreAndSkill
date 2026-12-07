import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { RepeatRowsComponent } from './repeat-rows.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({
  selector: 'app-test-host',
  imports: [ReactiveFormsModule, RepeatRowsComponent],
  template: `
    <app-repeat-rows
      [array]="stages"
      legend="Giai đoạn"
      (addRequested)="them()"
      (removeRequested)="xoa($event)"
    >
      <ng-template let-row let-i="index">
        <input [formControl]="row.controls.name" [attr.data-test]="'name-' + i" />
      </ng-template>
    </app-repeat-rows>
  `,
})
class HostComponent {
  readonly stages = new FormArray<FormGroup<{ name: FormControl<string> }>>([]);
  them(): void {
    this.stages.push(new FormGroup({ name: new FormControl('', { nonNullable: true }) }));
  }
  xoa(i: number): void {
    this.stages.removeAt(i);
  }
}

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo khoá, không theo chữ. */
describe('RepeatRowsComponent — khối dòng lặp (K5)', () => {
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
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rows = (): NodeListOf<HTMLElement> => root().querySelectorAll('[data-role="row"]');
  const them = (): HTMLButtonElement =>
    root().querySelector('[data-role="add-row"]') as HTMLButtonElement;

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('0 dòng: hiện chữ phụ "chưa có dòng nào", không danh sách; fieldset có tên là legend', () => {
    expect(root().textContent).toContain('nongNghiep.chung.dongLap.trong');
    expect(root().querySelector('ul')).toBeNull();
    expect(root().querySelector('legend')?.textContent).toContain('Giai đoạn');
  });

  it('thêm dòng: dòng mới có mẫu ô, tên truy cập "<tên khối> <n>", focus vào ô đầu của dòng mới', async () => {
    them().click();
    await ve();
    them().click();
    await ve();

    expect(rows()).toHaveLength(2);
    expect(rows()[1].getAttribute('role')).toBe('group');
    expect(rows()[1].getAttribute('aria-label')).toContain('nongNghiep.chung.dongLap.nhanDong');
    expect(document.activeElement).toBe(rows()[1].querySelector('input'));
    expect(root().textContent).not.toContain('nongNghiep.chung.dongLap.trong');
  });

  it('nạp dòng từ ngoài (không qua nút) cũng được vẽ lại', async () => {
    host.them();
    host.them();
    host.them();
    await ve();
    expect(rows()).toHaveLength(3);
  });

  it('xoá dòng: dòng đó mất, focus sang ô đầu của dòng kế, có câu đọc lên', async () => {
    for (let i = 0; i < 3; i++) host.them();
    await ve();

    rows()[1].querySelector<HTMLButtonElement>('[data-role="remove-row"]')?.click();
    await ve();

    expect(rows()).toHaveLength(2);
    expect(document.activeElement).toBe(rows()[1].querySelector('input'));
    expect(root().querySelector('[role="status"]')?.textContent).toContain(
      'nongNghiep.chung.dongLap.daXoa',
    );
  });

  it('xoá dòng cuối cùng còn lại: focus về nút Thêm dòng và hiện lại chữ phụ', async () => {
    host.them();
    await ve();
    rows()[0].querySelector<HTMLButtonElement>('[data-role="remove-row"]')?.click();
    await ve();

    expect(rows()).toHaveLength(0);
    expect(document.activeElement).toBe(them());
    expect(root().textContent).toContain('nongNghiep.chung.dongLap.trong');
  });
});
