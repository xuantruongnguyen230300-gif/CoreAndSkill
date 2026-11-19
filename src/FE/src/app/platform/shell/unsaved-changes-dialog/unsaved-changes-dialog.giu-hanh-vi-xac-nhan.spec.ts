import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, RouterOutlet, provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';
import { UnsavedChangesService } from '../../../core/unsaved-changes/unsaved-changes.service';
import { UnsavedChangesDialogComponent } from './unsaved-changes-dialog.component';

/**
 * Bước 2.0b lô gỡ PrimeNG (ADR-0131 quyết định 17) — GHIM HÀNH VI của hộp xác nhận ở đường DUY NHẤT
 * mà nó chạm vào điều hướng: hộp "Rời trang?" của khung app (nay là `core-dialog-confirm`; ca giữ nguyên, chỉ đổi
 * phép đo khoá cuộn nền theo lớp nổi của CDK). Ghép đúng ba mảnh thật —
 * `unsavedChangesGuard` + `UnsavedChangesService` + `UnsavedChangesDialogComponent` — với một màn
 * giả chỉ làm đúng một việc của màn thật: đăng ký "còn thay đổi chưa lưu".
 *
 * Mục đích riêng: ca "bấm Back/điều hướng khi form dở". Một hộp xác nhận dựng lại trên lớp phủ có
 * `closeOnNavigation` mặc định bật sẽ tự đóng ngay khi Router bắt đầu điều hướng, TRƯỚC khi người
 * dùng kịp trả lời — hộp biến mất mà màn vẫn kẹt ở trạng thái "chờ trả lời". Chỉ chạm vai trò ARIA,
 * khoá dịch làm tên, focus, URL của Router và lời gọi service.
 */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

@Component({
  standalone: true,
  template: '<button type="button">nút trên màn</button>',
})
class ManDangDoComponent {
  constructor() {
    inject(UnsavedChangesService).dangKy(() => true);
  }
}

@Component({ standalone: true, template: '<p>trang khác</p>' })
class TrangKhacComponent {}

@Component({
  standalone: true,
  imports: [RouterOutlet, UnsavedChangesDialogComponent],
  template: '<router-outlet /><app-unsaved-changes-dialog />',
})
class KhungComponent {}

describe('Hộp "Rời trang?" — giữ hành vi hộp xác nhận khi điều hướng lúc form dở', () => {
  let fixture: ComponentFixture<KhungComponent>;
  let router: Router;

  /**
   * Không `whenStable()`: lần điều hướng đang treo ở guard (chờ người dùng trả lời hộp hỏi) là một việc
   * đang chạy của Router, `whenStable()` sẽ chờ mãi một việc chỉ kết thúc khi chính spec bấm nút.
   */
  async function nhip(): Promise<void> {
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
  }

  /** Dùng ở chỗ KHÔNG có điều hướng nào đang treo (dựng màn, điều hướng đã xong). */
  async function nhipOnDinh(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    await nhip();
  }

  async function choDen(dieuKien: () => boolean, moTa: string, toiDaMs = 3000): Promise<void> {
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      await nhip();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  const hop = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="alertdialog"]');
  const nutTrenMan = (): HTMLButtonElement =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')!;

  function nutTheoChu(chu: string): HTMLButtonElement {
    const nut = Array.from(hop()!.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => (b.textContent ?? '').trim() === chu,
    );
    expect(nut, `không có nút "${chu}"`).toBeDefined();
    return nut as HTMLButtonElement;
  }

  function nhanEscape(): void {
    // CDK đọc `keyCode`, không đọc `key`: sự kiện giả mang cả hai.
    const su = new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      keyCode: 27,
      bubbles: true,
      cancelable: true,
    });
    (document.activeElement ?? document.body).dispatchEvent(su);
  }

  function bamNen(): void {
    const nen = document.elementFromPoint(2, 2);
    expect(nen, 'không có phần tử nào ở góc khung nhìn').not.toBeNull();
    expect(hop()!.contains(nen), 'góc khung nhìn lại nằm trong hộp').toBe(false);
    for (const loai of ['mousedown', 'mouseup', 'click']) {
      nen!.dispatchEvent(new MouseEvent(loai, { bubbles: true, cancelable: true, button: 0 }));
    }
  }

  /** Vào màn dở dang với lịch sử `/khac` → `/dang-do`, focus đang ở nút trên màn. */
  async function vaoManDangDo(): Promise<void> {
    await router.navigateByUrl('/khac');
    await router.navigateByUrl('/dang-do');
    await nhipOnDinh();
    nutTrenMan().focus();
  }

  function bamBack(): void {
    TestBed.inject(Location).back();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KhungComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideLocationMocks(),
        provideRouter([
          { path: '', component: TrangKhacComponent },
          { path: 'khac', component: TrangKhacComponent },
          { path: 'dang-do', component: ManDangDoComponent, canDeactivate: [unsavedChangesGuard] },
        ]),
        { provide: AuthService, useValue: { daDangNhap: () => true } },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(KhungComponent);
    router = TestBed.inject(Router);
    // Không có initialNavigation thì Router không nghe popstate — Location.back() sẽ không làm gì.
    router.initialNavigation();
    await nhipOnDinh();
  });

  afterEach(() => {
    fixture.destroy();
    document.body.style.overflow = '';
  });

  it('form dở: bấm Back → hộp role=alertdialog hiện, có tên "rời trang", focus vào nút Huỷ, màn CHƯA rời đi', async () => {
    await vaoManDangDo();

    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');

    expect(
      document.getElementById(hop()!.getAttribute('aria-labelledby')!)?.textContent?.trim(),
    ).toBe('chung.roiTrang.tieuDe');
    await choDen(() => document.activeElement === nutTheoChu('chung.huy'), 'focus vào nút Huỷ');
    expect(router.url).toBe('/dang-do');
    expect(nutTrenMan(), 'màn còn trong DOM').toBeDefined();
  });

  it('hộp vẫn MỞ sau khi Router đã xử lý xong lần điều hướng (không tự đóng vì điều hướng)', async () => {
    await vaoManDangDo();

    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');
    // Chờ qua cả vòng Router hoàn tất/huỷ lần điều hướng đang treo ở guard.
    await new Promise((xong) => setTimeout(xong, 300));
    await nhip();

    expect(hop()).not.toBeNull();
    expect(TestBed.inject(UnsavedChangesService).dangHoi()).toBe(true);
  });

  it('"Ở lại" (Huỷ): hộp đóng, màn và URL giữ nguyên, focus về nút đã giữ focus trên màn', async () => {
    await vaoManDangDo();
    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');

    nutTheoChu('chung.huy').click();
    await choDen(() => hop() === null, 'hộp đóng');

    expect(router.url).toBe('/dang-do');
    expect(document.activeElement).toBe(nutTrenMan());
  });

  it('Escape = ở lại: hộp đóng, URL giữ nguyên', async () => {
    await vaoManDangDo();
    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');

    nhanEscape();
    await choDen(() => hop() === null, 'hộp đóng');

    expect(router.url).toBe('/dang-do');
  });

  // Fiori `sap.m.Dialog`/`MessageBox`: nền chặn chỉ chặn, không là đường đóng (Dialog.md mục *Hành vi khi người dùng
  // đóng*). Nghiệp vụ giữ: bấm nền KHÔNG rời màn; người dùng chọn "Ở lại" hay "Rời đi" ở chính hộp.
  it('bấm nền = không rời: hộp ở lại (Fiori — nền không đóng), URL giữ nguyên; Huỷ rồi mới đóng', async () => {
    await vaoManDangDo();
    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');

    bamNen();
    await new Promise((xong) => setTimeout(xong, 50));

    expect(hop()).not.toBeNull();
    expect(router.url).toBe('/dang-do');
    nutTheoChu('chung.huy').click();
    await choDen(() => hop() === null, 'hộp đóng');
    expect(router.url).toBe('/dang-do');
  });

  it('"Rời đi": hộp đóng và Router đi tới /khac', async () => {
    await vaoManDangDo();
    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện');

    nutTheoChu('chung.roiTrang.xacNhan').click();
    await choDen(() => router.url === '/khac', 'Router tới /khac');
    await choDen(() => hop() === null, 'hộp đóng');
  });

  it('ở lại rồi bấm Back lần nữa: hộp hỏi lại (một lần "ở lại" không tắt cổng chặn)', async () => {
    await vaoManDangDo();
    bamBack();
    await choDen(() => hop() !== null, 'hộp xác nhận hiện lần 1');
    nutTheoChu('chung.huy').click();
    await choDen(() => hop() === null, 'hộp đóng');

    bamBack();

    await choDen(() => hop() !== null, 'hộp xác nhận hiện lần 2');
    expect(router.url).toBe('/dang-do');
  });

  it('điều hướng bằng liên kết/Router (không phải Back) cũng hỏi, và khoá cuộn nền khi hộp mở, nhả khi đóng', async () => {
    await vaoManDangDo();
    // CDK chỉ khoá cuộn khi tài liệu cuộn được: thêm một khối cao hơn khung nhìn.
    const dem = document.createElement('div');
    dem.style.blockSize = '300vh';
    document.body.appendChild(dem);

    try {
      void router.navigateByUrl('/khac');
      await choDen(() => hop() !== null, 'hộp xác nhận hiện');
      expect(document.documentElement.classList).toContain('cdk-global-scrollblock');

      nutTheoChu('chung.huy').click();
      await choDen(() => hop() === null, 'hộp đóng');

      expect(document.documentElement.classList).not.toContain('cdk-global-scrollblock');
      expect(router.url).toBe('/dang-do');
    } finally {
      dem.remove();
    }
  });

  it('form KHÔNG dở: Back đi thẳng, không hộp nào hiện', async () => {
    await router.navigateByUrl('/khac');
    await router.navigateByUrl('/dang-do');
    await nhipOnDinh();
    TestBed.inject(UnsavedChangesService).dangKy(() => false);

    bamBack();
    await choDen(() => router.url === '/khac', 'Router về /khac');

    expect(hop()).toBeNull();
  });
});
