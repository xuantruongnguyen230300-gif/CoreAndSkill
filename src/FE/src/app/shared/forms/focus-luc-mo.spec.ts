import { FormControl } from '@angular/forms';

import { datFocusLucMo, roiOLaCham } from './focus-luc-mo';

describe('focus-luc-mo (fe-ui-conventions.md §6.5)', () => {
  let o: HTMLInputElement;

  beforeEach(() => {
    o = document.createElement('input');
    document.body.append(o);
  });
  afterEach(() => o.remove());

  describe('roiOLaCham', () => {
    it('có cờ, control chưa sửa → false', () => {
      o.setAttribute('data-focus-luc-mo', '');
      expect(roiOLaCham(o, new FormControl(''))).toBe(false);
    });

    it('có cờ, control đã sửa (dirty) → true', () => {
      o.setAttribute('data-focus-luc-mo', '');
      const c = new FormControl('');
      c.markAsDirty();
      expect(roiOLaCham(o, c)).toBe(true);
    });

    it('không cờ → true, dù control chưa sửa', () => {
      expect(roiOLaCham(o, new FormControl(''))).toBe(true);
    });

    it('không có control (ô không gắn control) → theo cờ', () => {
      expect(roiOLaCham(o, null)).toBe(true);
      o.setAttribute('data-focus-luc-mo', '');
      expect(roiOLaCham(o, null)).toBe(false);
    });
  });

  describe('datFocusLucMo', () => {
    it('gắn cờ TRƯỚC khi phần tử nhận focus', () => {
      let coKhiNhanFocus: boolean | null = null;
      o.addEventListener('focus', () => {
        coKhiNhanFocus = o.hasAttribute('data-focus-luc-mo');
      });
      datFocusLucMo(o);
      expect(coKhiNhanFocus).toBe(true);
      expect(document.activeElement).toBe(o);
    });

    it('chuyển tuỳ chọn cho focus()', () => {
      const spy = vi.spyOn(o, 'focus');
      datFocusLucMo(o, { preventScroll: true });
      expect(spy).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    });
  });
});
