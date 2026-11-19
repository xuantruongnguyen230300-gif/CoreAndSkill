import { type Observable, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { listViewStore } from './list-view-store';

type Doc = unknown;

/** `ListViewsService` giả: `load` trả `document` đã cho, `save` ghi lại lời gọi. */
function dungApi(document: Doc | Error) {
  const load: Mock<(khoa: string) => Observable<unknown>> = vi.fn(() =>
    document instanceof Error ? throwError(() => document) : of(document),
  );
  const save: Mock<(khoa: string, doc: unknown) => Observable<void>> = vi.fn(() => of(undefined));
  return { api: { load, save }, load, save };
}

const cheDoXem = (hon: Record<string, unknown> = {}) => ({
  id: 'v-01',
  name: 'Tài khoản đã khoá',
  state: {
    query: 'ke',
    filters: { status: 'locked' },
    sort: { active: 'userName', direction: 'asc' },
    columns: { order: ['userName', 'email'], hidden: ['email'] },
    pageSize: 20,
  },
  ...hon,
});

describe('listViewStore (ViewManager.md — Nối với ListStateStore)', () => {
  it('load đọc đúng khoá danh sách và trả chế độ xem + mặc định, kể cả pageSize (cỡ trang là phần của chế độ xem)', async () => {
    const { api, load } = dungApi({ views: [cheDoXem()], defaultId: 'v-01' });
    const data = await listViewStore(api, 'core.users').load();
    expect(load).toHaveBeenCalledWith('core.users');
    expect(data).toEqual({
      views: [
        {
          id: 'v-01',
          name: 'Tài khoản đã khoá',
          state: {
            query: 'ke',
            filters: { status: 'locked' },
            sort: { active: 'userName', direction: 'asc' },
            columns: { order: ['userName', 'email'], hidden: ['email'] },
            pageSize: 20,
          },
        },
      ],
      defaultId: 'v-01',
    });
  });

  it.each([
    [50, 50],
    [100, 100],
    [25, 20],
    [200, 20],
  ])('pageSize %i trong tài liệu → %i: cỡ lạ kẹp về 20, không lỗi', async (vao, ra) => {
    const { api } = dungApi({
      views: [cheDoXem({ state: { query: '', filters: {}, sort: {}, pageSize: vao } })],
    });
    const data = await listViewStore(api, 'core.users').load();
    expect(data?.views[0].state.pageSize).toBe(ra);
  });

  it.each([
    ['null (chưa lưu gì)', null],
    ['chuỗi', 'xin chào'],
    ['số', 42],
    ['mảng', []],
    ['đối tượng không có views', { defaultId: 'a' }],
    ['views không phải mảng', { views: { 0: cheDoXem() } }],
  ])('tài liệu lạ — %s — đọc thành null (coi như chưa lưu)', async (_ten, doc) => {
    const { api } = dungApi(doc);
    expect(await listViewStore(api, 'core.users').load()).toBeNull();
  });

  it('bỏ từng chế độ xem thiếu id, name hay state; giữ phần còn lại', async () => {
    const { api } = dungApi({
      views: [
        cheDoXem({ id: undefined }),
        cheDoXem({ id: '' }),
        cheDoXem({ name: 42 }),
        cheDoXem({ state: undefined }),
        cheDoXem({ state: 'khong' }),
        null,
        'rac',
        cheDoXem({ id: 'giu' }),
      ],
      defaultId: 'giu',
    });
    const data = await listViewStore(api, 'core.users').load();
    expect(data?.views.map((v) => v.id)).toEqual(['giu']);
  });

  it('state sai dạng được đưa về giá trị "không có": không ném lỗi, không để giá trị lạ lên URL', async () => {
    const { api } = dungApi({
      views: [
        {
          id: 'a',
          name: 'A',
          state: {
            query: 5,
            filters: { status: 'ok', roleId: 3, nhom: ['x'] },
            sort: { active: 'ten', direction: 'xoay' },
            columns: { order: 'sai', hidden: [] },
            pageSize: 0,
          },
        },
        { id: 'b', name: 'B', state: {} },
        {
          id: 'c',
          name: 'C',
          state: {
            query: '',
            filters: [],
            sort: { active: 'ten', direction: 'desc' },
            columns: { order: ['x', 7, 'y'], hidden: ['y', null] },
            pageSize: 2.5,
          },
        },
      ],
    });
    const data = await listViewStore(api, 'core.users').load();
    expect(data?.views.map((v) => v.state)).toEqual([
      { query: '', filters: { status: 'ok' }, sort: { active: '', direction: '' } },
      { query: '', filters: {}, sort: { active: '', direction: '' } },
      {
        query: '',
        filters: {},
        sort: { active: 'ten', direction: 'desc' },
        columns: { order: ['x', 'y'], hidden: ['y'] },
      },
    ]);
    expect(data?.defaultId).toBeNull();
  });

  it('defaultId không phải chuỗi thì null', async () => {
    const { api } = dungApi({ views: [], defaultId: 7 });
    expect((await listViewStore(api, 'core.users').load())?.defaultId).toBeNull();
  });

  it('load lỗi thì từ chối — ViewSet.ready lo phần "luôn resolve"', async () => {
    const { api } = dungApi(new Error('mạng'));
    await expect(listViewStore(api, 'core.users').load()).rejects.toThrow('mạng');
  });

  it('save gửi { views, defaultId } nguyên văn, không gửi version; lỗi thì từ chối', async () => {
    const { api, save } = dungApi(null);
    const store = listViewStore(api, 'core.users');
    const views = [
      {
        id: 'a',
        name: 'A',
        state: { query: '', filters: {}, sort: { active: '', direction: '' as const } },
      },
    ];
    // Biến trung gian: dữ liệu cũ có thể mang `version` (kiểu CoreViewData của mã sinh không khai) — store không gửi nó.
    const duLieu = { views, defaultId: 'a', version: 3 };
    await store.save(duLieu);
    expect(save).toHaveBeenCalledWith('core.users', { views, defaultId: 'a' });

    save.mockReturnValueOnce(throwError(() => new Error('422')));
    await expect(store.save({ views, defaultId: null })).rejects.toThrow('422');
  });
});
