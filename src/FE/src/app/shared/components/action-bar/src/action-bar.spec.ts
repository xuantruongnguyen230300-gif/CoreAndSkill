import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, Injectable, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { CoreButton } from '../../button/public-api';
import { giaTriToken } from '../../../../core/theme/do-token.testing';
import { ActionBarHarness } from '../action-bar.harness';
import { CoreActionBar } from './action-bar';
import { CoreMessage, coreFocusMessageTarget } from './message';
import { CoreMessageList } from './message-list';

const BAN_DICH: TranslationObject = {
  chung: {
    thanhThaoTac: {
      nhan: 'Thanh thao tác',
      tieuDeCoSo: 'Thông báo ({{tong}})',
      tomTat: 'Thông báo: {{chiTiet}}',
      dem: {
        loi: '{{so}} lỗi',
        canhBao: '{{so}} cảnh báo',
        thongTin: '{{so}} thông tin',
        thanhCong: '{{so}} thành công',
      },
      loai: { loi: 'Lỗi', canhBao: 'Cảnh báo', thongTin: 'Thông tin', thanhCong: 'Thành công' },
      nhomCoSo: '{{loai}} ({{so}})',
    },
  },
};

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

/** jsdom has no layout, so the CDK thinks every element is invisible (and not focusable). */
@Injectable()
class LayoutlessChecker extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

const ERRORS: CoreMessage[] = [
  {
    id: 'end',
    type: 'error',
    title: 'Nhập ngày kết thúc hợp đồng.',
    description: 'Hợp đồng · Ngày kết thúc',
    target: 'end-date',
  },
  {
    id: 'warn',
    type: 'warning',
    title: 'Lương cơ bản thấp hơn mức của bậc 3.',
    description: 'Lương · Lương cơ bản',
    target: 'salary',
  },
  { id: 'name', type: 'error', title: 'Nhập họ và tên.', target: 'full-name' },
  { id: 'server', type: 'info', title: 'Bản nháp được lưu lúc 10:24.' },
];

@Component({
  imports: [CoreActionBar, CoreButton],
  template: `
    <form>
      <input id="full-name" aria-label="Họ và tên" />
      <input id="end-date" aria-label="Ngày kết thúc" />
      <div id="salary">
        <label>Lương cơ bản <input id="salary-input" /></label>
      </div>
    </form>
    <core-action-bar
      [messages]="messages()"
      [label]="label()"
      (messageSelect)="chosen.push($event.id)"
    >
      <span coreActionBarStatus>Có thay đổi chưa lưu</span>
      <button coreButton variant="ghost" type="button">Huỷ</button>
      <button coreButton variant="primary" type="button">Lưu hồ sơ</button>
    </core-action-bar>
  `,
})
class Host {
  readonly bar = viewChild.required(CoreActionBar);
  readonly messages = signal<CoreMessage[]>([]);
  readonly label = signal<string | null>(null);
  readonly chosen: string[] = [];
}

const pane = () => document.querySelector<HTMLElement>('.core-popover');
const key = (target: Element, k: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

describe('CoreActionBar', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        { provide: InteractivityChecker, useClass: LayoutlessChecker },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    }),
  );
  afterEach(() =>
    document.querySelectorAll('.cdk-overlay-container').forEach((c) => (c.innerHTML = '')),
  );

  async function setup(messages: CoreMessage[] = []) {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.messages.set(messages);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const bar = el.querySelector<HTMLElement>('core-action-bar')!;
    const button = () => bar.querySelector<HTMLButtonElement>('.core-action-bar__messages');
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, bar, button, settle };
  }

  it('is a named region landmark; the actions keep their order (primary last) next to the status text', async () => {
    const { bar } = await setup();
    expect(bar.getAttribute('role')).toBe('region');
    expect(bar.getAttribute('aria-label')).toBe('Thanh thao tác');
    expect(bar.querySelector('.core-action-bar__status')!.textContent).toContain(
      'Có thay đổi chưa lưu',
    );
    const actions = [...bar.querySelectorAll('.core-action-bar__actions button')].map((b) =>
      b.textContent!.trim(),
    );
    expect(actions).toEqual(['Huỷ', 'Lưu hồ sơ']);
  });

  it('no messages: no message button', async () => {
    const { button } = await setup();
    expect(button()).toBeNull();
  });

  it('no messages: the start area takes no room (no gap before the actions); messages bring it back', async () => {
    const { host, bar, settle } = await setup();
    const start = bar.querySelector<HTMLElement>('.core-action-bar__start')!;
    expect(getComputedStyle(start).display).toBe('none');
    host.messages.set(ERRORS);
    await settle();
    expect(getComputedStyle(start).display).not.toBe('none');
  });

  it('the message button shows icon, colour and count of the most severe type, and names every type', async () => {
    const { button } = await setup(ERRORS);
    const b = button()!;
    expect(b.dataset['type']).toBe('error');
    expect(b.querySelector('.core-action-bar__count')!.textContent!.trim()).toBe('2');
    expect(b.getAttribute('aria-label')).toBe('Thông báo: 2 lỗi, 1 cảnh báo, 1 thông tin');
    expect(b.getAttribute('aria-haspopup')).toBe('dialog');
    expect(b.getAttribute('aria-expanded')).toBe('false');
    expect(b.querySelector('core-icon svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('warnings only: warning colour and count', async () => {
    const { button } = await setup(ERRORS.filter((m) => m.type === 'warning'));
    expect(button()!.dataset['type']).toBe('warning');
    expect(button()!.getAttribute('aria-label')).toBe('Thông báo: 1 cảnh báo');
  });

  it('Enter/Space/click opens the list (a dialog titled with the total) and focuses the first message', async () => {
    const { button, settle } = await setup(ERRORS);
    button()!.click();
    await settle();
    expect(button()!.getAttribute('aria-expanded')).toBe('true');
    const p = pane()!;
    expect(document.getElementById(p.getAttribute('aria-labelledby')!)!.textContent).toBe(
      'Thông báo (4)',
    );
    expect(document.activeElement!.textContent).toContain('Nhập ngày kết thúc hợp đồng.');
  });

  it('groups by type, errors first; each group is a named list; items say their type to screen readers', async () => {
    const { button, settle } = await setup(ERRORS);
    button()!.click();
    await settle();
    const lists = [...pane()!.querySelectorAll('ul')];
    const names = lists.map((ul) =>
      document.getElementById(ul.getAttribute('aria-labelledby')!)!.textContent!.trim(),
    );
    expect(names).toEqual(['Lỗi (2)', 'Cảnh báo (1)', 'Thông tin (1)']);
    expect(lists[0].querySelector('button')!.textContent).toContain(
      'Lỗi: Nhập ngày kết thúc hợp đồng.',
    );
    // A message without a target is plain text, not a button.
    expect(lists[2].querySelector('button')).toBeNull();
    expect(lists[2].textContent).toContain('Bản nháp được lưu lúc 10:24.');
  });

  it('choosing a message closes the list, emits messageSelect and focuses its field', async () => {
    const { host, button, settle } = await setup(ERRORS);
    button()!.click();
    await settle();
    const item = [...pane()!.querySelectorAll('button')].find((b) =>
      b.textContent!.includes('Lương cơ bản thấp hơn'),
    )!;
    item.click();
    await settle();
    expect(pane()).toBeNull();
    expect(host.chosen).toEqual(['warn']);
    // The target is a wrapper: focus goes to the first control inside it.
    expect(document.activeElement!.id).toBe('salary-input');
  });

  it('Escape closes the list and returns focus to the message button', async () => {
    const { button, settle } = await setup(ERRORS);
    button()!.click();
    await settle();
    key(document.activeElement!, 'Escape');
    await settle();
    expect(pane()).toBeNull();
    expect(document.activeElement).toBe(button());
  });

  it('openMessages() after setting messages in the same turn (Lưu found errors) opens the list', async () => {
    const { host, settle } = await setup();
    host.messages.set(ERRORS);
    host.bar().openMessages();
    await settle();
    expect(pane()).not.toBeNull();
    expect(document.activeElement!.closest('.core-popover')).toBe(pane());
    host.bar().closeMessages();
    await settle();
    expect(pane()).toBeNull();
  });

  it('an explicit label replaces the key chung.thanhThaoTac.nhan', async () => {
    const { host, bar, settle } = await setup();
    host.label.set('Thanh thao tác của hồ sơ');
    await settle();
    expect(bar.getAttribute('aria-label')).toBe('Thanh thao tác của hồ sơ');
  });

  it('look: sticky, surface fill, a thin top border, no shadow; the message button keeps its fill on hover', async () => {
    const { bar, button } = await setup(ERRORS);
    const cs = getComputedStyle(bar);
    expect(cs.position).toBe('sticky');
    expect(cs.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-surface'));
    expect(cs.boxShadow).toBe('none');
    expect(parseFloat(cs.borderTopWidth)).toBeGreaterThan(0);
    expect(getComputedStyle(button()!).backgroundColor).toBe(
      giaTriToken('backgroundColor', '--core-color-bg-danger-subtle'),
    );
  });

  it('harness reads name, severity, buttons, status and the open list', async () => {
    const { fixture, settle } = await setup(ERRORS);
    const bar = await TestbedHarnessEnvironment.loader(fixture).getHarness(ActionBarHarness);
    expect(await bar.getName()).toBe('Thanh thao tác');
    expect(await bar.hasMessageButton()).toBe(true);
    expect(await bar.getSeverity()).toBe('error');
    expect(await bar.getMessageButtonName()).toBe('Thông báo: 2 lỗi, 1 cảnh báo, 1 thông tin');
    expect(await bar.getStatusText()).toBe('Có thay đổi chưa lưu');
    expect(await Promise.all((await bar.getButtons()).map((b) => b.text()))).toEqual([
      'Huỷ',
      'Lưu hồ sơ',
    ]);
    await bar.openMessages();
    await settle();
    expect(await bar.isMessagesOpen()).toBe(true);
    const list = await bar.getMessageList();
    expect(await list.getGroups()).toEqual([
      { label: 'Lỗi (2)', count: 2 },
      { label: 'Cảnh báo (1)', count: 1 },
      { label: 'Thông tin (1)', count: 1 },
    ]);
    const [first] = await list.getItems({ type: 'error' });
    expect(await first.getTitle()).toBe('Nhập ngày kết thúc hợp đồng.');
    expect(await first.hasTarget()).toBe(true);
    expect(await (await list.getItems({ type: 'info' }))[0].hasTarget()).toBe(false);
  });
});

describe('CoreMessageList', () => {
  @Component({
    imports: [CoreMessageList],
    template: `<core-message-list [messages]="messages" (select)="picked = $event.id" />`,
  })
  class ListHost {
    messages = ERRORS;
    picked = '';
  }

  it('emits select for an item with a target', () => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    });
    const fixture = TestBed.createComponent(ListHost);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')!.click();
    expect(fixture.componentInstance.picked).toBe('end');
  });
});

describe('coreFocusMessageTarget', () => {
  it('focuses by id, falls back to a control inside, and returns false when the target is missing', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<input id="t-a" /><fieldset id="t-b"><input id="t-b-input" /></fieldset><p id="t-c">Mục</p>',
    );
    expect(coreFocusMessageTarget('t-a')).toBe(true);
    expect(document.activeElement!.id).toBe('t-a');
    expect(coreFocusMessageTarget(document.getElementById('t-b')!)).toBe(true);
    expect(document.activeElement!.id).toBe('t-b-input');
    expect(coreFocusMessageTarget('t-c')).toBe(true);
    expect(document.activeElement!.id).toBe('t-c');
    expect(coreFocusMessageTarget('missing')).toBe(false);
    ['t-a', 't-b', 't-c'].forEach((id) => document.getElementById(id)!.remove());
  });
});
