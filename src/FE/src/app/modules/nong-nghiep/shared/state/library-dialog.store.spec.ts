import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mock, Mocked } from 'vitest';

import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import type { PagedList } from '../../../../core/http/paged.model';
import { LIBRARY_ERROR } from '../models/catalog.model';
import type { LibraryCopyResult, LibraryItem } from '../models/library.model';
import { LibraryService } from '../services/library.service';
import { LibraryDialogStore } from './library-dialog.store';

class LoaderRong extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({});
  }
}

function item(key: string, added = false): LibraryItem {
  return { key, code: key.toUpperCase(), name: `Tên ${key}`, fields: {}, added };
}

function trang(items: readonly LibraryItem[]): PagedList<LibraryItem> {
  return { items, page: 1, pageSize: 200, totalCount: items.length };
}

function apiError(code: string, status = 422): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'BusinessRule',
      message: `msg:${code}`,
      messageParams: { Codes: 'LUA, NGO' },
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body, status);
}

const KET_QUA: LibraryCopyResult = { addedCount: 2, items: [] };

describe('LibraryDialogStore — hộp Thêm từ hệ thống (K10), viết một lần theo khoá tài nguyên', () => {
  let service: Mocked<Pick<LibraryService, 'list' | 'copy'>>;
  let store: LibraryDialogStore;
  let hooks: { added: Mock<(result: LibraryCopyResult) => void> };

  beforeEach(() => {
    service = { list: vi.fn().mockReturnValue(of(trang([item('a'), item('b')]))), copy: vi.fn() };
    hooks = { added: vi.fn<(result: LibraryCopyResult) => void>() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        LibraryDialogStore,
        { provide: LibraryService, useValue: service },
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(LoaderRong),
        }),
      ],
    });
    store = TestBed.inject(LibraryDialogStore);
  });

  const lanGoiCuoi = (): { resource: string; query: Record<string, unknown> } => {
    const calls = service.list.mock.calls;
    const [resource, query] = calls[calls.length - 1];
    return { resource, query: query as unknown as Record<string, unknown> };
  };

  it('mở hộp: chế độ chưa thêm, trang 1 cỡ 200, không tìm, không lọc, không chọn; hiện bản mẫu của đúng tài nguyên', () => {
    store.openFor('crop-species', hooks);

    expect(store.open()).toBe(true);
    expect(store.mode()).toBe('pending');
    expect(store.items().map((i) => i.key)).toStrictEqual(['a', 'b']);
    expect(store.selected()).toStrictEqual([]);
    expect(lanGoiCuoi().resource).toBe('crop-species');
    expect(lanGoiCuoi().query).toMatchObject({ added: false, page: 1, pageSize: 200, search: '' });
    expect(store.canSubmit()).toBe(false);
  });

  it('chọn khoá thì [Thêm] dùng được; lựa chọn giữ qua lần tìm và lần lọc', () => {
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    expect(store.canSubmit()).toBe(true);

    store.setSearch('ng');
    store.setFilter('cropGroupId', 'g1');
    expect(lanGoiCuoi().query).toMatchObject({
      search: 'ng',
      filters: { cropGroupId: 'g1' },
    });
    expect(store.selected()).toStrictEqual(['a']);

    store.setFilter('cropGroupId', null);
    expect(lanGoiCuoi().query['filters']).toStrictEqual({});
  });

  it('ô tìm bị cắt ở trần 100 ký tự của card', () => {
    store.openFor('crop-groups', hooks);
    store.setSearch('x'.repeat(150));
    expect(store.search()).toHaveLength(100);
  });

  it('sang chế độ đã thêm: gọi added=true, bỏ chọn, không chọn được và [Thêm] luôn vô hiệu', () => {
    store.openFor('crop-groups', hooks);
    store.setSelected(['a']);
    store.setMode('added');

    expect(lanGoiCuoi().query).toMatchObject({ added: true });
    expect(store.selected()).toStrictEqual([]);
    store.setSelected(['a']);
    expect(store.selected()).toStrictEqual([]);
    expect(store.canSubmit()).toBe(false);
  });

  it('hết bản để thêm (CH-TB-17): trang rỗng khi không tìm, không lọc; có tìm thì không phải ca đó', () => {
    service.list.mockReturnValue(of(trang([])));
    store.openFor('crop-groups', hooks);
    expect(store.nothingToAdd()).toBe(true);

    store.setSearch('zzz');
    expect(store.nothingToAdd()).toBe(false);
  });

  it('tải hỏng: loadFailed bật, danh sách rỗng; reload() thành công thì tắt', () => {
    service.list.mockReturnValueOnce(throwError(() => new Error('x')));
    store.openFor('crop-groups', hooks);
    expect(store.loadFailed()).toBe(true);
    expect(store.nothingToAdd()).toBe(false);

    store.reload();
    expect(store.loadFailed()).toBe(false);
    expect(store.items()).toHaveLength(2);
  });

  it('lần tải cũ bị huỷ khi đã có lần mới: kết quả đến trễ của lần cũ không ghi đè', () => {
    const cu = new Subject<PagedList<LibraryItem>>();
    service.list.mockReturnValueOnce(cu);
    store.openFor('crop-groups', hooks);
    service.list.mockReturnValueOnce(of(trang([item('moi')])));
    store.setSearch('m');

    cu.next(trang([item('cu')]));
    expect(store.items().map((i) => i.key)).toStrictEqual(['moi']);
  });

  it('[Thêm] thành công: gửi các khoá đã chọn, đóng hộp, báo trang kèm kết quả', () => {
    service.copy.mockReturnValue(of(KET_QUA));
    store.openFor('crop-species', hooks);
    store.setSelected(['a', 'b']);
    store.submit();

    expect(service.copy).toHaveBeenCalledWith('crop-species', ['a', 'b']);
    expect(store.open()).toBe(false);
    expect(hooks.added).toHaveBeenCalledWith(KET_QUA);
  });

  it('đang gửi thì hộp không đóng được và không gửi lần hai', () => {
    const cho = new Subject<LibraryCopyResult>();
    service.copy.mockReturnValue(cho);
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    store.submit();
    store.submit();
    store.close();

    expect(service.copy).toHaveBeenCalledTimes(1);
    expect(store.copying()).toBe(true);
    expect(store.open()).toBe(true);

    cho.next(KET_QUA);
    expect(store.open()).toBe(false);
  });

  it('mã trùng (CODE_TAKEN): hộp ở lại, Alert mang câu của mã, lựa chọn giữ nguyên để người dùng sửa', () => {
    service.copy.mockReturnValue(throwError(() => apiError(LIBRARY_ERROR.codeTaken)));
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    store.submit();

    expect(store.open()).toBe(true);
    expect(store.copying()).toBe(false);
    expect(store.copyError()).toBe(`msg:${LIBRARY_ERROR.codeTaken}`);
    expect(store.selected()).toStrictEqual(['a']);
    expect(hooks.added).not.toHaveBeenCalled();
  });

  it('thêm trùng đồng thời (ALREADY_ADDED, 409): tải lại danh sách và bỏ chọn', () => {
    service.copy.mockReturnValue(throwError(() => apiError(LIBRARY_ERROR.alreadyAdded, 409)));
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    service.list.mockClear();
    store.submit();

    expect(service.list).toHaveBeenCalledTimes(1);
    expect(store.selected()).toStrictEqual([]);
    expect(store.copyError()).not.toBeNull();
  });

  it('lỗi không phải API (hết hạn chờ): Alert mang câu dự phòng, hộp ở lại', () => {
    service.copy.mockReturnValue(throwError(() => new Error('timeout')));
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    store.submit();

    expect(store.open()).toBe(true);
    expect(store.copyError()).toContain('CORE.CLIENT');
  });

  it('mở lại hộp cho tài nguyên khác: trạng thái về đầu, lỗi cũ biến mất', () => {
    service.copy.mockReturnValue(throwError(() => apiError(LIBRARY_ERROR.codeTaken)));
    store.openFor('crop-species', hooks);
    store.setSelected(['a']);
    store.submit();
    store.close();

    store.openFor('pesticides', hooks);
    expect(store.copyError()).toBeNull();
    expect(store.selected()).toStrictEqual([]);
    expect(lanGoiCuoi().resource).toBe('pesticides');
  });
});
