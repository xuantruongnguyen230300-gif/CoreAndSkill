import type { HttpTestingController } from '@angular/common/http/testing';

/**
 * Trả lời nốt mọi lời gọi còn treo của một ca bằng danh sách rỗng (`provinces` là mảng, còn lại là trang rỗng).
 *
 * Vì sao có: store nạp danh mục ngay lúc dựng (tỉnh, loài, giống, vật tư…) mà ca không quan tâm tới. Lời gọi để treo thì
 * `timeout(TIMEOUT_MAC_DINH)` của service vẫn chạy đồng hồ thật và nổ sau 30 s — vào một ca khác chạy cùng worker, thành
 * "Unhandled Error" gán nhầm tệp. `HttpTestingController.verify()` không bắt được chuyện này vì lời gọi đã lấy ra bằng
 * `expectOne` thì không còn tính là "mở". Gọi hàm này ở `afterEach`, TRƯỚC khi Angular dọn TestBed.
 */
export function traLoiYeuCauConTreo(http: HttpTestingController): void {
  // Trả lời một lượt có thể làm store nạp tiếp (đổi loài thì nạp giống…): lặp tới khi hết, tối đa vài vòng.
  for (let vong = 0; vong < 5; vong++) {
    const treo = http.match(() => true);
    if (treo.length === 0) return;
    for (const req of treo) {
      const data = req.request.url.endsWith('/provinces')
        ? []
        : { items: [], page: 1, pageSize: 200, totalCount: 0 };
      req.flush({ success: true, data, error: null, traceId: 't' });
    }
  }
}
