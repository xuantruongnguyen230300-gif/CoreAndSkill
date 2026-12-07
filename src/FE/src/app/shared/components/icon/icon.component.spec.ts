import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';

import { CoreIcon, gopDuongVe } from './icon.component';
import { ICON_MENU_MAC_DINH, toIconName, toMenuIconName } from './icon-ten';
import { IconHarness } from './icon.harness';
import { CORE_ICONS } from './sinh-du-lieu-icon';

@Component({
  imports: [CoreIcon],
  template: `
    <core-icon name="search" />
    <core-icon name="error" label="Lỗi" size="lg" />
    <core-icon name="key" size="sm" />
  `,
})
class HostComponent {}

/** Icon.md §Accessibility, §API dự kiến; Icons.md §1 (Lucide: nét currentColor, lưới 24, không tô). */
describe('CoreIcon', () => {
  function dung() {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const goc = fixture.nativeElement as HTMLElement;
    const svg = (i: number): SVGElement =>
      goc.querySelectorAll('core-icon')[i].querySelector('svg')!;
    return { fixture, loader, goc, svg };
  }

  it('mặc định là trang trí: ẩn với trình đọc màn hình, không vai trò, không nhận focus', async () => {
    const { loader, svg } = dung();
    const icon = await loader.getHarness(IconHarness.with({ name: 'search' }));
    expect(await icon.isDecorative()).toBe(true);
    expect(await icon.getLabel()).toBeNull();
    expect(await icon.getSize()).toBeNull();
    expect(svg(0).hasAttribute('role')).toBe(false);
    expect(svg(0).getAttribute('focusable')).toBe('false');
    expect(svg(0).hasAttribute('tabindex')).toBe(false);
  });

  it('có label thì thành ảnh có tên, bỏ aria-hidden', async () => {
    const { loader, svg } = dung();
    const icon = await loader.getHarness(IconHarness.with({ name: 'error' }));
    expect(await icon.isDecorative()).toBe(false);
    expect(await icon.getLabel()).toBe('Lỗi');
    expect(await icon.getSize()).toBe('lg');
    expect(svg(1).getAttribute('role')).toBe('img');
    expect(svg(1).hasAttribute('aria-hidden')).toBe(false);
  });

  it('harness tìm theo tên qua data-icon; tên không có trên trang thì không khớp phần tử nào', async () => {
    const { loader } = dung();
    expect(await loader.getAllHarnesses(IconHarness)).toHaveLength(3);
    expect(await loader.getAllHarnesses(IconHarness.with({ name: 'add' }))).toHaveLength(0);
    const icon = await loader.getHarness(IconHarness.with({ name: 'key' }));
    expect(await icon.getName()).toBe('key');
    expect(await icon.getSize()).toBe('sm');
  });

  it('phần tử chủ mang lớp core-icon — CSS sinh của component chứa icon chọn `> .core-icon`', () => {
    const { goc } = dung();
    const cacIcon = Array.from(goc.querySelectorAll('core-icon'));
    expect(cacIcon).toHaveLength(3);
    for (const el of cacIcon) {
      expect(el.classList.contains('core-icon')).toBe(true);
    }
  });

  it('mọi đường nét của icon gộp trong MỘT path, không innerHTML: d lấy từ dữ liệu của tên, viewBox 24', () => {
    // Ngân sách DOM của lưới (ADR-0146 quyết định 2; Icon.md mục *Ổn định bố cục, hiệu năng*): nhiều đường con trong một d,
    // không một path cho mỗi đường — icon Xoá từ 5 path còn 1.
    const { svg } = dung();
    const paths = svg(0).querySelectorAll('path');
    expect(paths).toHaveLength(1);
    expect(paths[0].getAttribute('d')).toBe(gopDuongVe(CORE_ICONS['search']).net);
    expect(svg(0).getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg(0).hasAttribute('fill')).toBe(false);
  });

  it('icon có chấm đặc vẽ thêm path riêng trong fills, lớp core-icon__dac — nét vẫn gộp một path', () => {
    const { svg } = dung();
    const du = CORE_ICONS['key'];
    expect(du.fills).toBeDefined();
    const dac = svg(2).querySelectorAll('path.core-icon__dac');
    expect(Array.from(dac).map((p) => p.getAttribute('d'))).toEqual([...(du.fills ?? [])]);
    expect(svg(2).querySelectorAll('path')).toHaveLength(1 + (du.fills?.length ?? 0));
    expect(svg(2).querySelectorAll('path:not(.core-icon__dac)')).toHaveLength(1);
  });

  it('tên không có trong bảng (đường phòng thủ): vẽ svg rỗng, không ném lỗi', () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(CoreIcon);
    fixture.componentRef.setInput('name', 'ten-khong-co-trong-bo');
    fixture.detectChanges();
    const goc = fixture.nativeElement as HTMLElement;
    expect(goc.querySelector('svg')).not.toBeNull();
    expect(goc.querySelectorAll('path')).toHaveLength(0);
  });
});

/** Icon.md §Kích thước, §Token dùng — đo giá trị CSS đã tính, trong lớp `core.components`. */
describe('CoreIcon — style theo token', () => {
  const remPx = (): number => parseFloat(getComputedStyle(document.documentElement).fontSize);

  // Đặt icon trong một phần tử chứa mang `kieuChua`, như component cha đặt token tầng component.
  function dung(kieuChua: string, size?: string) {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const chua = document.createElement('div');
    chua.setAttribute('style', kieuChua);
    document.body.appendChild(chua);
    const fixture = TestBed.createComponent(CoreIcon);
    const host = chua.appendChild(fixture.nativeElement as HTMLElement);
    fixture.componentRef.setInput('name', 'add');
    if (size) {
      fixture.componentRef.setInput('size', size);
    }
    fixture.detectChanges();
    return { host, svg: host.querySelector('svg')!, don: () => chua.remove() };
  }

  it('không đặt size: kế thừa --core-icon-size từ component chứa nó, luôn vuông', () => {
    const { host, don } = dung('--core-icon-size: 3rem');
    const cs = getComputedStyle(host);
    expect(parseFloat(cs.inlineSize)).toBeCloseTo(remPx() * 3);
    expect(cs.blockSize).toBe(cs.inlineSize);
    expect(cs.display).toBe('inline-flex');
    don();
  });

  it('không đặt size, không --core-icon-size: đọc bí danh --core-size-icon-md', () => {
    const { host, don } = dung('--core-size-icon-md: 2.5rem');
    expect(parseFloat(getComputedStyle(host).inlineSize)).toBeCloseTo(remPx() * 2.5);
    don();
  });

  it('size="sm" đọc --core-size-icon-sm, và thắng --core-icon-size của cha', () => {
    const { host, don } = dung('--core-icon-size: 3rem; --core-size-icon-sm: 2rem', 'sm');
    expect(parseFloat(getComputedStyle(host).inlineSize)).toBeCloseTo(remPx() * 2);
    don();
  });

  it('size="lg" đọc --core-size-icon-lg', () => {
    const { host, don } = dung('--core-size-icon-lg: 1.75rem', 'lg');
    expect(parseFloat(getComputedStyle(host).inlineSize)).toBeCloseTo(remPx() * 1.75);
    don();
  });

  it('icon là nét theo màu chữ của phần tử chứa (currentColor), không tô, đầu và nối nét tròn', () => {
    const { svg, don } = dung('color: rgb(10, 20, 30)');
    const cs = getComputedStyle(svg);
    expect(cs.stroke).toBe('rgb(10, 20, 30)');
    expect(cs.fill).toBe('none');
    expect(cs.strokeLinecap).toBe('round');
    expect(cs.strokeLinejoin).toBe('round');
    don();
  });

  it('độ dày nét đọc token --core-size-icon-stroke', () => {
    const { svg, don } = dung('--core-size-icon-stroke: 1.5');
    expect(parseFloat(getComputedStyle(svg).strokeWidth)).toBeCloseTo(1.5);
    don();
  });
});

/** Icon.md §API dự kiến — bảng *Hàm kiểm tên*; Icons.md §5.7. */
describe('toIconName', () => {
  it('khoá của CORE_ICONS, đúng nguyên chuỗi, trả chính tên đó và không cảnh báo', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toIconName('add')).toBe('add');
    expect(toIconName('sys-enter-2')).toBe('sys-enter-2');
    expect(toIconName('slim-arrow-down')).toBe('slim-arrow-down');
    expect(canhBao).not.toHaveBeenCalled();
  });

  it('null, undefined, chuỗi rỗng trả null, không cảnh báo', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toIconName(null)).toBeNull();
    expect(toIconName(undefined)).toBeNull();
    expect(toIconName('')).toBeNull();
    expect(canhBao).not.toHaveBeenCalled();
  });

  it('tên lạ — tiền tố sap-icon://, tên kèm bộ v5, tên Lucide chưa có tên ổn định, khác hoa thường — trả null và cảnh báo nêu tên', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toIconName('sap-icon://add')).toBeNull();
    expect(toIconName('SAP-icons-v5/add')).toBeNull();
    expect(toIconName('plus')).toBeNull(); // tên Lucide của `add`: tầng API chỉ nhận tên ổn định
    expect(toIconName('Add')).toBeNull();
    expect(canhBao).toHaveBeenCalledTimes(4);
    expect(canhBao.mock.calls[0][0]).toContain('sap-icon://add');
  });

  it('thuộc tính kế thừa của object không phải khoá của bảng', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toIconName('constructor')).toBeNull();
    expect(toIconName('toString')).toBeNull();
    expect(toIconName('__proto__')).toBeNull();
  });
});

/** Icons.md §5.3 (mục menu điều hướng luôn có icon) và §5.7 (tên lạ không thay bằng icon mặc định). */
describe('toMenuIconName', () => {
  it('icon mặc định của mục menu là `record`', () => {
    expect(ICON_MENU_MAC_DINH).toBe('record');
  });

  it('null, undefined, chuỗi rỗng trả icon mặc định `record`, không cảnh báo', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toMenuIconName(null)).toBe('record');
    expect(toMenuIconName(undefined)).toBe('record');
    expect(toMenuIconName('')).toBe('record');
    expect(canhBao).not.toHaveBeenCalled();
  });

  it('tên có trong bộ trả đúng tên đó, không cảnh báo', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toMenuIconName('group')).toBe('group');
    expect(canhBao).not.toHaveBeenCalled();
  });

  it('tên lạ — kể cả tên Tabler cũ — trả null (KHÔNG phải icon mặc định) và cảnh báo nêu tên', () => {
    const canhBao = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(toMenuIconName('users')).toBeNull();
    expect(toMenuIconName('ten-khong-ton-tai')).toBeNull();
    expect(canhBao).toHaveBeenCalledTimes(2);
    expect(canhBao.mock.calls[0][0]).toContain('users');
  });
});

describe('CORE_ICONS', () => {
  it('mỗi khoá là tên ổn định ghi trần, mỗi icon có tên Lucide nguồn và ít nhất một đường vẽ', () => {
    const cacMuc = Object.entries(CORE_ICONS);
    expect(cacMuc.length).toBeGreaterThan(0);
    for (const [ten, duLieu] of cacMuc) {
      expect(ten, ten).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(duLieu.lucide, ten).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(duLieu.paths.length + (duLieu.fills?.length ?? 0), ten).toBeGreaterThan(0);
      for (const d of [...duLieu.paths, ...(duLieu.fills ?? [])]) {
        expect(d, ten).toMatch(/^[Mm]/);
      }
    }
  });

  it('không còn tên bộ phụ TNT, không có tên có tiền tố bộ', () => {
    expect(
      Object.keys(CORE_ICONS).some((t) => t.includes('/') || /TNT|BusinessSuite/i.test(t)),
    ).toBe(false);
  });

  it('tên ổn định đã duyệt bằng mắt có mặt và trỏ đúng hình Lucide', () => {
    expect(CORE_ICONS['group'].lucide).toBe('users');
    expect(CORE_ICONS['role'].lucide).toBe('shield');
    expect(CORE_ICONS['delete'].lucide).toBe('trash');
    expect(CORE_ICONS['record'].lucide).toBe('circle-dot');
    expect(CORE_ICONS['menu2'].lucide).toBe('panel-left');
  });
});

describe('gopDuongVe', () => {
  const du = (...paths: string[]) => ({ lucide: 'thu', paths });

  it('đường đầu bắt đầu bằng m tương đối được viết lại thành M tuyệt đối, cặp toạ độ ngầm thành l tường minh', () => {
    // Một 'm' đầu đường là TUYỆT ĐỐI; đứng sau đường khác trong cùng d nó thành tương đối với điểm hiện tại — sai chỗ.
    expect(gopDuongVe(du('m18 19 1-7-6 1')).net).toBe('M18 19l1-7-6 1');
    expect(gopDuongVe(du('m3 21 9-9')).net).toBe('M3 21l9-9');
  });

  it('đường đầu đã là M thì giữ nguyên; các đường nối nhau không thêm ký tự ngăn', () => {
    expect(gopDuongVe(du('M2 12a10 10 0 1 0 20 0', 'm16 9-5.5 5.5')).net).toBe(
      'M2 12a10 10 0 1 0 20 0M16 9l-5.5 5.5',
    );
  });

  it('m chỉ có cặp toạ độ đầu (không cặp ngầm) thành M không kèm l', () => {
    expect(gopDuongVe(du('m4 4')).net).toBe('M4 4');
    expect(gopDuongVe(du('m4 4h8')).net).toBe('M4 4h8');
  });

  it('không có đường nét thì net là null; chấm đặc giữ riêng từng path', () => {
    expect(gopDuongVe({ lucide: 'thu', paths: [], fills: ['M1 1h2'] })).toEqual({
      net: null,
      dac: ['M1 1h2'],
    });
  });

  it('mọi icon của bảng: không đường nào mất ở bước gộp (số lệnh M của d gộp = số đường)', () => {
    for (const [ten, d] of Object.entries(CORE_ICONS)) {
      const net = gopDuongVe(d).net;
      if (d.paths.length === 0) continue;
      expect(net, ten).not.toBeNull();
      expect(net!.match(/M/g)!.length, ten).toBeGreaterThanOrEqual(d.paths.length);
      expect(net!, ten).toMatch(/^M/);
    }
  });
});
