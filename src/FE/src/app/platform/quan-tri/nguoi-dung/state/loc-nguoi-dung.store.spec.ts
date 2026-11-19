import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { MockInstance } from 'vitest';

import { AuthService } from '../../../../core/auth/auth.service';
import { PagedList } from '../../../../core/http/paged.model';
import { ListStateStore } from '../../../../core/list/list-state.store';
import { VaiTro } from '../../vai-tro/models/vai-tro.model';
import { VaiTroService } from '../../vai-tro/services/vai-tro.service';
import { LocNguoiDungStore } from './loc-nguoi-dung.store';

/** Lớn hơn `NGUNG_GO_MS` (300) của `ListStateStore` — suite chạy zoneless nên đợi thật, không có fakeAsync. */
const QUA_NGUNG_GO_MS = 350;

const CO_QUYEN_XEM_VAI_TRO = 'core.role.read';

function cho(ms = 0): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function vaiTro(id: string, name: string): VaiTro {
  return {
    id,
    name,
    description: null,
    isSystem: false,
    userCount: 0,
    createdAt: null,
    version: 'v',
  };
}

function trang(...items: VaiTro[]): PagedList<VaiTro> {
  return { items, page: 1, pageSize: 20, totalCount: items.length };
}

describe('LocNguoiDungStore', () => {
  let router: Router;
  let navigate: MockInstance<Router['navigate']>;
  let loc: LocNguoiDungStore;
  let list: ListStateStore<unknown>;

  /** Quyền và đơn vị của người dùng — signal để spec đổi giữa chừng như AuthService thật. */
  const quyen = signal<readonly string[]>([CO_QUYEN_XEM_VAI_TRO]);
  const tenDonVi = signal<string | null>(null);
  let chiTiet: ReturnType<typeof vi.fn<(id: string) => Observable<VaiTro>>>;
  let timKiem: ReturnType<typeof vi.fn<(q: string) => Observable<PagedList<VaiTro>>>>;

  /** Cho router điều hướng xong và effect của `toObservable` chạy. */
  async function onDinh(): Promise<void> {
    await cho();
    TestBed.tick();
    await cho();
    TestBed.tick();
  }

  /** Dựng store khi URL đã là `url`. */
  async function dung(url = '/'): Promise<void> {
    await router.navigateByUrl(url);
    list = TestBed.inject<ListStateStore<unknown>>(ListStateStore);
    loc = TestBed.inject(LocNguoiDungStore);
    await onDinh();
    navigate.mockClear();
  }

  async function diDen(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await onDinh();
  }

  /** Tham số hiện trên URL; `null` khi vắng. */
  const thamSoUrl = (ten: string): string | null =>
    (router.parseUrl(router.url).queryParams[ten] as string | undefined) ?? null;

  /** Tên các tham số đang trên URL, theo thứ tự abc. */
  const khoaUrl = (): string[] => Object.keys(router.parseUrl(router.url).queryParams).sort();

  /** Truy vấn mà một lần `router.navigate` mang đi. */
  const queryParamsLanGhi = (i: number): Record<string, unknown> =>
    navigate.mock.calls[i][1]!.queryParams as Record<string, unknown>;

  beforeEach(async () => {
    quyen.set([CO_QUYEN_XEM_VAI_TRO]);
    tenDonVi.set(null);
    chiTiet = vi.fn<(id: string) => Observable<VaiTro>>();
    timKiem = vi.fn<(q: string) => Observable<PagedList<VaiTro>>>(() => of(trang()));
    const authGia = {
      coQuyen: (ma: string) => quyen().includes(ma),
      nguoiDung: () => (tenDonVi() === null ? null : { tenantName: tenDonVi() }),
    };
    const translateGia = {
      instant: (khoa: string, tham?: object) => (tham ? `${khoa}|${JSON.stringify(tham)}` : khoa),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        ListStateStore,
        LocNguoiDungStore,
        { provide: AuthService, useValue: authGia },
        { provide: VaiTroService, useValue: { chiTiet, timKiem } },
        { provide: TranslateService, useValue: translateGia },
      ],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    navigate = vi.spyOn(router, 'navigate');
  });

  describe('điều kiện đang áp — đọc từ URL', () => {
    it('URL mang cả hai tiêu chí: applied gom đúng roleId và status', async () => {
      await dung('/?roleId=r1&status=active');
      expect(loc.bo.applied()).toStrictEqual({ roleId: 'r1', status: 'active' });
    });

    it('URL trống: applied là mặc định, không điều kiện nào đang bật', async () => {
      await dung('/');
      expect(loc.bo.applied()).toStrictEqual({ roleId: '', status: '' });
      expect(loc.soDieuKien()).toBe(0);
    });

    it('khoá ngoài panel trên URL không lọt vào applied', async () => {
      await dung('/?khac=9&status=locked');
      expect(loc.bo.applied()).toStrictEqual({ roleId: '', status: 'locked' });
    });

    it('thiếu core.role.read: roleId trên URL bị bỏ khỏi applied, status còn', async () => {
      quyen.set([]);
      await dung('/?roleId=r1&status=locked');
      expect(loc.bo.applied()).toStrictEqual({ roleId: '', status: 'locked' });
    });

    it('quyền core.role.read đến sau khi vào màn: applied nhận roleId của URL ngay, không cần đổi URL', async () => {
      quyen.set([]);
      await dung('/?roleId=r1');
      expect(loc.bo.applied().roleId).toBe('');

      quyen.set([CO_QUYEN_XEM_VAI_TRO]);
      await onDinh();
      expect(loc.bo.applied().roleId).toBe('r1');
    });

    it('status lạ trên URL (không thuộc active | locked): applied về mặc định, không đếm điều kiện, không chip', async () => {
      await dung('/?status=la');
      expect(loc.bo.applied()).toStrictEqual({ roleId: '', status: '' });
      expect(loc.soDieuKien()).toBe(0);
      expect(loc.chips()).toStrictEqual([]);
    });

    it('status lạ đi cùng roleId hợp lệ: chỉ status bị bỏ, roleId còn', async () => {
      await dung('/?roleId=r1&status=la');
      expect(loc.bo.applied()).toStrictEqual({ roleId: 'r1', status: '' });
    });

    it('soDieuKien đếm roleId và status, không đếm từ khoá ô tìm', async () => {
      await dung('/?searchText=abc&roleId=r1&status=active');
      expect(loc.soDieuKien()).toBe(2);
    });

    it('từ khoá ô tìm một mình không làm soDieuKien tăng', async () => {
      await dung('/?searchText=abc');
      expect(loc.soDieuKien()).toBe(0);
    });
  });

  describe('gomUrl — gỡ khoá không hợp lệ khỏi URL bằng một lần ghi', () => {
    it('status lạ: gỡ khỏi URL bằng ĐÚNG MỘT lần ghi, page về 1, khoá ngoài panel ở lại', async () => {
      await dung('/?page=3&status=la&khac=9');

      loc.gomUrl();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      // Đổi lọc về trang 1 (fe-architecture.md §2.8 luật 3): lần ghi gỡ `page`; cỡ trang không đụng tới.
      expect(queryParamsLanGhi(0)).toStrictEqual({ page: null, status: null });
      expect(khoaUrl()).toStrictEqual(['khac']);
    });

    it('status rỗng (`?status=`) cũng gỡ: không thuộc tập hợp lệ', async () => {
      await dung('/?status=');

      loc.gomUrl();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual([]);
    });

    it('status hợp lệ (active, locked): không ghi URL', async () => {
      await dung('/?status=active');
      loc.gomUrl();
      await diDen('/?status=locked');
      loc.gomUrl();
      await onDinh();

      expect(navigate).not.toHaveBeenCalledWith(
        [],
        expect.objectContaining({ queryParams: expect.objectContaining({ status: null }) }),
      );
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('thiếu core.role.read, URL mang cả roleId lẫn status lạ: MỘT lần ghi gỡ cả hai', async () => {
      quyen.set([]);
      await dung('/?roleId=r1&status=la&khac=9');

      loc.gomUrl();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual(['khac']);
    });

    it('thiếu core.role.read, status hợp lệ: chỉ roleId đi, status ở lại', async () => {
      quyen.set([]);
      await dung('/?roleId=r1&status=locked');

      loc.gomUrl();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('roleId')).toBeNull();
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('không có gì để gỡ: không ghi URL', async () => {
      await dung('/?roleId=r1&status=locked&khac=9');

      loc.gomUrl();
      await onDinh();

      expect(navigate).not.toHaveBeenCalled();
    });
  });

  describe('truyVanGuiDi — truy vấn lên dây', () => {
    const truyVan = (filters: Record<string, string>) => ({ page: 2, pageSize: 20, filters });

    it('status lạ bị bỏ, phần còn lại của truy vấn giữ nguyên', async () => {
      await dung('/');
      expect(loc.truyVanGuiDi(truyVan({ status: 'la', roleId: 'r1', khac: '9' }))).toStrictEqual(
        truyVan({ roleId: 'r1', khac: '9' }),
      );
    });

    it('status hợp lệ và roleId có quyền: trả đúng đối tượng đã vào, không dựng bản sao', async () => {
      await dung('/');
      const q = truyVan({ status: 'locked', roleId: 'r1' });
      expect(loc.truyVanGuiDi(q)).toBe(q);
    });

    it('thiếu core.role.read: roleId bị bỏ, status hợp lệ ở lại', async () => {
      quyen.set([]);
      await dung('/');
      expect(loc.truyVanGuiDi(truyVan({ status: 'active', roleId: 'r1' }))).toStrictEqual(
        truyVan({ status: 'active' }),
      );
    });
  });

  describe('Áp dụng — commit ghi URL đúng một lần', () => {
    it('apply với draft đủ hai tiêu chí: MỘT lần ghi, page về 1, URL mang roleId và status', async () => {
      await dung('/?page=3');
      loc.bo.set('roleId', 'r1');
      loc.bo.set('status', 'locked');

      loc.bo.apply();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(queryParamsLanGhi(0)).toStrictEqual({
        page: null,
        roleId: 'r1',
        status: 'locked',
      });
      expect(thamSoUrl('roleId')).toBe('r1');
      expect(thamSoUrl('status')).toBe('locked');
      expect(thamSoUrl('page')).toBeNull();
    });

    it('apply GIỮ cỡ trang đang dùng — pageSize trên URL ở lại, chỉ trang về 1', async () => {
      await dung('/?page=3&pageSize=50');
      loc.bo.set('status', 'locked');

      loc.bo.apply();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('pageSize')).toBe('50');
      expect(thamSoUrl('page')).toBeNull();
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('thiếu core.role.read: apply với draft mang roleId KHÔNG ghi khoá roleId, chỉ status', async () => {
      quyen.set([]);
      await dung('/');
      loc.bo.set('roleId', 'r1');
      loc.bo.set('status', 'active');

      loc.bo.apply();
      await onDinh();

      expect(Object.keys(queryParamsLanGhi(0))).not.toContain('roleId');
      expect(thamSoUrl('roleId')).toBeNull();
      expect(thamSoUrl('status')).toBe('active');
    });

    it('apply với draft đã xoá hết: gỡ cả hai tham số khỏi URL, vẫn là một lần ghi', async () => {
      await dung('/?roleId=r1&status=locked');
      loc.bo.resetDraft();

      loc.bo.apply();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual([]);
    });

    it('apply không đụng từ khoá ô tìm và khoá ngoài panel trên URL', async () => {
      await dung('/?searchText=abc&khac=9');
      loc.bo.set('status', 'active');

      loc.bo.apply();
      await onDinh();

      expect(thamSoUrl('searchText')).toBe('abc');
      expect(thamSoUrl('khac')).toBe('9');
      expect(thamSoUrl('status')).toBe('active');
    });
  });

  describe('gỡ chip — goChip', () => {
    it('gỡ chip status: một lần ghi, status đi, roleId ở lại', async () => {
      await dung('/?roleId=r1&status=locked');

      loc.goChip('status');
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('status')).toBeNull();
      expect(thamSoUrl('roleId')).toBe('r1');
    });

    it('gỡ chip roleId: một lần ghi, roleId đi, status ở lại', async () => {
      await dung('/?roleId=r1&status=locked');

      loc.goChip('roleId');
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('roleId')).toBeNull();
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('gỡ chip từ khoá: một lần ghi ngay (không chờ ngừng gõ), searchText đi, điều kiện của panel ở lại', async () => {
      await dung('/?searchText=abc&roleId=r1&status=locked');

      loc.goChip('searchText');
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('searchText')).toBeNull();
      expect(thamSoUrl('roleId')).toBe('r1');
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('khoá lạ (kể cả khoá cũ của chip đơn vị đã bỏ): goChip không ghi URL', async () => {
      await dung('/?status=locked');

      loc.goChip('don-vi');
      loc.goChip('khong-co-chip-nay');
      await onDinh();

      expect(navigate).not.toHaveBeenCalled();
      expect(thamSoUrl('status')).toBe('locked');
    });

    it('gỡ chip từ khoá huỷ lần ghi từ khoá còn đang chờ ngừng gõ: chữ cũ không ghi đè lại sau đó', async () => {
      await dung('/?searchText=abc');
      list.setSearchText('moi-go');

      loc.goChip('searchText');
      await cho(QUA_NGUNG_GO_MS);

      expect(thamSoUrl('searchText')).toBeNull();
    });
  });

  describe('"Xoá hết" của panel — xoaHet', () => {
    it('bản nháp về trống VÀ áp ngay bằng một lần ghi; từ khoá ô tìm ở lại', async () => {
      await dung('/?searchText=abc&roleId=r1&status=locked');

      loc.xoaHet();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(loc.bo.draft()).toStrictEqual({ roleId: '', status: '' });
      expect(thamSoUrl('roleId')).toBeNull();
      expect(thamSoUrl('status')).toBeNull();
      expect(thamSoUrl('searchText')).toBe('abc');
    });

    it('bản nháp trống NGAY sau khi gọi, không chờ URL đổi mới kéo draft về theo applied', async () => {
      await dung('/?roleId=r1&status=locked');
      loc.bo.set('status', 'active');

      loc.xoaHet();

      expect(loc.bo.draft()).toStrictEqual({ roleId: '', status: '' });
    });

    it('vai trò vừa chọn trong ô nhưng chưa áp: xoá hết thì ô lọc trống', async () => {
      await dung('/');
      loc.tim.seed([{ id: 'r1', name: 'Kế toán', isSystem: false }]);
      loc.chonVaiTro('r1');
      expect(loc.giaTriO()).toBe('r1');

      loc.xoaHet();
      await onDinh();

      expect(loc.giaTriO()).toBeNull();
    });
  });

  describe('"Xoá bộ lọc" — xoaTatCa (luật 11: một lần ghi, một lần tải)', () => {
    it('từ khoá và mọi điều kiện của panel đi trong ĐÚNG MỘT lần ghi URL', async () => {
      await dung('/?searchText=abc&roleId=r1&status=locked');

      loc.xoaTatCa();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual([]);
    });

    it('khoá ngoài panel trên URL được gửi lại nguyên: không bị gỡ cùng', async () => {
      await dung('/?searchText=abc&status=locked&khac=9');

      loc.xoaTatCa();
      await onDinh();

      expect(khoaUrl()).toStrictEqual(['khac']);
      expect(thamSoUrl('khac')).toBe('9');
    });

    it('page về 1: tham số page bị gỡ', async () => {
      await dung('/?page=4&status=locked');

      loc.xoaTatCa();
      await onDinh();

      expect(thamSoUrl('page')).toBeNull();
    });

    it('tab (tên dùng chung, luật 8) ở lại', async () => {
      await dung('/?tab=chi-tiet&status=locked');

      loc.xoaTatCa();
      await onDinh();

      expect(thamSoUrl('tab')).toBe('chi-tiet');
    });

    it('thiếu core.role.read: status vẫn gỡ, khoá ngoài panel vẫn ở lại, vẫn một lần ghi', async () => {
      quyen.set([]);
      await dung('/?status=locked&khac=9');

      loc.xoaTatCa();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual(['khac']);
    });

    it('thiếu core.role.read mà URL còn roleId: roleId cũng gỡ (đổi 11/11, trước đó roleId ở lại), vẫn một lần ghi', async () => {
      quyen.set([]);
      await dung('/?roleId=r1&status=locked&khac=9');

      loc.xoaTatCa();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(thamSoUrl('roleId')).toBeNull();
      expect(khoaUrl()).toStrictEqual(['khac']);
    });

    it('status lạ trên URL: xoaTatCa gỡ nó cùng từ khoá trong một lần ghi', async () => {
      await dung('/?searchText=abc&status=la&khac=9');

      loc.xoaTatCa();
      await onDinh();

      expect(navigate).toHaveBeenCalledTimes(1);
      expect(khoaUrl()).toStrictEqual(['khac']);
    });

    it('huỷ lần ghi từ khoá còn đang chờ ngừng gõ: chữ vừa gõ không ghi đè URL sau nhịp ngừng gõ', async () => {
      await dung('/?searchText=abc&status=locked');
      list.setSearchText('moi-go');

      loc.xoaTatCa();
      await cho(QUA_NGUNG_GO_MS);

      expect(thamSoUrl('searchText')).toBeNull();
      expect(navigate).toHaveBeenCalledTimes(1);
    });
  });

  describe('chip điều kiện', () => {
    it('không đơn vị, không điều kiện: không có chip nào', async () => {
      await dung('/');
      expect(loc.chips()).toStrictEqual([]);
    });

    it('có tên đơn vị: KHÔNG có chip đơn vị (người dùng chốt 2026-11-17 — tên đơn vị ở thanh trên cùng)', async () => {
      tenDonVi.set('Công ty A');
      await dung('/');

      expect(loc.chips()).toStrictEqual([]);
    });

    it('có từ khoá: chip searchText mang đúng chữ trên URL', async () => {
      await dung('/?searchText=nguyen');
      expect(loc.chips()).toStrictEqual([
        { key: 'searchText', label: 'nguoiDung.timKiem.nhan', value: 'nguyen' },
      ]);
    });

    it('status=active: chip trạng thái dịch khoá "hoạt động"', async () => {
      await dung('/?status=active');
      expect(loc.chips()).toStrictEqual([
        {
          key: 'status',
          label: 'nguoiDung.loc.trangThai',
          value: 'nguoiDung.trangThai.hoatDong',
        },
      ]);
    });

    it('status=locked: chip trạng thái dịch khoá "đã khoá"', async () => {
      await dung('/?status=locked');
      expect(loc.chips().map((c) => c.value)).toStrictEqual(['nguoiDung.trangThai.daKhoa']);
    });

    it('đủ ba chip: từ khoá, vai trò, trạng thái theo đúng thứ tự', async () => {
      tenDonVi.set('Công ty A');
      chiTiet.mockReturnValue(of(vaiTro('r1', 'Kế toán')));
      await dung('/?searchText=abc&roleId=r1&status=active');

      expect(loc.chips().map((c) => c.key)).toStrictEqual(['searchText', 'roleId', 'status']);
    });
  });

  describe('chip vai trò — tra tên theo roleId trên URL', () => {
    it('tên đã có trong gợi ý của ô: dùng luôn, không gọi GET /roles/{id}', async () => {
      await dung('/');
      loc.tim.seed([{ id: 'r1', name: 'Kế toán', isSystem: false }]);

      await diDen('/?roleId=r1');

      expect(chiTiet).not.toHaveBeenCalled();
      expect(loc.chips()).toStrictEqual([
        { key: 'roleId', label: 'nguoiDung.loc.vaiTro', value: 'Kế toán' },
      ]);
    });

    it('tên chưa có: tra đúng MỘT lần theo id, chip hiện tên tra được', async () => {
      chiTiet.mockReturnValue(of(vaiTro('r1', 'Kế toán')));
      await dung('/?roleId=r1');

      expect(chiTiet).toHaveBeenCalledTimes(1);
      expect(chiTiet).toHaveBeenCalledWith('r1');
      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Kế toán']);
    });

    it('tên tra được seed vào gợi ý: ô lọc hiện tên đó thay vì trống', async () => {
      chiTiet.mockReturnValue(of(vaiTro('r1', 'Kế toán')));
      await dung('/?roleId=r1');

      expect(loc.luaChon()).toStrictEqual([
        { key: 'r1', label: 'Kế toán', description: undefined },
      ]);
      expect(loc.giaTriO()).toBe('r1');
    });

    it('đang chờ tra tên: chưa có chip vai trò và ô lọc trống, không hiện khoá thô', async () => {
      chiTiet.mockReturnValue(new Subject<VaiTro>());
      await dung('/?roleId=r1');

      expect(loc.chips().map((c) => c.key)).not.toContain('roleId');
      expect(loc.giaTriO()).toBeNull();
    });

    it('tra tên hỏng: không chip vai trò, không ném lỗi', async () => {
      chiTiet.mockReturnValue(throwError(() => new Error('500')));
      await dung('/?roleId=r1&status=locked');

      expect(loc.chips().map((c) => c.key)).toStrictEqual(['status']);
    });

    it('tra tên hỏng một lần không làm chết luồng: roleId khác đến sau vẫn tra được', async () => {
      chiTiet.mockImplementation((id) =>
        id === 'r1' ? throwError(() => new Error('500')) : of(vaiTro(id, 'Nhân sự')),
      );
      await dung('/?roleId=r1');
      expect(loc.chips()).toStrictEqual([]);

      await diDen('/?roleId=r2');

      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Nhân sự']);
    });

    it('roleId đổi khi lượt tra cũ còn bay: lượt cũ bị huỷ THẬT, tên về muộn của nó không hiện', async () => {
      const cu = new Subject<VaiTro>();
      const moi = new Subject<VaiTro>();
      chiTiet.mockImplementation((id) => (id === 'r1' ? cu : moi));
      await dung('/?roleId=r1');
      expect(cu.observed).toBe(true);

      await diDen('/?roleId=r2');
      expect(cu.observed).toBe(false);

      cu.next(vaiTro('r1', 'Tên cũ'));
      await onDinh();
      expect(loc.chips().map((c) => c.key)).not.toContain('roleId');

      moi.next(vaiTro('r2', 'Tên mới'));
      await onDinh();
      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Tên mới']);
    });

    it('roleId đổi sang giá trị chưa biết tên: chip KHÔNG hiện tên của roleId trước dưới giá trị mới', async () => {
      chiTiet.mockImplementation((id) =>
        id === 'r1' ? of(vaiTro('r1', 'Kế toán')) : new Subject<VaiTro>(),
      );
      await dung('/?roleId=r1');
      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Kế toán']);

      await diDen('/?roleId=r2');

      expect(loc.chips().map((c) => c.key)).not.toContain('roleId');
    });

    it('roleId bị gỡ khỏi URL: chip vai trò biến mất', async () => {
      chiTiet.mockReturnValue(of(vaiTro('r1', 'Kế toán')));
      await dung('/?roleId=r1');
      expect(loc.chips().map((c) => c.key)).toContain('roleId');

      await diDen('/');

      expect(loc.chips().map((c) => c.key)).not.toContain('roleId');
    });

    it('Back/Forward tới lại roleId cũ: tra lại theo URL, không dựa vào lần nạp đầu', async () => {
      chiTiet.mockImplementation((id) => of(vaiTro(id, id === 'r1' ? 'Kế toán' : 'Nhân sự')));
      await dung('/?roleId=r1');
      await diDen('/?roleId=r2');
      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Nhân sự']);

      await diDen('/?roleId=r1');

      expect(loc.chips().map((c) => c.value)).toStrictEqual(['Kế toán']);
    });

    it('roleId rỗng trên URL (`?roleId=`): không tra tên, không chip', async () => {
      await dung('/?roleId=');

      expect(chiTiet).not.toHaveBeenCalled();
      expect(loc.chips()).toStrictEqual([]);
    });

    it('thiếu core.role.read: không tra tên, không chip vai trò dù URL mang roleId', async () => {
      quyen.set([]);
      await dung('/?roleId=r1&status=locked');

      expect(chiTiet).not.toHaveBeenCalled();
      expect(loc.chips().map((c) => c.key)).toStrictEqual(['status']);
    });
  });

  describe('ô chọn vai trò trong panel', () => {
    it('chọn một mục có trong gợi ý: vào bản nháp, chưa áp, chưa ghi URL', async () => {
      await dung('/');
      loc.tim.seed([{ id: 'r1', name: 'Kế toán', isSystem: false }]);

      loc.chonVaiTro('r1');
      await onDinh();

      expect(loc.bo.draft().roleId).toBe('r1');
      expect(loc.bo.applied().roleId).toBe('');
      expect(loc.giaTriO()).toBe('r1');
      expect(navigate).not.toHaveBeenCalled();
    });

    it('bỏ chọn (null): bản nháp về rỗng, ô trống', async () => {
      await dung('/');
      loc.tim.seed([{ id: 'r1', name: 'Kế toán', isSystem: false }]);
      loc.chonVaiTro('r1');

      loc.chonVaiTro(null);

      expect(loc.bo.draft().roleId).toBe('');
      expect(loc.giaTriO()).toBeNull();
    });

    it('chọn khoá không có trong gợi ý (chưa biết tên): bản nháp nhận khoá nhưng ô trống, không hiện khoá thô', async () => {
      await dung('/');

      loc.chonVaiTro('r-la');

      expect(loc.bo.draft().roleId).toBe('r-la');
      expect(loc.giaTriO()).toBeNull();
      expect(loc.luaChon()).toStrictEqual([]);
    });

    it('kết quả tìm đổi và không còn mục đã chọn: mục đó vẫn nằm cuối gợi ý để ô còn nhãn', async () => {
      await dung('/');
      timKiem.mockReturnValue(of(trang(vaiTro('r1', 'Kế toán'), vaiTro('r2', 'Nhân sự'))));
      loc.timVaiTro('a');
      loc.chonVaiTro('r1');

      timKiem.mockReturnValue(of(trang(vaiTro('r3', 'Quản trị'))));
      loc.timVaiTro('q');

      expect(loc.luaChon().map((o) => o.key)).toStrictEqual(['r3', 'r1']);
      expect(loc.giaTriO()).toBe('r1');
    });

    it('mục đã chọn còn trong kết quả tìm: không thêm lần hai vào gợi ý', async () => {
      await dung('/');
      timKiem.mockReturnValue(of(trang(vaiTro('r1', 'Kế toán'), vaiTro('r2', 'Nhân sự'))));
      loc.timVaiTro('a');

      loc.chonVaiTro('r1');

      expect(loc.luaChon().map((o) => o.key)).toStrictEqual(['r1', 'r2']);
    });

    it('mở panel lại: bản nháp về điều kiện đang áp, gợi ý chỉ còn kết quả tìm mới', async () => {
      await dung('/');
      timKiem.mockReturnValue(of(trang(vaiTro('r1', 'Kế toán'))));
      loc.timVaiTro('a');
      loc.chonVaiTro('r1');

      loc.moPanel();
      timKiem.mockReturnValue(of(trang(vaiTro('r3', 'Quản trị'))));
      loc.timVaiTro('q');

      expect(loc.bo.draft().roleId).toBe('');
      expect(loc.luaChon().map((o) => o.key)).toStrictEqual(['r3']);
    });

    it('mở panel khi đang lọc một vai trò: bản nháp bắt đầu từ vai trò đó', async () => {
      chiTiet.mockReturnValue(of(vaiTro('r1', 'Kế toán')));
      await dung('/?roleId=r1');
      loc.chonVaiTro(null);

      loc.moPanel();

      expect(loc.bo.draft().roleId).toBe('r1');
      expect(loc.giaTriO()).toBe('r1');
    });
  });

  describe('tìm vai trò và Thử lại', () => {
    it('timVaiTro gửi đúng chuỗi người dùng gõ cho dịch vụ tìm', async () => {
      await dung('/');

      loc.timVaiTro('ke toan');

      expect(timKiem).toHaveBeenCalledWith('ke toan');
    });

    it('thuLaiTim phát lại ĐÚNG chuỗi tìm gần nhất', async () => {
      await dung('/');
      loc.timVaiTro('ke');
      loc.timVaiTro('ke toan');
      timKiem.mockClear();

      loc.thuLaiTim();

      expect(timKiem).toHaveBeenCalledTimes(1);
      expect(timKiem).toHaveBeenCalledWith('ke toan');
    });

    it('thuLaiTim khi chưa tìm lần nào: tìm chuỗi rỗng (danh sách đầu), không ném lỗi', async () => {
      await dung('/');

      loc.thuLaiTim();

      expect(timKiem).toHaveBeenCalledWith('');
    });

    it('lần tìm lỗi: câu lỗi nằm ở tim.error() để lớp nổi hiện; thuLaiTim tìm lại được', async () => {
      await dung('/');
      timKiem.mockReturnValue(throwError(() => new Error('mạng')));
      loc.timVaiTro('ke');
      expect(loc.tim.error()).not.toBeNull();

      timKiem.mockReturnValue(of(trang(vaiTro('r1', 'Kế toán'))));
      loc.thuLaiTim();

      expect(loc.tim.error()).toBeNull();
      expect(loc.tim.options().map((o) => o.key)).toStrictEqual(['r1']);
    });
  });
});
