// Ca hình thức của Search (Design/Components/Search.md): nhãn hiện (`showLabel`) là nhãn trường
// `--core-color-text-label`, chữ trong ô vẫn `--core-color-text-default`; trên lớp nổi ô đọc bậc `-raised`. Đo trên
// Chromium thật.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../do-token.testing';
import { batTheme, datVaoLopNoi } from '../../lop-noi.testing';
import { userEvent } from 'vitest/browser';

import { CoreSearch } from './search';

@Component({
  imports: [CoreSearch],
  template: `<core-search label="Tìm chức danh" showLabel value="kế toán" />`,
})
class Host {}

describe('CoreSearch — hình thức', () => {
  let tra: (() => void) | undefined;
  function dung() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    return fixture;
  }
  afterEach(() => {
    tra?.();
    tra = undefined;
    document.body.innerHTML = '';
  });

  it('nhãn hiện đọc --core-color-text-label; chữ trong ô đọc --core-color-text-default', () => {
    const el: HTMLElement = dung().nativeElement;
    expect(getComputedStyle(el.querySelector('.core-search__label')!).color).toBe(
      giaTriToken('color', '--core-color-text-label'),
    );
    expect(getComputedStyle(el.querySelector('.core-search__input')!).color).toBe(
      giaTriToken('color', '--core-color-text-default'),
    );
  });

  it('trong lớp nổi, theme tối: nền ô đọc bg-input-raised, nhìn thấy trên hộp thoại', () => {
    tra = batTheme('dark');
    const fixture = dung();
    datVaoLopNoi(fixture.nativeElement);
    const o = fixture.nativeElement.querySelector('.core-search__control') as HTMLElement;
    expect(giaTriToken('backgroundColor', '--core-color-bg-input-raised')).not.toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle'),
    );
    expect(getComputedStyle(o).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-input-raised'),
    );
  });

  it('nút xoá: nghỉ nền trong suốt, rê thì nền bg-subtle-hover (tức thì), icon lên text-default', async () => {
    const el: HTMLElement = dung().nativeElement;
    const nut = el.querySelector<HTMLElement>('.core-search__clear')!;
    expect(getComputedStyle(nut).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await userEvent.hover(nut);
    expect(getComputedStyle(nut).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-hover'),
    );
    expect(getComputedStyle(nut).color).toBe(giaTriToken('color', '--core-color-text-default'));
  });

  it('trong lớp nổi, theme tối: nút xoá rê đọc bg-subtle-raised-hover (khác nền ô để thấy được)', async () => {
    tra = batTheme('dark');
    const fixture = dung();
    datVaoLopNoi(fixture.nativeElement);
    const nut = fixture.nativeElement.querySelector('.core-search__clear') as HTMLElement;
    await userEvent.hover(nut);
    expect(getComputedStyle(nut).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-subtle-raised-hover'),
    );
    expect(getComputedStyle(nut).backgroundColor).not.toBe(
      getComputedStyle(fixture.nativeElement.querySelector('.core-search__control'))
        .backgroundColor,
    );
  });
});
