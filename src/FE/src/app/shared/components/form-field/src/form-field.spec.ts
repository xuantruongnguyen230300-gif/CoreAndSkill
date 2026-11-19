import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { datFocusLucMo } from '../../../forms/focus-luc-mo';
import { CoreFormField, CoreInput } from './form-field';

@Component({
  imports: [CoreFormField, CoreInput],
  template: `
    <core-form-field label="Email công ty" hint="Dùng email @congty.vn." [error]="error()" required>
      <span corePrefix>@</span>
      <input coreInput type="email" />
    </core-form-field>
    <core-form-field label="Phòng ban">
      <select coreInput>
        <option>Kế toán</option>
      </select>
    </core-form-field>
    <core-form-field label="Tìm nhân viên" hideLabel>
      <input coreInput type="search" />
    </core-form-field>
  `,
})
class Host {
  readonly error = signal<string | null>(null);
}

describe('CoreFormField + CoreInput', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const fields = [...el.querySelectorAll<HTMLElement>('core-form-field')];
    return { fixture, host: fixture.componentInstance, el, fields };
  }

  it('connects the visible label to the control without manual ids', () => {
    const { fields } = setup();
    const label = fields[0].querySelector('label')!;
    const input = fields[0].querySelector('input')!;
    expect(input.id).toBeTruthy();
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Email công ty');
    const ids = fields.map((f) => f.querySelector('.core-input')!.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('describes the control with the hint, and marks it required', () => {
    const { fields } = setup();
    const input = fields[0].querySelector('input')!;
    const hint = fields[0].querySelector('.core-form-field__hint')!;
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('shows the error in the footer line in place of the hint, sets aria-invalid, and gives the hint back when fixed', async () => {
    const { fixture, host, fields } = setup();
    const input = fields[0].querySelector('input')!;
    const hint = fields[0].querySelector('.core-form-field__hint')!;
    host.error.set('Email chưa đúng định dạng, ví dụ ten@congty.vn.');
    await fixture.whenStable();
    const error = fields[0].querySelector('.core-form-field__error')!;
    expect(error.textContent).toContain('Email chưa đúng định dạng');
    // One footer line: the message wins, the hint is not drawn while it shows (FormField.md, Cần chốt 4).
    expect(fields[0].querySelector('.core-form-field__hint')).toBeNull();
    expect(error.closest('.core-form-field__control')).toBeNull();
    expect(error.closest('.core-form-field__footer')).not.toBeNull();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
    expect(fields[0].querySelector('.core-form-field__control')!.getAttribute('data-status')).toBe(
      'error',
    );
    host.error.set(null);
    await fixture.whenStable();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(fields[0].querySelector('.core-form-field__message')).toBeNull();
    const back = fields[0].querySelector('.core-form-field__hint')!;
    expect(back.textContent).toBe(hint.textContent);
    expect(input.getAttribute('aria-describedby')).toBe(back.id);
  });

  it('adds the chevron for selects and keeps a hidden label announced', () => {
    const { fields } = setup();
    expect(fields[1].querySelector('.core-form-field__chevron')).not.toBeNull();
    expect(fields[0].querySelector('.core-form-field__chevron')).toBeNull();
    const hidden = fields[2].querySelector('label')!;
    expect(hidden.classList).toContain('core-visually-hidden');
    expect(hidden.htmlFor).toBe(fields[2].querySelector('input')!.id);
  });
});

@Component({
  imports: [CoreFormField, CoreInput],
  template: `
    <core-form-field
      label="Lương cơ bản"
      [error]="error()"
      [warning]="warning()"
      [info]="info()"
      [success]="success()"
      [statusLabels]="labels()"
    >
      <input coreInput numeric inputmode="numeric" />
    </core-form-field>
  `,
})
class States {
  readonly error = signal<string | null>(null);
  readonly warning = signal<string | null>(null);
  readonly info = signal<string | null>(null);
  readonly success = signal<string | null>(null);
  readonly labels = signal({});
}

@Component({
  imports: [CoreFormField, CoreInput, ReactiveFormsModule],
  template: `
    <core-form-field label="Tên đăng nhập" required
      ><input coreInput [formControl]="name"
    /></core-form-field>
  `,
})
class TouchedHost {
  readonly name = new FormControl('', { nonNullable: true });
}

describe('CoreInput — a field focused on open is not touched until edited', () => {
  function setup() {
    const fixture = TestBed.createComponent(TouchedHost);
    fixture.detectChanges();
    const box = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    return { fixture, box, control: fixture.componentInstance.name };
  }

  it('focused on open, left without typing: not touched', () => {
    const { box, control } = setup();
    datFocusLucMo(box);
    box.blur();
    expect(control.touched).toBe(false);
  });

  it('focused on open, typed, then left: touched', () => {
    const { box, control } = setup();
    datFocusLucMo(box);
    box.value = 'an';
    box.dispatchEvent(new Event('input'));
    box.blur();
    expect(control.dirty).toBe(true);
    expect(control.touched).toBe(true);
  });

  it('an ordinary field (focused by the user) left without typing: touched', () => {
    const { box, control } = setup();
    box.focus();
    box.blur();
    expect(control.touched).toBe(true);
  });
});

describe('CoreFormField value states', () => {
  function setup() {
    const fixture = TestBed.createComponent(States);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const control = () => el.querySelector<HTMLElement>('.core-form-field__control')!;
    const message = () => el.querySelector<HTMLElement>('.core-form-field__message');
    const input = el.querySelector('input')!;
    return { fixture, host: fixture.componentInstance, control, message, input };
  }

  it('shows one state at a time: error > warning > info > success', async () => {
    const { fixture, host, control, message, input } = setup();
    expect(control().hasAttribute('data-status')).toBe(false);
    host.success.set('Đã đối chiếu với bảng lương tháng 10.');
    await fixture.whenStable();
    expect(control().getAttribute('data-status')).toBe('success');
    host.info.set('Lấy theo hợp đồng HĐ-2026-0142.');
    await fixture.whenStable();
    expect(control().getAttribute('data-status')).toBe('info');
    expect(message()!.textContent).toContain('HĐ-2026-0142');
    host.warning.set('Thấp hơn mức lương tối thiểu vùng I.');
    await fixture.whenStable();
    expect(control().getAttribute('data-status')).toBe('warning');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    host.error.set('Nhập lương cơ bản.');
    await fixture.whenStable();
    expect(control().getAttribute('data-status')).toBe('error');
    expect(control().hasAttribute('data-invalid')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(message()!.textContent).toContain('Nhập lương cơ bản.');
    expect(fixture.nativeElement.querySelectorAll('.core-form-field__message')).toHaveLength(1);
    expect(input.getAttribute('aria-describedby')).toBe(message()!.id);
  });

  it('an error line is an alert, built anew when the state turns into an error; other states are not alerts', async () => {
    const { fixture, host, message } = setup();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    host.warning.set('Thấp hơn mức lương tối thiểu vùng I.');
    await fixture.whenStable();
    const warningLine = message()!;
    expect(warningLine.hasAttribute('role')).toBe(false);
    host.error.set('Nhập lương cơ bản.');
    await fixture.whenStable();
    expect(message()!.getAttribute('role')).toBe('alert');
    expect(message()).not.toBe(warningLine);
    expect(message()!.textContent).toContain('Nhập lương cơ bản.');
    expect(message()!.querySelector('core-icon')).not.toBeNull();
    host.error.set(null);
    await fixture.whenStable();
    expect(message()!.hasAttribute('role')).toBe(false);
    host.warning.set(null);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('every message has an icon; non-error ones start with a hidden status word that can be translated', async () => {
    const { fixture, host, message } = setup();
    host.warning.set('Ngày 02/09/2026 là ngày lễ.');
    await fixture.whenStable();
    expect(message()!.querySelector('core-icon')).not.toBeNull();
    expect(message()!.querySelector('.core-visually-hidden')!.textContent).toBe('Cảnh báo: ');
    host.labels.set({ warning: 'Warning' });
    await fixture.whenStable();
    expect(message()!.querySelector('.core-visually-hidden')!.textContent).toBe('Warning: ');
    host.warning.set(null);
    host.error.set('Nhập ngày nghỉ.');
    await fixture.whenStable();
    expect(message()!.querySelector('.core-visually-hidden')).toBeNull();
    expect(message()!.querySelector('core-icon')).not.toBeNull();
  });

  it('numeric controls are flagged for end alignment with tabular figures', () => {
    const { input } = setup();
    expect(input.hasAttribute('data-numeric')).toBe(true);
  });
});

@Component({
  imports: [CoreFormField, CoreInput],
  template: `
    <core-form-field label="Mã nhân viên" hint="Do hệ thống cấp.">
      <input coreInput id="ma-nv" aria-describedby="ma-nv-note" />
    </core-form-field>
    <p id="ma-nv-note">Không đổi được sau khi tạo hồ sơ.</p>
    <input coreInput class="lone" />
  `,
})
class OwnIds {}

describe('CoreInput keeps the ids written by the app', () => {
  it('uses a static id for the label and appends static aria-describedby ids after the field ones', () => {
    const fixture = TestBed.createComponent(OwnIds);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('#ma-nv')!;
    expect(input).not.toBeNull();
    expect(el.querySelector('label')!.htmlFor).toBe('ma-nv');
    const hint = el.querySelector('.core-form-field__hint')!;
    expect(input.getAttribute('aria-describedby')).toBe(`${hint.id} ma-nv-note`);
  });

  it('gives no id at all to an coreInput outside a field', () => {
    const fixture = TestBed.createComponent(OwnIds);
    fixture.detectChanges();
    const lone = (fixture.nativeElement as HTMLElement).querySelector('.lone')!;
    expect(lone.hasAttribute('id')).toBe(false);
  });
});

@Component({
  imports: [CoreFormField, CoreInput, ReactiveFormsModule],
  template: `
    <core-form-field label="Mã chức danh" required [readonly]="readonly()">
      <input coreInput [formControl]="code" />
    </core-form-field>
    <core-form-field label="Phòng ban" [readonly]="readonly()">
      <select coreInput [formControl]="dept">
        <option value="kt">Kế toán</option>
        <option value="ns">Nhân sự</option>
      </select>
    </core-form-field>
    <core-form-field label="Số hợp đồng">
      <input coreInput [readOnly]="true" />
    </core-form-field>
  `,
})
class ReadOnly {
  readonly readonly = signal(true);
  readonly code = new FormControl('KT-TH', { nonNullable: true });
  readonly dept = new FormControl('kt', { nonNullable: true });
}

describe('CoreFormField readonly', () => {
  function setup() {
    const fixture = TestBed.createComponent(ReadOnly);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const fields = [...el.querySelectorAll<HTMLElement>('core-form-field')];
    return { fixture, host: fixture.componentInstance, fields };
  }

  it('makes an input natively read-only (focusable, not editable) and drops the required mark', async () => {
    const { fixture, host, fields } = setup();
    const input = fields[0].querySelector('input')!;
    expect(input.readOnly).toBe(true);
    expect(fields[0].hasAttribute('data-readonly')).toBe(true);
    expect(
      fields[0].querySelector('.core-form-field__control')!.hasAttribute('data-readonly'),
    ).toBe(true);
    expect(fields[0].querySelector('.core-form-field__required')).toBeNull();
    expect(input.hasAttribute('aria-required')).toBe(false);
    expect(input.disabled).toBe(false);
    input.focus();
    expect(document.activeElement).toBe(input);
    host.readonly.set(false);
    await fixture.whenStable();
    expect(input.readOnly).toBe(false);
    expect(fields[0].querySelector('.core-form-field__required')).not.toBeNull();
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  it('keeps a select focusable, marks it aria-readonly, hides the chevron and blocks keys/clicks that change it', async () => {
    const { fixture, host, fields } = setup();
    const select = fields[1].querySelector('select')!;
    expect(select.getAttribute('aria-readonly')).toBe('true');
    expect(select.disabled).toBe(false);
    expect(fields[1].querySelector('.core-form-field__chevron')).toBeNull();
    const key = (k: string, init: KeyboardEventInit = {}) => {
      const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
      select.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(key('ArrowDown')).toBe(true);
    expect(key('ArrowDown', { altKey: true })).toBe(true);
    expect(key(' ')).toBe(true);
    expect(key('n')).toBe(true);
    expect(key('Tab')).toBe(false);
    expect(key('r', { ctrlKey: true })).toBe(false);
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    select.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(select);
    host.readonly.set(false);
    await fixture.whenStable();
    expect(select.hasAttribute('aria-readonly')).toBe(false);
    expect(key('ArrowDown')).toBe(false);
    expect(fields[1].querySelector('.core-form-field__chevron')).not.toBeNull();
  });

  it('never removes a readonly the app bound on the control itself', async () => {
    const { fixture, host, fields } = setup();
    const own = fields[2].querySelector('input')!;
    expect(own.readOnly).toBe(true);
    host.readonly.set(false);
    await fixture.whenStable();
    expect(own.readOnly).toBe(true);
  });
});

@Component({
  imports: [CoreFormField, CoreInput, ReactiveFormsModule],
  template: `
    <core-form-field
      label="Lý do"
      hint="Người duyệt sẽ đọc lý do này."
      counter
      [counterText]="text"
    >
      <textarea coreInput maxlength="500" [formControl]="reason"></textarea>
    </core-form-field>
    <core-form-field label="Ghi chú" counter>
      <textarea coreInput></textarea>
    </core-form-field>
  `,
})
class Counter {
  readonly reason = new FormControl('Nghỉ phép năm', { nonNullable: true });
  readonly text = (count: number, max: number) => `${count} of ${max} characters`;
}

describe('CoreFormField counter', () => {
  it('counts characters against maxlength, follows the value and describes the control', async () => {
    const fixture = TestBed.createComponent(Counter);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const [withMax, withoutMax] = [...el.querySelectorAll<HTMLElement>('core-form-field')];
    const counter = () => withMax.querySelector<HTMLElement>('.core-form-field__counter')!;
    expect(counter().querySelector('[aria-hidden="true"]')!.textContent).toBe('13/500');
    expect(counter().querySelector('.core-visually-hidden')!.textContent).toBe(
      '13 of 500 characters',
    );
    const textarea = withMax.querySelector('textarea')!;
    const hint = withMax.querySelector('.core-form-field__hint')!;
    expect(textarea.getAttribute('aria-describedby')).toBe(`${hint.id} ${counter().id}`);
    textarea.value = 'Nghỉ phép năm 2026';
    textarea.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(counter().querySelector('[aria-hidden="true"]')!.textContent).toBe('18/500');
    fixture.componentInstance.reason.setValue('');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(counter().querySelector('[aria-hidden="true"]')!.textContent).toBe('0/500');
    // No maxlength → nothing to count against.
    expect(withoutMax.querySelector('.core-form-field__counter')).toBeNull();
  });
});
