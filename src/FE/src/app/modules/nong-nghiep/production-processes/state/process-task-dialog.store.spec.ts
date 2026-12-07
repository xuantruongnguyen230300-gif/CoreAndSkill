import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { traLoiYeuCauConTreo } from '../../shared/testing/tra-loi-yeu-cau-treo.testing';
import type { ProcessNode } from '../models/production-process.model';
import { ProcessTaskDialogStore, type TaskResult } from './process-task-dialog.store';
import { newNode } from './process-tree';

function setup(): ProcessTaskDialogStore {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(),
      provideHttpClientTesting(),
      ProcessTaskDialogStore,
      { provide: TranslateService, useValue: { instant: (k: string) => k } },
    ],
  });
  return TestBed.inject(ProcessTaskDialogStore);
}

function openCreate(store: ProcessTaskDialogStore): { result: () => TaskResult | null } {
  let got: TaskResult | null = null;
  store.openFor({ mode: 'create', parentPath: [0, 0] }, null, '1.1.1', 'ha', (r) => (got = r));
  return { result: () => got };
}


describe('ProcessTaskDialogStore — hộp công việc mẫu (spec màn 53)', () => {
  afterEach(() => traLoiYeuCauConTreo(TestBed.inject(HttpTestingController)));

  it('bản nháp để trống tên và ngày: [Xong] vẫn đưa kết quả ra, không gọi máy chủ ghi', () => {
    const store = setup();
    const { result } = openCreate(store);
    store.submit();
    expect(store.open()).toBe(false);
    expect(result()?.name).toBe('');
    expect(result()?.task.startDay).toBeNull();
    expect(result()?.task.endDay).toBeNull();
    expect(result()?.task.materials).toEqual([]);
  });

  it('ngày ngoài 1–3650 hay không nguyên chặn [Xong] và hộp ở lại', () => {
    const store = setup();
    const { result } = openCreate(store);
    store.form.controls.startDay.setValue('0');
    store.form.controls.endDay.setValue('3651');
    store.submit();
    expect(store.open()).toBe(true);
    expect(result()).toBeNull();
    expect(store.errors().startDay).toBe(
      'nongNghiep.productionProcesses.task.validation.dayInvalid',
    );
    expect(store.errors().endDay).toBe('nongNghiep.productionProcesses.task.validation.dayInvalid');
    expect(store.failedSubmits()).toBe(1);
  });

  it('ngày kết thúc nhỏ hơn ngày bắt đầu bị chặn; đổi ngày bắt đầu thì xét lại ngày kết thúc', () => {
    const store = setup();
    openCreate(store);
    store.form.controls.endDay.setValue('5');
    store.form.controls.startDay.setValue('9');
    expect(store.form.controls.endDay.errors).not.toBeNull();
    store.form.controls.startDay.setValue('5');
    expect(store.form.controls.endDay.errors).toBeNull();
  });

  it('[Xong] hợp lệ trả ngày là số, ba cờ, định mức nhân công là số', () => {
    const store = setup();
    const { result } = openCreate(store);
    store.form.patchValue({
      name: '  Cày xới đất ',
      isRequired: true,
      startDay: '1',
      endDay: '7',
      laborCostType: 'Công làm đất',
      laborNorm: '16,5',
    });
    store.submit();
    expect(result()).toMatchObject({
      name: 'Cày xới đất',
      task: {
        isRequired: true,
        needsTechnicalCheck: false,
        startDay: 1,
        endDay: 7,
        laborCostType: 'Công làm đất',
        laborNorm: 16.5,
      },
    });
  });

  it('định mức âm bị chặn', () => {
    const store = setup();
    openCreate(store);
    store.form.controls.laborNorm.setValue('-1');
    store.submit();
    expect(store.open()).toBe(true);
    expect(store.errors().laborNorm).toBe(
      'nongNghiep.productionProcesses.task.validation.normInvalid',
    );
  });

  it('dòng nguyên vật liệu: thêm tối đa 50, vật tư lặp bị chặn, dòng chưa chọn vật tư bị chặn', () => {
    const store = setup();
    openCreate(store);
    for (let i = 0; i < 60; i += 1) store.addMaterial();
    expect(store.materialCount()).toBe(50);
    expect(store.materialsFull()).toBe(true);

    store.form.controls.materials.clear();
    store.addMaterial();
    store.addMaterial();
    store.form.controls.materials.at(0).controls.material.setValue('PESTICIDE:a');
    store.form.controls.materials.at(1).controls.material.setValue('PESTICIDE:a');
    store.submit();
    expect(store.open()).toBe(true);
    expect(store.materialErrors(1).material).toBe(
      'nongNghiep.productionProcesses.task.validation.materialRepeated',
    );
    expect(store.tabErrors().materials).toBeGreaterThan(0);
  });

  it('Sửa một công việc điền sẵn giá trị và giữ cờ lặp chu kỳ chưa có ô', () => {
    const store = setup();
    const node: ProcessNode = {
      ...newNode('task'),
      name: 'Bón lót',
      task: {
        instruction: 'Rải đều',
        isRequired: false,
        needsTechnicalCheck: true,
        needsApproval: false,
        isRecurring: true,
        startDay: 3,
        endDay: 4,
        laborCostType: '',
        laborNorm: null,
        materials: [
          {
            materialGroup: 'FERTILIZER',
            materialId: 'pb-1',
            name: 'Phân hữu cơ',
            unit: 'kg',
            norm: 20,
            active: false,
          },
        ],
      },
    };
    let got: TaskResult | null = null;
    store.openFor({ mode: 'edit', path: [0] }, node, '1', 'ha', (r) => (got = r));
    expect(store.form.controls.name.value).toBe('Bón lót');
    expect(store.form.controls.startDay.value).toBe('3');
    expect(store.materialCount()).toBe(1);
    // vật tư đã ngừng hoạt động của chính dòng vẫn có trong danh sách của dòng đó
    expect(store.optionsFor(0).map((o) => o.label)).toEqual(['Phân hữu cơ']);
    store.form.markAsDirty();
    store.submit();
    expect(got).toMatchObject({
      name: 'Bón lót',
      task: {
        isRecurring: true,
        materials: [{ materialGroup: 'FERTILIZER', materialId: 'pb-1', norm: 20, active: false }],
      },
    });
  });

  it('đóng khi đã sửa thì hỏi bỏ thay đổi; chưa sửa thì đóng ngay; chế độ xem không hỏi', () => {
    const store = setup();
    openCreate(store);
    store.cancel();
    expect(store.open()).toBe(false);

    openCreate(store);
    store.form.controls.name.setValue('x');
    store.form.markAsDirty();
    store.cancel();
    expect(store.open()).toBe(true);
    expect(store.confirmDiscard()).toBe(true);
    store.discard();
    expect(store.open()).toBe(false);

    store.openFor({ mode: 'view', path: [0] }, newNode('task'), '1', 'ha', () => undefined);
    expect(store.isView()).toBe(true);
    store.cancel();
    expect(store.open()).toBe(false);
  });
});
