import { WritableSignal, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { vi } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { CORE_ROUTES } from '../../../../core/config/core-routes';
import { ApiFailureError } from '../../../../core/http/api-result.model';
import type { MenuNode } from '../../../../core/menu/menu.model';
import { MenuStore } from '../../../../core/menu/menu.store';
import { TrangChuPage } from './trang-chu.page';

/** Câu giả: khoá nào ở phần tử nào đọc được ngay trên chữ, không phụ thuộc câu chữ thật. */
class KhoaLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      trangChu: {
        tieuDe: 'TRANG-CHU',
        loiChao: 'Chào {{hoTen}} — {{tenDonVi}}',
        loiTat: { nhan: 'LOI-TAT' },
        trong: { tieuDe: 'TRONG-TIEU-DE', moTa: 'TRONG-MO-TA' },
        loi: { taiThatBai: 'LOI-TAI-THAT-BAI' },
      },
      chung: { thuLai: 'THU-LAI', dangTai: 'DANG-TAI' },
      loi: { CORE: { CLIENT: { NO_CONNECTION: 'MAT-KET-NOI' } } },
    });
  }
}

function muc(
  code: string,
  route: string | null,
  children: readonly MenuNode[] = [],
  icon: string | null = null,
): MenuNode {
  return { id: `id-${code}`, code, labelKey: `menu.${code}`, icon, route, children };
}

const CAY_MENU: readonly MenuNode[] = [
  muc('trang-chu', '/trang-chu', [], 'home'),
  muc('quan-tri', null, [
    muc('nguoi-dung', '/quan-tri/nguoi-dung', [], 'group'),
    muc('vai-tro', '/quan-tri/vai-tro', [], 'shield'),
  ]),
  muc('he-thong', null, [muc('don-vi', '/he-thong/don-vi')]),
];

describe('TrangChuPage — lối tắt dựng từ cây menu của khung (Design/Screens/04-trang-chu.md)', () => {
  let fixture: ComponentFixture<TrangChuPage>;
  let items: WritableSignal<readonly MenuNode[]>;
  let state: WritableSignal<'idle' | 'loading' | 'error' | 'empty'>;
  let loi: WritableSignal<unknown>;
  let thuLai: ReturnType<typeof vi.fn>;

  async function dung(
    cay: readonly MenuNode[] = CAY_MENU,
    trangThai: 'idle' | 'loading' | 'error' | 'empty' = 'idle',
  ): Promise<void> {
    items = signal(cay);
    state = signal<'idle' | 'loading' | 'error' | 'empty'>(trangThai);
    loi = signal<unknown>(null);
    thuLai = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(KhoaLoader),
        }),
        {
          provide: AuthService,
          useValue: {
            nguoiDung: signal({ id: 'u-1', fullName: 'Nguyễn An', tenantName: 'Công ty A' }),
          },
        },
        { provide: MenuStore, useValue: { items, state, loi, thuLai } },
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi',
            khongCoQuyen: '/403',
            sauDangNhap: '/trang-chu',
          },
        },
      ],
    });
    fixture = TestBed.createComponent(TrangChuPage);
    await ve();
  }

  async function ve(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    TestBed.tick();
    fixture.detectChanges();
  }

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const lienKet = (goc: ParentNode = el()): HTMLAnchorElement[] =>
    Array.from(goc.querySelectorAll<HTMLAnchorElement>('a.loi-tat__lien'));

  it('đầu trang: `<h1>` là tiêu đề tuyến, lời chào kèm tên đơn vị nằm ở mô tả — một khoá hai tham số', async () => {
    await dung();

    const h1 = el().querySelectorAll('h1');
    expect(h1.length).toBe(1);
    expect(h1[0].textContent?.trim()).toBe('TRANG-CHU');
    expect(el().querySelector('core-page-header')?.textContent).toContain(
      'Chào Nguyễn An — Công ty A',
    );
  });

  it('một `<nav>` có tên riêng; mỗi nhóm menu một Card mang tiêu đề `<h2>` là nhãn của mục cha, theo thứ tự máy chủ', async () => {
    await dung();

    const nav = el().querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('LOI-TAT');
    const nhom = Array.from(nav.querySelectorAll('core-card'));
    expect(nhom.map((c) => c.querySelector('h2')?.textContent?.trim())).toStrictEqual([
      'menu.quan-tri',
      'menu.he-thong',
    ]);
    expect(lienKet(nhom[0]).map((a) => a.getAttribute('href'))).toStrictEqual([
      '/quan-tri/nguoi-dung',
      '/quan-tri/vai-tro',
    ]);
    expect(lienKet(nhom[1]).map((a) => a.textContent?.trim())).toStrictEqual(['menu.don-vi']);
  });

  it('mục trang chủ không thành lối tắt — dù mục gốc có route; icon của mục vẽ trang trí, mục `icon: null` vẽ icon mặc định `record`', async () => {
    await dung();

    expect(lienKet().some((a) => a.getAttribute('href') === '/trang-chu')).toBe(false);
    const [nguoiDung] = lienKet();
    expect(nguoiDung.querySelectorAll('core-icon').length).toBe(1);
    expect(nguoiDung.querySelector('core-icon')?.getAttribute('data-icon')).toBe('group');
    const mucKhongIcon = lienKet().at(-1)!;
    expect(mucKhongIcon.querySelectorAll('core-icon').length, 'mục icon null').toBe(1);
    expect(mucKhongIcon.querySelector('core-icon')?.getAttribute('data-icon')).toBe('record');
  });

  it('mục có tên icon lạ (không có trong bộ) → lối tắt KHÔNG vẽ icon, không bị đổi thành `record`', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await dung([muc('la', '/la', [], 'pi-ten-la'), muc('rong', '/rong', [], '')]);

    const [la, rong] = lienKet();
    expect(la.querySelector('core-icon'), 'tên lạ').toBeNull();
    expect(rong.querySelector('core-icon')?.getAttribute('data-icon'), 'chuỗi rỗng').toBe('record');
  });

  it('mục gốc có route (không nhóm) vào một Card không tiêu đề, đứng trước các nhóm', async () => {
    await dung([muc('bao-cao', '/bao-cao', [], 'chart-bar'), ...CAY_MENU]);

    const [dau, ...con] = Array.from(el().querySelectorAll('nav core-card'));
    expect(dau.querySelector('h2'), 'Card gốc không tiêu đề').toBeNull();
    expect(lienKet(dau).map((a) => a.getAttribute('href'))).toStrictEqual(['/bao-cao']);
    expect(con.length).toBe(2);
  });

  it('mục cha không còn con nào có route thì KHÔNG vẽ Card; chỉ còn mục trang chủ thì là trạng thái rỗng', async () => {
    await dung([muc('trang-chu', '/trang-chu'), muc('rong', null, [muc('x', null)])]);

    expect(el().querySelector('nav')).toBeNull();
    const rong = el().querySelector('core-empty-state')!;
    expect(rong.getAttribute('data-variant')).toBe('no-permission');
    expect(rong.querySelector('h2')?.textContent?.trim()).toBe('TRONG-TIEU-DE');
    expect(rong.textContent).toContain('TRONG-MO-TA');
    expect(rong.querySelector('button, a'), 'rỗng không có nút').toBeNull();
  });

  it('menu rỗng (state empty) → cùng trạng thái rỗng', async () => {
    await dung([], 'empty');

    expect(el().querySelector('core-empty-state')?.getAttribute('data-variant')).toBe(
      'no-permission',
    );
  });

  it('đang tải → một Card không tiêu đề ở state loading kèm vùng đọc lên; KHÔNG EmptyState, KHÔNG nav; PageHeader vẫn có', async () => {
    await dung([], 'loading');

    expect(el().querySelector('core-card')?.getAttribute('data-state')).toBe('loading');
    expect(el().querySelector('[aria-live="polite"]')?.textContent).toContain('DANG-TAI');
    expect(el().querySelector('core-empty-state')).toBeNull();
    expect(el().querySelector('nav')).toBeNull();
    expect(el().querySelectorAll('h1').length).toBe(1);
  });

  it('lỗi tải menu → EmptyState error `<h2>`, mô tả là câu theo mã (mất kết nối); "Thử lại" gọi lại request menu của khung với đúng người dùng', async () => {
    await dung([], 'error');
    loi.set(new ApiFailureError(null, 0));
    await ve();

    const loiEl = el().querySelector('core-empty-state')!;
    expect(loiEl.getAttribute('data-variant')).toBe('error');
    expect(loiEl.querySelector('h2')?.textContent?.trim()).toBe('LOI-TAI-THAT-BAI');
    expect(loiEl.textContent).toContain('MAT-KET-NOI');

    loiEl.querySelector<HTMLButtonElement>('button')!.click();
    expect(thuLai).toHaveBeenCalledExactlyOnceWith('u-1');
  });

  it('lỗi 5xx (lớp xuyên suốt, đã hiện hộp lỗi kèm traceId) → khối lỗi không có mô tả, nút Thử lại còn', async () => {
    await dung([], 'error');
    loi.set(new ApiFailureError(null, 503));
    await ve();

    const loiEl = el().querySelector('core-empty-state')!;
    expect(loiEl.querySelector('.core-empty-state__text')).toBeNull();
    expect(loiEl.querySelector('button')?.textContent?.trim()).toBe('THU-LAI');
  });

  it('menu đổi trạng thái thì khối đổi theo — tải xong thì hiện lối tắt thay Card giữ chỗ', async () => {
    await dung([], 'loading');

    items.set(CAY_MENU);
    state.set('idle');
    await ve();

    expect(el().querySelector('nav')).not.toBeNull();
    expect(el().querySelector('core-card[data-state="loading"]')).toBeNull();
  });
});
