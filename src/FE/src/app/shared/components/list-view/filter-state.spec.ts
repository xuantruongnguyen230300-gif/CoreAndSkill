import { signal } from '@angular/core';

import { FilterState } from './filter-state';

interface Loc {
  status: string;
  roleId: string;
  groups: string[];
}

const MAC_DINH: Loc = { status: '', roleId: '', groups: [] };

describe('FilterState', () => {
  describe('không option nào — giữ điều kiện đang áp trong chính nó, như NXT', () => {
    it('khởi tạo: applied và draft bằng mặc định, không điều kiện nào đang áp', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      expect(s.applied()).toEqual(MAC_DINH);
      expect(s.draft()).toEqual(MAC_DINH);
      expect(s.activeCount()).toBe(0);
      expect(s.dirty()).toBe(false);
      expect(s.draftActive()).toBe(false);
    });

    it('set sửa bản nháp, chưa đụng applied; apply chép nháp sang applied', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      s.set('status', 'locked');
      expect(s.draft().status).toBe('locked');
      expect(s.applied().status).toBe('');
      expect(s.dirty()).toBe(true);
      expect(s.draftActive()).toBe(true);

      s.apply();
      expect(s.applied().status).toBe('locked');
      expect(s.dirty()).toBe(false);
      expect(s.activeCount()).toBe(1);
      expect(s.isActive('status')).toBe(true);
      expect(s.isActive('roleId')).toBe(false);
    });

    it('"" và [] đều là không lọc: đặt rồi trả về mặc định thì không đếm', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      s.set('status', 'x');
      s.set('groups', ['a']);
      s.apply();
      expect(s.activeCount()).toBe(2);

      s.set('status', '');
      s.set('groups', []);
      s.apply();
      expect(s.activeCount()).toBe(0);
    });

    it('toggle thêm hay bỏ một phần tử của tiêu chí kiểu mảng', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      s.toggle('groups', 'a', true);
      s.toggle('groups', 'b', true);
      s.toggle('groups', 'a', true);
      expect(s.draft().groups).toEqual(['b', 'a']);
      s.toggle('groups', 'b', false);
      expect(s.draft().groups).toEqual(['a']);
    });

    it('edit chép applied sang draft; resetDraft đưa draft về mặc định mà KHÔNG áp', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      s.set('status', 'locked');
      s.apply();
      s.set('status', 'dang-go-do');
      s.edit();
      expect(s.draft().status).toBe('locked');

      s.resetDraft();
      expect(s.draft()).toEqual(MAC_DINH);
      expect(s.applied().status).toBe('locked');
    });

    it('clear(key) gỡ một điều kiện đang áp, clearAll gỡ hết', () => {
      const s = new FilterState<Loc>(MAC_DINH);
      s.set('status', 'locked');
      s.set('roleId', 'r1');
      s.apply();

      s.clear('status');
      expect(s.applied()).toEqual({ ...MAC_DINH, roleId: 'r1' });

      s.clearAll();
      expect(s.applied()).toEqual(MAC_DINH);
    });
  });

  describe('option source — applied phái sinh từ nguồn', () => {
    it('applied = defaults gộp với khoá của defaults mà source mang; khoá ngoài defaults bị bỏ', () => {
      const nguon = signal<Record<string, string>>({ status: 'locked', laLung: 'x' });
      const s = new FilterState<Loc>(MAC_DINH, { source: () => nguon() as Partial<Loc> });
      expect(s.applied()).toEqual({ status: 'locked', roleId: '', groups: [] });
      expect(s.activeCount()).toBe(1);
    });

    it('nguồn đổi → applied đổi theo, và draft về theo applied (phần đang sửa bị bỏ)', () => {
      const nguon = signal<Partial<Loc>>({});
      const s = new FilterState<Loc>(MAC_DINH, { source: () => nguon() });
      s.set('roleId', 'dang-go-do');
      expect(s.dirty()).toBe(true);

      nguon.set({ status: 'active' });

      expect(s.applied().status).toBe('active');
      expect(s.draft()).toEqual({ ...MAC_DINH, status: 'active' });
      expect(s.dirty()).toBe(false);
    });

    it('so theo GIÁ TRỊ: nguồn phát đối tượng mới mà giá trị y nguyên thì phần đang sửa được giữ', () => {
      const nguon = signal<Partial<Loc>>({ status: 'active' });
      const s = new FilterState<Loc>(MAC_DINH, { source: () => nguon() });
      s.set('roleId', 'dang-go-do');

      nguon.set({ status: 'active' });

      expect(s.draft().roleId).toBe('dang-go-do');
    });

    it('nguồn mất khoá (Back, gỡ khỏi URL) → khoá đó về mặc định', () => {
      const nguon = signal<Partial<Loc>>({ status: 'active', roleId: 'r1' });
      const s = new FilterState<Loc>(MAC_DINH, { source: () => nguon() });
      nguon.set({ roleId: 'r1' });
      expect(s.applied().status).toBe('');
      expect(s.activeCount()).toBe(1);
    });
  });

  describe('option commit — ghi qua commit, applied đổi khi source đổi', () => {
    function dung() {
      const nguon = signal<Partial<Loc>>({ status: 'active' });
      const commit = vi.fn<(v: Loc) => void>();
      const s = new FilterState<Loc>(MAC_DINH, { source: () => nguon(), commit });
      return { nguon, commit, s };
    }

    it('apply() gọi commit đúng một lần với bản nháp, KHÔNG ghi applied', () => {
      const { commit, s } = dung();
      s.set('roleId', 'r1');
      s.apply();

      expect(commit).toHaveBeenCalledTimes(1);
      expect(commit).toHaveBeenCalledWith({ status: 'active', roleId: 'r1', groups: [] });
      expect(s.applied().roleId, 'applied chỉ đổi khi source đổi').toBe('');
    });

    it('clear(key) tính giá trị mới từ applied rồi commit đúng một lần', () => {
      const { commit, s } = dung();
      s.clear('status');

      expect(commit).toHaveBeenCalledTimes(1);
      expect(commit).toHaveBeenCalledWith(MAC_DINH);
      expect(s.applied().status).toBe('active');
    });

    it('clearAll() commit mặc định đúng một lần', () => {
      const { commit, s } = dung();
      s.clearAll();

      expect(commit).toHaveBeenCalledTimes(1);
      expect(commit).toHaveBeenCalledWith(MAC_DINH);
    });

    it('vòng đủ: commit → nguồn đổi → applied và draft theo', () => {
      const { nguon, commit, s } = dung();
      commit.mockImplementation((v) => nguon.set({ status: v.status, roleId: v.roleId }));
      s.set('roleId', 'r1');
      s.apply();

      expect(s.applied()).toEqual({ status: 'active', roleId: 'r1', groups: [] });
      expect(s.dirty()).toBe(false);
    });
  });
});
