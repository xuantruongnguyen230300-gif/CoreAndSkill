import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, computed, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { type DongGia, cauHinhThu, taoDong } from './data-grid-host.testing';
import { CoreDataGridCell } from './data-grid-cell.directive';
import { CoreDataGrid } from './data-grid.component';
import { DataGridHarness } from './data-grid.harness';
import type { DataGridColumn } from './data-grid.types';

/** Cột do nơi dùng cấp từ ngoài — dòng không có trường cùng khoá, hàm đọc giá trị đi cùng cột (ADR-0152 quyết định 5). */
interface CotNgoai {
  readonly key: string;
  readonly labelKey: string;
  readonly value: (row: DongGia) => string;
}

/**
 * DataGrid.md *Cột do nơi dùng cấp từ ngoài*, `Cần chốt` 10: màn khai MỘT mẫu `coreDataGridCell` trong khối `@for`
 * theo cột ngoài. Ca này ghim kết quả thử thật: truy vấn nội dung của lưới có nhận mẫu nằm trong `@for` của template
 * màn host hay không, và nhận khi danh sách cột ngoài đổi.
 */
@Component({
  imports: [CoreDataGrid, CoreDataGridCell],
  template: `
    <core-data-grid
      label="Danh sách thử"
      [rowKey]="khoa"
      [columns]="cot()"
      [rows]="dong"
      [totalCount]="20"
      state="ready"
    >
      @for (c of cotNgoai(); track c.key) {
        <ng-template [coreDataGridCell]="c.key" [coreDataGridCellOf]="dong" let-row>{{
          c.value(row)
        }}</ng-template>
      }
    </core-data-grid>
  `,
})
class ChuMauNgoai {
  readonly dong = taoDong(1, 3);
  readonly cotNgoai = signal<readonly CotNgoai[]>([
    { key: 'maNv', labelKey: 'k.maNv', value: (d) => `MNV-${d.id}` },
    { key: 'phong', labelKey: 'k.phong', value: (d) => `P${d.id * 10}` },
  ]);
  readonly cot = computed<DataGridColumn[]>(() => [
    { key: 'userName', labelKey: 'k.userName', identifier: true, width: '12rem' },
    { key: 'fullName', labelKey: 'k.fullName', grow: true, width: '12rem' },
    ...this.cotNgoai().map((c) => ({ key: c.key, labelKey: c.labelKey, width: '8rem' })),
  ]);
  readonly khoa = (r: DongGia): number => r.id;
}

describe('CoreDataGrid — mẫu ô lặp theo cột ngoài trong @for của màn host', () => {
  let fixture: ComponentFixture<ChuMauNgoai>;
  let host: ChuMauNgoai;
  let luoi: DataGridHarness;

  beforeEach(async () => {
    cauHinhThu();
    fixture = TestBed.createComponent(ChuMauNgoai);
    host = fixture.componentInstance;
    await fixture.whenStable();
    luoi = await TestbedHarnessEnvironment.loader(fixture).getHarness(DataGridHarness);
  });

  it('một mẫu trong @for in giá trị của chính cột đó, theo từng dòng', async () => {
    expect(await luoi.getCell(0, 'maNv')).toBe('MNV-1');
    expect(await luoi.getCell(2, 'maNv')).toBe('MNV-3');
    expect(await luoi.getCell(1, 'phong')).toBe('P20');
  });

  it('danh sách cột ngoài đổi: mẫu theo kịp, cột bỏ biến mất', async () => {
    host.cotNgoai.set([{ key: 'phong', labelKey: 'k.phong', value: (d) => `Phòng ${d.id}` }]);
    await fixture.whenStable();
    expect(await luoi.getCell(0, 'phong')).toBe('Phòng 1');
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-col="maNv"]')).toBeNull();
  });
});
