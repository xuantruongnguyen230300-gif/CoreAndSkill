import { Injector, type Signal, afterNextRender, effect, inject } from '@angular/core';
import { Router } from '@angular/router';

import type { ListGridState } from '../../../../../core/list/list-paging';
import { focusVungCuonLuoi } from '../../../../../shared/components/list-view/list-view-focus';

/**
 * Đích focus khi trang form của danh mục (`formMode: 'page'`) về lại danh sách (spec màn 74, mục *Trang thêm / sửa câu hỏi*):
 * `row` — dòng vừa lưu; `add` — nút Thêm của thanh công cụ (Huỷ trang Thêm); `edit` — nút Sửa của dòng (Huỷ trang Sửa).
 */
export type CatalogReturnFocus =
  | { readonly kind: 'row'; readonly id: string }
  | { readonly kind: 'edit'; readonly id: string }
  | { readonly kind: 'add' };

const STATE_KEY = 'catalogReturnFocus';

/** `state` của lần điều hướng về danh sách mang đích focus. */
export function catalogReturnFocusState(focus: CatalogReturnFocus): Record<string, unknown> {
  return { [STATE_KEY]: focus };
}

/** Thuộc tính trên nút của cột hành động (`catalog-list.page.html`): `id` bản ghi và tên nút (`view`, `edit`). */
const ROW_ID_ATTR = 'data-row-id';
const ROW_ACTION_ATTR = 'data-row-action';

/**
 * Gọi trong injection context của trang danh sách. Đọc đích focus từ `state` của lần điều hướng ĐANG chạy (không đọc
 * `history.state`: tải lại trang không được focus lại dòng cũ); có đích thì chờ lượt tải đầu xong rồi focus — dòng hay nút không còn
 * trên trang đang xem thì focus vùng cuộn của lưới. Trả đích đã đọc (`null` khi không có) để trang bỏ focus mặc định lúc mở.
 */
export function catalogReturnFocus(
  host: HTMLElement,
  gridState: Signal<ListGridState>,
): CatalogReturnFocus | null {
  const injector = inject(Injector);
  const focus = parse(inject(Router).getCurrentNavigation()?.extras.state?.[STATE_KEY]);
  if (focus === null) return null;
  let seenLoading = false;
  const ref = effect(
    () => {
      const state = gridState();
      if (state === 'loading' || state === 'loading-first') {
        seenLoading = true;
        return;
      }
      if (!seenLoading) return;
      ref.destroy();
      afterNextRender(() => applyFocus(host, focus), { injector });
    },
    { injector },
  );
  return focus;
}

function applyFocus(host: HTMLElement, focus: CatalogReturnFocus): void {
  const selector =
    focus.kind === 'add'
      ? 'core-data-grid button[data-action="add"]'
      : `[${ROW_ID_ATTR}="${CSS.escape(focus.id)}"][${ROW_ACTION_ATTR}="${focus.kind === 'edit' ? 'edit' : 'view'}"]`;
  const target = host.querySelector<HTMLElement>(selector);
  if (target) target.focus();
  else focusVungCuonLuoi(host);
}

function parse(raw: unknown): CatalogReturnFocus | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const { kind, id } = raw as { kind?: unknown; id?: unknown };
  if (kind === 'add') return { kind };
  if ((kind === 'row' || kind === 'edit') && typeof id === 'string' && id !== '') {
    return { kind, id };
  }
  return null;
}
