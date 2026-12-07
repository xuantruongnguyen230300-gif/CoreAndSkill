import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';

import type { PageQuery } from '../../../../core/http/paged.model';
import { ListSummaryStore } from './list-summary.store';

describe('ListSummaryStore — dải tổng của màn danh sách (spec màn 52, C2)', () => {
  let store: ListSummaryStore<{ n: number }>;
  let calls: PageQuery[];
  let subjects: Subject<{ n: number }>[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), ListSummaryStore],
    });
    store = TestBed.inject(ListSummaryStore) as ListSummaryStore<{ n: number }>;
    calls = [];
    subjects = [];
    store.connect((q) => {
      calls.push(q);
      const s = new Subject<{ n: number }>();
      subjects.push(s);
      return s;
    });
  });

  it('lần đầu `loading`, số về thì `ready`', () => {
    expect(store.state()).toBe('loading');
    store.load({ searchText: 'a', filters: { from: '2027-01-01' } });
    expect(store.state()).toBe('loading');
    subjects[0].next({ n: 5 });
    expect(store.state()).toBe('ready');
    expect(store.value()).toEqual({ n: 5 });
  });

  it('đổi từ khoá hay bộ lọc thì tải lại và GIỮ số cũ tới khi số mới về; đổi trang không tải lại', () => {
    store.load({ searchText: 'a', filters: {} });
    subjects[0].next({ n: 5 });

    store.load({ searchText: 'a', filters: {} });
    expect(calls).toHaveLength(1);

    store.load({ searchText: 'b', filters: {} });
    expect(calls).toHaveLength(2);
    expect(store.state()).toBe('ready');
    expect(store.value()).toEqual({ n: 5 });
    subjects[1].next({ n: 2 });
    expect(store.value()).toEqual({ n: 2 });
  });

  it('lượt tải cũ bị bỏ khi lượt mới đã đi', () => {
    store.load({ searchText: 'a', filters: {} });
    store.load({ searchText: 'b', filters: {} });
    subjects[0].next({ n: 1 });
    expect(store.value()).toBeNull();
    subjects[1].next({ n: 9 });
    expect(store.value()).toEqual({ n: 9 });
  });

  it('hỏng thì `error`; thử lại (reload) đọc lại cùng truy vấn', () => {
    store.connect(() => throwError(() => new Error('x')));
    store.load({ searchText: undefined, filters: {} });
    expect(store.state()).toBe('error');
    store.connect(() => {
      const s = new Subject<{ n: number }>();
      subjects.push(s);
      return s;
    });
    store.reload();
    subjects[subjects.length - 1].next({ n: 3 });
    expect(store.state()).toBe('ready');
    expect(store.value()).toEqual({ n: 3 });
  });
});
