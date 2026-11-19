import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import type { Mocked } from 'vitest';

import { AuthService } from '../../../../../core/auth/auth.service';
import { ApiFailureError } from '../../../../../core/http/api-result.model';
import { NguoiDungService } from '../../../nguoi-dung/services/nguoi-dung.service';
import type { QuyenVaiTro } from '../../models/quyen-vai-tro.model';
import type { VaiTro } from '../../models/vai-tro.model';
import { VaiTroService } from '../../services/vai-tro.service';
import { ChiTietVaiTroPage } from './chi-tiet-vai-tro.page';

@Component({ template: '' })
class DanhSachStub {}

const VAI_TRO: VaiTro = {
  id: 'r1',
  name: 'Kế toán',
  description: 'Duyệt chứng từ kế toán',
  isSystem: false,
  userCount: 2,
  createdAt: null,
  version: 'v1',
};

const QUYEN: QuyenVaiTro = {
  roleId: 'r1',
  version: 'v1',
  screens: [
    {
      resourceKey: 'core.user',
      nameKey: 'resource.core.user',
      moduleKey: null,
      displayOrder: 10,
      actions: [
        {
          permissionId: 'p-r',
          code: 'core.user.read',
          action: 'read',
          nameKey: 'permission.core.user.read',
          isStandard: true,
          granted: true,
        },
        {
          permissionId: 'p-c',
          code: 'core.user.create',
          action: 'create',
          nameKey: 'permission.core.user.create',
          isStandard: true,
          granted: false,
        },
      ],
    },
  ],
};

const KHONG_TIM_THAY = new ApiFailureError(
  {
    success: false,
    data: null,
    error: {
      code: 'CORE.ROLE.NOT_FOUND',
      type: 'NotFound',
      message: 'x',
      messageParams: null,
      fieldErrors: null,
    },
    traceId: 't',
  },
  404,
);

/**
 * Trang chi tiết vai trò (Design/Screens/11-vai-tro.md mục *Chi tiết vai trò*): nối store ↔ `CheckMatrix` ↔ thanh chân
 * bằng DOM thật. Luật của từng phần ở `chi-tiet-vai-tro.store.spec.ts`, `bang-quyen-vai-tro.spec.ts`; ở đây chỉ chứng minh
 * các phần ráp đúng và gác theo khoá.
 */
describe('ChiTietVaiTroPage — ba phần, bảng quyền, thanh chân', () => {
  let service: Mocked<Pick<VaiTroService, 'chiTiet' | 'quyen' | 'luuQuyen' | 'sua' | 'tao'>>;
  let nguoiDung: Mocked<Pick<NguoiDungService, 'theoVaiTro'>>;
  let quyen: Set<string>;

  beforeEach(() => {
    quyen = new Set(['core.role.read', 'core.role.update', 'core.role.grant', 'core.user.read']);
    service = {
      chiTiet: vi.fn<VaiTroService['chiTiet']>().mockReturnValue(of(VAI_TRO)),
      quyen: vi.fn<VaiTroService['quyen']>().mockReturnValue(of(QUYEN)),
      luuQuyen: vi.fn<VaiTroService['luuQuyen']>().mockReturnValue(of('v2')),
      sua: vi.fn<VaiTroService['sua']>(),
      tao: vi.fn<VaiTroService['tao']>(),
    };
    nguoiDung = {
      theoVaiTro: vi
        .fn<NguoiDungService['theoVaiTro']>()
        .mockReturnValue(of({ items: [], page: 1, pageSize: 20, totalCount: 0 })),
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideRouter([
          { path: 'vai-tro', component: DanhSachStub },
          { path: 'vai-tro/:id', component: ChiTietVaiTroPage },
        ]),
        { provide: VaiTroService, useValue: service },
        { provide: NguoiDungService, useValue: nguoiDung },
        {
          provide: AuthService,
          useValue: {
            coQuyen: (ma: string) => quyen.has(ma),
            nguoiDung: () => ({ id: 'u-minh' }),
            lamMoiPhien: vi.fn().mockResolvedValue(undefined),
          },
        },
      ],
    });
  });

  async function mo(id = 'r1'): Promise<{ harness: RouterTestingHarness; root: HTMLElement }> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/vai-tro/${id}`, ChiTietVaiTroPage);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    return { harness, root: harness.routeNativeElement as HTMLElement };
  }

  const oTick = (root: HTMLElement, key: string): HTMLInputElement =>
    root.querySelector<HTMLInputElement>(`[data-cell-key="${key}"] input[type="checkbox"]`)!;
  const nutChan = (root: HTMLElement): HTMLButtonElement[] =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('core-action-bar button'));

  it('mở trang: hai lời đọc chạy một lần; tiêu đề là tên vai trò; đủ ba phần có neo thông-tin, quyền, nguoi-dung', async () => {
    const { root } = await mo();

    expect(service.chiTiet).toHaveBeenCalledExactlyOnceWith('r1');
    expect(service.quyen).toHaveBeenCalledExactlyOnceWith('r1');
    expect(root.querySelector('h1')?.textContent).toContain('Kế toán');
    expect(
      Array.from(root.querySelectorAll('section.core-object-page-section')).map((s) => s.id),
    ).toEqual(['thong-tin', 'quyen', 'nguoi-dung']);
    expect(root.querySelector('#thong-tin')?.textContent).toContain('Duyệt chứng từ kế toán');
  });

  it('bảng quyền dựng từ danh mục: hàng, ô theo cột chuẩn, ô đang cấp được tick', async () => {
    const { root } = await mo();

    expect(root.querySelector('core-check-matrix')).not.toBeNull();
    expect(oTick(root, 'p-r').checked).toBe(true);
    expect(oTick(root, 'p-c').checked).toBe(false);
    expect(root.querySelector('th[scope="row"]')?.textContent).toContain('core.user');
  });

  it('đủ quyền ghi: thanh chân có "Huỷ thay đổi" rồi "Lưu quyền" (nút chính cuối), cả hai khoá khi chưa đổi', async () => {
    const { root } = await mo();

    const nut = nutChan(root);
    expect(nut.map((n) => n.textContent?.trim())).toEqual([
      'vaiTro.quyen.huyThayDoi',
      'vaiTro.quyen.luu',
    ]);
    // `Button` khoá bằng `aria-disabled` (giữ focus), không bằng thuộc tính `disabled` của phần tử.
    expect(nut.every((n) => n.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(root.querySelector('core-alert[data-tone="info"]')).toBeNull();
  });

  it('tick Thêm khi Xem đã bật → có thay đổi, nút mở khoá; bấm Lưu quyền gửi version của trang và đủ mọi ô', async () => {
    const { harness, root } = await mo();

    oTick(root, 'p-c').click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(nutChan(root)[1].getAttribute('aria-disabled')).toBeNull();
    expect(root.querySelector('core-action-bar')?.textContent).toContain('vaiTro.quyen.coThayDoi');

    nutChan(root)[1].click();
    await harness.fixture.whenStable();

    expect(service.luuQuyen).toHaveBeenCalledTimes(1);
    const [id, payload] = service.luuQuyen.mock.calls[0];
    expect(id).toBe('r1');
    expect(payload.version).toBe('v1');
    expect(payload.entries).toEqual([
      { permissionId: 'p-r', granted: true },
      { permissionId: 'p-c', granted: true },
    ]);
  });

  it('thiếu core.role.grant: Alert info "chỉ đọc", KHÔNG thanh chân, mọi ô readonly và bấm không đổi gì', async () => {
    quyen.delete('core.role.grant');
    const { harness, root } = await mo();

    expect(root.textContent).toContain('vaiTro.quyen.chiXem');
    expect(root.querySelector('core-action-bar')).toBeNull();
    expect(oTick(root, 'p-c').getAttribute('aria-readonly')).toBe('true');
    oTick(root, 'p-c').click();
    harness.detectChanges();
    expect(oTick(root, 'p-c').checked).toBe(false);
  });

  it('thiếu core.role.update: không nút "Sửa…" ở đầu trang', async () => {
    quyen.delete('core.role.update');
    const { root } = await mo();

    expect(root.querySelector('[corePageActions] button')).toBeNull();
  });

  it('có core.role.update: nút "Sửa…" ở đầu trang mở hộp sửa của danh sách, mang token của trang', async () => {
    const { harness, root } = await mo();
    const nut = root.querySelector<HTMLButtonElement>('[corePageActions] button')!;
    expect(nut.textContent).toContain('vaiTro.hanhDong.sua');

    nut.click();
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(document.querySelector<HTMLInputElement>('input#vai-tro-ten')?.value).toBe('Kế toán');
    expect(document.querySelector<HTMLTextAreaElement>('textarea#vai-tro-mo-ta')?.value).toBe(
      'Duyệt chứng từ kế toán',
    );
  });

  it('thiếu core.user.read: khu Người dùng vẫn có mặt nhưng chỉ nêu số người; không gọi GET /users', async () => {
    quyen.delete('core.user.read');
    const { root } = await mo();

    expect(root.querySelector('#nguoi-dung')?.textContent).toContain(
      'vaiTro.chiTiet.nguoiDungKhongQuyen',
    );
    expect(root.querySelector('#nguoi-dung core-data-grid')).toBeNull();
    expect(nguoiDung.theoVaiTro).not.toHaveBeenCalled();
  });

  it('có core.user.read: khu Người dùng đọc người mang đúng vai trò; rỗng thì hiện câu "chưa có người dùng nào"', async () => {
    const { root } = await mo();

    expect(nguoiDung.theoVaiTro).toHaveBeenCalledExactlyOnceWith('r1', 1, 20);
    expect(root.querySelector('#nguoi-dung core-data-grid')).not.toBeNull();
    expect(root.querySelector('#nguoi-dung')?.textContent).toContain(
      'vaiTro.chiTiet.nguoiDungTrong.tieuDe',
    );
  });

  it('404 CORE.ROLE.NOT_FOUND: thân trang là EmptyState record-not-found với đường về danh sách; không ObjectPage', async () => {
    service.chiTiet.mockReturnValue(throwError(() => KHONG_TIM_THAY));
    service.quyen.mockReturnValue(throwError(() => KHONG_TIM_THAY));
    const { root } = await mo('khong-co');

    expect(root.querySelector('core-object-page')).toBeNull();
    expect(root.querySelector('core-empty-state')?.textContent).toContain(
      'vaiTro.chiTiet.khongTimThay',
    );
    expect(root.querySelector('core-empty-state a')?.textContent).toContain(
      'vaiTro.chiTiet.veDanhSach',
    );
  });
});
