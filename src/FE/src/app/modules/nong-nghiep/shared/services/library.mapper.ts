import type { LibraryCopyResultDto, LibraryItemDto } from '../models/library.dto';
import type { LibraryCopyResult, LibraryItem, LibraryQuery } from '../models/library.model';

export function mapLibraryItem(dto: LibraryItemDto): LibraryItem {
  return {
    key: dto.key,
    code: dto.code,
    name: dto.name,
    fields: dto.fields,
    added: dto.added,
  };
}

export function mapLibraryCopyResult(dto: LibraryCopyResultDto): LibraryCopyResult {
  return {
    addedCount: dto.addedCount,
    items: dto.items.map((i) => ({ key: i.key, id: i.id })),
  };
}

/**
 * Truy vấn → tham số dây của card §1. `search` rỗng và bộ lọc rỗng không lên dây; `added` luôn gửi rõ `true`/`false`.
 * Tên tham số của bộ lọc riêng do card của tài nguyên khai, nên đi nguyên văn.
 */
export function toLibraryParams(query: LibraryQuery): Record<string, string> {
  const params: Record<string, string> = {
    added: String(query.added),
    page: String(query.page),
    pageSize: String(query.pageSize),
  };
  const search = query.search.trim();
  if (search !== '') params['search'] = search;
  for (const [ten, giaTri] of Object.entries(query.filters)) {
    if (giaTri !== '') params[ten] = giaTri;
  }
  return params;
}
