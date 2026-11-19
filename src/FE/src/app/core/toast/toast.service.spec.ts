import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { type ToastDismissReason, ToastService } from './toast.service';

/** Design/Components/Toast.md — bốn tone `thanhCong`, `thongTin`, `canhBao`, `loi`; mọi toast tự tắt. */
describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    service = TestBed.inject(ToastService);
  });

  function theoDoi(ref: {
    afterDismissed: { subscribe: (f: (r: ToastDismissReason) => void) => unknown };
  }) {
    const lyDo: ToastDismissReason[] = [];
    ref.afterDismissed.subscribe((r) => lyDo.push(r));
    return lyDo;
  }

  it('danhSach() rỗng khi chưa có thông báo nào', () => {
    expect(service.danhSach()).toStrictEqual([]);
  });

  describe('bốn tone — một hình dạng', () => {
    it.each(['thanhCong', 'thongTin', 'canhBao', 'loi'] as const)(
      '%s() đẩy một toast mang tone và câu',
      (tone) => {
        service[tone]('Câu thông báo.');

        expect(service.danhSach()).toStrictEqual([{ id: 1, tone, summary: 'Câu thông báo.' }]);
      },
    );

    it('details và action tuỳ chọn, đi theo mọi tone; vắng thì không có khoá', () => {
      service.canhBao('Đã thêm 5 dòng', {
        details: 'Cột lạ: Khối.',
        action: { id: 'tai', label: 'Tải dòng lỗi' },
      });
      service.loi('Không lưu được');

      expect(service.danhSach()).toStrictEqual([
        {
          id: 1,
          tone: 'canhBao',
          summary: 'Đã thêm 5 dòng',
          details: 'Cột lạ: Khối.',
          action: { id: 'tai', label: 'Tải dòng lỗi' },
        },
        { id: 2, tone: 'loi', summary: 'Không lưu được' },
      ]);
    });

    it('không còn giuLai: không toast nào ở lại tới khi đóng', () => {
      expect('giuLai' in service).toBe(false);
    });
  });

  describe('danh sách là trạng thái', () => {
    it('hai thông báo liên tiếp trong cùng một nhịp → cả hai nằm trong danh sách, cũ nhất trước', () => {
      service.thongTin('Một.');
      service.thanhCong('Hai.');

      expect(service.danhSach().map((t) => t.summary)).toStrictEqual(['Một.', 'Hai.']);
    });

    it('mỗi lần đẩy tăng id — hai toast TRÙNG NỘI DUNG là hai lần hiện khác nhau', () => {
      const a = service.thanhCong('Trùng nội dung.');
      const b = service.thanhCong('Trùng nội dung.');

      expect(b.id).toBeGreaterThan(a.id);
      expect(service.danhSach()).toHaveLength(2);
    });

    it('không trần: nhiều toast cùng lúc đều ở lại tới khi tự rời', () => {
      for (let i = 1; i <= 5; i++) service.thongTin(`Toast ${i}.`);

      expect(service.danhSach()).toHaveLength(5);
    });

    it('dismiss(id) chỉ gỡ toast đó; id lạ thì không làm gì', () => {
      const a = service.thanhCong('A.');
      service.thanhCong('B.');

      service.dismiss(a.id);
      service.dismiss(999);

      expect(service.danhSach().map((t) => t.summary)).toStrictEqual(['B.']);
    });

    it('clear() gỡ mọi toast', () => {
      service.thanhCong('A.');
      service.loi('B.');

      service.clear();

      expect(service.danhSach()).toStrictEqual([]);
    });
  });

  describe('ToastRef', () => {
    it('dismiss() gỡ toast và afterDismissed phát "dismiss" đúng một lần rồi hoàn tất', () => {
      const ref = service.thanhCong('A.');
      const lyDo = theoDoi(ref);
      let xong = false;
      ref.afterDismissed.subscribe({ complete: () => (xong = true) });

      ref.dismiss();
      ref.dismiss();

      expect(service.danhSach()).toStrictEqual([]);
      expect(lyDo).toStrictEqual(['dismiss']);
      expect(xong).toBe(true);
    });

    it('dismiss(id, lyDo) của service chuyển lý do của component tới afterDismissed', () => {
      const a = service.thanhCong('A.');
      const b = service.thongTin('B.');
      const lyDoA = theoDoi(a);
      const lyDoB = theoDoi(b);

      service.dismiss(a.id, 'timeout');
      service.dismiss(b.id, 'close');

      expect(lyDoA).toStrictEqual(['timeout']);
      expect(lyDoB).toStrictEqual(['close']);
    });

    it('clear() phát "dismiss" cho mọi ref', () => {
      const a = theoDoi(service.thanhCong('A.'));
      const b = theoDoi(service.canhBao('B.'));

      service.clear();

      expect([a, b]).toStrictEqual([['dismiss'], ['dismiss']]);
    });
  });

  describe('nút hành động — kichHoat, afterAction', () => {
    it('kichHoat phát action.id cho afterAction của đúng toast, mỗi lần bấm, và không gỡ toast', () => {
      const a = service.canhBao('A', { action: { id: 'tai', label: 'Tải' } });
      const b = service.canhBao('B', { action: { id: 'tai', label: 'Tải' } });
      const nhanA: string[] = [];
      const nhanB: string[] = [];
      a.afterAction.subscribe((x) => nhanA.push(x));
      b.afterAction.subscribe((x) => nhanB.push(x));

      service.kichHoat(a.id, 'tai');
      service.kichHoat(a.id, 'tai');

      expect(nhanA).toEqual(['tai', 'tai']);
      expect(nhanB).toEqual([]);
      expect(service.danhSach()).toHaveLength(2);
    });

    it('kichHoat với actionId lạ hay toast không có hành động thì bỏ qua', () => {
      const a = service.canhBao('A', { action: { id: 'tai', label: 'Tải' } });
      const b = service.canhBao('B');
      const nhan: string[] = [];
      a.afterAction.subscribe((x) => nhan.push(x));
      b.afterAction.subscribe((x) => nhan.push(x));
      service.kichHoat(a.id, 'khac');
      service.kichHoat(b.id, 'tai');
      expect(nhan).toEqual([]);
    });

    it('dismiss(id, "close") phát lý do close cho afterDismissed và hoàn tất afterAction', () => {
      const ref = service.canhBao('A', { action: { id: 'tai', label: 'Tải' } });
      const lyDo: string[] = [];
      let xong = false;
      ref.afterDismissed.subscribe((r) => lyDo.push(r));
      ref.afterAction.subscribe({ complete: () => (xong = true) });
      service.dismiss(ref.id, 'close');
      expect(lyDo).toEqual(['close']);
      expect(xong).toBe(true);
    });

    it('toast không nút: afterAction không bao giờ phát', () => {
      let phat = false;
      service.thanhCong('T').afterAction.subscribe(() => (phat = true));
      expect(phat).toBe(false);
    });
  });
});
