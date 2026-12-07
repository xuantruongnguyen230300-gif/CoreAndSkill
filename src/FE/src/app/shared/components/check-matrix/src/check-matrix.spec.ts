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
import { giaTriToken } from '../../../../core/theme/do-token.testing';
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

const o = (key: string, baseline: boolean, lockedReason?: string): CheckMatrixCell => ({
  key,
  label: key,
  baseline,
  lockedReason,
});

const COT: readonly CheckMatrixColumn[] = [
  { key: 'read', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
];

const NHOM: readonly CheckMatrixGroup[] = [
  {
    key: 'core',
    label: 'Quản trị',
    rows: [
      {
        key: 'nd',
        label: 'Người dùng',
        cells: { read: o('nd.r', true), create: o('nd.c', false) },
        extras: [{ ...o('nd.lock', false), label: 'Khoá' }],
      },
      { key: 'vt', label: 'Vai trò', cells: { read: o('vt.r', false) }, extras: [] },
    ],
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
      [invalid]="loi()"
    />
  `,
})
class HostComponent {
  readonly cot = COT;
  readonly nhom = signal<readonly CheckMatrixGroup[]>(NHOM);
  readonly giaTri = signal<readonly string[]>(['nd.r']);
  readonly chiDoc = signal(false);
  readonly dangTai = signal(false);
  readonly loi = signal<readonly string[]>([]);
}

describe('CoreCheckMatrix (Design/Components/CheckMatrix.md)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let matrix: CheckMatrixHarness;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideZonelessChangeDetection(),
        // `lang` đặt ngôn ngữ dùng: thiếu nó `TranslateService` không nạp bản dịch và `translate` trả lại khoá thô.
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(TranslateLoaderGia),
        }),
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    matrix = await TestbedHarnessEnvironment.harnessForFixture(fixture, CheckMatrixHarness);
  });

  it('vẽ nhóm, hàng, cột "Khác"; hàng thiếu ô ở một cột chung vẽ dấu "—" thay ô tick', async () => {
    expect(await matrix.getGroups()).toEqual(['Quản trị']);
    const nd = await matrix.getRow({ label: 'Người dùng' });
    expect(await nd.getCell('nd.r')).toBe(true);
    expect(await nd.getCell('nd.c')).toBe(false);
    expect(await nd.getExtra('Khoá')).toBe(false);
    const vt = await matrix.getRow({ label: 'Vai trò' });
    expect(await vt.getCell('vt.c')).toBeNull();
    const el = fixture.nativeElement as HTMLElement;
    // Bốn ô dữ liệu (ô tổng đếm riêng ở `check-matrix.o-tong.spec.ts`).
    expect(el.querySelectorAll('[data-cell-key] input[type="checkbox"]').length).toBe(4);
    expect(el.textContent).toContain('Không áp dụng');
  });

  it('cấu trúc: <table> có caption, scope row, rowgroup và không role="grid"', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('table caption')?.textContent?.trim()).toBe('Quyền');
    expect(el.querySelector('table')?.getAttribute('role')).toBeNull();
    expect(el.querySelectorAll('th[scope="row"]').length).toBe(2);
    expect(el.querySelectorAll('th[scope="rowgroup"]').length).toBe(1);
    expect(el.querySelector('[role="region"]')?.getAttribute('tabindex')).toBe('0');
  });

  it('bật Thêm khi Xem tắt: tự bật Xem, đọc câu "tuBat", ô đã đổi mang dấu', async () => {
    host.giaTri.set([]);
    fixture.detectChanges();
    await fixture.whenStable();
    await matrix.toggle('nd.c');
    await fixture.whenStable();
    expect(new Set(host.giaTri())).toEqual(new Set(['nd.c', 'nd.r']));
    expect(await matrix.getAnnouncement()).toBe('Xem của Người dùng cũng được bật.');
    const nd = await matrix.getRow({ label: 'Người dùng' });
    expect(await nd.isChanged('nd.c')).toBe(true);
    // Xem có mốc bật, giờ cũng bật → không đổi; Thêm mốc tắt, giờ bật → đổi.
    expect(await nd.isChanged('nd.r')).toBe(false);
  });

  it('ô đã đổi: chấm tròn nhỏ màu chính đè góc trên phải ô tick, không đổi cỡ ô, không dải ở mép ô', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const o = (key: string) => el.querySelector<HTMLElement>(`[data-cell-key="${key}"]`)!;
    const oTick = (key: string) => o(key).querySelector<HTMLElement>('input')!;
    const truoc = o('nd.c').closest('td')!.getBoundingClientRect();
    expect(getComputedStyle(oTick('nd.c'), '::after').content).toBe('none');

    host.giaTri.set([]);
    fixture.detectChanges();
    await fixture.whenStable();
    await matrix.toggle('nd.c');
    await fixture.whenStable();

    const cham = getComputedStyle(oTick('nd.c'), '::after');
    const duong = parseFloat(giaTriToken('width', '--core-space-gap-lg'));
    expect(cham.content).not.toBe('none');
    expect(cham.position).toBe('absolute');
    expect(parseFloat(cham.width)).toBeCloseTo(duong, 0);
    expect(parseFloat(cham.height)).toBeCloseTo(duong, 0);
    expect(cham.backgroundColor).toBe(giaTriToken('backgroundColor', '--core-color-bg-primary'));
    // Ô không đổi cỡ, nền ô không còn ảnh nền dạng dải.
    const sau = o('nd.c').closest('td')!.getBoundingClientRect();
    expect(sau.width).toBeCloseTo(truoc.width, 0);
    expect(sau.height).toBeCloseTo(truoc.height, 0);
    expect(getComputedStyle(o('nd.c').closest('td')!).backgroundImage).toBe('none');
    // Ô không đổi (Xem: mốc bật, giờ bật) không có chấm.
    expect(getComputedStyle(oTick('nd.r'), '::after').content).toBe('none');
  });

  it('tắt Xem: bỏ cả hàng và đọc câu "tuBoHang"', async () => {
    host.giaTri.set(['nd.r', 'nd.c', 'nd.lock']);
    fixture.detectChanges();
    await fixture.whenStable();
    await matrix.toggle('nd.r');
    await fixture.whenStable();
    expect(host.giaTri()).toEqual([]);
    expect(await matrix.getAnnouncement()).toBe('Mọi ô của Người dùng cũng được bỏ.');
  });

  it('chỉ đọc cả bảng: mọi ô readonly, bấm không đổi giá trị', async () => {
    host.chiDoc.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(await matrix.isReadonly('nd.c')).toBe(true);
    await matrix.toggle('nd.c');
    expect(host.giaTri()).toEqual(['nd.r']);
  });

  it('tải lại khi đã có hàng: giữ hàng cũ, mọi ô readonly, thân không bị thay bằng chỗ trống', async () => {
    host.dangTai.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(await matrix.isReadonly('nd.c')).toBe(true);
    expect(await matrix.getGroups()).toEqual(['Quản trị']);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('table')?.getAttribute('aria-busy'),
    ).toBe('true');
  });

  it('khoá ở invalid → ô mang aria-invalid', async () => {
    host.loi.set(['nd.c']);
    fixture.detectChanges();
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-cell-key="nd.c"] input',
    );
    expect(input?.getAttribute('aria-invalid')).toBe('true');
  });

  it('chưa có groups và đang tải: giữ <thead>, thân trống, aria-busy', async () => {
    host.nhom.set([]);
    host.dangTai.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('thead th')?.textContent?.trim()).toBe('Màn hình');
    expect(el.querySelectorAll('input[type="checkbox"]').length).toBe(0);
    expect(el.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
  });

  it('tải lần đầu: thân cao tối thiểu sáu dòng — đầu bảng dính không che hết lớp phủ bận', async () => {
    host.nhom.set([]);
    host.dangTai.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const thanBan = el.querySelector<HTMLElement>('.core-check-matrix__busy')!;
    const dong = parseFloat(giaTriToken('height', '--core-size-row-md'));
    expect(thanBan.getBoundingClientRect().height).toBeGreaterThanOrEqual(dong * 6 - 1);
    const dau = el.querySelector<HTMLElement>('thead')!.getBoundingClientRect();
    const khung = el
      .querySelector<HTMLElement>('.core-check-matrix__frame')!
      .getBoundingClientRect();
    // Giữa khung (nơi vòng quay đứng) nằm dưới đầu bảng.
    expect(khung.top + khung.height / 2).toBeGreaterThan(dau.bottom);
  });
});
