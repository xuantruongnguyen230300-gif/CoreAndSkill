import { ApplicationRef, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { CoreTooltip } from './tooltip';

@Component({
  imports: [CoreTooltip],
  template: `
    <div tabindex="-1" (keydown)="containerKeys = containerKeys + 1">
      <button type="button" aria-label="Xuất Excel" coreTooltip="Xuất Excel">X</button>
      <button type="button" coreTooltip="Xuất 1.284 nhân viên ra file .xlsx">Xuất</button>
    </div>
  `,
})
class Host {
  containerKeys = 0;
}

@Component({
  imports: [CoreTooltip],
  template: `
    <span class="wrap" coreTooltip="Vai trò hệ thống: quyền này không sửa được">
      <input type="checkbox" aria-label="Quyền sửa phân quyền cho Quản trị hệ thống" />
    </span>
  `,
})
class WrapperHost {}

describe('CoreTooltip on a wrapper around the focused control', () => {
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('the control that takes focus carries the description, not the wrapper', () => {
    const fixture = TestBed.createComponent(WrapperHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const box = el.querySelector('input')!;
    box.focus();
    const id = box.getAttribute('aria-describedby')!;
    expect(id).toBeTruthy();
    expect(document.getElementById(id)!.textContent).toContain('quyền này không sửa được');
    expect(el.querySelector('.wrap')!.hasAttribute('aria-describedby')).toBe(false);
  });

  it('leaving the control removes the description from it', () => {
    const fixture = TestBed.createComponent(WrapperHost);
    fixture.detectChanges();
    const box = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    box.focus();
    box.blur();
    expect(box.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('CoreTooltip', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [same, extra] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ];
    return { fixture, same, extra };
  }

  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('shows on focus immediately, and the description it points to already has its text', () => {
    const { extra } = setup();
    extra.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const id = extra.getAttribute('aria-describedby')!;
    expect(id).toBeTruthy();
    const panel = document.getElementById(id)!;
    expect(panel.getAttribute('role')).toBe('tooltip');
    expect(panel.textContent).toContain('Xuất 1.284 nhân viên');
  });

  it('does not repeat the accessible name as a description', () => {
    const { same } = setup();
    same.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(same.hasAttribute('aria-describedby')).toBe(false);
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain('Xuất Excel');
  });

  it('Escape closes only the tooltip: the event does not reach the surrounding drawer/menu', () => {
    const { fixture, extra } = setup();
    extra.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    extra.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(extra.hasAttribute('aria-describedby')).toBe(false);
    expect(fixture.componentInstance.containerKeys).toBe(0);
    // With no tooltip open, Escape goes through as usual.
    extra.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.containerKeys).toBe(1);
  });

  it('rê chuột, ra khỏi nút, bấm KHÔNG hẹn lượt tính lại của ứng dụng — bộ nghe là DOM thuần (ADR-0146 quyết định 4)', async () => {
    // Ứng dụng không zone: bộ nghe do Angular dựng (`host`, `(sự kiện)`) đánh dấu view bẩn và giữ ứng dụng "chưa ổn định" tới khi
    // tính lại xong. Bộ nghe của lời chú chạy mỗi lần chuột qua một ô của lưới nên không được là loại đó.
    const { fixture, same, extra } = setup();
    const app = TestBed.inject(ApplicationRef);
    await app.whenStable();
    const oDinh = (): boolean => {
      let on = false;
      app.isStable.subscribe((s) => (on = s)).unsubscribe();
      return on;
    };
    expect(oDinh()).toBe(true);
    // Đối chứng: một bộ nghe Angular thật (`(keydown)` ở khung bọc) làm ứng dụng chưa ổn định.
    (fixture.nativeElement as HTMLElement)
      .querySelector('div')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(oDinh()).toBe(false);
    await app.whenStable();
    for (const ten of ['pointerover', 'mouseenter', 'mouseleave', 'click']) {
      same.dispatchEvent(new Event(ten, { bubbles: ten === 'pointerover' || ten === 'click' }));
      extra.dispatchEvent(new Event(ten, { bubbles: ten === 'pointerover' || ten === 'click' }));
    }
    expect(oDinh()).toBe(true);
  });
});

@Component({
  imports: [CoreTooltip],
  template: `
    <table>
      <tbody
        coreTooltip
        coreTooltipDelegate="td"
        [coreTooltipDelay]="0"
        [coreTooltipDisabled]="tat()"
      >
        <tr>
          <td
            id="cat"
            tabindex="0"
            style="display: block; inline-size: 3rem; overflow: hidden; white-space: nowrap"
          >
            Nguyễn Thị Ngọc Diệp ở phòng Kế toán tổng hợp
          </td>
          <td id="du" tabindex="0">Ngắn</td>
          <td id="bao" style="display: block; inline-size: 3rem">
            <span id="trong" style="display: block; overflow: hidden; white-space: nowrap"
              >Chữ nằm trong một phần tử con bị cắt dòng</span
            >
          </td>
          <td
            id="cat-2"
            style="display: block; inline-size: 3rem; overflow: hidden; white-space: nowrap"
          >
            Ô thứ hai cũng bị cắt
          </td>
        </tr>
      </tbody>
    </table>
  `,
})
class UyQuyenHost {
  readonly tat = signal(false);
}

describe('CoreTooltip — chế độ ủy quyền (coreTooltipDelegate)', () => {
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );
  const cho = () => new Promise<void>((xong) => setTimeout(xong, 30));
  const tro = (el: Element) =>
    el.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
  const loiChu = () => [...document.querySelectorAll('[role="tooltip"]')];

  function setup() {
    const fixture = TestBed.createComponent(UyQuyenHost);
    fixture.detectChanges();
    const q = (id: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#' + id)!;
    return { fixture, q };
  }

  it('ô bị cắt: rê chuột hiện toàn văn của ô trên MỘT panel; không nối aria-describedby (không đọc đôi)', async () => {
    const { q } = setup();
    tro(q('cat'));
    await cho();
    expect(loiChu().length).toBe(1);
    expect(loiChu()[0].textContent).toBe('Nguyễn Thị Ngọc Diệp ở phòng Kế toán tổng hợp');
    expect(q('cat').hasAttribute('aria-describedby')).toBe(false);
    expect(document.querySelector('tbody')!.hasAttribute('aria-describedby')).toBe(false);
  });

  it('ô đủ chỗ (chữ hiện đủ): không hiện lời chú', async () => {
    const { q } = setup();
    tro(q('du'));
    await cho();
    expect(loiChu().length).toBe(0);
  });

  it('ô bọc chữ trong phần tử con bị cắt vẫn nhận biết là bị cắt', async () => {
    const { q } = setup();
    tro(q('trong'));
    await cho();
    expect(loiChu().length).toBe(1);
    expect(loiChu()[0].textContent).toContain('phần tử con bị cắt dòng');
  });

  it('sang ô khác: vẫn một panel, đổi chữ theo ô mới; rời hẳn vùng chứa thì đóng', async () => {
    const { q, fixture } = setup();
    tro(q('cat'));
    await cho();
    tro(q('cat-2'));
    await cho();
    expect(loiChu().length).toBe(1);
    expect(loiChu()[0].textContent).toBe('Ô thứ hai cũng bị cắt');
    (fixture.nativeElement as HTMLElement)
      .querySelector('tbody')!
      .dispatchEvent(new MouseEvent('mouseleave'));
    await new Promise<void>((xong) => setTimeout(xong, 160));
    expect(loiChu().length).toBe(0);
  });

  it('focus vào ô bị cắt hiện NGAY (đồng bộ); Escape đóng; rời focus đóng', () => {
    const { q } = setup();
    q('cat').focus();
    expect(loiChu().length).toBe(1);
    q('cat').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(loiChu().length).toBe(0);
    q('cat').focus();
    q('cat').blur();
    expect(loiChu().length).toBe(0);
  });

  it('chuột chạm (pointerType touch) không hiện; coreTooltipDisabled tắt hẳn', async () => {
    const { fixture, q } = setup();
    q('cat').dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }),
    );
    await cho();
    expect(loiChu().length).toBe(0);
    fixture.componentInstance.tat.set(true);
    fixture.detectChanges();
    tro(q('cat'));
    await cho();
    expect(loiChu().length).toBe(0);
  });
});

describe('CoreTooltip — hình thức và nhịp', () => {
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('nền đảo, chữ đảo, bo --core-radius-tooltip, không bóng, không backdrop-filter; hiện mờ opacity', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const nut = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      'button',
    )[1];
    nut.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const cs = getComputedStyle(document.querySelector('[role="tooltip"]')!);
    expect(cs.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-inverse'));
    expect(cs.color).toBe(giaTriToken('color', '--core-color-text-inverse'));
    expect(cs.borderTopLeftRadius).toBe(
      giaTriToken('borderTopLeftRadius', '--core-radius-tooltip'),
    );
    expect(cs.boxShadow).toBe('none');
    expect(cs.backdropFilter).toBe('none');
    expect(cs.animationName).toBe('core-tooltip-in');
  });
});

describe('CoreTooltip — một lời chú một lúc, cuộn do focus', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [same, extra] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ];
    return { fixture, same, extra };
  }
  const cuon = () => document.dispatchEvent(new Event('scroll'));

  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  it('mở lời chú của nút khác thì lời chú đang hiện đóng: không bao giờ hai lời chú cùng lúc', () => {
    const { same, extra } = setup();
    same.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    extra.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    const panels = document.querySelectorAll('[role="tooltip"]');
    expect(panels.length).toBe(1);
    expect(panels[0].textContent).toContain('Xuất 1.284 nhân viên');
    expect(same.hasAttribute('aria-describedby')).toBe(false);
  });

  it('lời chú vừa mở bằng focus không đóng vì cuộn do chính lần focus (Tab tới phần tử dưới nếp gấp)', () => {
    const { extra } = setup();
    extra.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    cuon();
    cuon();
    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();
  });

  it('cuộn của người dùng về sau vẫn đóng lời chú (chiến lược cuộn close giữ nguyên)', async () => {
    const { extra } = setup();
    extra.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 500));
    cuon();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(extra.hasAttribute('aria-describedby')).toBe(false);
  });

  it('lời chú mở bằng chuột (không phải focus) đóng ngay khi cuộn', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const nut = (fixture.nativeElement as HTMLElement).querySelectorAll('button')[1];
    nut.dispatchEvent(new MouseEvent('mouseenter'));
    // chưa qua độ trễ rê chuột: gọi thẳng đường hiện của chỉ thị
    const chiThi = fixture.debugElement
      .queryAll((d) => d.nativeElement === nut)[0]
      .injector.get(CoreTooltip);
    chiThi.show();
    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();
    cuon();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });
});
