import { firstValueFrom } from 'rxjs';

import { kepCoTrang } from '../../../core/list/list-paging';
import type { ListViewsService } from '../../../core/list/list-views.service';
import type { CoreSortDirection } from '../table/public-api';
import type { ListFilters } from './list-view-targets';
import type {
  CoreSavedView,
  CoreViewData,
  CoreViewState,
  CoreViewStore,
} from '../view-manager/public-api';

const laDoiTuong = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

const laChuoiKhong = (x: unknown): x is string => typeof x === 'string' && x !== '';

const DIEU_KIEN_SAP_XEP: readonly CoreSortDirection[] = ['asc', 'desc', ''];

/** Danh sách chuỗi — phần tử không phải chuỗi bị bỏ. Không phải mảng thì `undefined`. */
function dsChuoi(x: unknown): string[] | undefined {
  return Array.isArray(x) ? x.filter((p): p is string => typeof p === 'string') : undefined;
}

/**
 * Một `state` đọc từ tài liệu: giữ phần hợp lệ, thay phần sai dạng bằng giá trị "không có" của nó. Chế độ
 * xem lưu bởi một bản FE khác không được làm `applyQuery` ném lỗi hay ghi giá trị lạ lên URL. `pageSize` là một
 * phần của chế độ xem (ADR-0145 quyết định 5): số nguyên dương thì kẹp về {20, 50, 100} — cỡ lạ như 25 hay 200 về
 * 20, không lỗi —; vắng hay sai dạng (không phải số nguyên dương) thì bỏ, chế độ xem đó giữ cỡ trang đang dùng.
 */
function docTrangThai(raw: Record<string, unknown>): CoreViewState<ListFilters> {
  const filters: Record<string, string> = {};
  if (laDoiTuong(raw['filters'])) {
    for (const [khoa, giaTri] of Object.entries(raw['filters'])) {
      if (typeof giaTri === 'string') filters[khoa] = giaTri;
    }
  }
  const sort = laDoiTuong(raw['sort']) ? raw['sort'] : {};
  const huong = DIEU_KIEN_SAP_XEP.find((h) => h === sort['direction']);
  const coSapXep = typeof sort['active'] === 'string' && sort['active'] !== '' && !!huong;
  const cot = laDoiTuong(raw['columns']) ? raw['columns'] : null;
  const order = cot ? dsChuoi(cot['order']) : undefined;
  const hidden = cot ? dsChuoi(cot['hidden']) : undefined;
  return {
    query: typeof raw['query'] === 'string' ? raw['query'] : '',
    filters,
    sort: coSapXep
      ? { active: sort['active'] as string, direction: huong as CoreSortDirection }
      : { active: '', direction: '' },
    ...(order && hidden ? { columns: { order, hidden } } : {}),
    ...(Number.isInteger(raw['pageSize']) && (raw['pageSize'] as number) > 0
      ? { pageSize: kepCoTrang(raw['pageSize']) }
      : {}),
  };
}

/**
 * Tài liệu của chế độ xem đọc từ `ListViewsService`: hình dạng lạ (không phải đối tượng, `views` không phải
 * mảng) thì `null` — coi như chưa lưu (ADR-0134, *Hệ quả tiêu cực*); bỏ từng chế độ xem thiếu `id`, `name`
 * hay `state`.
 */
function docChuyenThanhData(doc: unknown): CoreViewData<ListFilters> | null {
  if (!laDoiTuong(doc) || !Array.isArray(doc['views'])) return null;
  const views: CoreSavedView<ListFilters>[] = [];
  for (const v of doc['views'] as unknown[]) {
    if (
      laDoiTuong(v) &&
      laChuoiKhong(v['id']) &&
      laChuoiKhong(v['name']) &&
      laDoiTuong(v['state'])
    ) {
      views.push({ id: v['id'], name: v['name'], state: docTrangThai(v['state']) });
    }
  }
  const macDinh = doc['defaultId'];
  return { views, defaultId: typeof macDinh === 'string' ? macDinh : null };
}

/**
 * Design/Components/ViewManager.md, mục *Nối với `ListStateStore`*. Bọc `ListViewsService` (hai endpoint của
 * contracts/list-views.md) thành `CoreViewStore`. Không inject gì (F11): màn lấy `ListViewsService` từ DI rồi
 * truyền vào, và đặt `listKey` theo quy ước `<khu>.<danh sách>`. `save` gửi `{ views, defaultId }` nguyên
 * văn; endpoint không nhận `version` nên không gửi.
 */
export function listViewStore(
  api: Pick<ListViewsService, 'load' | 'save'>,
  listKey: string,
): CoreViewStore<ListFilters> {
  return {
    load: async () =>
      docChuyenThanhData(await firstValueFrom(api.load(listKey), { defaultValue: null })),
    save: async (data) => {
      await firstValueFrom(api.save(listKey, { views: data.views, defaultId: data.defaultId }), {
        defaultValue: undefined,
      });
    },
  };
}
