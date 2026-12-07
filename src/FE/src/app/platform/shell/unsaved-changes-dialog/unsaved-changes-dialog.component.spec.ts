import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { choChuyenDongXong, laDangRa } from '../../../shared/components/chuyen-dong.testing';
import { UnsavedChangesDialogComponent } from './unsaved-changes-dialog.component';
import { UnsavedChangesService } from '../../../core/unsaved-changes/unsaved-changes.service';

class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

describe('UnsavedChangesDialogComponent', () => {
  let fixture: ComponentFixture<UnsavedChangesDialogComponent>;
  let service: UnsavedChangesService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnsavedChangesDialogComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(UnsavedChangesDialogComponent);
    service = TestBed.inject(UnsavedChangesService);
    fixture.detectChanges();
  });

  // Hộp là lớp nổi của CDK nằm ngoài cây của component: tìm theo vai trò trên cả tài liệu.
  const hop = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="alertdialog"]');

  function hopDangMo(): boolean {
    return hop() !== null;
  }

  async function veXong(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  afterEach(() => fixture.destroy());

  it('service chưa hỏi → không vẽ hộp', () => {
    expect(hopDangMo()).toBe(false);
  });

  it('service đang hỏi (dangHoi true) → hộp hiện ra', async () => {
    service.dangKy(() => true);
    void service.xinRoiTrang();
    await veXong();

    expect(hopDangMo()).toBe(true);
  });

  it('bấm "Rời đi" trong hộp → gọi xacNhanRoiDi() của service, hộp đóng', async () => {
    service.dangKy(() => true);
    const cho = service.xinRoiTrang();
    await veXong();

    const nutXacNhan = Array.from(hop()?.querySelectorAll<HTMLButtonElement>('button') ?? []).find(
      (b) => (b.textContent ?? '').trim() === 'chung.roiTrang.xacNhan',
    );
    nutXacNhan?.click();
    await veXong();

    expect(await cho).toBe(true);
    // Hộp ra có chiều ra: còn trong DOM, mang inert, tới khi hết hoạt cảnh.
    expect(hopDangMo()).toBe(true);
    expect(laDangRa(hop()!.parentElement)).toBe(true);
    await choChuyenDongXong();
    await veXong();
    expect(hopDangMo()).toBe(false);
  });
});
