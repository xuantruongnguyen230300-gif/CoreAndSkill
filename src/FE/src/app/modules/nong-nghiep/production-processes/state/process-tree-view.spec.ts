import type { ProcessNode, ProcessTree } from '../models/production-process.model';
import { addNode, emptyTree, newNode } from './process-tree';
import { buildIssueLinks, buildNodeViews } from './process-tree-view';

const t = (key: string, params?: object): string =>
  params ? `${key}|${JSON.stringify(params)}` : key;
const LIMITS = { stage: true, phase: true, task: true };

const named = (n: ProcessNode, name: string): ProcessNode => ({ ...n, name });

function sample(): ProcessTree {
  let tree = emptyTree(3);
  tree = addNode(tree, [], named(newNode('stage'), 'Chuẩn bị'));
  tree = addNode(tree, [], named(newNode('stage'), 'Chăm sóc'));
  tree = addNode(tree, [0], named(newNode('phase'), 'Làm đất'));
  tree = addNode(tree, [0, 0], {
    ...named(newNode('task'), 'Cày'),
    task: {
      instruction: '',
      isRequired: true,
      needsTechnicalCheck: false,
      needsApproval: true,
      isRecurring: false,
      startDay: 1,
      endDay: null,
      laborCostType: '',
      laborNorm: null,
      materials: [],
    },
  });
  return tree;
}

describe('buildNodeViews — cây đã chuẩn bị để vẽ (ngân sách DOM)', () => {
  it('nút thu gọn KHÔNG có nhánh con; nút mở có đủ, số thứ tự đúng', () => {
    const tree = sample();
    const views = buildNodeViews({
      tree,
      collapsed: new Set([tree.roots[1].key]),
      issues: [],
      limits: LIMITS,
      t,
    });
    expect(views.map((v) => v.number)).toEqual(['1', '2']);
    expect(views[0].expanded).toBe(true);
    expect(views[0].children.map((c) => c.number)).toEqual(['1.1']);
    expect(views[0].children[0].children.map((c) => c.number)).toEqual(['1.1.1']);

    const closed = buildNodeViews({
      tree,
      collapsed: new Set([tree.roots[0].key]),
      issues: [],
      limits: LIMITS,
      t,
    });
    expect(closed[0].expanded).toBe(false);
    expect(closed[0].children).toEqual([]);
    // số công việc của nhánh thu gọn vẫn đúng
    expect(closed[0].taskCount).toBe(1);
  });

  it('hàng công việc mang nhãn từng cờ đang bật, chữ ngày với đầu thiếu là "—"', () => {
    const task = buildNodeViews({
      tree: sample(),
      collapsed: new Set(),
      issues: [],
      limits: LIMITS,
      t,
    })[0].children[0].children[0];
    expect(task.flags).toEqual([
      'nongNghiep.productionProcesses.task.field.required',
      'nongNghiep.productionProcesses.task.field.needApproval',
    ]);
    expect(task.dayText).toContain('"from":"1"');
    expect(task.dayText).toContain('"to":"—"');
    expect(task.addKind).toBeNull();
  });

  it('nút Thêm của nút bị khoá khi loại nút con đã đủ giới hạn', () => {
    const views = buildNodeViews({
      tree: sample(),
      collapsed: new Set(),
      issues: [],
      limits: { stage: true, phase: false, task: true },
      t,
    });
    expect(views[0].addKind).toBe('phase');
    expect(views[0].addDisabled).toBe(true);
    expect(views[0].children[0].addKind).toBe('task');
    expect(views[0].children[0].addDisabled).toBe(false);
  });

  it('chỗ lỗi gắn vào đúng nút theo đường đi: thiếu tên ở ô tên, nhánh trống thành dòng riêng', () => {
    const views = buildNodeViews({
      tree: sample(),
      collapsed: new Set(),
      issues: [
        { path: [1], field: 'name', code: 'NODE_NAME_REQUIRED' },
        { path: [1], field: 'branch', code: 'EMPTY_BRANCH' },
        { path: [0, 0, 0], field: 'days', code: 'TASK_DAYS_REQUIRED' },
      ],
      limits: LIMITS,
      t,
    });
    expect(views[0].nameError).toBeNull();
    expect(views[1].nameError).toContain('errNodeName');
    expect(views[1].issues).toHaveLength(1);
    expect(views[0].children[0].children[0].issues[0]).toContain('errTaskDays');
  });
});

describe('buildIssueLinks — danh sách ở Alert đầu khối', () => {
  it('mỗi chỗ lỗi một dòng, nêu khoá nút để focus; lỗi cả cây không có nút', () => {
    const tree = sample();
    const links = buildIssueLinks(
      tree,
      [
        { path: [], field: 'tree', code: 'NO_TASKS' },
        { path: [1], field: 'branch', code: 'EMPTY_BRANCH' },
      ],
      t,
    );
    expect(links[0].nodeKey).toBeNull();
    expect(links[1].nodeKey).toBe(tree.roots[1].key);
    expect(links[1].field).toBe('branch');
  });
});
