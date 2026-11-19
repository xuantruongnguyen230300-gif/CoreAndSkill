import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { ChuLuoi, cauHinhThu } from './data-grid-host.testing';

/**
 * DataGrid.md mục *Kích thước* (sàn của vùng cuộn) và ListScreen.md §4 (đường lui): khung đủ cao thì lưới ăn hết phần
 * còn lại của cột chứa nó; khung thấp hơn tổng toolbar + sàn vùng cuộn + phân trang thì lưới KHÔNG co tiếp, nên cột
 * chứa tràn ra (ở màn thật: `main` cuộn) thay vì lưới cắt Toolbar hay Pagination. Số đo là hộp thật trong Chromium.
 */
describe('CoreDataGrid — chiều cao của khung', () => {
  let fixture: ComponentFixture<ChuLuoi>;
  let host: ChuLuoi;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    host = fixture.componentInstance;
    host.rong.set('1000px');
  });

  const goc = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const khung = (s: string): HTMLElement => goc().querySelector<HTMLElement>(s)!;
  const cao = (s: string): number => khung(s).getBoundingClientRect().height;
  const xong = async (): Promise<void> => {
    await fixture.whenStable();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  };
  const docSan = (): number => {
    const thu = document.createElement('div');
    thu.style.height = 'var(--core-layout-scroll-region-min)';
    document.body.appendChild(thu);
    const san = thu.getBoundingClientRect().height;
    thu.remove();
    return san;
  };

  it('chiếm hết phần cao còn lại của cột chứa mà nơi dùng không phải khai flex cho lưới', async () => {
    host.cao.set('1200px');
    await xong();
    expect(cao('core-data-grid')).toBe(1200);
    // Dải cố định không đổi, vùng cuộn ăn phần dư.
    const dai = cao('core-toolbar') + cao('core-pagination');
    expect(cao('.vung-cuon')).toBeGreaterThan(1200 - dai - 4);
  });

  it('cột chứa thấp hơn sàn: vùng cuộn giữ sàn, Toolbar và Pagination không bị cắt', async () => {
    host.cao.set('100px');
    await xong();
    const san = docSan();
    expect(cao('.vung-cuon')).toBeGreaterThanOrEqual(san - 1);
    const luoi = khung('core-data-grid');
    // Không con nào tràn khỏi khung (khung `overflow: hidden` sẽ cắt nếu tràn).
    expect(luoi.scrollHeight).toBeLessThanOrEqual(luoi.clientHeight);
    const duoi = khung('core-pagination').getBoundingClientRect().bottom;
    expect(duoi).toBeLessThanOrEqual(luoi.getBoundingClientRect().bottom);
    // Khung lớn hơn cột chứa: đó là đường lui — cột chứa tràn, nơi dùng cuộn.
    expect(cao('core-data-grid')).toBeGreaterThan(100);
  });

  it('cột chứa vừa đủ sàn: khung bằng đúng tổng dải + sàn, không dư không thiếu', async () => {
    host.cao.set('100px');
    await xong();
    const sanKhung = cao('core-data-grid');
    host.cao.set(`${sanKhung}px`);
    await xong();
    expect(cao('core-data-grid')).toBe(sanKhung);
    expect(cao('.vung-cuon')).toBeGreaterThanOrEqual(docSan() - 1);
  });
});
