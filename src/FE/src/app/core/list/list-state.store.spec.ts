import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { Mock } from 'vitest';

import { ApiFailure, ApiFailureError } from '../http/api-result.model';
import { PagedList } from '../http/paged.model';
import { GridQuery } from './grid-query';
import { CO_TRANG_CHO_PHEP, CO_TRANG_MAC_DINH, gridStateOf, kepCoTrang } from './list-paging';
import { ListStateStore } from './list-state.store';

interface Hang {
  readonly id: number;
}

function trang(page: number, soDong: number, totalCount: number): PagedList<Hang> {
  const items = Array.from({ length: soDong }, (_, i) => ({ id: (page - 1) * 20 + i + 1 }));
  return { items, page, pageSize: 20, totalCount };
}

/** Lớn hơn `NGUNG_GO_MS` của store — đợi thật, suite chạy zoneless nên không có fakeAsync. */
const QUA_NGUNG_GO_MS = 350;

/** Dãy id `tu`..`den`. */
function range(tu: number, den: number): number[] {
  return Array.from({ length: den - tu + 1 }, (_, i) => tu + i);
}

function cho(ms = 0): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function loiApi(code: string): ApiFailureError {
  const body: ApiFailure = {
    success: false,
    data: null,
    error: {
      code,
      type: 'BusinessRule',
      message: `msg:${code}`,
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  };
  return new ApiFailureError(body);
}

describe('ListStateStore', () => {
  let router: Router;
  let store: ListStateStore<Hang>;
  let load: Mock<(q: GridQuery) => Observable<PagedList<Hang>>>;

  /** Cho router điều hướng xong và effect của `toObservable` chạy. */
  async function onDinh(): Promise<void> {
    await cho();
    TestBed.tick();
    await cho();
    TestBed.tick();
  }

  function lanGoiCuoi(): GridQuery {
    return load.mock.calls[load.mock.calls.length - 1][0];
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), ListStateStore],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    store = TestBed.inject<ListStateStore<Hang>>(ListStateStore);
    load = vi.fn<(q: GridQuery) => Observable<PagedList<Hang>>>();
  });

  it('tải xong trang có dòng → state idle, rows và totalCount theo kết quả', async () => {
    load.mockReturnValue(of(trang(1, 20, 45)));
    store.connect(load);
    await onDinh();

    expect(lanGoiCuoi().page).toBe(1);
    expect(lanGoiCuoi().pageSize).toBe(20);
    expect(store.state()).toBe('idle');
    expect(store.rows().length).toBe(20);
    expect(store.totalCount()).toBe(45);
  });

  it('không có bản ghi và không có điều kiện → empty; có từ khoá → empty-filtered', async () => {
    load.mockReturnValue(of(trang(1, 0, 0)));
    store.connect(load);
    await onDinh();
    expect(store.state()).toBe('empty');

    await router.navigateByUrl('/?searchText=zz');
    await onDinh();
    expect(store.state()).toBe('empty-filtered');
  });

  it('connect() gọi lần hai → ném lỗi', () => {
    load.mockReturnValue(of(trang(1, 0, 0)));
    store.connect(load);
    expect(() => store.connect(load)).toThrow(/một lần/);
  });

  it('F2 — tải trang lỗi → state error (nguồn duy nhất để bảng hiện khe lỗi, bất kể rows)', async () => {
    let hong = false;
    load.mockImplementation(() =>
      hong ? throwError(() => new Error('500')) : of(trang(1, 20, 45)),
    );
    store.connect(load);
    await onDinh();
    expect(store.state()).toBe('idle');

    hong = true;
    store.reload();
    await onDinh();

    expect(
      store.state(),
      'state là nguồn duy nhất — bảng quyết hiện slot lỗi theo nó, bất kể rows',
    ).toBe('error');
  });

  describe('luật 10 — errorCode là mã lỗi của lần tải cuối', () => {
    it('lỗi mang envelope → errorCode nhận đúng body.error.code', async () => {
      load.mockReturnValue(throwError(() => loiApi('CORE.USER.ROLE_NOT_FOUND')));
      store.connect(load);
      await onDinh();

      expect(store.state()).toBe('error');
      expect(store.errorCode()).toBe('CORE.USER.ROLE_NOT_FOUND');
    });

    it('ApiFailureError không mang envelope (mất mạng) → errorCode null, dù message có mã phía client', async () => {
      load.mockReturnValue(throwError(() => new ApiFailureError(null, 0)));
      store.connect(load);
      await onDinh();

      expect(store.state()).toBe('error');
      expect(
        store.errorCode(),
        'KHÔNG đọc ApiFailureError.message — với thân không envelope nó là mã phía client ' +
          '(CORE.CLIENT.NO_CONNECTION), không phải mã máy chủ trả',
      ).toBeNull();
    });

    it('lỗi không phải ApiFailureError → errorCode null', async () => {
      load.mockReturnValue(throwError(() => new Error('500')));
      store.connect(load);
      await onDinh();

      expect(store.state()).toBe('error');
      expect(store.errorCode()).toBeNull();
    });

    it('mỗi lượt tải đặt errorCode về null CÙNG LÚC state sang loading — không đợi lượt kế xong', async () => {
      load.mockReturnValue(throwError(() => loiApi('CORE.USER.ROLE_NOT_FOUND')));
      store.connect(load);
      await onDinh();
      expect(store.errorCode()).toBe('CORE.USER.ROLE_NOT_FOUND');

      const ketQuaKe = new Subject<PagedList<Hang>>();
      load.mockReturnValue(ketQuaKe);
      store.reload();
      TestBed.tick();

      expect(store.state()).toBe('loading');
      expect(
        store.errorCode(),
        'đặt null ngay lúc bắt đầu lượt kế, không đợi lượt kế thành công hay hỏng',
      ).toBeNull();

      ketQuaKe.next(trang(1, 3, 3));
      TestBed.tick();
      expect(store.state()).toBe('idle');
      expect(store.errorCode()).toBeNull();
    });
  });

  it('F3 — URL mất searchText (bấm mục menu) rồi gõ lại đúng từ cũ → từ khoá lên URL lại và lưới lọc lại', async () => {
    load.mockReturnValue(of(trang(1, 3, 3)));
    store.connect(load);
    await onDinh();

    store.setSearchText('an');
    await cho(QUA_NGUNG_GO_MS);
    await onDinh();
    expect(store.query().searchText).toBe('an');
    expect(lanGoiCuoi().searchText).toBe('an');

    // Bấm mục menu của chính màn đang mở: URL mất searchText, store cũ vẫn sống.
    await router.navigateByUrl('/');
    await onDinh();
    expect(store.query().searchText).toBeUndefined();
    expect(lanGoiCuoi().searchText).toBeUndefined();

    store.setSearchText('an');
    await cho(QUA_NGUNG_GO_MS);
    await onDinh();

    expect(store.query().searchText, 'URL là nguồn sự thật — lần gõ này không được bị nuốt').toBe(
      'an',
    );
    expect(lanGoiCuoi().searchText).toBe('an');
  });

  it('gõ liên tục → chỉ một lần ghi URL sau khi ngừng gõ, từ khoá đã trim, về trang 1', async () => {
    load.mockReturnValue(of(trang(1, 3, 3)));
    await router.navigateByUrl('/?page=3');
    store.connect(load);
    await onDinh();
    const navigate = vi.spyOn(router, 'navigate');

    store.setSearchText('a');
    store.setSearchText('an');
    store.setSearchText(' an ');
    await cho(QUA_NGUNG_GO_MS);
    await onDinh();

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(store.query().searchText).toBe('an');
    expect(store.query().page).toBe(1);
  });

  it('cùng truy vấn ghi lại lên URL → không gọi API lần hai (bỏ qua truy vấn trùng ở connect)', async () => {
    load.mockReturnValue(of(trang(1, 3, 3)));
    store.connect(load);
    store.setSearchText('an');
    await cho(QUA_NGUNG_GO_MS);
    await onDinh();
    const soLan = load.mock.calls.length;

    store.setSearchText('an ');
    await cho(QUA_NGUNG_GO_MS);
    await onDinh();

    expect(load.mock.calls.length).toBe(soLan);
  });

  it('reload() gọi lại API với cùng truy vấn', async () => {
    load.mockReturnValue(of(trang(1, 3, 3)));
    store.connect(load);
    await onDinh();
    const soLan = load.mock.calls.length;

    store.reload();
    await onDinh();

    expect(load.mock.calls.length).toBe(soLan + 1);
  });

  /** Kho giả: `tong` bản ghi id 1..tong, trả đúng lát của trang được hỏi — như BE theo hợp đồng list (§8). */
  function kho(tong: () => number): (q: GridQuery) => Observable<PagedList<Hang>> {
    return (q) => {
      const tu = (q.page - 1) * q.pageSize;
      const den = Math.min(tu + q.pageSize, tong());
      const items = Array.from({ length: Math.max(0, den - tu) }, (_, i) => ({ id: tu + i + 1 }));
      return of({ items, page: q.page, pageSize: q.pageSize, totalCount: tong() });
    };
  }

  describe('luật 2, 9 — phân trang số: page, pageSize trên URL', () => {
    it('URL không mang gì → page 1, pageSize 20: request đi đúng hai tham số đó, không lên URL', async () => {
      load.mockImplementation(kho(() => 45));
      store.connect(load);
      await onDinh();

      expect(lanGoiCuoi()).toStrictEqual(expect.objectContaining({ page: 1, pageSize: 20 }));
      expect(store.page()).toBe(1);
      expect(store.pageSize()).toBe(20);
      expect(router.url).toBe('/');
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(1, 20));
    });

    it('URL mang ?page=3&pageSize=50 → tải đúng trang đó, rows là đúng trang, không nối lô', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=3&pageSize=50&status=active');
      store.connect(load);
      await onDinh();

      expect(load).toHaveBeenCalledTimes(1);
      expect(lanGoiCuoi()).toStrictEqual(
        expect.objectContaining({ page: 3, pageSize: 50, filters: { status: 'active' } }),
      );
      expect(store.page()).toBe(3);
      expect(store.pageSize()).toBe(50);
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(101, 150));
      expect(store.totalCount()).toBe(230);
      expect(store.state()).toBe('idle');
    });

    it('page sai dạng (0, âm, số lẻ, chữ) → bỏ, về trang 1; không ném lỗi', async () => {
      for (const url of ['/?page=0', '/?page=-2', '/?page=2.5', '/?page=abc', '/?page=']) {
        await router.navigateByUrl(url);
        TestBed.tick();
        expect(store.page(), url).toBe(1);
      }
    });

    it('pageSize ngoài {20, 50, 100} → kẹp về 20 (30, 200, 0, chữ); 20, 50, 100 giữ nguyên', async () => {
      for (const [url, kyVong] of [
        ['/?pageSize=30', 20],
        ['/?pageSize=200', 20],
        ['/?pageSize=0', 20],
        ['/?pageSize=abc', 20],
        ['/?pageSize=20', 20],
        ['/?pageSize=50', 50],
        ['/?pageSize=100', 100],
      ] as const) {
        await router.navigateByUrl(url);
        TestBed.tick();
        expect(store.pageSize(), url).toBe(kyVong);
        expect(store.query().pageSize, url).toBe(kyVong);
      }
    });

    it('setPage: ĐÚNG MỘT lần navigate, thêm bước lịch sử, tải đúng trang, rows thay trọn; trang 1 gỡ khỏi URL', async () => {
      load.mockImplementation(kho(() => 100));
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setPage(3);
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][1]).toStrictEqual(
        expect.objectContaining({ queryParamsHandling: 'merge', replaceUrl: false }),
      );
      expect(router.url).toBe('/?page=3');
      expect(lanGoiCuoi()).toStrictEqual(expect.objectContaining({ page: 3, pageSize: 20 }));
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(41, 60));

      store.setPage(1);
      await onDinh();

      expect(router.url).toBe('/');
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(1, 20));
    });

    it('setPage tới trang đang xem hoặc giá trị lạ về trang đang xem → không ghi URL, không tải lại', async () => {
      load.mockImplementation(kho(() => 100));
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');
      const soLan = load.mock.calls.length;

      store.setPage(1);
      store.setPage(Number.NaN);
      store.setPage(0);
      await onDinh();

      expect(navigate).not.toHaveBeenCalled();
      expect(load.mock.calls.length).toBe(soLan);
    });

    it('setPageSize: kẹp, về trang 1, ĐÚNG MỘT lần navigate; 20 là mặc định nên gỡ khỏi URL', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=3');
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setPageSize(50);
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.url).toBe('/?pageSize=50');
      expect(lanGoiCuoi()).toStrictEqual(expect.objectContaining({ page: 1, pageSize: 50 }));
      expect(store.rows().length).toBe(50);

      store.setPageSize(20);
      await onDinh();

      expect(router.url).toBe('/');
      expect(store.pageSize()).toBe(20);
    });

    it('setPageSize với giá trị lạ kẹp về 20: đang 20 thì không làm gì; đang 50 thì về 20', async () => {
      load.mockImplementation(kho(() => 230));
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setPageSize(30);
      await onDinh();
      expect(navigate).not.toHaveBeenCalled();

      store.setPageSize(50);
      await onDinh();
      store.setPageSize(200);
      await onDinh();
      expect(store.pageSize()).toBe(20);
      expect(router.url).toBe('/');
    });

    it('setPaging: trang và cỡ trang cùng một lần navigate; cỡ trang đổi mà page vắng thì về trang 1', async () => {
      load.mockImplementation(kho(() => 230));
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setPaging({ page: 2, pageSize: 100 });
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.url).toBe('/?page=2&pageSize=100');
      expect(lanGoiCuoi()).toStrictEqual(expect.objectContaining({ page: 2, pageSize: 100 }));

      store.setPaging({ pageSize: 50 });
      await onDinh();

      expect(router.url).toBe('/?pageSize=50');
    });

    it('thanh phân trang phát setPageSize rồi setPage(1) trong cùng lượt → MỘT lần ghi URL, không đè pageSize về mặc định', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=3');
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setPageSize(50);
      store.setPage(1);
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.url).toBe('/?pageSize=50');
    });

    it('lưới phát sortBy rồi sortDescending liền nhau → MỘT lần ghi URL mang cả hai, về trang 1', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=4&pageSize=50');
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.setSortBy('email');
      store.setSortDescending(true);
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.url).toBe('/?pageSize=50&sortBy=email&sortDescending=true');
      expect(store.sortBy()).toBe('email');
      expect(store.sortDescending()).toBe(true);
      expect(lanGoiCuoi()).toStrictEqual(
        expect.objectContaining({ page: 1, pageSize: 50, sortBy: 'email', sortDescending: true }),
      );

      store.setSortBy(null);
      store.setSortDescending(false);
      await onDinh();

      expect(router.url).toBe('/?pageSize=50');
      expect(store.sortBy()).toBeNull();
      expect(store.sortDescending()).toBe(false);
    });

    it('luật 3 — đổi từ khoá, bộ lọc, sắp xếp → về trang 1 và GIỮ cỡ trang đang chọn', async () => {
      load.mockImplementation(kho(() => 230));
      const cacLanDoi = [
        () => store.setFilters({ status: 'locked' }),
        () => store.setSort('email', false),
        () => store.applyQuery({ searchText: 'an' }),
      ];
      store.connect(load);
      for (const doi of cacLanDoi) {
        await router.navigateByUrl('/?page=3&pageSize=50');
        await onDinh();
        expect(store.page()).toBe(3);

        doi();
        await onDinh();

        expect(store.page()).toBe(1);
        expect(store.pageSize()).toBe(50);
        expect(router.url).toContain('pageSize=50');
        expect(router.url).not.toContain('page=');
      }
    });

    it('luật 3 — gõ tìm kiếm (sau NGUNG_GO_MS) cũng về trang 1, giữ cỡ trang', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=3&pageSize=100');
      store.connect(load);
      await onDinh();

      store.setSearchText('an');
      await cho(QUA_NGUNG_GO_MS);
      await onDinh();

      expect(store.page()).toBe(1);
      expect(store.pageSize()).toBe(100);
      expect(store.query().searchText).toBe('an');
    });

    it('applyQuery mang page, pageSize: một lần ghi; page vắng thì về trang 1; pageSize vắng giữ cỡ hiện tại, lạ thì kẹp về 20', async () => {
      load.mockImplementation(kho(() => 230));
      await router.navigateByUrl('/?page=3&pageSize=50');
      store.connect(load);
      await onDinh();
      const navigate = vi.spyOn(router, 'navigate');

      store.applyQuery({
        sort: { sortBy: 'email', sortDescending: false },
        page: 2,
        pageSize: 100,
      });
      await onDinh();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(router.url).toBe('/?page=2&pageSize=100&sortBy=email');

      store.applyQuery({ searchText: 'an' });
      await onDinh();
      expect(router.url).toBe('/?pageSize=100&sortBy=email&searchText=an');

      store.applyQuery({ pageSize: 25 });
      await onDinh();
      expect(store.pageSize()).toBe(20);
    });

    it('trang vượt trang cuối (dữ liệu co lại) → tải trang cuối có dữ liệu MỘT lần, ghi URL bằng replaceUrl; state ở loading trong lúc đó', async () => {
      load.mockImplementation(kho(() => 45));
      await router.navigateByUrl('/?page=9');
      const navigate = vi.spyOn(router, 'navigate');
      store.connect(load);
      await onDinh();
      await onDinh();

      expect(load.mock.calls.map((c) => c[0].page)).toStrictEqual([9, 3]);
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][1]).toStrictEqual(
        expect.objectContaining({ queryParams: { page: 3 }, replaceUrl: true }),
      );
      expect(router.url).toBe('/?page=3');
      expect(store.state()).toBe('idle');
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(41, 45));
    });

    it('trang vượt cuối về trang 1 khi chỉ còn một trang: page gỡ khỏi URL', async () => {
      load.mockImplementation(kho(() => 7));
      await router.navigateByUrl('/?page=4&pageSize=50');
      store.connect(load);
      await onDinh();
      await onDinh();

      expect(router.url).toBe('/?pageSize=50');
      expect(store.rows().length).toBe(7);
    });

    it('trang vượt cuối: lúc đó rows cũ giữ và state là loading — không nháy khối rỗng', async () => {
      const dong = new Subject<PagedList<Hang>>();
      load
        .mockReturnValueOnce(of(trang(1, 20, 45)))
        .mockReturnValueOnce(of({ items: [], page: 3, pageSize: 20, totalCount: 20 }));
      load.mockReturnValue(dong);
      store.connect(load);
      await onDinh();

      store.setPage(3);
      await onDinh();

      expect(lanGoiCuoi().page).toBe(1);
      expect(store.state()).toBe('loading');
      expect(store.gridState()).toBe('loading');
      expect(store.rows().length).toBe(20);
    });

    it('không có bản ghi nào ở trang >1 (totalCount 0): empty, không chuyển trang, không tải lần hai', async () => {
      load.mockReturnValue(of(trang(1, 0, 0)));
      await router.navigateByUrl('/?page=2');
      store.connect(load);
      await onDinh();
      await onDinh();

      expect(load).toHaveBeenCalledTimes(1);
      expect(store.state()).toBe('empty');
      expect(store.rows()).toStrictEqual([]);
    });

    it('mỗi trang thay trọn rows (không nối); totalCount theo phản hồi mới nhất', async () => {
      let tong = 45;
      load.mockImplementation(kho(() => tong));
      store.connect(load);
      await onDinh();
      expect(store.totalCount()).toBe(45);

      tong = 44;
      store.setPage(3);
      await onDinh();

      expect(store.rows().map((r) => r.id)).toStrictEqual(range(41, 44));
      expect(store.totalCount()).toBe(44);
    });

    it('đổi trang khi trang trước chưa về → kết quả trang cũ bị huỷ, không đè trang mới', async () => {
      const trang2 = new Subject<PagedList<Hang>>();
      load.mockImplementation((q: GridQuery) =>
        q.page === 2 ? trang2 : of(trang(q.page, 20, 100)),
      );
      store.connect(load);
      await onDinh();

      store.setPage(2);
      await onDinh();
      store.setPage(3);
      await onDinh();
      trang2.next(trang(2, 20, 100));

      expect(lanGoiCuoi().page).toBe(3);
      expect(store.rows().map((r) => r.id)).toStrictEqual(range(41, 60));
    });

    it('trang hiện tại lỗi → state error, errorCode theo luật 10; thử lại giữ trang', async () => {
      let hong = false;
      load.mockImplementation((q: GridQuery) =>
        hong ? throwError(() => loiApi('Loi.TamThoi')) : kho(() => 100)(q),
      );
      await router.navigateByUrl('/?page=3');
      store.connect(load);
      await onDinh();

      hong = true;
      store.setPage(4);
      await onDinh();
      expect(store.state()).toBe('error');
      expect(store.errorCode()).toBe('Loi.TamThoi');
      expect(store.gridState()).toBe('error');

      hong = false;
      store.reload({ keepPage: true });
      await onDinh();
      expect(lanGoiCuoi().page).toBe(4);
      expect(store.state()).toBe('idle');
    });

    it('luật 3 — reload() sau thao tác ghi: đang ở trang >1 thì về trang 1 bằng replaceUrl; keepPage tải lại đúng trang', async () => {
      load.mockImplementation(kho(() => 100));
      await router.navigateByUrl('/?page=3&pageSize=20&tab=ho-so');
      store.connect(load);
      await onDinh();
      const soLan = load.mock.calls.length;

      store.reload({ keepPage: true });
      await onDinh();
      expect(load.mock.calls.length).toBe(soLan + 1);
      expect(lanGoiCuoi().page).toBe(3);

      const navigate = vi.spyOn(router, 'navigate');
      store.reload();
      await onDinh();
      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][1]?.replaceUrl).toBe(true);
      expect(lanGoiCuoi().page).toBe(1);
      expect(router.url).toBe('/?pageSize=20&tab=ho-so');
    });

    it('tải lại: dòng cũ GIỮ tới khi dữ liệu mới về (bảng giữ hàng cũ dưới lớp phủ bận)', async () => {
      const lo = new Subject<PagedList<Hang>>();
      load.mockReturnValueOnce(of(trang(1, 20, 45))).mockReturnValue(lo);
      store.connect(load);
      await onDinh();

      store.reload();
      await onDinh();

      expect(store.state()).toBe('loading');
      expect(store.rows().length).toBe(20);
      lo.next(trang(1, 5, 5));
      expect(store.rows().length).toBe(5);
      expect(store.state()).toBe('idle');
    });

    it('rowKey: mặc định id; connect(load, { rowKey }) đổi nó — store không dùng nó để nối hay khử trùng', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      expect(store.rowKey).toBe('id');
      store.connect(load, { rowKey: 'ma' });
      expect(store.rowKey).toBe('ma');
    });
  });

  describe('gridState — ánh xạ state của store sang trạng thái thân lưới', () => {
    it.each([
      ['idle', 5, 'ready'],
      ['idle', 0, 'ready'],
      ['loading', 0, 'loading-first'],
      ['loading', 5, 'loading'],
      ['error', 0, 'error'],
      ['error', 5, 'error'],
      ['empty', 0, 'empty'],
      ['empty-filtered', 0, 'empty-filtered'],
    ] as const)('%s với %i dòng → %s', (state, soDong, kyVong) => {
      expect(gridStateOf(state, soDong)).toBe(kyVong);
    });

    it('store.gridState đi theo state và số dòng: tải đầu → loading-first, về → ready, tải lại → loading', async () => {
      const lo = new Subject<PagedList<Hang>>();
      load.mockReturnValue(lo);
      store.connect(load);
      await onDinh();
      expect(store.gridState()).toBe('loading-first');

      lo.next(trang(1, 20, 45));
      expect(store.gridState()).toBe('ready');

      store.reload();
      await onDinh();
      expect(store.gridState()).toBe('loading');
    });

    it('rỗng khi có từ khoá → empty-filtered; không có điều kiện → empty', async () => {
      load.mockReturnValue(of(trang(1, 0, 0)));
      store.connect(load);
      await onDinh();
      expect(store.gridState()).toBe('empty');

      await router.navigateByUrl('/?searchText=zz');
      await onDinh();
      expect(store.gridState()).toBe('empty-filtered');
    });
  });

  describe('kepCoTrang — cỡ trang giao diện được chọn', () => {
    it('giữ 20, 50, 100 (số hay chuỗi); mọi giá trị khác về 20', () => {
      expect(CO_TRANG_CHO_PHEP).toStrictEqual([20, 50, 100]);
      expect(CO_TRANG_MAC_DINH).toBe(20);
      expect([20, 50, 100, '50', ' 100 '].map(kepCoTrang)).toStrictEqual([20, 50, 100, 50, 100]);
      for (const la of [
        0,
        1,
        25,
        30,
        101,
        200,
        -20,
        20.5,
        Number.NaN,
        '',
        'abc',
        null,
        undefined,
        {},
      ]) {
        expect(kepCoTrang(la), String(la)).toBe(20);
      }
    });
  });

  describe('luật 11 — applyQuery, defaultQuery, isDefaultQuery, waitFor, giá trị rỗng', () => {
    it('applyQuery: nhiều phần là MỘT lần router.navigate, thêm bước lịch sử, page về 1, và MỘT lần tải', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?page=3');
      store.connect(load);
      await onDinh();
      const soLanTai = load.mock.calls.length;
      const navigate = vi.spyOn(router, 'navigate');

      store.applyQuery({
        searchText: 'an',
        filters: { status: 'locked' },
        sort: { sortBy: 'userName', sortDescending: true },
      });
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(navigate.mock.calls[0][1]).toStrictEqual(
        expect.objectContaining({ queryParamsHandling: 'merge', replaceUrl: false }),
      );
      expect(store.query()).toStrictEqual({
        page: 1,
        pageSize: 20,
        sortBy: 'userName',
        sortDescending: true,
        searchText: 'an',
        filters: { status: 'locked' },
      });
      expect(load.mock.calls.length).toBe(soLanTai + 1);
      expect(lanGoiCuoi().filters).toStrictEqual({ status: 'locked' });
    });

    it('applyQuery: phần VẮNG giữ như URL đang có', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?searchText=an&status=active&sortBy=email');
      store.connect(load);
      await onDinh();

      store.applyQuery({ sort: { sortBy: 'email', sortDescending: true } });
      await onDinh();

      expect(store.query().searchText).toBe('an');
      expect(store.query().sortDescending).toBe(true);
      expect(store.query().filters).toStrictEqual({ status: 'active' });
    });

    it('applyQuery: filters có mặt thì THAY CẢ TẬP — khoá vắng bị gỡ, khoá không phải bộ lọc ở lại', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?status=active&roleId=r1&searchText=an&tab=ho-so');
      store.connect(load);
      await onDinh();

      store.applyQuery({ filters: { status: 'locked' } });
      await onDinh();

      expect(store.query().filters).toStrictEqual({ status: 'locked' });
      expect(store.query().searchText).toBe('an');
      expect(router.url).not.toContain('roleId');
    });

    it('applyQuery: tab giữ (luật 8)', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?tab=ho-so&page=2');
      store.connect(load);
      await onDinh();

      store.applyQuery({ filters: { status: 'locked' } });
      await onDinh();

      expect(router.url).toContain('tab=ho-so');
      expect(store.query().page).toBe(1);
    });

    it('applyQuery: huỷ lần ghi từ khoá đang chờ ngừng gõ — chữ cũ không ghi đè sau NGUNG_GO_MS', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      store.connect(load);
      await onDinh();

      store.setSearchText('chu-cu');
      store.applyQuery({ searchText: 'chu-moi' });
      await cho(QUA_NGUNG_GO_MS);
      await onDinh();

      expect(store.query().searchText).toBe('chu-moi');
    });

    it('applyQuery: không thay từ khoá thì lần gõ đang chờ cũng bị huỷ, URL không nhận chữ cũ', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      store.connect(load);
      await onDinh();

      store.setSearchText('chu-cu');
      store.applyQuery({ filters: { status: 'locked' } });
      await cho(QUA_NGUNG_GO_MS);
      await onDinh();

      expect(store.query().searchText).toBeUndefined();
    });

    it('applyQuery: giá trị rỗng không lên URL — "" gỡ khoá lọc, từ khoá, sortDescending false; pageSize hợp lệ đang trên URL giữ nguyên', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl(
        '/?searchText=an&status=active&pageSize=50&sortBy=email&sortDescending=true',
      );
      store.connect(load);
      await onDinh();

      store.applyQuery({
        searchText: '',
        filters: { status: '' },
        sort: { sortBy: 'email', sortDescending: false },
      });
      await onDinh();

      expect(router.url).toBe('/?pageSize=50&sortBy=email');
      expect(store.isDefaultQuery()).toBe(false);
    });

    it('applyQuery: sortBy null gỡ cả sortBy lẫn sortDescending', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?sortBy=email&sortDescending=true');
      store.connect(load);
      await onDinh();

      store.applyQuery({ sort: { sortBy: null, sortDescending: true } });
      await onDinh();

      expect(router.url).toBe('/');
    });

    it('setFilters: "" gỡ khoá như null, đổi lọc thì về lô đầu', async () => {
      load.mockReturnValue(of(trang(1, 3, 3)));
      await router.navigateByUrl('/?page=2&status=active&roleId=r1');
      store.connect(load);
      await onDinh();

      store.setFilters({ status: '', roleId: 'r2' });
      await onDinh();

      expect(router.url).toBe('/?roleId=r2');
      expect(store.query().page).toBe(1);
    });

    it('defaultQuery: lô đầu, ngưỡng 20, không tìm, không lọc, không sắp xếp', () => {
      expect(store.defaultQuery).toStrictEqual({ page: 1, pageSize: 20, filters: {} });
    });

    it('isDefaultQuery: true khi URL không mang tham số danh sách nào — tab, page, pageSize (luật 2) và tham số sai dạng không tính', async () => {
      for (const url of ['/?tab=ho-so&page=abc&pageSize=-1', '/?page=2', '/?pageSize=50']) {
        await router.navigateByUrl(url);
        TestBed.tick();
        expect(store.isDefaultQuery(), url).toBe(true);
      }

      for (const url of ['/?searchText=an', '/?status=active', '/?sortBy=email']) {
        await router.navigateByUrl(url);
        TestBed.tick();
        expect(store.isDefaultQuery(), url).toBe(false);
      }

      await router.navigateByUrl('/');
      TestBed.tick();
      expect(store.isDefaultQuery()).toBe(true);
    });

    describe('connect(load, { waitFor })', () => {
      it('state sang loading ngay, chưa tải gì khi waitFor chưa xong', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        let xong!: () => void;
        const sanSang = new Promise<void>((r) => (xong = r));
        store.connect(load, { waitFor: sanSang });
        await onDinh();

        expect(store.state()).toBe('loading');
        expect(load).not.toHaveBeenCalled();

        xong();
        await onDinh();
        await onDinh();

        expect(load).toHaveBeenCalledTimes(1);
        expect(store.state()).toBe('idle');
      });

      it('waitFor reject cũng tính là xong — lần tải đầu vẫn chạy', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        store.connect(load, { waitFor: Promise.reject(new Error('GET chế độ xem hỏng')) });
        await onDinh();
        await onDinh();

        expect(load).toHaveBeenCalledTimes(1);
        expect(store.state()).toBe('idle');
      });

      it('chế độ xem mặc định áp qua applyQuery trong lúc chờ → MỘT lần tải, với truy vấn đã áp', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        let xong!: () => void;
        const sanSang = new Promise<void>((r) => (xong = r));
        store.connect(load, { waitFor: sanSang });
        await onDinh();
        expect(store.isDefaultQuery()).toBe(true);

        store.applyQuery({
          filters: { status: 'locked' },
          sort: { sortBy: 'email', sortDescending: false },
        });
        xong();
        await onDinh();
        await onDinh();

        expect(load).toHaveBeenCalledTimes(1);
        expect(lanGoiCuoi().filters).toStrictEqual({ status: 'locked' });
        expect(lanGoiCuoi().sortBy).toBe('email');
      });

      it('waitFor xong TRƯỚC khi lần ghi URL của store xong → vẫn chờ lần ghi đó, rồi mới tải', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        store.connect(load, { waitFor: Promise.resolve() });
        store.applyQuery({ filters: { status: 'locked' } });
        await onDinh();
        await onDinh();

        expect(load).toHaveBeenCalledTimes(1);
        expect(lanGoiCuoi().filters).toStrictEqual({ status: 'locked' });
      });

      it('sau lần tải đầu, đổi truy vấn thì tải bình thường', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        store.connect(load, { waitFor: Promise.resolve() });
        await onDinh();
        await onDinh();
        expect(load).toHaveBeenCalledTimes(1);

        store.setSort('email', false);
        await onDinh();

        expect(load).toHaveBeenCalledTimes(2);
        expect(lanGoiCuoi().sortBy).toBe('email');
      });

      it('không waitFor thì như cũ: tải ngay lúc connect', async () => {
        load.mockReturnValue(of(trang(1, 3, 3)));
        store.connect(load);
        await onDinh();

        expect(load).toHaveBeenCalledTimes(1);
      });
    });
  });

  it('tham số lạ là bộ lọc; tab, page, pageSize không phải bộ lọc và vào truy vấn ở trường riêng', async () => {
    await router.navigateByUrl('/?page=7&pageSize=50&status=active&tab=x');
    TestBed.tick();

    expect(store.query().page).toBe(7);
    expect(store.query().pageSize).toBe(50);
    expect(store.query().filters).toStrictEqual({ status: 'active' });
  });
});
