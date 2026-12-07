import localeVi from '@angular/common/locales/vi';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  TranslateLoader,
  TranslateService,
  TranslationObject,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { Observable, firstValueFrom, from, of } from 'rxjs';

import { provideCoreI18n } from '../config/core-i18n';
import { errorInterceptor } from './error.interceptor';
import { AuthService } from '../auth/auth.service';
import { SessionExpiryHandler } from '../auth/session-expiry.handler';
import { XsrfTokenStore } from '../auth/xsrf-token.store';
import { CORE_ROUTES } from '../config/core-routes';
import {
  ApiFailure,
  ApiFailureError,
  BO_QUA_HET_PHIEN,
  MAN_TU_HIEN_LOI,
  NEN_IM_LANG,
  CO_TAC_DUNG_PHU,
} from '../http/api-result.model';
import { dichLoi } from '../http/dich-loi';
import { BEN_HIEN_LOI, type BenHienLoi, type LoiCanHien } from '../hien-loi/ben-hien-loi';
import { ToastService } from '../toast/toast.service';

/**
 * Kênh hiện lỗi giả cho cổng `BEN_HIEN_LOI` (ADR-0142): chuyển (câu, traceId) vào `loi` nên mọi ca giữ đúng giá trị
 * mong đợi của thời kênh toast — đổi bộ chọn, giữ giá trị (ADR-0141 quyết định 42). Hộp thật (gộp, xếp hàng) có spec
 * riêng: `platform/shell/hien-loi/hien-loi-bang-hop.service.spec.ts`.
 */
class KenhHopGia {
  readonly daHien: LoiCanHien[] = [];
  /** Điểm đặt spy: (câu, traceId) — đúng hai đối số của kênh toast cũ. */
  loi: (cau: string, traceId: string | null) => void = () => undefined;
}

function benGia(kenh: KenhHopGia): BenHienLoi {
  return {
    hien: (l) => {
      kenh.daHien.push(l);
      kenh.loi(l.cau, l.traceId);
    },
  };
}

/**
 * Bản dịch cố định cho test — CHỈ chứa ba khoá phía client mà interceptor/`dichLoi` tự tra (mất kết
 * nối, 5xx không envelope, phản hồi không hợp lệ — be-cqrs-handler.md §7.4) và nhãn mã theo dõi của dòng chi tiết
 * toast. Mọi mã lỗi khác KHÔNG có khoá, để bài kiểm chứng đúng cơ chế đường lùi `dichLoi()`.
 */
class FakeTranslateLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      chung: { thongBao: { maTheoDoi: 'Mã theo dõi: {{traceId}}' } },
      loi: {
        CORE: {
          CLIENT: {
            NO_CONNECTION: 'Không kết nối được tới máy chủ.',
            SERVER_UNAVAILABLE: 'Máy chủ tạm thời không phản hồi.',
            INVALID_RESPONSE: 'Phản hồi không hợp lệ (mã {{maHttp}}).',
          },
        },
      },
    });
  }
}

/**
 * Chờ một luồng LỖI và trả về lỗi nhận được. Luồng thành công thì ném, để ca đỏ — thay cho `done()`
 * cũ vốn treo tới hết hạn khi nhánh `error` không bao giờ chạy.
 */
function layLoi(nguon: Observable<unknown>): Promise<unknown> {
  return firstValueFrom(nguon).then(
    () => {
      throw new Error('Luồng phải lỗi nhưng đã thành công.');
    },
    (err: unknown) => err,
  );
}

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let hopLoi: KenhHopGia;
  let hetPhien: SessionExpiryHandler;
  let auth: AuthService;
  let xsrf: XsrfTokenStore;

  beforeEach(() => {
    hopLoi = new KenhHopGia();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: BEN_HIEN_LOI, useFactory: () => benGia(hopLoi) },
        provideCoreI18n({
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: ['/i18n/'],
        }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(FakeTranslateLoader),
        }),
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/',
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    hetPhien = TestBed.inject(SessionExpiryHandler);
    auth = TestBed.inject(AuthService);
    xsrf = TestBed.inject(XsrfTokenStore);
    // Nạp xong bản dịch trước khi test đọc translate.instant() — FakeTranslateLoader phát đồng bộ.
    TestBed.inject(TranslateService);
  });

  afterEach(() => httpMock.verify());

  it('cổng hiện lỗi nhận mã của envelope làm khoá gộp; lỗi không envelope mang mã null (ADR-0142 quyết định 5)', async () => {
    const coEnvelope = layLoi(http.get('/co-envelope'));
    httpMock.expectOne('/co-envelope').flush(
      {
        success: false,
        data: null,
        error: {
          code: 'CORE.SYSTEM.UNEXPECTED',
          type: 'X',
          message: 'Sự cố.',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 'trace-ma',
      },
      { status: 500, statusText: 'X' },
    );
    await coEnvelope;
    const matKetNoi = layLoi(http.get('/mat-ket-noi'));
    httpMock.expectOne('/mat-ket-noi').error(new ProgressEvent('error'), { status: 0 });
    await matKetNoi;

    expect(hopLoi.daHien.map((l) => [l.ma, l.traceId])).toEqual([
      ['CORE.SYSTEM.UNEXPECTED', 'trace-ma'],
      [null, null],
    ]);
  });

  it('lỗi nghiệp vụ chung → toast lỗi hiện ĐÚNG message của BE khi FE CHƯA có khoá dịch cho mã đó', async () => {
    // Envelope dưới đây là bản SAO Y NGUYÊN kết quả một lần gọi thật tới endpoint thử của B0
    // (docs/contracts/diagnostics.md — GET /api/v1/core/diagnostics/probe?outcome=failure),
    // gọi bằng curl lúc thi công F0 — không phải hình dạng tự đoán.
    const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');
    const envelope: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.DIAGNOSTICS.PROBE_FAILURE_REQUESTED',
        type: 'BusinessRule',
        message: 'Nhánh lỗi được yêu cầu qua tham số outcome=failure.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'd710dcf2ca94a7fc3c1aaf665283a1e5',
    };

    const loiNhanDuoc = layLoi(http.get('/thu-loi'));

    httpMock
      .expectOne('/thu-loi')
      .flush(envelope, { status: 422, statusText: 'Unprocessable Entity' });

    const err = await loiNhanDuoc;
    expect(err).toBeInstanceOf(ApiFailureError);
    expect((err as ApiFailureError).message).toBe('CORE.DIAGNOSTICS.PROBE_FAILURE_REQUESTED');
    expect((err as ApiFailureError).body).toStrictEqual(envelope);
    // Không có khoá `loi.CORE.DIAGNOSTICS.PROBE_FAILURE_REQUESTED` trong vi.json ở F0 ⇒
    // dichLoi() phải rơi về ĐÚNG message do BE gửi — đây chính là mục nghiệm thu F0 §7.
    expect(loiSpy).toHaveBeenCalledWith('Nhánh lỗi được yêu cầu qua tham số outcome=failure.', {
      details: 'Mã theo dõi: d710dcf2ca94a7fc3c1aaf665283a1e5',
    });
    expect(hopLoi.daHien).toHaveLength(0);
  });

  it('mất mạng (không envelope) → hộp lỗi hiện câu dự phòng, không phải undefined hay chuỗi rỗng', async () => {
    const loiSpy = vi.spyOn(hopLoi, 'loi');

    const loiNhanDuoc = layLoi(http.get('/thu-loi'));

    httpMock.expectOne('/thu-loi').error(new ProgressEvent('network error'), { status: 0 });

    const err = await loiNhanDuoc;
    expect(err).toBeInstanceOf(ApiFailureError);
    expect((err as ApiFailureError).body).toBeNull();
    expect(loiSpy).toHaveBeenCalledWith('Không kết nối được tới máy chủ.', null);
  });

  // F45: status ngoài 0 và ngoài 5xx, không envelope → CORE.CLIENT.INVALID_RESPONSE, câu kèm status.
  it('413 (không envelope) → toast lỗi câu INVALID_RESPONSE mang đúng mã HTTP, không phải câu mất kết nối', async () => {
    const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');

    const loiNhanDuoc = layLoi(http.get('/thu-loi'));

    httpMock
      .expectOne('/thu-loi')
      .flush('<html>Payload Too Large</html>', { status: 413, statusText: 'Payload Too Large' });

    const err = await loiNhanDuoc;
    expect(err).toBeInstanceOf(ApiFailureError);
    expect((err as ApiFailureError).body).toBeNull();
    expect((err as ApiFailureError).status).toBe(413);
    expect(loiSpy).toHaveBeenCalledWith('Phản hồi không hợp lệ (mã 413).', {});
    expect(hopLoi.daHien).toHaveLength(0);
  });

  it('401 → gọi SessionExpiryHandler.handle() đúng một lần, KHÔNG mở hộp lỗi', async () => {
    const handleSpy = vi.spyOn(hetPhien, 'handle').mockReturnValue(undefined as never);
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

    const loiNhanDuoc = layLoi(http.get('/thu-loi'));

    httpMock.expectOne('/thu-loi').flush(null, { status: 401, statusText: 'Unauthorized' });

    await loiNhanDuoc;
    expect(handleSpy).toHaveBeenCalledTimes(1);
    expect(loiSpy).not.toHaveBeenCalled();
  });

  it('401 mang BO_QUA_HET_PHIEN → KHÔNG gọi SessionExpiryHandler.handle()', async () => {
    const handleSpy = vi.spyOn(hetPhien, 'handle').mockReturnValue(undefined as never);
    const ctx = new HttpContext().set(BO_QUA_HET_PHIEN, true);

    const loiNhanDuoc = layLoi(http.get('/thu-loi', { context: ctx }));

    httpMock.expectOne('/thu-loi').flush(null, { status: 401, statusText: 'Unauthorized' });

    await loiNhanDuoc;
    expect(handleSpy).not.toHaveBeenCalled();
  });

  it('lỗi mang fieldErrors → KHÔNG mở hộp lỗi, để màn tự gắn lỗi vào từng ô', async () => {
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
    const envelope = {
      success: false,
      data: null,
      error: {
        code: 'CORE.VALIDATION.FAILED',
        type: 'Validation',
        message: 'Dữ liệu không hợp lệ.',
        messageParams: null,
        fieldErrors: { email: [{ code: 'REQUIRED', messageParams: null }] },
      },
      traceId: 'trace-field',
    };

    const loiNhanDuoc = layLoi(http.post('/thu-loi', {}));

    httpMock.expectOne('/thu-loi').flush(envelope, { status: 400, statusText: 'Bad Request' });

    await loiNhanDuoc;
    expect(loiSpy).not.toHaveBeenCalled();
  });

  it('MAN_TU_HIEN_LOI → màn tự lo hiển thị, interceptor không mở hộp lỗi cho request đó', async () => {
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
    const ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true);
    const envelope = {
      success: false,
      data: null,
      error: {
        code: 'MODULE.SOME_ERROR',
        type: 'BadRequest',
        message: 'Câu message thật của BE.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-tat-toast',
    };

    const loiNhanDuoc = layLoi(http.get('/thu-loi', { context: ctx }));

    httpMock.expectOne('/thu-loi').flush(envelope, { status: 400, statusText: 'Bad Request' });

    await loiNhanDuoc;
    expect(loiSpy).not.toHaveBeenCalled();
  });

  it('403 CORE.AUTH.FORBIDDEN → làm mới quyền VÀ mở hộp lỗi (rơi xuống nhánh chung), KHÔNG điều hướng', async () => {
    const lamMoiQuyenSpy = vi.spyOn(auth, 'lamMoiQuyen').mockReturnValue(undefined as never);
    const loiSpy = vi.spyOn(hopLoi, 'loi');
    const envelope: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.FORBIDDEN',
        type: 'Forbidden',
        message: 'Bạn không có quyền thực hiện thao tác này.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-forbidden',
    };

    const loiNhanDuoc = layLoi(http.get('/thu-loi'));

    httpMock.expectOne('/thu-loi').flush(envelope, { status: 403, statusText: 'Forbidden' });

    await loiNhanDuoc;
    expect(lamMoiQuyenSpy).toHaveBeenCalledTimes(1);
    expect(loiSpy).toHaveBeenCalledWith(
      'Bạn không có quyền thực hiện thao tác này.',
      'trace-forbidden',
    );
  });

  it('403 CSRF_REJECTED → lấy token mới rồi gửi lại ĐÚNG MỘT lần, không mở hộp lỗi khi lần gửi lại thành công', async () => {
    vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
    const envelope: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.CSRF_REJECTED',
        type: 'Forbidden',
        message: 'Phiên xác thực chống giả mạo đã hết hạn.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-csrf',
    };

    const ketQua = firstValueFrom(http.post('/thu-loi', {}));

    const lanDau = httpMock.expectOne('/thu-loi');
    lanDau.flush(envelope, { status: 403, statusText: 'Forbidden' });

    const lanHai = httpMock.expectOne('/thu-loi');
    expect(lanHai.request.headers.get('X-XSRF-TOKEN')).toBe('token-moi');
    lanHai.flush({ success: true, data: null, error: null, traceId: 'trace-ok' });

    const res = await ketQua;
    expect(res).toStrictEqual({ success: true, data: null, error: null, traceId: 'trace-ok' });
    expect(loiSpy).not.toHaveBeenCalled();
  });

  it('một HttpContext DÙNG CHUNG qua hai lần CSRF_REJECTED liên tiếp → lần nào cũng được gửi lại một lần', () => {
    // Service singleton giữ một HttpContext cho mọi lệnh ghi (mẫu `private readonly ctx`).
    // HttpContext.set() sửa map TẠI CHỖ — nếu interceptor gắn cờ "đã thử lại" vào chính instance đó,
    // cờ nằm lại vĩnh viễn và lần hết hạn CSRF kế tiếp không còn được thử lại.
    vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
    vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
    const ctxDungChung = new HttpContext().set(MAN_TU_HIEN_LOI, true);
    const envelope: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.CSRF_REJECTED',
        type: 'Forbidden',
        message: 'Phiên xác thực chống giả mạo đã hết hạn.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-csrf',
    };
    const ketQua: unknown[] = [];
    const loi: unknown[] = [];

    for (let lan = 1; lan <= 2; lan++) {
      http.post('/thu-loi', {}, { context: ctxDungChung }).subscribe({
        next: (res) => ketQua.push(res),
        error: (e: unknown) => loi.push(e),
      });
      httpMock.expectOne('/thu-loi').flush(envelope, { status: 403, statusText: 'Forbidden' });
      // Lần gửi lại PHẢI xuất hiện — expectOne ném lỗi nếu không có.
      httpMock
        .expectOne('/thu-loi')
        .flush({ success: true, data: null, error: null, traceId: `trace-ok-${lan}` });
    }

    expect(loi).toStrictEqual([]);
    expect(ketQua.length).toBe(2);
    // Context của người gọi không bị gắn cờ nội bộ nào ở trạng thái bật — chỉ token của chính họ.
    // (HttpContext.get() có thể ghi giá trị MẶC ĐỊNH `false` của một token chưa có vào map; đó là
    // hành vi của Angular và vô hại — thứ phải vắng mặt là một cờ đang bật ngoài token của người gọi.)
    expect(ctxDungChung.get(MAN_TU_HIEN_LOI)).toBe(true);
    const cacTokenBat = Array.from(ctxDungChung.keys()).filter(
      (k) => k !== MAN_TU_HIEN_LOI && ctxDungChung.get(k) === true,
    );
    expect(cacTokenBat).toStrictEqual([]);
  });

  it('lần gửi lại sau CSRF_REJECTED vẫn giữ các token trên context của request gốc', () => {
    vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
    const ctx = new HttpContext().set(MAN_TU_HIEN_LOI, true).set(BO_QUA_HET_PHIEN, true);

    http.post('/thu-loi', {}, { context: ctx }).subscribe();
    httpMock.expectOne('/thu-loi').flush(
      {
        success: false,
        data: null,
        error: {
          code: 'CORE.AUTH.CSRF_REJECTED',
          type: 'Forbidden',
          message: 'x',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 't',
      },
      { status: 403, statusText: 'Forbidden' },
    );
    const lanHai = httpMock.expectOne('/thu-loi');
    expect(lanHai.request.context.get(MAN_TU_HIEN_LOI)).toBe(true);
    expect(lanHai.request.context.get(BO_QUA_HET_PHIEN)).toBe(true);
    lanHai.flush({ success: true, data: null, error: null, traceId: 'ok' });
  });

  describe('lần gửi lại sau CSRF_REJECTED THẤT BẠI — lỗi vẫn phải đi qua đúng đường dịch của interceptor', () => {
    const envelopeCsrf: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.CSRF_REJECTED',
        type: 'Forbidden',
        message: 'Phiên xác thực chống giả mạo đã hết hạn.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-csrf',
    };

    it('gửi lại bị 422 kèm fieldErrors → tới người gọi dạng ApiFailureError, không mở hộp lỗi', () => {
      vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
      const envelope: ApiFailure = {
        success: false,
        data: null,
        error: {
          code: 'CORE.TENANT.CODE_DUPLICATE',
          type: 'Conflict',
          message: 'Mã đơn vị đã tồn tại.',
          messageParams: null,
          fieldErrors: { code: [{ code: 'DUPLICATE', messageParams: null }] },
        },
        traceId: 'trace-trung-ma',
      };
      const loi: unknown[] = [];

      http.post('/thu-loi', {}).subscribe({ error: (e: unknown) => loi.push(e) });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });
      httpMock
        .expectOne('/thu-loi')
        .flush(envelope, { status: 422, statusText: 'Unprocessable Entity' });

      expect(loi.length).toBe(1);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
      expect((loi[0] as ApiFailureError).body).toStrictEqual(envelope);
      expect(loiSpy).not.toHaveBeenCalled();
    });

    it('gửi lại bị 401 → SessionExpiryHandler.handle() được gọi đúng một lần, lỗi là ApiFailureError', () => {
      vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
      const handleSpy = vi.spyOn(hetPhien, 'handle').mockReturnValue(undefined as never);
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
      const loi: unknown[] = [];

      http.post('/thu-loi', {}).subscribe({ error: (e: unknown) => loi.push(e) });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });
      httpMock.expectOne('/thu-loi').flush(null, { status: 401, statusText: 'Unauthorized' });

      expect(handleSpy).toHaveBeenCalledTimes(1);
      expect(loiSpy).not.toHaveBeenCalled();
      expect(loi.length).toBe(1);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
    });

    it('CSRF_REJECTED lần hai → KHÔNG gửi lần ba, mở hộp lỗi một lần, lỗi là ApiFailureError', () => {
      const lamMoiSpy = vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
      const loiSpy = vi.spyOn(hopLoi, 'loi');
      const loi: unknown[] = [];

      http.post('/thu-loi', {}).subscribe({ error: (e: unknown) => loi.push(e) });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });

      // afterEach → httpMock.verify() thất bại nếu còn request lần ba treo.
      expect(lamMoiSpy).toHaveBeenCalledTimes(1);
      expect(loiSpy).toHaveBeenCalledTimes(1);
      expect(loiSpy).toHaveBeenCalledWith('Phiên xác thực chống giả mạo đã hết hạn.', 'trace-csrf');
      expect(loi.length).toBe(1);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
    });
  });

  // Dùng XsrfTokenStore THẬT (không spy lamMoi) — spy che mất đường đệ quy: lamMoi() là một GET đi
  // qua chính errorInterceptor, nên nếu GET token cũng bị coi là 'CSRF_REJECTED thì thử lại' thì nó
  // gọi lamMoi() → GET mới → ... vô hạn và im lặng. BE chỉ kiểm CSRF trên lệnh KHÔNG an toàn.
  describe('CSRF_REJECTED chỉ được thử lại cho lệnh ghi — không cho GET/HEAD/OPTIONS/TRACE', () => {
    const envelopeCsrf: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.CSRF_REJECTED',
        type: 'Forbidden',
        message: 'Phiên xác thực chống giả mạo đã hết hạn.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-csrf',
    };
    const URL_TOKEN = '/core/antiforgery/token';

    it('lệnh ghi bị CSRF_REJECTED, rồi chính GET lấy token cũng bị CSRF_REJECTED → dừng ở đó, không GET lần hai, lỗi tới màn', () => {
      const loi: unknown[] = [];

      http.post('/thu-loi', {}).subscribe({ error: (e: unknown) => loi.push(e) });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });
      httpMock.expectOne(URL_TOKEN).flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });

      httpMock.expectNone(URL_TOKEN);
      expect(loi.length).toBe(1);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
    });

    for (const phuongThuc of ['GET', 'HEAD', 'OPTIONS', 'TRACE'] as const) {
      it(`${phuongThuc} nhận CSRF_REJECTED → KHÔNG lấy token mới, KHÔNG gửi lại; lỗi tới màn`, () => {
        const lamMoiSpy = vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
        const loi: unknown[] = [];

        http.request(phuongThuc, '/thu-loi').subscribe({ error: (e: unknown) => loi.push(e) });
        httpMock
          .expectOne('/thu-loi')
          .flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });

        expect(lamMoiSpy).not.toHaveBeenCalled();
        httpMock.expectNone('/thu-loi');
        expect(loi[0]).toBeInstanceOf(ApiFailureError);
      });
    }

    for (const phuongThuc of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      it(`${phuongThuc} nhận CSRF_REJECTED → vẫn được lấy token mới và gửi lại một lần`, () => {
        vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));

        http.request(phuongThuc, '/thu-loi', { body: {} }).subscribe();
        httpMock
          .expectOne('/thu-loi')
          .flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });

        const lanHai = httpMock.expectOne('/thu-loi');
        expect(lanHai.request.method).toBe(phuongThuc);
        expect(lanHai.request.headers.get('X-XSRF-TOKEN')).toBe('token-moi');
        lanHai.flush({ success: true, data: null, error: null, traceId: 't' });
      });
    }
  });
  // Tải tệp xuất đi bằng responseType:'blob' (fe-api-client.md §6.4, ADR-0062). Angular giao MỌI
  // thân phản hồi dưới dạng Blob khi đó — kể cả thân lỗi 4xx/5xx dù server gửi application/json.
  describe("tải tệp xuất — responseType:'blob'", () => {
    const URL_XUAT = '/core/users/export';

    /** Thân lỗi như trình duyệt giao cho một request blob: JSON nằm TRONG một Blob. */
    function thanBlob(envelope: unknown): Blob {
      return new Blob([JSON.stringify(envelope)], { type: 'application/json' });
    }

    /** Chờ tới khi có request tới `url` — nhánh bóc Blob là bất đồng bộ (Blob.text()). */
    async function choYeuCau(url: string) {
      for (let i = 0; i < 100; i++) {
        const dsach = httpMock.match(url);
        if (dsach.length > 0) {
          return dsach[0];
        }
        await new Promise((r) => setTimeout(r, 5));
      }
      throw new Error(`không thấy request tới ${url}`);
    }

    function goiXuat(context = new HttpContext().set(CO_TAC_DUNG_PHU, true)) {
      return new Promise<unknown>((resolve) => {
        http
          .get(URL_XUAT, { responseType: 'blob', observe: 'response', context })
          .subscribe({ error: (e: unknown) => resolve(e) });
      });
    }

    const envelope422: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.EXPORT.TOO_MANY_ROWS',
        type: 'BusinessRule',
        message: 'Export exceeded the configured row cap.',
        messageParams: { MaxRows: '50000' },
        fieldErrors: null,
      },
      traceId: 'trace-xuat',
    };

    it('422 có thân JSON nằm trong Blob → toast lỗi ĐÚNG câu của mã lỗi, KHÔNG phải câu mất kết nối', async () => {
      TestBed.inject(TranslateService).setTranslation(
        'vi',
        {
          loi: {
            CORE: { EXPORT: { TOO_MANY_ROWS: 'Kết quả vượt {{MaxRows}} dòng. Lọc hẹp lại.' } },
          },
        },
        true,
      );
      const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');
      const ketQua = goiXuat();

      httpMock
        .expectOne(URL_XUAT)
        .flush(thanBlob(envelope422), { status: 422, statusText: 'Unprocessable Entity' });
      const err = await ketQua;

      expect(err).toBeInstanceOf(ApiFailureError);
      expect((err as ApiFailureError).body).toStrictEqual(envelope422);
      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Kết quả vượt 50000 dòng. Lọc hẹp lại.', {
        details: 'Mã theo dõi: trace-xuat',
      });
    });

    it('422 trong Blob mà FE chưa có khoá dịch → rơi về message của BE, vẫn không phải câu mất kết nối', async () => {
      const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');
      const ketQua = goiXuat();

      httpMock
        .expectOne(URL_XUAT)
        .flush(thanBlob(envelope422), { status: 422, statusText: 'Unprocessable Entity' });
      await ketQua;

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Export exceeded the configured row cap.', {
        details: 'Mã theo dõi: trace-xuat',
      });
    });

    // 502 không envelope là lớp xuyên suốt: câu SERVER_UNAVAILABLE, không phải câu mất kết nối (§2.2).
    it('Blob không phải JSON (proxy trả HTML 502) → câu SERVER_UNAVAILABLE, body null', async () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
      const ketQua = goiXuat();

      httpMock.expectOne(URL_XUAT).flush(new Blob(['<html>502</html>'], { type: 'text/html' }), {
        status: 502,
        statusText: 'Bad Gateway',
      });
      const err = await ketQua;

      expect((err as ApiFailureError).body).toBeNull();
      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Máy chủ tạm thời không phản hồi.', null);
    });

    it('CSRF_REJECTED trong Blob trên GET mang dấu → lấy token mới và gửi lại ĐÚNG MỘT lần', async () => {
      const lamMoiSpy = vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
      const envelopeCsrf: ApiFailure = {
        success: false,
        data: null,
        error: {
          code: 'CORE.AUTH.CSRF_REJECTED',
          type: 'Forbidden',
          message: 'Phiên xác thực chống giả mạo đã hết hạn.',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 'trace-csrf-xuat',
      };

      void goiXuat();
      httpMock
        .expectOne(URL_XUAT)
        .flush(thanBlob(envelopeCsrf), { status: 403, statusText: 'Forbidden' });

      const lanHai = await choYeuCau(URL_XUAT);
      expect(lamMoiSpy).toHaveBeenCalledTimes(1);
      expect(lanHai.request.method).toBe('GET');
      expect(lanHai.request.headers.get('X-XSRF-TOKEN')).toBe('token-moi');

      lanHai.flush(thanBlob(envelopeCsrf), { status: 403, statusText: 'Forbidden' });
      await new Promise((r) => setTimeout(r, 20));
      httpMock.expectNone(URL_XUAT);
      expect(lamMoiSpy).toHaveBeenCalledTimes(1);
    });

    it('CSRF_REJECTED trên GET KHÔNG mang dấu → không lấy token mới, không gửi lại', async () => {
      const lamMoiSpy = vi.spyOn(xsrf, 'lamMoi').mockReturnValue(of('token-moi'));
      const envelopeCsrf: ApiFailure = {
        success: false,
        data: null,
        error: {
          code: 'CORE.AUTH.CSRF_REJECTED',
          type: 'Forbidden',
          message: 'Phiên xác thực chống giả mạo đã hết hạn.',
          messageParams: null,
          fieldErrors: null,
        },
        traceId: 'trace-csrf-thuong',
      };
      const ketQua = goiXuat(new HttpContext());

      httpMock
        .expectOne(URL_XUAT)
        .flush(thanBlob(envelopeCsrf), { status: 403, statusText: 'Forbidden' });
      const err = await ketQua;

      expect(lamMoiSpy).not.toHaveBeenCalled();
      httpMock.expectNone(URL_XUAT);
      expect(err).toBeInstanceOf(ApiFailureError);
    });

    it('401 trả thân Blob → vẫn vào nhánh hết phiên, không mở hộp lỗi', async () => {
      const handleSpy = vi.spyOn(hetPhien, 'handle').mockReturnValue(undefined as never);
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);
      const ketQua = goiXuat();

      httpMock.expectOne(URL_XUAT).flush(new Blob([''], { type: 'application/json' }), {
        status: 401,
        statusText: 'Unauthorized',
      });
      await ketQua;

      expect(handleSpy).toHaveBeenCalledTimes(1);
      expect(loiSpy).not.toHaveBeenCalled();
    });
  });

  // Lớp lỗi xuyên suốt: mọi 5xx, cộng 403 `CORE.AUTH.*` trừ `PASSWORD_CHANGE_REQUIRED`. Luôn mở hộp lỗi
  // kèm `traceId`, KỂ CẢ khi request mang MAN_TU_HIEN_LOI — màn không hiện lớp này ở khu lỗi của
  // nó. Mất kết nối, 429 và 409 vẫn tôn trọng cờ.
  describe('NEN_IM_LANG — hỏi nền theo chu kỳ', () => {
    const nen = (): HttpContext => new HttpContext().set(NEN_IM_LANG, true);

    it('503 và mất kết nối → không hộp lỗi nào, lỗi vẫn tới người gọi', async () => {
      const lanMot = layLoi(http.get('/hoi-nen', { context: nen() }));
      httpMock.expectOne('/hoi-nen').flush('<html>x</html>', { status: 503, statusText: 'X' });
      expect(await lanMot).toBeInstanceOf(ApiFailureError);

      const lanHai = layLoi(http.get('/hoi-nen', { context: nen() }));
      httpMock.expectOne('/hoi-nen').error(new ProgressEvent('error'), { status: 0 });
      expect(await lanHai).toBeInstanceOf(ApiFailureError);

      expect(hopLoi.daHien).toHaveLength(0);
    });

    it('không có cờ thì 503 vẫn mở hộp lỗi (đối chứng)', async () => {
      const loi = layLoi(http.get('/hoi-nen'));
      httpMock.expectOne('/hoi-nen').flush('<html>x</html>', { status: 503, statusText: 'X' });
      await loi;
      expect(hopLoi.daHien).toHaveLength(1);
    });

    it('POST mang cờ gặp 503 → VẪN mở hộp lỗi: cờ chỉ có hiệu lực trên phương thức đọc an toàn', async () => {
      const loi = layLoi(http.post('/ghi-nen', {}, { context: nen() }));
      httpMock.expectOne('/ghi-nen').flush('<html>x</html>', { status: 503, statusText: 'X' });
      expect(await loi).toBeInstanceOf(ApiFailureError);
      expect(hopLoi.daHien).toHaveLength(1);
    });
  });

  describe('lớp lỗi xuyên suốt — request MANG MAN_TU_HIEN_LOI', () => {
    const coTatToast = (): HttpContext => new HttpContext().set(MAN_TU_HIEN_LOI, true);

    function envelope(code: string, traceId: string): ApiFailure {
      return {
        success: false,
        data: null,
        error: { code, type: 'X', message: `msg:${code}`, messageParams: null, fieldErrors: null },
        traceId,
      };
    }

    /** Gửi một POST mang cờ, trả lỗi `status` với `than`; trả về lỗi người gọi nhận. */
    function guiLoi(status: number, than: ApiFailure | string): unknown[] {
      const loi: unknown[] = [];
      http.post('/thu-loi', {}, { context: coTatToast() }).subscribe({
        error: (e: unknown) => loi.push(e),
      });
      httpMock.expectOne('/thu-loi').flush(than, { status, statusText: 'X' });
      return loi;
    }

    it('500 CORE.SYSTEM.UNEXPECTED → hộp lỗi kèm traceId; lỗi tới màn mang status 500', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      const loi = guiLoi(500, envelope('CORE.SYSTEM.UNEXPECTED', 'trace-500'));

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('msg:CORE.SYSTEM.UNEXPECTED', 'trace-500');
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
      expect((loi[0] as unknown as { status?: number }).status).toBe(500);
    });

    // fe-api-client.md §2.2: 5xx không envelope toast câu của `CORE.CLIENT.SERVER_UNAVAILABLE`
    // (be-cqrs-handler.md §7.4), không traceId — KHÔNG phải câu mất kết nối: máy chủ có trả lời.
    it('503 không envelope (proxy trả HTML) → VẪN mở hộp lỗi dù mang cờ; câu SERVER_UNAVAILABLE, traceId null', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      const loi = guiLoi(503, '<html>Service Unavailable</html>');

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Máy chủ tạm thời không phản hồi.', null);
      expect((loi[0] as unknown as { status?: number }).status).toBe(503);
    });

    it('403 CORE.AUTH.FORBIDDEN → hộp lỗi kèm traceId VÀ làm mới quyền như cũ', () => {
      const lamMoiQuyenSpy = vi.spyOn(auth, 'lamMoiQuyen').mockReturnValue(undefined as never);
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      guiLoi(403, envelope('CORE.AUTH.FORBIDDEN', 'trace-403'));

      expect(lamMoiQuyenSpy).toHaveBeenCalledTimes(1);
      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('msg:CORE.AUTH.FORBIDDEN', 'trace-403');
    });

    it('403 CORE.AUTH.ORIGIN_REJECTED → hộp lỗi kèm traceId, không gửi lại', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      guiLoi(403, envelope('CORE.AUTH.ORIGIN_REJECTED', 'trace-origin'));

      httpMock.expectNone('/thu-loi');
      expect(loiSpy).toHaveBeenCalledExactlyOnceWith(
        'msg:CORE.AUTH.ORIGIN_REJECTED',
        'trace-origin',
      );
    });

    it('403 CORE.AUTH.PASSWORD_CHANGE_REQUIRED → KHÔNG mở hộp lỗi (nhánh riêng giữ nguyên)', () => {
      vi.spyOn(auth, 'lamMoiPhien').mockResolvedValue(undefined);
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      guiLoi(403, envelope('CORE.AUTH.PASSWORD_CHANGE_REQUIRED', 't'));

      expect(loiSpy).not.toHaveBeenCalled();
    });

    it('403 mang mã nghiệp vụ → KHÔNG mở hộp lỗi (màn tự xử lý)', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      guiLoi(403, envelope('CORE.USER.KHONG_DUOC', 't'));

      expect(loiSpy).not.toHaveBeenCalled();
    });

    it('409 CORE.CONCURRENCY.CONFLICT → KHÔNG mở hộp lỗi (vẫn tôn trọng cờ)', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      guiLoi(409, envelope('CORE.CONCURRENCY.CONFLICT', 't'));

      expect(loiSpy).not.toHaveBeenCalled();
    });

    it('429 CORE.RATE_LIMIT.EXCEEDED → KHÔNG mở hộp lỗi (vẫn tôn trọng cờ)', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      guiLoi(429, envelope('CORE.RATE_LIMIT.EXCEEDED', 't'));

      expect(loiSpy).not.toHaveBeenCalled();
    });

    it('mất kết nối (status 0) → KHÔNG mở hộp lỗi (vẫn tôn trọng cờ)', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      http.post('/thu-loi', {}, { context: coTatToast() }).subscribe({ error: () => undefined });
      httpMock.expectOne('/thu-loi').error(new ProgressEvent('network error'), { status: 0 });

      expect(loiSpy).not.toHaveBeenCalled();
    });
  });

  // Định tuyến lỗi (quyết định 2026-11-18): lỗi thường của thao tác mà màn không tự hiện → toast; `kenhHienLoi` chọn kênh.
  describe('kênh hiện lỗi — request KHÔNG mang cờ', () => {
    function envelope(code: string, traceId: string | null = null): ApiFailure {
      return {
        success: false,
        data: null,
        error: { code, type: 'X', message: `msg:${code}`, messageParams: null, fieldErrors: null },
        traceId: traceId ?? '',
      };
    }

    function guiLoi(status: number, than: ApiFailure | string): void {
      http.post('/thu-loi', {}).subscribe({ error: () => undefined });
      httpMock.expectOne('/thu-loi').flush(than, { status, statusText: 'X' });
    }

    it.each([
      [404, 'CORE.ROUTE.NOT_FOUND'],
      [422, 'CORE.USER.KHONG_HOP_LE'],
    ])('%i %s → toast lỗi, KHÔNG mở hộp', (status, ma) => {
      const toast = TestBed.inject(ToastService);
      const loiSpy = vi.spyOn(toast, 'loi');
      const canhBaoSpy = vi.spyOn(toast, 'canhBao');

      guiLoi(status, envelope(ma, 'trace-1'));

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith(`msg:${ma}`, {
        details: 'Mã theo dõi: trace-1',
      });
      expect(canhBaoSpy).not.toHaveBeenCalled();
      expect(hopLoi.daHien).toHaveLength(0);
    });

    it.each([
      [409, 'CORE.CONCURRENCY.CONFLICT'],
      [429, 'CORE.RATE_LIMIT.EXCEEDED'],
    ])('%i %s → toast cảnh báo, KHÔNG mở hộp', (status, ma) => {
      const toast = TestBed.inject(ToastService);
      const canhBaoSpy = vi.spyOn(toast, 'canhBao');
      const loiSpy = vi.spyOn(toast, 'loi');

      guiLoi(status, envelope(ma, 'trace-2'));

      expect(canhBaoSpy).toHaveBeenCalledExactlyOnceWith(`msg:${ma}`, {
        details: 'Mã theo dõi: trace-2',
      });
      expect(loiSpy).not.toHaveBeenCalled();
      expect(hopLoi.daHien).toHaveLength(0);
    });

    it('429 không envelope → vẫn toast cảnh báo', () => {
      const canhBaoSpy = vi.spyOn(TestBed.inject(ToastService), 'canhBao');

      guiLoi(429, '<html>Too Many Requests</html>');

      expect(canhBaoSpy).toHaveBeenCalledTimes(1);
      expect(hopLoi.daHien).toHaveLength(0);
    });

    it.each([
      [500, 'CORE.SYSTEM.UNEXPECTED'],
      [403, 'CORE.AUTH.FORBIDDEN'],
    ])('%i %s (lớp xuyên suốt) → hộp, KHÔNG toast', (status, ma) => {
      vi.spyOn(auth, 'lamMoiQuyen').mockReturnValue(undefined as never);

      guiLoi(status, envelope(ma, 'trace-3'));

      expect(hopLoi.daHien.map((l) => [l.ma, l.traceId])).toEqual([[ma, 'trace-3']]);
      expect(TestBed.inject(ToastService).danhSach()).toHaveLength(0);
    });

    it('mất kết nối (status 0) → hộp, KHÔNG toast', () => {
      http.get('/thu-loi').subscribe({ error: () => undefined });
      httpMock.expectOne('/thu-loi').error(new ProgressEvent('error'), { status: 0 });

      expect(hopLoi.daHien).toHaveLength(1);
      expect(TestBed.inject(ToastService).danhSach()).toHaveLength(0);
    });

    it('request mang MAN_TU_HIEN_LOI: 4xx, 409, 429 → không toast, không hộp (màn tự hiện)', () => {
      for (const [status, ma] of [
        [404, 'CORE.ROUTE.NOT_FOUND'],
        [409, 'CORE.CONCURRENCY.CONFLICT'],
        [429, 'CORE.RATE_LIMIT.EXCEEDED'],
      ] as const) {
        http
          .post('/thu-loi', {}, { context: new HttpContext().set(MAN_TU_HIEN_LOI, true) })
          .subscribe({ error: () => undefined });
        httpMock.expectOne('/thu-loi').flush(envelope(ma, 't'), { status, statusText: 'X' });
      }

      expect(TestBed.inject(ToastService).danhSach()).toHaveLength(0);
      expect(hopLoi.daHien).toHaveLength(0);
    });
  });

  describe('5xx không envelope — request KHÔNG mang cờ', () => {
    it('502 proxy trả HTML → hộp lỗi câu SERVER_UNAVAILABLE đúng một lần, traceId null — không phải câu mất kết nối', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');
      const loi: unknown[] = [];

      http.get('/thu-loi').subscribe({ error: (e: unknown) => loi.push(e) });
      httpMock
        .expectOne('/thu-loi')
        .flush('<html>Bad Gateway</html>', { status: 502, statusText: 'Bad Gateway' });

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Máy chủ tạm thời không phản hồi.', null);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
      expect((loi[0] as ApiFailureError).body).toBeNull();
      expect((loi[0] as ApiFailureError).status).toBe(502);
    });
  });

  // fe-ui-conventions.md §6.2 "Toast và banner không đi cùng nhau": lần lấy token ở nhánh CSRF là một
  // GET đi qua CHÍNH interceptor này, nên lỗi của nó được dịch ở lượt của GET đó — lượt ấy phải biết
  // request gốc đã tắt toast, nếu không màn tự hiện lỗi (banner) mà toast vẫn bắn: một lỗi, hai chỗ.
  // Dùng XsrfTokenStore THẬT — spy lamMoi() che mất đúng lượt đi qua interceptor đó.
  describe('CSRF_REJECTED rồi chính lần lấy token hỏng — lỗi đó tuân cờ MAN_TU_HIEN_LOI của request gốc', () => {
    const envelopeCsrf: ApiFailure = {
      success: false,
      data: null,
      error: {
        code: 'CORE.AUTH.CSRF_REJECTED',
        type: 'Forbidden',
        message: 'Phiên xác thực chống giả mạo đã hết hạn.',
        messageParams: null,
        fieldErrors: null,
      },
      traceId: 'trace-csrf',
    };
    const URL_TOKEN = '/core/antiforgery/token';

    function guiGhi(context?: HttpContext): unknown[] {
      const loi: unknown[] = [];
      http.post('/thu-loi', {}, context ? { context } : {}).subscribe({
        error: (e: unknown) => loi.push(e),
      });
      httpMock.expectOne('/thu-loi').flush(envelopeCsrf, { status: 403, statusText: 'Forbidden' });
      return loi;
    }

    it('request gốc MANG cờ, lấy token mất kết nối → KHÔNG mở hộp lỗi; màn nhận đúng một lỗi (status 0) để tự hiện', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

      const loi = guiGhi(new HttpContext().set(MAN_TU_HIEN_LOI, true));
      httpMock.expectOne(URL_TOKEN).error(new ProgressEvent('network error'), { status: 0 });

      expect(loiSpy).not.toHaveBeenCalled();
      httpMock.expectNone('/thu-loi');
      expect(loi.length).toBe(1);
      expect(loi[0]).toBeInstanceOf(ApiFailureError);
      expect((loi[0] as ApiFailureError).status).toBe(0);
    });

    it('request gốc KHÔNG mang cờ, lấy token mất kết nối → mở hộp lỗi ĐÚNG MỘT lần', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      guiGhi();
      httpMock.expectOne(URL_TOKEN).error(new ProgressEvent('network error'), { status: 0 });

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Không kết nối được tới máy chủ.', null);
    });

    it('request gốc MANG cờ, lấy token 503 không envelope → VẪN mở hộp lỗi đúng một lần (lớp xuyên suốt)', () => {
      const loiSpy = vi.spyOn(hopLoi, 'loi');

      guiGhi(new HttpContext().set(MAN_TU_HIEN_LOI, true));
      httpMock
        .expectOne(URL_TOKEN)
        .flush('<html>Service Unavailable</html>', { status: 503, statusText: 'X' });

      expect(loiSpy).toHaveBeenCalledExactlyOnceWith('Máy chủ tạm thời không phản hồi.', null);
    });
  });
});

/** Nạp ĐÚNG `public/i18n/vi.json` — bản dịch giả ở trên dùng câu thử, không thấy câu thật. */
class ViJsonThatLoader extends TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return from(fetch('/i18n/vi.json').then((r) => r.json() as Promise<TranslationObject>));
  }
}

describe('errorInterceptor — câu thật trong vi.json cho 5xx không envelope', () => {
  let hopLoi: KenhHopGia;

  beforeEach(() => {
    hopLoi = new KenhHopGia();
    hopLoi = new KenhHopGia();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: BEN_HIEN_LOI, useFactory: () => benGia(hopLoi) },
        provideCoreI18n({
          languages: [
            {
              code: 'vi',
              nativeName: 'Tiếng Việt',
              dateTimeFormat: 'HH:mm dd/MM/y',
              localeData: localeVi,
            },
          ],
          defaultLanguage: 'vi',
          sources: ['/i18n/'],
        }),
        provideTranslateService({
          lang: 'vi',
          fallbackLang: 'vi',
          loader: provideTranslateLoader(ViJsonThatLoader),
        }),
        {
          provide: CORE_ROUTES,
          useValue: {
            dangNhap: '/dang-nhap',
            doiMatKhauBatBuoc: '/doi-mat-khau-bat-buoc',
            khongCoQuyen: '/khong-co-quyen',
            sauDangNhap: '/',
          },
        },
      ],
    });
  });

  // Câu do Design/Screens/00-khung-ung-dung.md khai (dòng "Toast 5xx không envelope").
  it('504 proxy trả HTML → hộp lỗi đúng câu đã khai cho CORE.CLIENT.SERVER_UNAVAILABLE', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const http = TestBed.inject(HttpClient);
    const httpMock = TestBed.inject(HttpTestingController);
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

    http.get('/thu-loi').subscribe({ error: () => undefined });
    httpMock
      .expectOne('/thu-loi')
      .flush('<html>Gateway Timeout</html>', { status: 504, statusText: 'Gateway Timeout' });

    expect(loiSpy).toHaveBeenCalledExactlyOnceWith(
      'Máy chủ tạm thời không phản hồi, vui lòng thử lại sau.',
      null,
    );
    httpMock.verify();
  });

  // fe-api-client.md §2.2, be-cqrs-handler.md §7.4 (F45): status ngoài 5xx và khác 0, không envelope
  // → CORE.CLIENT.INVALID_RESPONSE, câu mang đúng mã HTTP để người hỗ trợ biết tầng nào đã trả lời.
  it('413 (proxy chặn thân quá lớn) → toast lỗi đúng câu đã khai cho CORE.CLIENT.INVALID_RESPONSE, kèm mã HTTP', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const http = TestBed.inject(HttpClient);
    const httpMock = TestBed.inject(HttpTestingController);
    const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');

    http.get('/thu-loi').subscribe({ error: () => undefined });
    httpMock
      .expectOne('/thu-loi')
      .flush('<html>Payload Too Large</html>', { status: 413, statusText: 'Payload Too Large' });

    expect(loiSpy).toHaveBeenCalledExactlyOnceWith(
      'Máy chủ trả về phản hồi không hợp lệ (mã HTTP 413). Vui lòng thử lại; nếu vẫn lỗi, báo quản trị viên kèm mã này.',
      {},
    );
    expect(hopLoi.daHien).toHaveLength(0);
    httpMock.verify();
  });

  it('404 dạng HTML (đường dẫn không tới được app) → toast lỗi CORE.CLIENT.INVALID_RESPONSE, KHÔNG phải câu mất kết nối', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const http = TestBed.inject(HttpClient);
    const httpMock = TestBed.inject(HttpTestingController);
    const loiSpy = vi.spyOn(TestBed.inject(ToastService), 'loi');

    http.get('/thu-loi').subscribe({ error: () => undefined });
    httpMock
      .expectOne('/thu-loi')
      .flush('<html>Not Found</html>', { status: 404, statusText: 'Not Found' });

    expect(loiSpy).toHaveBeenCalledExactlyOnceWith(
      'Máy chủ trả về phản hồi không hợp lệ (mã HTTP 404). Vui lòng thử lại; nếu vẫn lỗi, báo quản trị viên kèm mã này.',
      {},
    );
    expect(hopLoi.daHien).toHaveLength(0);
    httpMock.verify();
  });

  function loiEnvelope(code: string, message: string): ApiFailure {
    return {
      success: false,
      data: null,
      error: { code, type: 'X', message, messageParams: null, fieldErrors: null },
      traceId: 'trace-la',
    };
  }

  // 08-i18n.md §5.4 bậc 3: mã lạ + message rỗng → câu dự phòng chung, KHÔNG phải chuỗi rỗng.
  it('500 mã lạ + message rỗng → hộp lỗi mang câu dự phòng, không rỗng', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('vi'));
    const http = TestBed.inject(HttpClient);
    const httpMock = TestBed.inject(HttpTestingController);
    const loiSpy = vi.spyOn(hopLoi, 'loi').mockReturnValue(undefined as never);

    http.get('/thu-loi').subscribe({ error: () => undefined });
    httpMock
      .expectOne('/thu-loi')
      .flush(loiEnvelope('CORE.MA.LA_HOAN_TOAN', ''), { status: 500, statusText: 'Error' });

    const [cau, traceId] = loiSpy.mock.calls[loiSpy.mock.calls.length - 1];
    expect(cau.trim()).not.toBe('');
    expect(cau).toContain('Không thực hiện được yêu cầu');
    expect(traceId).toBe('trace-la');
    httpMock.verify();
  });

  it('422 mã lạ + message chỉ khoảng trắng → dichLoi trả câu dự phòng', async () => {
    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('vi'));
    const cau = dichLoi(translate, loiEnvelope('CORE.MA.LA_HOAN_TOAN', '   '), 422);
    expect(cau.trim()).not.toBe('');
    expect(cau).toContain('Không thực hiện được yêu cầu');
  });

  // Design/Screens/01-dang-nhap.md ~:149 — câu 429 đúng spec, tham số khớp messageParams của BE.
  it('429 → câu đúng spec, thế {{RetryAfterSeconds}}', async () => {
    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('vi'));
    const body = loiEnvelope('CORE.RATE_LIMIT.EXCEEDED', 'x');
    expect(dichLoi(translate, body, 429, { RetryAfterSeconds: '12' })).toBe(
      'Bạn thao tác quá nhanh. Thử lại sau 12 giây.',
    );
  });
});
