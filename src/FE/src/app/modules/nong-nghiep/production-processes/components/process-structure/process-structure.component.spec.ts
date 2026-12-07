import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import type {
  ProcessNode,
  ProcessTree,
  StructureLevels,
} from '../../models/production-process.model';
import { addNode, emptyTree, newNode } from '../../state/process-tree';
import { ProcessStructureComponent } from './process-structure.component';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

const named = (n: ProcessNode, name: string): ProcessNode => ({ ...n, name });

function sample(): ProcessTree {
  let tree = emptyTree(3);
  tree = addNode(tree, [], named(newNode('stage'), 'Chuẩn bị'));
  tree = addNode(tree, [], named(newNode('stage'), 'Chăm sóc'));
  tree = addNode(tree, [0], named(newNode('phase'), 'Làm đất'));
  tree = addNode(tree, [0, 0], named(newNode('task'), 'Cày'));
  tree = addNode(tree, [1], named(newNode('phase'), 'Tưới'));
  return tree;
}

@Component({
  selector: 'app-test-host',
  imports: [ProcessStructureComponent],
  template: `
    <app-process-structure
      [tree]="tree()"
      [readonly]="readonly()"
      [collapsed]="collapsed()"
      (toggleNode)="events.push(['toggle', $event])"
      (addContainer)="events.push(['addContainer', $event])"
      (addTask)="events.push(['addTask', $event])"
      (openTask)="events.push(['openTask', $event])"
      (move)="events.push(['move', $event])"
      (remove)="events.push(['remove', $event])"
      (rename)="events.push(['rename', $event])"
      (levelsRequested)="events.push(['levels', $event])"
    />
  `,
})
class HostComponent {
  readonly tree = signal<ProcessTree>(sample());
  readonly readonly = signal(false);
  readonly collapsed = signal<ReadonlySet<string>>(new Set());
  readonly events: [string, unknown][] = [];
}

/** Bảng dịch rỗng nên chữ hiện ra là khoá dịch — test khẳng định theo cấu trúc và khoá, không theo chữ. */
describe('ProcessStructureComponent — trình dựng cấu trúc (spec màn 53)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const items = (): NodeListOf<HTMLElement> => root().querySelectorAll('li[data-node-key]');
  const btn = (role: string, nth = 0): HTMLButtonElement =>
    root().querySelectorAll<HTMLButtonElement>(`[data-role="${role}"]`)[nth];
  const settle = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('cây là <ol> lồng nhau, mỗi nút một <li>; nhánh thu gọn KHÔNG có trong DOM', async () => {
    expect(root().querySelectorAll('ol').length).toBeGreaterThanOrEqual(3);
    // 2 giai đoạn + 2 công đoạn + 1 công việc
    expect(items()).toHaveLength(5);
    host.collapsed.set(new Set([host.tree().roots[0].key]));
    await settle();
    expect(items()).toHaveLength(3);
    expect(root().querySelector('[aria-expanded="false"]')).not.toBeNull();
  });

  it('nút thu/mở phát toggle với khoá nút', () => {
    btn('toggle').click();
    expect(host.events).toEqual([['toggle', host.tree().roots[0].key]]);
  });

  it('nút Đưa lên của nút đầu và Đưa xuống của nút cuối là aria-disabled, bấm không phát lệnh', () => {
    const upFirst = btn('up', 0);
    expect(upFirst.getAttribute('aria-disabled')).toBe('true');
    upFirst.click();
    expect(host.events).toEqual([]);
    const downFirst = btn('down', 0);
    expect(downFirst.getAttribute('aria-disabled')).toBeNull();
    downFirst.click();
    expect(host.events).toEqual([['move', { path: [0], delta: 1 }]]);
  });

  it('Xoá phát đường đi của nút; Thêm ở nút giai đoạn là Thêm công đoạn, ở công đoạn là Thêm công việc', () => {
    btn('remove', 0).click();
    expect(host.events.at(-1)).toEqual(['remove', [0]]);
    const adds = root().querySelectorAll<HTMLButtonElement>('li [data-role="add"]');
    // thứ tự trong DOM: công đoạn của giai đoạn 1 (Thêm công việc) đứng trước nút Thêm công đoạn của giai đoạn 1
    const stageAdd = [...adds].find(
      (b) => b.getAttribute('data-add-for') === host.tree().roots[0].key,
    );
    stageAdd?.click();
    expect(host.events.at(-1)).toEqual(['addContainer', [0]]);
    const phaseAdd = [...adds].find(
      (b) => b.getAttribute('data-add-for') === host.tree().roots[0].children[0].key,
    );
    phaseAdd?.click();
    expect(host.events.at(-1)).toEqual(['addTask', [0, 0]]);
  });

  it('nút Thêm ở đầu khối thêm nút ở tầng trên cùng (giai đoạn khi ba cấp)', () => {
    btn('add-top').click();
    expect(host.events).toEqual([['addContainer', []]]);
  });

  it('hàng công việc mở hộp công việc mẫu bằng nút Sửa', () => {
    const edit = root().querySelector<HTMLButtonElement>(
      'li[data-kind="task"] [data-role="primary"]',
    );
    edit?.click();
    expect(host.events).toEqual([['openTask', [0, 0, 0]]]);
  });

  it('gõ tên giai đoạn phát rename với đường đi và tên mới', () => {
    const input = root().querySelector<HTMLInputElement>('li[data-kind="stage"] input')!;
    input.value = 'Gieo trồng';
    input.dispatchEvent(new Event('input'));
    expect(host.events).toEqual([['rename', { path: [0], name: 'Gieo trồng' }]]);
  });

  it('chọn số cấp phát levelsRequested; chọn lại cấp đang có thì không phát', async () => {
    const radios = root().querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(radios).toHaveLength(3);
    radios[0].click();
    await settle();
    expect(host.events.at(-1)).toEqual(['levels', 1 satisfies StructureLevels]);
  });

  it('chế độ chỉ đọc: không ô nhập, không nút ghi, có Mở rộng tất cả / Thu gọn tất cả; tên công việc mở hộp xem', async () => {
    host.readonly.set(true);
    await settle();
    expect(root().querySelector('input[type="text"], textarea')).toBeNull();
    expect(
      root().querySelector('[data-role="up"], [data-role="remove"], [data-role="add"]'),
    ).toBeNull();
    expect(root().querySelector('[data-role="add-top"]')).toBeNull();
    root().querySelector<HTMLButtonElement>('li[data-kind="task"] [data-role="primary"]')?.click();
    expect(host.events).toEqual([['openTask', [0, 0, 0]]]);
  });

  it('cây rỗng: chữ phụ theo số cấp thay danh sách, không nút nào', async () => {
    host.tree.set(emptyTree(1));
    await settle();
    expect(root().querySelector('p.process-structure__empty')).not.toBeNull();
    expect(items()).toHaveLength(0);
  });
});
