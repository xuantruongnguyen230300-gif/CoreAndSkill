import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { AuthService } from '../../../../../core/auth/auth.service';
import { createDiseaseRegulationsScreen } from '../../../disease-regulations/disease-regulations.screen';
import type { DiseaseRegulation } from '../../../disease-regulations/models/disease-regulation.model';
import { DiseaseRegulationsService } from '../../../disease-regulations/services/disease-regulations.service';
import { ConfirmActionStore } from '../../state/confirm-action.store';
import { CATALOG_SCREEN } from '../catalog-screen.token';
import { CatalogDeleteStore } from './catalog-delete.store';
import { CatalogRowMenu } from './catalog-row-menu';

const RECORD = (status: 'active' | 'inactive'): DiseaseRegulation => ({
  id: 'r1',
  code: '',
  name: 'Xử lý sâu tơ',
  source: 'enterprise',
  status,
  libraryKey: null,
  createdAt: null,
  createdBy: null,
  updatedAt: null,
  updatedBy: null,
  version: 'v7',
  field: 'crop',
  cropSpeciesId: 's1',
  cropSpeciesName: 'Tía tô',
  cropSpeciesIsActive: true,
  diseaseId: null,
  diseaseName: null,
  diseaseIsActive: null,
  standard: null,
  description: 'Mô tả',
});

describe('CatalogRowMenu — menu `…` của màn có lệnh đổi trạng thái riêng (spec màn 54)', () => {
  const setActive = vi.fn(() => of(undefined));
  const ask = vi.fn();
  const removeAsk = vi.fn();

  function setup(keys: readonly string[]): CatalogRowMenu {
    setActive.mockClear();
    ask.mockClear();
    removeAsk.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        CatalogRowMenu,
        { provide: CATALOG_SCREEN, useValue: createDiseaseRegulationsScreen(true) },
        { provide: DiseaseRegulationsService, useValue: { setActive } },
        { provide: AuthService, useValue: { coQuyen: (k: string) => keys.includes(k) } },
        { provide: TranslateService, useValue: { instant: (k: string) => k } },
        { provide: ConfirmActionStore, useValue: { ask } },
        { provide: CatalogDeleteStore, useValue: { ask: removeAsk } },
      ],
    });
    return TestBed.inject(CatalogRowMenu);
  }

  const STATUS = 'nong-nghiep.disease-regulations.update-status';
  const DELETE = 'nong-nghiep.disease-regulations.delete';

  it('bật khi màn khai statusCommand; bản ghi Hoạt động có Ngừng hoạt động…, bản ngừng có Kích hoạt lại', () => {
    const menu = setup([STATUS, DELETE]);
    expect(menu.enabled).toBe(true);
    expect(menu.items(RECORD('active')).map((i) => i.key)).toEqual(['deactivate', 'delete']);
    expect(menu.items(RECORD('inactive')).map((i) => i.key)).toEqual(['activate', 'delete']);
    expect(menu.items(RECORD('active')).at(-1)?.danger).toBe(true);
  });

  it('thiếu khoá thì mục KHÔNG có (CH-BR-08): chỉ có Xoá khi thiếu update-status, không gì khi thiếu cả hai', () => {
    expect(
      setup([DELETE])
        .items(RECORD('active'))
        .map((i) => i.key),
    ).toEqual(['delete']);
    TestBed.resetTestingModule();
    expect(
      setup([STATUS])
        .items(RECORD('active'))
        .map((i) => i.key),
    ).toEqual(['deactivate']);
    TestBed.resetTestingModule();
    expect(setup([]).items(RECORD('active'))).toEqual([]);
  });

  it('Ngừng hoạt động hỏi xác nhận mức warning, lệnh riêng gửi version của dòng; xong thì tải lại', () => {
    const menu = setup([STATUS, DELETE]);
    const reload = vi.fn();
    menu.select('deactivate', RECORD('active'), reload);
    const request = ask.mock.calls[0][0];
    expect(request.severity).toBe('warning');
    expect(request.notFoundCode).toBe('NONGNGHIEP.DISEASE_REGULATION.NOT_FOUND');
    request.run().subscribe();
    expect(setActive).toHaveBeenCalledWith('r1', false, 'v7');
    request.done();
    expect(reload).toHaveBeenCalled();

    menu.select('activate', RECORD('inactive'), reload);
    ask.mock.calls[1][0].run().subscribe();
    expect(setActive).toHaveBeenLastCalledWith('r1', true, 'v7');
  });

  it('Xoá đi đường hộp xoá của khuôn danh mục', () => {
    const menu = setup([STATUS, DELETE]);
    const record = RECORD('active');
    menu.select('delete', record, vi.fn());
    expect(removeAsk).toHaveBeenCalledWith(record);
    expect(ask).not.toHaveBeenCalled();
  });
});
