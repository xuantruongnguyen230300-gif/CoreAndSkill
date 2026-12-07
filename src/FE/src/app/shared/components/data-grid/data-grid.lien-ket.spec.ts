import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { giaTriToken } from '../../../core/theme/do-token.testing';
import { ChuLuoi, cauHinhThu } from './data-grid-host.testing';

/**
 * DataGrid.md mục *Trạng thái*, đoạn *Liên kết trong ô*: chữ màu liên kết, đậm vừa, KHÔNG gạch chân khi nghỉ; gạch
 * chân khi focus bàn phím (rê chuột đo ở e2e/trung-bay — unit test không rê được). Liên kết nằm trong mẫu ô do nơi
 * dùng khai, nên style của lưới phải chạm được nội dung chiếu (F55).
 */
describe('CoreDataGrid — liên kết trong ô', () => {
  let fixture: ComponentFixture<ChuLuoi>;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuLuoi);
    await fixture.whenStable();
  });

  const lienKet = (): HTMLAnchorElement =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>(
      'tbody :is(td, th) a.lien-ket',
    )!;

  it('nghỉ: màu liên kết, đậm vừa, không gạch chân', () => {
    const cs = getComputedStyle(lienKet());
    expect(cs.textDecorationLine).toBe('none');
    expect(cs.fontWeight).toBe(giaTriToken('fontWeight', '--core-typography-label-md-weight'));
    expect(cs.color).toBe(giaTriToken('color', '--core-color-text-link'));
  });

  it('focus bàn phím: gạch chân, màu giữ nguyên', () => {
    const a = lienKet();
    a.focus();
    expect(a.matches(':focus-visible')).toBe(true);
    const cs = getComputedStyle(a);
    expect(cs.textDecorationLine).toBe('underline');
    expect(cs.color).toBe(giaTriToken('color', '--core-color-text-link'));
  });

  it('token tầng component --core-data-grid-link-text đổi được màu liên kết', () => {
    const luoi = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'core-data-grid',
    )!;
    luoi.style.setProperty('--core-data-grid-link-text', 'rgb(1, 2, 3)');
    expect(getComputedStyle(lienKet()).color).toBe('rgb(1, 2, 3)');
  });
});
