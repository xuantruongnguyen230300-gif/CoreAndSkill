import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CoreSegmented, CoreSegmentedOption } from './segmented';
import { giaTriToken } from '../../../../core/theme/do-token.testing';

type Theme = 'light' | 'dark' | 'auto';

@Component({
  imports: [CoreSegmented],
  template: `
    <core-segmented label="Chế độ màu" iconOnly [options]="options" [(value)]="theme" />
    <core-segmented label="Kỳ báo cáo" [options]="periods" value="month" />
  `,
})
class Host {
  readonly theme = signal<Theme>('light');
  readonly options: CoreSegmentedOption<Theme>[] = [
    { value: 'light', label: 'Giao diện sáng', icon: 'light-mode' },
    { value: 'dark', label: 'Giao diện tối', icon: 'dark-mode' },
    { value: 'auto', label: 'Theo hệ thống', icon: 'sys-monitor' },
  ];
  readonly periods: CoreSegmentedOption[] = [
    { value: 'month', label: 'Tháng' },
    { value: 'quarter', label: 'Quý' },
  ];
}

describe('CoreSegmented', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const groups = [...el.querySelectorAll<HTMLElement>('core-segmented')];
    const radios = (g: number) => [
      ...groups[g].querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    ];
    return { fixture, host: fixture.componentInstance, groups, radios };
  }

  it('is a radio group named by a legend', () => {
    const { groups, radios } = setup();
    expect(groups[0].querySelector('fieldset > legend')!.textContent).toContain('Chế độ màu');
    expect(radios(0)).toHaveLength(3);
    const names = new Set(radios(0).map((r) => r.name));
    expect(names.size).toBe(1);
    expect(radios(1)[0].name).not.toBe(radios(0)[0].name);
  });

  it('reflects and updates the value', async () => {
    const { fixture, host, radios } = setup();
    expect(radios(0).map((r) => r.checked)).toEqual([true, false, false]);
    radios(0)[1].click();
    await fixture.whenStable();
    expect(host.theme()).toBe('dark');
    host.theme.set('auto');
    await fixture.whenStable();
    expect(radios(0)[2].checked).toBe(true);
  });

  it('hides the legend visually by default', () => {
    const { groups } = setup();
    for (const g of groups) {
      expect(g.querySelector('legend')!.classList).toContain('core-visually-hidden');
      expect(g.hasAttribute('data-show-label')).toBe(false);
    }
  });

  it('icon-only keeps every option named (labels visually hidden, not removed)', () => {
    const { groups, radios } = setup();
    expect(groups[0].hasAttribute('data-icon-only')).toBe(true);
    const label = radios(0)[0].closest('label')!;
    const text = label.querySelector('.core-visually-hidden')!;
    expect(text.textContent).toBe('Giao diện sáng');
    expect(label.querySelector('core-icon')).not.toBeNull();
    expect(groups[1].querySelector('.core-visually-hidden:not(legend)')).toBeNull();
  });
});

@Component({
  imports: [CoreSegmented],
  template: `
    <core-segmented label="Đủ icon" iconOnly [options]="du" value="a" />
    <core-segmented label="Thiếu icon" iconOnly [options]="thieu" value="a" />
    <core-segmented label="Không iconOnly" [options]="thieu" value="a" />
  `,
})
class CanhBao {
  readonly du: CoreSegmentedOption[] = [
    { value: 'a', label: 'Sáng', icon: 'light-mode' },
    { value: 'b', label: 'Tối', icon: 'dark-mode' },
  ];
  readonly thieu: CoreSegmentedOption[] = [
    { value: 'a', label: 'Sáng', icon: 'light-mode' },
    { value: 'tu-dong', label: 'Tự động' },
  ];
}

describe('CoreSegmented — núm chung (.core-segmented__thumb)', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const nhom = el.querySelectorAll<HTMLElement>('core-segmented')[0];
    return {
      fixture,
      host: fixture.componentInstance,
      nhom,
      thumb: () => nhom.querySelector<HTMLElement>('.core-segmented__thumb'),
      options: () => [...nhom.querySelectorAll<HTMLElement>('.core-segmented__option')],
    };
  }

  it('đúng một núm trong đường trượt, aria-hidden, không nhận chuột, không chứa chữ', () => {
    const { nhom, thumb } = setup();
    expect(nhom.querySelectorAll('.core-segmented__thumb')).toHaveLength(1);
    expect(thumb()!.closest('.core-segmented__track')).not.toBeNull();
    expect(thumb()!.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(thumb()!).pointerEvents).toBe('none');
    expect(thumb()!.textContent).toBe('');
  });

  it('ghi số option và chỉ số đang chọn vào biến CSS của núm; chọn lại thì chỉ số đổi', async () => {
    const { fixture, host, thumb } = setup();
    expect(thumb()!.style.getPropertyValue('--_n')).toBe('3');
    expect(thumb()!.style.getPropertyValue('--_i')).toBe('0');
    host.theme.set('auto');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(thumb()!.style.getPropertyValue('--_i')).toBe('2');
  });

  it('núm nằm đúng dưới option đang chọn: cùng bề rộng, cùng mép trái (sau khi trượt xong)', async () => {
    const { fixture, host, thumb, options } = setup();
    for (const [gt, chiSo] of [['dark', 1], ['auto', 2], ['light', 0]] as const) {
      host.theme.set(gt);
      fixture.detectChanges();
      await fixture.whenStable();
      await Promise.allSettled(thumb()!.getAnimations().map((a) => a.finished));
      const o = options()[chiSo].getBoundingClientRect();
      const n = thumb()!.getBoundingClientRect();
      expect(n.left, gt).toBeCloseTo(o.left, 0);
      expect(n.width, gt).toBeCloseTo(o.width, 0);
    }
  });

  it('trượt bằng transform (chỉ transform có chuyển tiếp); nền đặc đọc --core-color-bg-primary, bóng --core-elevation-xs', () => {
    const { thumb } = setup();
    const cs = getComputedStyle(thumb()!);
    expect(cs.transitionProperty).toBe('transform');
    expect(cs.boxShadow).toBe(giaTriToken('boxShadow', '--core-elevation-xs'));
    expect(cs.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-primary'));
  });

  it('chưa chọn gì thì không vẽ núm (lần vẽ đầu không có núm trượt từ đâu đó)', () => {
    const fixture = TestBed.createComponent(KhongChon);
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.core-segmented__thumb'),
    ).toBeNull();
  });

  it('option đang chọn bị khoá: núm mờ như option của nó', () => {
    const fixture = TestBed.createComponent(ChonDaKhoa);
    fixture.detectChanges();
    const n = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.core-segmented__thumb',
    )!;
    expect(getComputedStyle(n).opacity).toBe(giaTriToken('opacity', '--core-opacity-disabled'));
  });
});

@Component({
  imports: [CoreSegmented],
  template: `<core-segmented label="Chưa chọn" [options]="ky" />`,
})
class KhongChon {
  readonly ky: CoreSegmentedOption[] = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ];
}

@Component({
  imports: [CoreSegmented],
  template: `<core-segmented label="Khoá" [options]="ky" value="b" />`,
})
class ChonDaKhoa {
  readonly ky: CoreSegmentedOption[] = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B', disabled: true },
  ];
}

describe('CoreSegmented iconOnly — cảnh báo bản dev khi option thiếu icon (Segmented.md *Cần chốt* 7)', () => {
  it('chỉ nhóm iconOnly có option thiếu icon mới cảnh báo, nêu đúng giá trị option thiếu', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(CanhBao);
    fixture.detectChanges();
    await fixture.whenStable();
    const cuaSegmented = warn.mock.calls.filter((c) => String(c[0]).startsWith('[core-segmented]'));
    expect(cuaSegmented.length).toBe(1);
    expect(String(cuaSegmented[0][0])).toContain('tu-dong');
    expect(String(cuaSegmented[0][0])).not.toContain(': a');
  });
});

@Component({
  imports: [CoreSegmented],
  template: `<core-segmented label="Cách duyệt" showLabel [options]="modes" [(value)]="mode" />`,
})
class Labelled {
  readonly mode = signal<'any' | 'all'>('any');
  readonly modes: CoreSegmentedOption<'any' | 'all'>[] = [
    { value: 'any', label: 'Một người duyệt là đủ' },
    { value: 'all', label: 'Tất cả cùng duyệt' },
  ];
}

describe('CoreSegmented showLabel', () => {
  it('shows the legend itself as the visible label: one name, no second label element', () => {
    const fixture = TestBed.createComponent(Labelled);
    fixture.detectChanges();
    const host = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'core-segmented',
    )!;
    expect(host.hasAttribute('data-show-label')).toBe(true);
    const legends = host.querySelectorAll('legend');
    expect(legends).toHaveLength(1);
    // It stays the fieldset's first child, so it keeps naming the radio group.
    expect(host.querySelector('fieldset')!.firstElementChild).toBe(legends[0]);
    expect(legends[0].classList).not.toContain('core-visually-hidden');
    // Khoảng trắng đầu cuối do khuôn mẫu xuống dòng không đổi tên truy cập — so phần chữ.
    expect(legends[0].textContent?.trim()).toBe('Cách duyệt');
    // The only other text is the option labels: the group name is not repeated anywhere.
    expect(host.textContent!.match(/Cách duyệt/g)).toHaveLength(1);
    // Núm chung là phần tử trang trí duy nhất được phép aria-hidden (không mang chữ).
    expect(
      host.querySelectorAll('[aria-hidden="true"]:not(svg):not(.core-segmented__thumb)'),
    ).toHaveLength(0);
    expect(host.querySelector('.core-segmented__thumb')!.textContent).toBe('');
    expect(host.querySelectorAll('.core-segmented__track input[type="radio"]')).toHaveLength(2);
  });
});

@Component({
  imports: [CoreSegmented, ReactiveFormsModule],
  template: `
    <core-segmented label="Loại đơn" [options]="types" [formControl]="type" />
    <core-segmented label="Kỳ báo cáo" [options]="periods" value="month" [disabled]="locked()" />
    <button type="button">Sau</button>
  `,
})
class Disabled {
  readonly locked = signal(false);
  readonly type = new FormControl<'leave' | 'overtime' | 'trip'>('leave', { nonNullable: true });
  readonly types: CoreSegmentedOption<'leave' | 'overtime' | 'trip'>[] = [
    { value: 'leave', label: 'Nghỉ phép' },
    { value: 'overtime', label: 'Tăng ca' },
    { value: 'trip', label: 'Công tác', disabled: true },
  ];
  readonly periods: CoreSegmentedOption[] = [
    { value: 'month', label: 'Tháng' },
    { value: 'quarter', label: 'Quý' },
  ];
}

describe('CoreSegmented disabled + forms', () => {
  function setup() {
    const fixture = TestBed.createComponent(Disabled);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const groups = [...el.querySelectorAll<HTMLElement>('core-segmented')];
    const radios = (g: number) => [
      ...groups[g].querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    ];
    return { fixture, host: fixture.componentInstance, el, groups, radios };
  }

  it('disables a single option, leaving the others usable', () => {
    const { groups, radios } = setup();
    expect(radios(0).map((r) => r.disabled)).toEqual([false, false, true]);
    expect(groups[0].querySelector('fieldset')!.disabled).toBe(false);
    expect(groups[0].hasAttribute('data-disabled')).toBe(false);
  });

  it('disables the whole group through the fieldset', async () => {
    const { fixture, host, groups, radios } = setup();
    host.locked.set(true);
    await fixture.whenStable();
    expect(groups[1].querySelector('fieldset')!.disabled).toBe(true);
    expect(groups[1].hasAttribute('data-disabled')).toBe(true);
    expect(radios(1).every((r) => r.matches(':disabled'))).toBe(true);
    // The selection stays visible while locked.
    expect(radios(1)[0].checked).toBe(true);
  });

  it('works as a form control: writes, reads, disables and marks touched', async () => {
    const { fixture, host, el, groups, radios } = setup();
    expect(radios(0).map((r) => r.checked)).toEqual([true, false, false]);
    // User picks "Tăng ca", the form puts "Nghỉ phép" back before the next render.
    radios(0)[1].click();
    expect(host.type.value).toBe('overtime');
    host.type.setValue('leave');
    await fixture.whenStable();
    expect(radios(0)[0].checked).toBe(true);
    expect(host.type.touched).toBe(false);
    radios(0)[0].dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: el.querySelector('button') }),
    );
    expect(host.type.touched).toBe(true);
    host.type.disable();
    await fixture.whenStable();
    expect(groups[0].querySelector('fieldset')!.disabled).toBe(true);
    expect(groups[0].hasAttribute('data-disabled')).toBe(true);
  });
});
