import { signal } from '@angular/core';

import { focusKhiMoDanhSach, focusVungCuonLuoi } from './list-view-focus';

/** ListScreen.md §4, LW13 — focus lúc mở màn danh sách. */
describe('focusKhiMoDanhSach', () => {
  let goc: HTMLElement;

  beforeEach(() => {
    goc = document.createElement('div');
    goc.innerHTML = `
      <core-data-grid>
        <div role="search"><input type="search" id="o-tim" /></div>
        <div role="region" tabindex="0" id="vung-cuon"></div>
      </core-data-grid>`;
    document.body.appendChild(goc);
  });

  afterEach(() => goc.remove());

  it('truy vấn mặc định: focus ô tìm', () => {
    focusKhiMoDanhSach(goc, signal(true));
    expect(document.activeElement?.id).toBe('o-tim');
  });

  it('truy vấn đã mang điều kiện: focus vùng cuộn của lưới', () => {
    focusKhiMoDanhSach(goc, signal(false));
    expect(document.activeElement?.id).toBe('vung-cuon');
  });

  it('trả focus về vùng cuộn khi dòng rời danh sách', () => {
    (goc.querySelector('#o-tim') as HTMLElement).focus();
    focusVungCuonLuoi(goc);
    expect(document.activeElement?.id).toBe('vung-cuon');
  });

  it('không có lưới trong trang: không ném lỗi', () => {
    expect(() => focusKhiMoDanhSach(document.createElement('div'), signal(true))).not.toThrow();
  });
});
