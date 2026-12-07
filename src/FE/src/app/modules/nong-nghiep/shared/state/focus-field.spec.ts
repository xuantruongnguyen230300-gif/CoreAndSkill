import { focusFieldOnOpen } from './focus-field';

describe('focusFieldOnOpen', () => {
  let box: HTMLDivElement;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.appendChild(box);
  });
  afterEach(() => box.remove());

  it('id là chính ô nhập: đặt focus vào nó', () => {
    box.innerHTML = '<input id="ten" />';
    expect(focusFieldOnOpen('ten')).toBe(true);
    expect(document.activeElement?.id).toBe('ten');
  });

  it('id ở phần tử chủ của ô ghép: đặt focus vào ô nhập bên trong', () => {
    box.innerHTML = '<div id="chu"><span>nhãn</span><input id="trong" /></div>';
    expect(focusFieldOnOpen('chu')).toBe(true);
    expect(document.activeElement?.id).toBe('trong');
  });

  it('không có id hay không có gì nhận focus: false, không ném lỗi', () => {
    box.innerHTML = '<div id="rong"></div>';
    expect(focusFieldOnOpen('khong-co')).toBe(false);
    expect(focusFieldOnOpen('rong')).toBe(false);
  });
});
