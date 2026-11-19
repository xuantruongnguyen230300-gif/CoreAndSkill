import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Mocked } from 'vitest';
import { Observable, Subject, of, throwError } from 'rxjs';

import { XsrfTokenService } from './xsrf-token.service';
import { XsrfTokenStore } from './xsrf-token.store';

describe('XsrfTokenStore', () => {
  let store: XsrfTokenStore;
  let service: Mocked<Pick<XsrfTokenService, 'layToken'>>;

  beforeEach(() => {
    service = { layToken: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: XsrfTokenService, useValue: service },
      ],
    });
    store = TestBed.inject(XsrfTokenStore);
  });

  it('token() là null trước khi lamMoi() từng chạy', () => {
    expect(store.token()).toBeNull();
  });

  it('lamMoi() giữ token service trả về ở bộ nhớ và phát lại chính nó', () => {
    service.layToken.mockReturnValue(of('xsrf-abc'));
    let ketQua: string | undefined;
    store.lamMoi().subscribe((t) => (ketQua = t));

    expect(ketQua).toBe('xsrf-abc');
    expect(store.token()).toBe('xsrf-abc');
  });

  it('token chỉ được đặt khi service trả về, không đặt lúc bắt đầu gọi', () => {
    const phanHoi = new Subject<string>();
    service.layToken.mockReturnValue(phanHoi as Observable<string>);
    store.lamMoi().subscribe();
    expect(store.token()).toBeNull();

    phanHoi.next('muon');
    expect(store.token()).toBe('muon');
  });

  it('mặc định chuyền manTuHienLoi=false; lamMoi({ manTuHienLoi: true }) chuyền true', () => {
    service.layToken.mockReturnValue(of('a'));

    store.lamMoi().subscribe();
    expect(service.layToken).toHaveBeenCalledWith(false);

    store.lamMoi({ manTuHienLoi: true }).subscribe();
    expect(service.layToken).toHaveBeenCalledWith(true);
  });

  it('service lỗi → lỗi đi tiếp cho nơi gọi và token cũ được giữ nguyên', () => {
    service.layToken.mockReturnValue(of('cu'));
    store.lamMoi().subscribe();

    const loi = new Error('hong');
    service.layToken.mockReturnValue(throwError(() => loi));
    let nhan: unknown;
    store.lamMoi().subscribe({ error: (e: unknown) => (nhan = e) });

    expect(nhan).toBe(loi);
    expect(store.token()).toBe('cu');
  });
});
