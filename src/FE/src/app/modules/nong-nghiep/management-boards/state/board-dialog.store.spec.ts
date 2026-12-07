import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import type { BoardMemberPayload, BoardMemberUpdatePayload } from '../models/management-board.dto';
import { BoardDialogStore } from './board-dialog.store';

const ok = (data: unknown): object => ({ success: true, data, error: null, traceId: 't' });

describe('BoardDialogStore — hộp Thêm / Sửa thành viên ban quản lý (spec màn 49, BQL-BR-01…05)', () => {
  let store: BoardDialogStore;
  let http: HttpTestingController;
  const hooks = { saved: vi.fn() };

  beforeEach(() => {
    hooks.saved.mockReset();
    const translate = { instant: (key: string) => key } as unknown as TranslateService;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        BoardDialogStore,
        { provide: TranslateService, useValue: translate },
      ],
    });
    store = TestBed.inject(BoardDialogStore);
    http = TestBed.inject(HttpTestingController);
  });

  it('Thêm: nạp ứng viên của nhóm (một lời gọi); ba ô bắt buộc; Loại vai trò, Vai trò tối đa 100 ký tự (card §5)', () => {
    store.openCreate('g1', hooks);
    http
      .expectOne((r) => r.url === '/nong-nghiep/management-boards/household-candidates')
      .flush(ok([{ householdId: 'h1', householdCode: 'NH-1', householdName: 'Nguyễn Thị Xuân' }]));
    expect(store.open()).toBe(true);
    expect(store.householdOptions().map((o) => o.key)).toEqual(['h1']);
    const c = store.form.controls;
    expect(store.form.invalid).toBe(true);
    c.householdId.setValue('h1');
    c.roleType.setValue('x'.repeat(101));
    c.roleName.setValue('Phó nhóm');
    expect(c.roleType.hasError('maxlength')).toBe(true);
    c.roleType.setValue('Điều hành');
    expect(store.form.valid).toBe(true);
  });

  it('mở từ dòng nông hộ ("Gán vai trò ban quản lý…"): ô Nông hộ điền sẵn kể cả khi ngoài danh sách ứng viên', () => {
    store.openCreate('g1', hooks, { id: 'h9', name: 'Lê Văn Lý' });
    http.expectOne((r) => r.url.endsWith('/household-candidates')).flush(ok([]));
    expect(store.form.controls.householdId.value).toBe('h9');
    expect(store.householdOptions()).toEqual([{ key: 'h9', label: 'Lê Văn Lý' }]);
  });

  it('Thêm xong: POST đủ bốn field, đóng hộp, báo nơi dùng tải lại', () => {
    store.openCreate('g1', hooks, { id: 'h9', name: 'Lê Văn Lý' });
    http.expectOne((r) => r.url.endsWith('/household-candidates')).flush(ok([]));
    store.form.controls.roleType.setValue(' Điều hành ');
    store.form.controls.roleName.setValue('Phó nhóm');
    store.submit();
    const post = http.expectOne((r) => r.method === 'POST');
    expect(post.request.body as BoardMemberPayload).toEqual({
      productionGroupId: 'g1',
      householdId: 'h9',
      roleType: 'Điều hành',
      roleName: 'Phó nhóm',
    });
    post.flush(ok({ id: 'b-new' }));
    expect(hooks.saved).toHaveBeenCalledTimes(1);
    expect(store.open()).toBe(false);
  });

  it('Sửa: nông hộ chỉ đọc, không đổi người; PUT chỉ mang vai trò và version', () => {
    store.openEdit(
      {
        id: 'b1',
        productionGroupId: 'g1',
        householdId: 'h1',
        householdName: 'Nguyễn Thị Xuân',
        roleType: 'Điều hành',
        roleName: 'Trưởng nhóm',
        version: '7',
      },
      hooks,
    );
    expect(store.isEdit()).toBe(true);
    expect(store.titleKey()).toBe('nongNghiep.managementBoards.form.titleEdit');
    expect(store.householdOptions().map((o) => o.label)).toEqual(['Nguyễn Thị Xuân']);
    store.form.controls.roleName.setValue('Phó nhóm');
    store.form.controls.roleName.markAsDirty();
    store.submit();
    const put = http.expectOne(
      (r) => r.method === 'PUT' && r.url.endsWith('/management-boards/b1'),
    );
    expect(put.request.body as BoardMemberUpdatePayload).toEqual({
      roleType: 'Điều hành',
      roleName: 'Phó nhóm',
      version: '7',
    });
    put.flush(ok(null));
    expect(hooks.saved).toHaveBeenCalledTimes(1);
  });
});
