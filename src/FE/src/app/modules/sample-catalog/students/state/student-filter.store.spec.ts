import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { ListStateStore } from '../../../../core/list/list-state.store';
import { StudentFilterStore } from './student-filter.store';

describe('StudentFilterStore — bộ lọc nối vào ListStateStore (fe-architecture.md §2.8 luật 12; BR-17)', () => {
  let filter: StudentFilterStore;
  let router: Router;

  /** Chờ lần ghi URL gộp (microtask) và điều hướng của store xong. */
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r));
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService(),
        ListStateStore,
        StudentFilterStore,
      ],
    });
    router = TestBed.inject(Router);
    filter = TestBed.inject(StudentFilterStore);
    await router.navigateByUrl('/');
  });

  it('đọc URL: giá trị nhiều lựa chọn nối bằng dấu phẩy; giá trị ngoài tập hợp lệ bị bỏ (§2.8 luật 2)', async () => {
    await router.navigateByUrl('/?className=6A1,9Z9&grade=9,13&status=onHold,khac&gender=x');
    expect(filter.filters.applied()).toEqual({
      className: ['6A1'],
      grade: ['9'],
      status: ['onHold'],
      gender: '',
    });
    expect(filter.activeCount()).toBe(3);
  });

  it('Áp dụng: một lần ghi URL, tiêu chí rỗng không lên URL (§2.8 luật 11)', async () => {
    filter.open();
    filter.filters.set('className', ['6A1', '6A2']);
    filter.toggle('grade', '6', true);
    filter.toggle('status', 'left', true);
    filter.toggle('status', 'onHold', true);
    filter.toggle('status', 'left', false);
    filter.filters.set('gender', 'female');
    filter.filters.apply();
    await settle();
    const params = router.parseUrl(router.url).queryParams;
    expect(params).toEqual({
      className: '6A1,6A2',
      grade: '6',
      status: 'onHold',
      gender: 'female',
    });
  });

  it('chip: từ khoá và mỗi tiêu chí một chip; gỡ một chip chỉ gỡ tiêu chí đó (AC-03.8)', async () => {
    await router.navigateByUrl('/?searchText=mai&grade=9&gender=female');
    expect(filter.removableChips().map((c) => c.key)).toEqual(['searchText', 'grade', 'gender']);
    filter.removeChip('grade');
    await settle();
    expect(router.parseUrl(router.url).queryParams).toEqual({
      searchText: 'mai',
      gender: 'female',
    });
    filter.removeChip('searchText');
    await settle();
    expect(router.parseUrl(router.url).queryParams).toEqual({ gender: 'female' });
  });

  it('Xoá tìm kiếm và bộ lọc: một lần ghi gỡ cả từ khoá lẫn mọi tiêu chí, giữ trang đầu (AC-02.4)', async () => {
    await router.navigateByUrl('/?searchText=HS0050&grade=6&page=3');
    filter.clearAll();
    await settle();
    expect(router.parseUrl(router.url).queryParams).toEqual({});
  });

  it('phạm vi chọn đổi khi tìm hay lọc đổi, không đổi khi đổi trang hay sắp xếp (BR-20, AC-06.5, 06.6)', async () => {
    const scope0 = filter.selectionScope();
    await router.navigateByUrl('/?page=2&sortBy=name');
    expect(filter.selectionScope()).toBe(scope0);
    await router.navigateByUrl('/?page=2&sortBy=name&grade=9');
    const scope1 = filter.selectionScope();
    expect(scope1).not.toBe(scope0);
    await router.navigateByUrl('/?page=2&sortBy=name&grade=9&searchText=a');
    expect(filter.selectionScope()).not.toBe(scope1);
  });
});
