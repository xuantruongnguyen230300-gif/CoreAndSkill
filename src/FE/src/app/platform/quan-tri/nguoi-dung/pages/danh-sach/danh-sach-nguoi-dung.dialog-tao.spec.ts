import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { PagedList } from '../../../../../core/http/paged.model';
import { DialogHarness } from '../../../../../shared/components/dialog/dialog.harness';
import { VaiTroService } from '../../../vai-tro/services/vai-tro.service';
import { NguoiDung } from '../../models/nguoi-dung.model';
import { NguoiDungService } from '../../services/nguoi-dung.service';
import { DanhSachNguoiDungPage } from './danh-sach-nguoi-dung.page';
import { LIST_VIEWS_GIA } from './danh-sach-nguoi-dung.testing';

/**
 * Hộp thoại "Thêm người dùng" ở mức NƠI DÙNG (Design/Screens/10-nguoi-dung.md, mục *Hộp thoại "Thêm người dùng"*):
 * page + store + component hộp + `DialogService` thật, chỉ các service dữ liệu bị thay. Đo bằng vai trò ARIA, focus và
 * DOM của lớp nổi: mở có tên và focus vào ô đầu, không nút ✕, Escape/Huỷ khi chưa đổi đóng ngay, khi đã đổi hỏi "Rời
 * khỏi biểu mẫu khi chưa lưu?", bấm nền không đóng, trả focus về nút "Thêm người dùng", đang gửi thì không đóng được,
 * lưu xong đóng KHÔNG hỏi. Bảng dịch rỗng nên chữ hiện là khoá — khoá hộp rời nằm ở `chung.roiBieuMau.*`.
 */
class BangDichRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const NGUOI_DUNG: NguoiDung = {
  id: 'u1',
  userName: 'an.nguyen',
  email: 'an@b.vn',
  fullName: 'Nguyễn An',
  roles: [],
  isLocked: false,
  lockoutEnd: null,
  lockedByAdmin: false,
  mustChangePassword: false,
  hasPermissionBypass: false,
  createdAt: null,
  version: 'v-7',
};
const TRANG: PagedList<NguoiDung> = { items: [NGUOI_DUNG], page: 1, pageSize: 20, totalCount: 1 };

describe('DanhSachNguoiDungPage — hộp thoại "Thêm người dùng"', () => {
  let fixture: ComponentFixture<DanhSachNguoiDungPage>;
  let service: Mocked<Pick<NguoiDungService, 'danhSach' | 'tao'>>;

  async function nhip(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  async function choDen(dieuKien: () => boolean, moTa: string, toiDaMs = 3000): Promise<void> {
    await nhip();
    const batDau = Date.now();
    while (!dieuKien() && Date.now() - batDau < toiDaMs) {
      await new Promise((xong) => setTimeout(xong, 20));
      await nhip();
    }
    expect(dieuKien(), moTa).toBe(true);
  }

  const tam = (): HTMLElement | null =>
    document.querySelector<HTMLElement>(
      '.cdk-dialog-container[role="dialog"]:has(#hop-tao-nguoi-dung-form)',
    );
  const hopHoi = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('.cdk-dialog-container[role="alertdialog"]');
  const nutThem = (): HTMLButtonElement =>
    [...document.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === 'nguoiDung.hanhDong.them',
    )!;
  const nutTrong = (goc: ParentNode, chu: string): HTMLButtonElement => {
    const nut = [...goc.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === chu,
    );
    expect(nut, `không có nút "${chu}"`).toBeDefined();
    return nut!;
  };
  const oTen = (): HTMLInputElement =>
    document.querySelector<HTMLInputElement>('input#nd-tao-ten')!;
  const harness = (): Promise<DialogHarness> =>
    TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(
      DialogHarness.with({ role: 'dialog' }),
    );

  async function moHop(): Promise<void> {
    nutThem().focus();
    nutThem().click();
    await choDen(
      () => tam() !== null && document.activeElement === oTen(),
      'hộp mở, focus ở ô đầu',
    );
  }

  function go(o: HTMLInputElement, chu: string): void {
    o.value = chu;
    o.dispatchEvent(new Event('input', { bubbles: true }));
  }

  beforeEach(async () => {
    service = {
      danhSach: vi.fn<NguoiDungService['danhSach']>().mockReturnValue(of(TRANG)),
      tao: vi.fn<NguoiDungService['tao']>(),
    };
    await TestBed.configureTestingModule({
      imports: [DanhSachNguoiDungPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        LIST_VIEWS_GIA,
        { provide: NguoiDungService, useValue: service },
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'nguoi-khac', tenantName: 'Cty A' }),
            coQuyen: () => true,
          },
        },
        {
          provide: VaiTroService,
          useValue: {
            timKiem: vi.fn<VaiTroService['timKiem']>(),
            demVaiTro: vi.fn<VaiTroService['demVaiTro']>().mockReturnValue(of(1)),
            chiTiet: vi.fn<VaiTroService['chiTiet']>(),
          },
        },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(BangDichRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DanhSachNguoiDungPage);
    await nhip();
    await choDen(() => nutThem() !== undefined, 'nút "Thêm người dùng" có mặt');
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('mở: hộp thoại mang tên là tiêu đề, không nút ✕, focus vào ô đầu "Tên đăng nhập", chân có Huỷ rồi nút chính', async () => {
    await moHop();
    const hop = await harness();

    expect(await hop.getAccessibleName()).toBe('nguoiDung.form.tieuDeTao');
    expect(await hop.hasCloseButton()).toBe(false);
    expect(tam()!.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(oTen());
    const chan = [...tam()!.querySelectorAll('.core-dialog__footer button')].map((n) =>
      n.textContent!.trim(),
    );
    expect(chan).toEqual(['chung.huy', 'nguoiDung.form.xacNhanTao']);
  });

  it('form CHƯA đổi: Escape đóng ngay (không hộp hỏi), focus về nút "Thêm người dùng"', async () => {
    await moHop();

    await (await harness()).pressEscape();
    await choDen(() => tam() === null, 'hộp đóng');

    expect(hopHoi()).toBeNull();
    expect(document.activeElement).toBe(nutThem());
  });

  it('form CHƯA đổi: nút Huỷ cũng đóng ngay, trả focus về nút "Thêm người dùng"; bấm nền KHÔNG đóng', async () => {
    await moHop();
    nutTrong(tam()!, 'chung.huy').click();
    await choDen(() => tam() === null, 'Huỷ đóng hộp');
    expect(hopHoi()).toBeNull();
    await choDen(() => document.activeElement === nutThem(), 'focus về nút mở');
    // `open` của hộp chỉ về false ở lượt vẽ kế: chờ lượt đó trước khi mở lại.
    await new Promise((xong) => setTimeout(xong, 50));
    await nhip();

    await moHop();
    await (await harness()).clickBackdrop();
    await nhip();
    expect(tam(), 'bấm nền không đóng (Fiori sap.m.Dialog)').not.toBeNull();
    expect(hopHoi()).toBeNull();
  });

  it('form ĐÃ đổi: Escape hỏi "Rời khỏi biểu mẫu khi chưa lưu?"; "Ở lại" giữ hộp tạo và dữ liệu; "Rời khỏi" đóng, trả focus về nút mở', async () => {
    await moHop();
    go(oTen(), 'an.nguyen');
    await nhip();

    await (await harness()).pressEscape();
    await choDen(() => hopHoi() !== null, 'hộp xác nhận hiện trên hộp tạo');
    expect(hopHoi()!.textContent).toContain('chung.roiBieuMau.tieuDe');
    expect(hopHoi()!.textContent).toContain('chung.roiBieuMau.moTa');
    expect(tam()).not.toBeNull();

    nutTrong(hopHoi()!, 'chung.roiBieuMau.o').click();
    await choDen(() => hopHoi() === null, 'hộp xác nhận đóng');
    expect(tam(), 'Ở lại: hộp tạo còn').not.toBeNull();
    expect(oTen().value, 'dữ liệu đã gõ còn nguyên').toBe('an.nguyen');
    expect(tam()!.contains(document.activeElement), 'focus quay về trong hộp tạo').toBe(true);

    nutTrong(tam()!, 'chung.huy').click();
    await choDen(() => hopHoi() !== null, 'Huỷ cũng đi qua cùng hộp hỏi');
    nutTrong(hopHoi()!, 'chung.roiBieuMau.roi').click();
    await choDen(() => tam() === null, 'Rời khỏi: hộp tạo đóng');
    expect(hopHoi()).toBeNull();
    expect(document.activeElement).toBe(nutThem());
    expect(service.tao).not.toHaveBeenCalled();
  });

  it('form đã đổi rồi mở lại sau khi rời: form về trống, chưa đổi (moHop() reset)', async () => {
    await moHop();
    go(oTen(), 'an.nguyen');
    await (await harness()).pressEscape();
    await choDen(() => hopHoi() !== null, 'hộp xác nhận');
    nutTrong(hopHoi()!, 'chung.roiBieuMau.roi').click();
    await choDen(() => tam() === null, 'hộp đóng');
    // Hộp đã gỡ ngay nhưng `open` của hộp chỉ về false ở lượt vẽ kế: chờ lượt đó trước khi mở lại.
    await new Promise((xong) => setTimeout(xong, 50));
    await nhip();

    await moHop();

    expect(oTen().value).toBe('');
    await (await harness()).pressEscape();
    await choDen(() => tam() === null, 'chưa đổi nên đóng ngay');
    expect(hopHoi()).toBeNull();
  });

  it('form ĐÃ đổi: bấm nền KHÔNG đóng và KHÔNG mở hộp hỏi (nền không phải đường đóng — Dialog.md)', async () => {
    await moHop();
    go(oTen(), 'an.nguyen');
    await nhip();

    await (await harness()).clickBackdrop();
    await new Promise((xong) => setTimeout(xong, 100));
    await nhip();

    expect(document.querySelectorAll('[role="alertdialog"]').length).toBe(0);
    expect(tam()).not.toBeNull();
    expect(oTen().value).toBe('an.nguyen');
  });

  it('đang gửi: Escape, Huỷ, nền đều không đóng, không hỏi; xong thì đóng KHÔNG hỏi dù form đã đổi, tải lại danh sách', async () => {
    const dangTao = new Subject<{ id: string }>();
    service.tao.mockReturnValue(dangTao);
    await moHop();
    go(oTen(), 'an.nguyen');
    go(document.querySelector<HTMLInputElement>('input#nd-tao-email')!, 'an@b.vn');
    go(document.querySelector<HTMLInputElement>('input#nd-tao-ho-ten')!, 'Nguyễn An');
    go(document.querySelector<HTMLInputElement>('input#nd-tao-mk')!, 'Tam-Pass-1');
    // Ô "Vai trò" bắt buộc ít nhất một (luật S34): thiếu thì form không hợp lệ và nút "Tạo" không gửi gì.
    (
      fixture.componentInstance as unknown as {
        tao: { chonVaiTro(gt: readonly string[]): void };
      }
    ).tao.chonVaiTro(['r1']);
    await nhip();

    nutTrong(tam()!, 'nguoiDung.form.xacNhanTao').click();
    await choDen(() => service.tao.mock.calls.length === 1, 'gửi đi');
    const hop = await harness();
    await hop.pressEscape();
    await hop.clickBackdrop();
    nutTrong(tam()!, 'chung.huy').click();
    await nhip();
    expect(tam(), 'đang gửi: không đóng được').not.toBeNull();
    expect(hopHoi(), 'đang gửi: không hỏi').toBeNull();
    nutTrong(tam()!, 'nguoiDung.form.xacNhanTao').click();
    await nhip();
    expect(service.tao, 'bấm hai lần chỉ tạo một bản ghi').toHaveBeenCalledTimes(1);

    dangTao.next({ id: 'u2' });
    dangTao.complete();
    await choDen(() => tam() === null, 'lưu xong: hộp đóng');

    expect(hopHoi(), 'lưu xong đóng thẳng, không hỏi').toBeNull();
    expect(service.danhSach).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(nutThem());
  });
});
