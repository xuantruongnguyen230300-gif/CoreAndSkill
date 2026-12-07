import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';

/** Mã lỗi nghiệp vụ do BE khai trong catalog. Chuỗi ổn định, KHÔNG dịch, KHÔNG hiển thị. */
export type BusinessCode = string;

/** Tham số của thông điệp, truyền theo TÊN. Khoá giữ nguyên như BE gửi. */
export type MessageParams = Readonly<Record<string, string>>;

/** Một lỗi của một ô nhập. `code` là khoá dịch, KHÔNG phải câu hiển thị. */
export interface ApiFieldError {
  readonly code: BusinessCode;
  readonly messageParams: MessageParams | null;
}

export interface ApiError {
  /** Mã nghiệp vụ để FE ra quyết định và tra bảng dịch. */
  readonly code: BusinessCode;

  /** Loại lỗi do BE khai. DEV-FACING — KHÔNG rẽ nhánh theo trường này; rẽ theo mã HTTP, và theo `code` khi cần. */
  readonly type: string;

  /** Câu mặc định của BE, dev-facing — chỉ dùng làm đường lùi khi FE chưa có bản dịch. */
  readonly message: string;

  readonly messageParams: MessageParams | null;

  /** Lỗi theo từng ô nhập. Khoá là tên property phía BE; giá trị là DANH SÁCH MÃ LỖI. */
  readonly fieldErrors: Readonly<Record<string, readonly ApiFieldError[]>> | null;
}

export interface ApiSuccess<T> {
  readonly success: true;
  readonly data: T;
  readonly error: null;
  readonly traceId: string;
}

export interface ApiFailure {
  readonly success: false;
  readonly data: null;
  readonly error: ApiError;
  readonly traceId: string;
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

/** Đọc envelope ra khỏi lỗi HTTP. `null` là BÌNH THƯỜNG (mất mạng, proxy trả HTML). Nhận diện bằng tên field CÓ THẬT trên dây. */
export function docEnvelopeLoi(err: HttpErrorResponse): ApiFailure | null {
  const body: unknown = err.error;
  return body && typeof body === 'object' && 'success' in body && 'traceId' in body
    ? (body as ApiFailure)
    : null;
}

/**
 * Request mang cờ hứa rằng màn tự hiện lỗi CỦA MÀN, nên interceptor không mở hộp thông báo lỗi cho
 * ĐÚNG request đó — không phải cờ toàn cục. KHÔNG tắt được hộp của lớp lỗi xuyên suốt
 * (`laLoiXuyenSuot`: 5xx, 403 `CORE.AUTH.*` trừ `PASSWORD_CHANGE_REQUIRED`) — lớp đó luôn mở hộp kèm
 * `traceId` (ADR-0094, kênh và tên cờ theo ADR-0142).
 */
export const MAN_TU_HIEN_LOI = new HttpContextToken<boolean>(() => false);

/**
 * Request hỏi NỀN theo chu kỳ (số thông báo chưa đọc — Design/Screens/78, mục *Lỗi hỏi số*): lỗi của nó KHÔNG hiện gì cả,
 * kể cả lớp lỗi xuyên suốt (5xx, mất kết nối) mà `MAN_TU_HIEN_LOI` không tắt được — người dùng không làm gì mà nhận một
 * hộp lỗi mỗi 60 giây thì vô nghĩa. Lỗi vẫn tới người gọi; 401 (hết phiên) vẫn đi đường chung. Interceptor CHỈ nhận cờ
 * trên phương thức đọc an toàn (`GET`, `HEAD`, `OPTIONS`, `TRACE`) — lệnh ghi mang cờ vẫn hiện lỗi như không có cờ.
 */
export const NEN_IM_LANG = new HttpContextToken<boolean>(() => false);

/** Cờ cho request mà 401 là câu trả lời BÌNH THƯỜNG, không phải hết phiên — dùng ở `me` lúc khởi động và `logout`. */
export const BO_QUA_HET_PHIEN = new HttpContextToken<boolean>(() => false);

/**
 * Dấu tường minh: request này CÓ tác dụng phụ phía máy chủ dù mang phương thức an toàn — hôm nay
 * chỉ endpoint xuất, nó ghi một dòng nhật ký kiểm toán nên BE kiểm `X-XSRF-TOKEN` như lệnh ghi
 * (`[RequireAntiforgery]`, ADR-0062). Service gọi export đặt cờ này; `authInterceptor` gắn token
 * (fe-api-client.md §2.1 ràng buộc 3) và `errorInterceptor` gửi lại đúng một lần khi CSRF_REJECTED
 * (§2.2). KHÔNG tự đặt header trong service, và KHÔNG gắn token cho mọi GET: interceptor lỗi sẽ
 * không còn phân biệt được GET nào được phép gửi lại (§6.4).
 */
export const CO_TAC_DUNG_PHU = new HttpContextToken<boolean>(() => false);

/**
 * Mã phía client cho một phản hồi HTTP KHÔNG mang envelope, chọn theo status — NGUỒN DUY NHẤT cho
 * luật này (be-cqrs-handler.md §7.4, luật F45 ở fe-api-client.md §2.2). `dichLoi` (core/http/dich-loi.ts)
 * dùng hàm này để dịch câu hiển thị; `ApiFailureError` dùng để đặt `message` (dev-facing) khớp đúng
 * mã người dùng đang thấy trên màn hình.
 */
export function maLoiKhongEnvelope(status: number): BusinessCode {
  if (status === 0) {
    return 'CORE.CLIENT.NO_CONNECTION';
  }
  if (status >= 500 && status <= 599) {
    return 'CORE.CLIENT.SERVER_UNAVAILABLE';
  }
  return 'CORE.CLIENT.INVALID_RESPONSE';
}

/**
 * Lỗi ném ra khi envelope báo thất bại; mang envelope ĐÃ BÓC. `body` là `null` khi phản hồi không
 * phải envelope. `status` là HTTP status thật của phản hồi lỗi — `errorInterceptor` luôn điền; `0` khi
 * không có phản hồi (mất mạng) hoặc khi lỗi không đến từ một phản hồi HTTP lỗi (`unwrapData`).
 * Màn rẽ nhánh theo `code`; `status` để nhận diện lớp lỗi xuyên suốt (`laLoiXuyenSuot`).
 */
export class ApiFailureError extends Error {
  constructor(
    readonly body: ApiFailure | null,
    readonly status = 0,
  ) {
    // Mã lấy từ danh mục mã phía client ở be-cqrs-handler.md §7.4 — FE KHÔNG tự chế mã.
    super(body?.error.code ?? maLoiKhongEnvelope(status));
  }
}
