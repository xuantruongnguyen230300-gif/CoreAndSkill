import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import {
  TranslateLoader,
  type TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, of } from 'rxjs';

import { CheckMatrixHarness } from '../check-matrix.harness';
import { CoreCheckMatrix } from './check-matrix';
import type { CheckMatrixCell, CheckMatrixColumn, CheckMatrixGroup } from './check-matrix.types';

const BAN_DICH: TranslationObject = {
  chung: {
    bangDanhDau: {
      nhanO: '{{cot}} — {{hang}}',
      khongApDung: 'Không áp dụng',
      daDoi: 'đã đổi, chưa lưu',
      dangTaiLai: 'Đang tải lại dữ liệu.',
      tuBat: '{{cot}} của {{hang}} cũng được bật.',
      tuBoHang: 'Mọi ô của {{hang}} cũng được bỏ.',
      chonTatCa: 'Chọn tất cả các ô',
      chonCot: 'Chọn cột {{cot}} cho mọi hàng',
      chonHang: 'Chọn mọi ô của {{hang}}',
      chonNhom: 'Chọn mọi ô của nhóm {{nhom}}',
      khongDoiDuoc: 'Không có ô nào đổi được.',
      chonNhieu: 'Đã chọn {{soO}} ô ({{phamVi}}).',
      boNhieu: 'Đã bỏ {{soO}} ô ({{phamVi}}).',
    },
  },
};

class TranslateLoaderGia extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of(BAN_DICH);
  }
}

const o = (key: string, lockedReason?: string): CheckMatrixCell => ({
  key,
  label: key,
  baseline: false,
  lockedReason,
});

const COT: readonly CheckMatrixColumn[] = [
  { key: 'read', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
];

/** Hai nhóm; hàng "Vai trò" có ô riêng khoá; hàng "Đơn vị" chỉ có Xem. */
const NHOM: readonly CheckMatrixGroup[] = [
  {
    key: 'a',
    label: 'Quản trị',
    rows: [
      { key: 'nd', label: 'Người dùng', cells: { read: o('nd.r'), create: o('nd.c') }, extras: [] },
      {
        key: 'vt',
        label: 'Vai trò',
        cells: { read: o('vt.r'), create: o('vt.c') },
        extras: [{ ...o('vt.lock', 'Bất biến'), label: 'Khoá' }],
      },
    ],
  },
  {
    key: 'b',
    label: 'Danh mục',
    rows: [{ key: 'dm', label: 'Đơn vị', cells: { read: o('dm.r') }, extras: [] }],
  },
];

@Component({
  imports: [CoreCheckMatrix],
  template: `
    <core-check-matrix
      label="Quyền"
      rowHeaderLabel="Màn hình"
      extraColumnLabel="Khác"
      requiredColumn="read"
      [columns]="cot"
      [groups]="nhom()"
      [(value)]="giaTri"
      [readonly]="chiDoc()"
      [readonlyReason]="chiDoc() ? 'Chỉ đọc.' : null"
      [loading]="dangTai()"
    />
  `,
})
class HostComponent {
  readonly cot = COT;
  readonly nhom = signal<readonly CheckMatrixGroup[]>(NHOM);
  readonly giaTri = signal<readonly string[]>([]);
  readonly chiDoc = signal(false);
  readonly dangTai = signal(false);
}

describe('CoreCheckMatrix — ô tổng "chọn tất cả" (Design/Components/CheckMatrix.md)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let matrix: CheckMatrixHarness;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const tick = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    await tick();
    matrix = await TestbedHarnessEnvironment.harnessForFixture(fixture, CheckMatrixHarness);
  });

  it('ô tổng là checkbox thật có tên truy cập: cả bảng, từng cột, từng nhóm, từng hàng', () => {
    const ten = (chon: string): string | null | undefined =>
      el().querySelector<HTMLInputElement>(`${chon} input`)?.labels?.[0]?.textContent?.trim();
    expect(ten('[data-bulk="all"]')).toBe('Chọn tất cả các ô');
    expect(ten('[data-bulk="col:read"]')).toBe('Chọn cột Xem cho mọi hàng');
    expect(ten('[data-bulk="group:a"]')).toBe('Chọn mọi ô của nhóm Quản trị');
    expect(ten('[data-bulk="row:nd"]')).toBe('Chọn mọi ô của Người dùng');
    expect(el().querySelectorAll('[data-bulk] input[type="checkbox"]').length).toBe(1 + 2 + 2 + 3);
  });

  it('ô tổng cả bảng: bật mọi ô đổi được (ô khoá giữ nguyên), rồi bấm lại thì tắt', async () => {
    await matrix.toggleBulk({ all: true });
    expect(new Set(host.giaTri())).toEqual(new Set(['nd.r', 'nd.c', 'vt.r', 'vt.c', 'dm.r']));
    expect(host.giaTri()).not.toContain('vt.lock');
    expect(await matrix.getBulk({ all: true })).toBe(true);
    expect(await matrix.getAnnouncement()).toContain('Đã chọn');

    await matrix.toggleBulk({ all: true });
    expect(host.giaTri()).toEqual([]);
    expect(await matrix.getBulk({ all: true })).toBe(false);
    expect(await matrix.getAnnouncement()).toBe('Đã bỏ 5 ô (Quyền).');
  });

  it('một phần được chọn: ô tổng ở trạng thái nửa chừng; bấm vào thì bật hết', async () => {
    host.giaTri.set(['nd.r', 'nd.c']);
    await tick();
    expect(await matrix.getBulk({ all: true })).toBe('mixed');
    expect(await matrix.getBulk({ group: 'a' })).toBe('mixed');
    expect(await matrix.getBulk({ group: 'b' })).toBe(false);
    expect(await matrix.getBulk({ column: 'read' })).toBe('mixed');

    await matrix.toggleBulk({ all: true });
    expect(await matrix.getBulk({ all: true })).toBe(true);
    expect(host.giaTri()).toContain('dm.r');
  });

  it('ô đầu cột Thêm: bật Thêm của mọi màn và kéo theo Xem cùng hàng, đọc số ô đổi', async () => {
    await matrix.toggleBulk({ column: 'create' });
    expect(new Set(host.giaTri())).toEqual(new Set(['nd.c', 'vt.c', 'nd.r', 'vt.r']));
    expect(await matrix.getBulk({ column: 'create' })).toBe(true);
    expect(await matrix.getBulk({ column: 'read' })).toBe('mixed');
    expect(await matrix.getAnnouncement()).toBe('Đã chọn 4 ô (Thêm).');
  });

  it('ô đầu cột Xem: tắt Xem của mọi màn kéo cả hàng tắt, hàng bị ô khoá giữ thì nguyên', async () => {
    host.giaTri.set(['nd.r', 'nd.c', 'vt.r', 'vt.c', 'dm.r', 'vt.lock']);
    await tick();
    // Vai trò có ô riêng bật và bất biến nên Xem của hàng đó khoá — ô cột Xem không tính hàng này.
    expect(await matrix.getBulk({ column: 'read' })).toBe(true);

    await matrix.toggleBulk({ column: 'read' });
    expect(new Set(host.giaTri())).toEqual(new Set(['vt.r', 'vt.c', 'vt.lock']));
  });

  it('ô đầu hàng: bật mọi ô của màn; tắt thì giữ ô khoá và Xem bị ô khoá giữ', async () => {
    await matrix.toggleBulk({ row: 'vt' });
    expect(new Set(host.giaTri())).toEqual(new Set(['vt.r', 'vt.c']));
    const hang = await matrix.getRow({ label: 'Vai trò' });
    expect(await hang.getBulk()).toBe(true);

    host.giaTri.set(['vt.r', 'vt.c', 'vt.lock']);
    await tick();
    expect(await hang.getBulk()).toBe(true);
    await hang.toggleBulk();
    expect(new Set(host.giaTri())).toEqual(new Set(['vt.r', 'vt.lock']));
  });

  it('ô đầu nhóm: bật mọi màn trong nhóm, không đụng nhóm khác', async () => {
    await matrix.toggleBulk({ group: 'b' });
    expect(host.giaTri()).toEqual(['dm.r']);
    expect(await matrix.getBulk({ group: 'b' })).toBe(true);
    expect(await matrix.getBulk({ group: 'a' })).toBe(false);
  });

  it('chỉ đọc cả bảng: ô tổng readonly, bấm không đổi giá trị', async () => {
    host.chiDoc.set(true);
    await tick();
    expect(await matrix.isBulkReadonly({ all: true })).toBe(true);
    expect(await matrix.isBulkReadonly({ column: 'read' })).toBe(true);
    await matrix.toggleBulk({ all: true });
    expect(host.giaTri()).toEqual([]);
  });

  it('tải lại khi đã có hàng: ô tổng readonly như mọi ô', async () => {
    host.dangTai.set(true);
    await tick();
    expect(await matrix.isBulkReadonly({ row: 'nd' })).toBe(true);
    await matrix.toggleBulk({ group: 'a' });
    expect(host.giaTri()).toEqual([]);
  });

  it('hàng không còn ô nào đổi được: ô tổng của hàng readonly', async () => {
    host.giaTri.set(['vt.lock']);
    host.nhom.set([
      {
        key: 'a',
        label: 'Quản trị',
        rows: [
          {
            key: 'vt',
            label: 'Vai trò',
            cells: {},
            extras: [{ ...o('vt.lock', 'Bất biến'), label: 'Khoá' }],
          },
        ],
      },
    ]);
    await tick();
    expect(await matrix.isBulkReadonly({ row: 'vt' })).toBe(true);
  });

  it('chưa có hàng nào (tải lần đầu): đầu bảng chỉ có chữ, không có ô tổng', async () => {
    host.nhom.set([]);
    host.dangTai.set(true);
    await tick();
    expect(el().querySelectorAll('[data-bulk]').length).toBe(0);
    expect(el().querySelector('thead th')?.textContent?.trim()).toBe('Màn hình');
  });
});
