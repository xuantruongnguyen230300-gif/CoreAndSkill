import {
  ApplicationInitStatus,
  ApplicationRef,
  Component,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import {
  ChuyenTrangService,
  DAU_KHOI_VAO,
  danhDauKhoiTrang,
  duongDanKhongQuery,
  provideChuyenTrang,
} from './chuyen-trang';

describe('duongDanKhongQuery', () => {
  it('bỏ query và fragment', () => {
    expect(duongDanKhongQuery('/nguoi-dung?page=2&q=a#top')).toBe('/nguoi-dung');
    expect(duongDanKhongQuery('/nguoi-dung#top')).toBe('/nguoi-dung');
  });

  it('giữ tham số đường dẫn', () => {
    expect(duongDanKhongQuery('/nguoi-dung/12?tab=1')).toBe('/nguoi-dung/12');
  });
});

/** Khung giả: vùng nội dung của khung, `router-outlet`, rồi phần tử chủ màn mang các khối. */
function dung(html: string): HTMLElement {
  const goc = document.createElement('div');
  goc.innerHTML = `<main class="core-app-shell__main"><router-outlet></router-outlet>${html}</main>`;
  return goc;
}
const bac = (el: Element | null) => (el as HTMLElement).style.getPropertyValue('--_bac-khoi');

describe('danhDauKhoiTrang', () => {
  it('khối thường mang dấu và bậc theo thứ tự; bậc không quá chín', () => {
    const goc = dung(
      `<app-man>${Array.from({ length: 12 }, (_, i) => `<section id="k${i}"></section>`).join('')}</app-man>`,
    );
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#k0')!.hasAttribute(DAU_KHOI_VAO)).toBe(true);
    expect(goc.querySelector('#k0')!.hasAttribute('data-core-fade')).toBe(true);
    expect(bac(goc.querySelector('#k0'))).toBe('0');
    expect(bac(goc.querySelector('#k3'))).toBe('3');
    expect(bac(goc.querySelector('#k11'))).toBe('9');
  });

  it('khối bọc thẻ: dấu đặt lên từng thẻ, không lên phần tử bọc', () => {
    const goc = dung(
      '<app-man><div id="dau"></div><div id="boc"><core-card id="a"></core-card><core-card id="b"></core-card></div></app-man>',
    );
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#boc')!.hasAttribute(DAU_KHOI_VAO)).toBe(false);
    expect(bac(goc.querySelector('#a'))).toBe('1');
    expect(bac(goc.querySelector('#b'))).toBe('2');
  });

  it('không có phần tử chủ của màn thì không làm gì', () => {
    expect(() => danhDauKhoiTrang(document.createElement('div'))).not.toThrow();
  });
});

@Component({ selector: 'app-trang-gia', template: '' })
class TrangGia {}

describe('ChuyenTrangService — dấu chỉ đặt khi đổi đường dẫn, không ở lần đầu', () => {
  let goc: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'a', component: TrangGia },
          { path: 'b', component: TrangGia },
        ]),
      ],
    });
    goc = dung('<app-man><section id="khoi"></section></app-man>');
    document.body.append(goc);
    TestBed.inject(ChuyenTrangService);
  });

  afterEach(() => goc.remove());

  async function den(url: string): Promise<boolean> {
    goc.querySelector('#khoi')!.removeAttribute(DAU_KHOI_VAO);
    await TestBed.inject(Router).navigateByUrl(url);
    TestBed.inject(ApplicationRef).tick();
    return goc.querySelector('#khoi')!.hasAttribute(DAU_KHOI_VAO);
  }

  it('lần điều hướng đầu: không dấu; đổi đường dẫn: có; chỉ đổi query: không', async () => {
    expect(await den('/a')).toBe(false);
    expect(await den('/b')).toBe(true);
    expect(await den('/b?trang=2')).toBe(false);
    expect(await den('/a')).toBe(true);
  });
});

describe('danhDauKhoiTrang — thẻ lồng nhau và thẻ là khối', () => {
  it('khối là chính một core-card: dấu đặt lên thẻ đó, bậc theo thứ tự khối', () => {
    const goc = dung('<app-man><div id="dau"></div><core-card id="the"></core-card></app-man>');
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#the')!.hasAttribute(DAU_KHOI_VAO)).toBe(true);
    expect(bac(goc.querySelector('#the'))).toBe('1');
  });

  it('thẻ nằm trong thẻ: chỉ thẻ ngoài cùng được đánh dấu (thẻ trong thừa hưởng, không mờ hai lớp)', () => {
    const goc = dung(
      '<app-man><div id="boc"><core-card id="ngoai"><core-card id="trong"></core-card></core-card></div></app-man>',
    );
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#ngoai')!.hasAttribute(DAU_KHOI_VAO)).toBe(true);
    expect(goc.querySelector('#trong')!.hasAttribute(DAU_KHOI_VAO)).toBe(false);
    expect(goc.querySelector('#boc')!.hasAttribute(DAU_KHOI_VAO)).toBe(false);
  });

  it('mọi khối mang cả dấu nhánh mờ thiết kế sẵn (giảm chuyển động vẫn mờ vào ngắn, không trượt)', () => {
    const goc = dung('<app-man><section id="a"></section><div><core-card id="b"></core-card></div></app-man>');
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#a')!.hasAttribute('data-core-fade')).toBe(true);
    expect(goc.querySelector('#b')!.hasAttribute('data-core-fade')).toBe(true);
  });

  it('chỉ lấy con của phần tử chủ ngay sau router-outlet: phần tử ngoài vùng nội dung không bị đánh dấu', () => {
    const goc = document.createElement('div');
    goc.innerHTML =
      '<aside id="ngoai"></aside><main class="core-app-shell__main"><router-outlet></router-outlet><app-man><p id="trong"></p></app-man></main>';
    danhDauKhoiTrang(goc);
    expect(goc.querySelector('#trong')!.hasAttribute(DAU_KHOI_VAO)).toBe(true);
    expect(goc.querySelector('#ngoai')!.hasAttribute(DAU_KHOI_VAO)).toBe(false);
    expect(goc.querySelector('router-outlet')!.hasAttribute(DAU_KHOI_VAO)).toBe(false);
  });
});

describe('ChuyenTrangService — vòng đời dấu và các kiểu điều hướng', () => {
  let goc: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'a', component: TrangGia },
          { path: 'b', component: TrangGia },
          { path: 'b/:id', component: TrangGia },
        ]),
      ],
    });
    goc = dung('<app-man><section id="khoi"></section></app-man>');
    document.body.append(goc);
    TestBed.inject(ChuyenTrangService);
  });

  afterEach(() => {
    vi.useRealTimers();
    goc.remove();
  });

  const khoi = () => goc.querySelector('#khoi')!;
  async function di(url: string): Promise<void> {
    khoi().removeAttribute(DAU_KHOI_VAO);
    await TestBed.inject(Router).navigateByUrl(url);
    TestBed.inject(ApplicationRef).tick();
  }

  it('đổi tham số đường dẫn (/b/1 → /b/2, router dùng lại component): khối vẫn được đánh dấu vì đường dẫn đổi', async () => {
    await di('/b/1');
    await di('/b/2');
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(true);
  });

  it('đối chứng: chỉ đổi fragment không đánh dấu', async () => {
    await di('/a');
    await di('/a#muc-2');
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(false);
  });

  it('dấu tự gỡ sau 1000 ms — dài hơn trần 700 ms của một lần dựng màn, nên không cắt hoạt cảnh; gỡ cả dấu mờ thiết kế sẵn và bậc', async () => {
    await di('/a');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await di('/b');
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(true);
    expect(khoi().hasAttribute('data-core-fade')).toBe(true);
    vi.advanceTimersByTime(999);
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(false);
    expect(khoi().hasAttribute('data-core-fade')).toBe(false);
    expect(bac(khoi())).toBe('');
  });

  it('khối chèn vào SAU lúc đánh dấu (dữ liệu về, thông báo bật lên) không mang dấu — không chạy lại hoạt cảnh chuyển trang', async () => {
    await di('/a');
    await di('/b');
    const chen = document.createElement('section');
    chen.id = 'chen-sau';
    goc.querySelector('app-man')!.appendChild(chen);
    TestBed.inject(ApplicationRef).tick();
    expect(chen.hasAttribute(DAU_KHOI_VAO)).toBe(false);
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(true);
  });

  it('điều hướng bị huỷ (đường dẫn không có) không đánh dấu và không làm hỏng lần so sánh sau', async () => {
    await di('/a');
    await TestBed.inject(Router)
      .navigateByUrl('/khong-co-tuyen-nay')
      .catch(() => undefined);
    TestBed.inject(ApplicationRef).tick();
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(false);
    await di('/b');
    expect(khoi().hasAttribute(DAU_KHOI_VAO)).toBe(true);
  });
});

describe('provideChuyenTrang — một lời gọi ở composition root', () => {
  let goc: HTMLElement;

  afterEach(() => goc.remove());

  async function dungVaDi(co: boolean): Promise<boolean> {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'a', component: TrangGia },
          { path: 'b', component: TrangGia },
        ]),
        ...(co ? [provideChuyenTrang()] : []),
      ],
    });
    goc = dung('<app-man><section id="khoi"></section></app-man>');
    document.body.append(goc);
    await TestBed.inject(ApplicationInitStatus).donePromise;
    await TestBed.inject(Router).navigateByUrl('/a');
    await TestBed.inject(Router).navigateByUrl('/b');
    TestBed.inject(ApplicationRef).tick();
    return goc.querySelector('#khoi')!.hasAttribute(DAU_KHOI_VAO);
  }

  it('có gọi: dịch vụ được dựng lúc khởi động nên lần đổi trang đầu tiên đã có dấu', async () => {
    expect(await dungVaDi(true)).toBe(true);
  });

  it('đối chứng: không gọi thì không có dấu (chỉ còn phần trượt của CSS, không vỡ gì)', async () => {
    expect(await dungVaDi(false)).toBe(false);
  });
});
