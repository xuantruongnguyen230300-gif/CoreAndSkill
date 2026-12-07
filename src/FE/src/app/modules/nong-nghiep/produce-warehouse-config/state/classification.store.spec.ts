import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { type Observable, of, throwError } from 'rxjs';

import { AuthService } from '../../../../core/auth/auth.service';
import { ApiFailure, ApiFailureError } from '../../../../core/http/api-result.model';
import { DialogService } from '../../../../shared/components/dialog-host/dialog.service';
import type { ClassificationNode } from '../models/classification.model';
import { ClassificationService } from '../services/classification.service';
import { ClassificationStore } from './classification.store';

const node = (
  id: string,
  name: string,
  parentId: string | null,
  sortOrder: number,
): ClassificationNode => ({
  id,
  parentId,
  parentName: null,
  level: parentId === null ? 1 : 2,
  name,
  isActive: true,
  sortOrder,
  isLeaf: true,
  inUse: false,
  version: `v-${id}`,
});

function apiError(code: string, fieldErrors: ApiFailure['error']['fieldErrors'] = null): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: { code, type: 'BusinessRule', message: code, messageParams: { Name: 'Loại 1' }, fieldErrors },
    traceId: 't',
  };
  return new ApiFailureError(body, 422);
}

describe('ClassificationStore — cây Phân loại sản phẩm của tab (spec màn 70)', () => {
  let calls: string[];
  let tree: ClassificationNode[];
  let failOn: ((call: string) => Error | null) | null;
  let store: ClassificationStore;

  const step = <T>(call: string, value: T): Observable<T> => {
    calls.push(call);
    const err = failOn?.(call) ?? null;
    return err === null ? of(value) : throwError(() => err);
  };

  beforeEach(() => {
    calls = [];
    failOn = null;
    tree = [node('r1', 'Loại 1', null, 10), node('a', 'Hạng A', 'r1', 10)];
    const fake = {
      list: () => of([...tree]),
      create: (p: { name: string }) => step(`create:${p.name}`, { id: `id-${p.name}` }),
      update: (id: string, p: { sortOrder?: number }) =>
        step(`update:${id}${p.sortOrder === undefined ? '' : `@${p.sortOrder}`}`, undefined),
      delete: (id: string) => step(`delete:${id}`, undefined),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ClassificationStore,
        { provide: ClassificationService, useValue: fake },
        { provide: AuthService, useValue: { coQuyen: () => true } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
        { provide: DialogService, useValue: { notify: () => of('close') } },
      ],
    });
    store = TestBed.inject(ClassificationStore);
    store.load();
  });

  it('load dựng bản nháp hai cấp, chưa đổi gì thì không dirty', () => {
    expect(store.roots().map((r) => r.name)).toEqual(['Loại 1']);
    expect(store.roots()[0].children.map((c) => c.name)).toEqual(['Hạng A']);
    expect(store.count()).toBe(2);
    expect(store.dirty()).toBe(false);
  });

  it('thêm gốc, thêm con, đổi tên, đổi chỗ, xoá làm dirty; revert đưa về cây đã lưu', () => {
    store.addRoot();
    expect(store.roots()).toHaveLength(2);
    const key = store.roots()[1].key;
    store.addChild(key);
    expect(store.roots()[1].children).toHaveLength(1);
    expect(store.dirty()).toBe(true);
    expect(store.canMove(key, 'up')).toBe(true);
    expect(store.canMove(key, 'down')).toBe(false);
    store.revert();
    expect(store.count()).toBe(2);
    expect(store.dirty()).toBe(false);
  });

  it('validate: tên trống hay trùng cùng cấp thì không hợp lệ và lỗi hiện dưới nút', () => {
    store.addRoot();
    const key = store.roots()[1].key;
    expect(store.validate()).toBe(false);
    expect(store.errorOf(key)).toBe('nongNghiep.produceWarehouseConfig.classification.error.nameRequired');
    store.rename(key, 'loại 1');
    expect(store.validate()).toBe(false);
    expect(store.errorOf(key)).toBe('nongNghiep.produceWarehouseConfig.classification.error.nameDuplicate');
    store.rename(key, 'Loại 2');
    expect(store.validate()).toBe(true);
    expect(store.errorOf(key)).toBeNull();
  });

  it('apply chạy lệnh từng nút theo thứ tự: xoá, tạo (gốc trước con), sửa; rồi đổi thứ tự khi cây tải lại', async () => {
    store.remove('a');
    store.rename('r1', 'Loại một');
    store.addRoot();
    const nk = store.roots()[1].key;
    store.rename(nk, 'Loại 2');
    store.addChild(nk);
    store.rename(store.roots()[1].children[0].key, 'Hạng X');
    store.move(nk, 'up');
    // Sau khi tạo, máy chủ trả cả hai nút mới đứng cuối cấp (sortOrder 20, 30) nên cần đổi thứ tự.
    const created = [node('id-Loại 2', 'Loại 2', null, 20), node('id-Hạng X', 'Hạng X', 'id-Loại 2', 10)];
    const fake = TestBed.inject(ClassificationService) as unknown as { list: () => Observable<unknown> };
    fake.list = () => of([node('r1', 'Loại một', null, 10), ...created]);
    const result = await store.apply();
    expect(result).toEqual({ ok: true, applied: expect.any(Number) });
    expect(calls.slice(0, 4)).toEqual([
      'delete:a',
      'create:Loại 2',
      'create:Hạng X',
      'update:r1',
    ]);
    expect(calls).toContain('update:r1@20');
    expect(calls).toContain('update:id-Loại 2@10');
  });

  it('apply: lỗi tên trùng từ máy chủ khi chưa lưu được gì thì giữ bản nháp và gắn lỗi vào nút', async () => {
    store.addRoot();
    const key = store.roots()[1].key;
    store.rename(key, 'Loại 2');
    failOn = (c) =>
      c === 'create:Loại 2'
        ? apiError('CORE.VALIDATION.FAILED', {
            Name: [{ code: 'NONGNGHIEP.PRODUCT_CLASSIFICATION.NAME_DUPLICATE', messageParams: { Name: 'Loại 2' } }],
          })
        : null;
    const result = await store.apply();
    expect(result).toEqual({ ok: false, applied: 0, message: null });
    expect(store.roots()).toHaveLength(2);
    expect(store.errorOf(key)).not.toBeNull();
  });

  it('apply: hỏng giữa chừng (đã lưu ít nhất một lệnh) thì tải lại cây từ máy chủ và báo số lệnh đã lưu', async () => {
    store.rename('r1', 'Loại một');
    store.addRoot();
    store.rename(store.roots()[1].key, 'Loại 2');
    failOn = (c) => (c === 'update:r1' ? apiError('NONGNGHIEP.PRODUCT_CLASSIFICATION.NOT_FOUND') : null);
    const result = await store.apply();
    expect(result.ok).toBe(false);
    expect(result.applied).toBe(1);
    expect(calls).toEqual(['create:Loại 2', 'update:r1']);
  });
});
