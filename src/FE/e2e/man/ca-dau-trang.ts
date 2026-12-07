// Bộ chọn đầu trang (`core-page-header`) cho e2e — ADR-0172 quyết định 7. Từ 600px, hàng chính của đầu trang cấp 1 trong
// khung (nút quay lại, tiêu đề, thẻ trạng thái, mô tả, hành động) NẰM Ở THANH ĐẦU, không còn là con của phần tử chủ
// `core-page-header`; đường dẫn và nội dung mặc định ở lại trong phần tử chủ. Vì vậy:
//  - muốn trỏ vào phần tử của HÀNG CHÍNH → dùng `HANG_CHINH` (có mặt ở cả hai chỗ: thanh đầu và tại chỗ);
//  - muốn trỏ vào ĐƯỜNG DẪN → giữ tiền tố `core-page-header` (đường dẫn không dời);
//  - ca đếm 0 trong phạm vi đầu trang phải phủ CẢ HAI phần (`:is(...)`) và kèm một ca dương cùng phạm vi, nếu không nó xanh
//    rỗng khi hàng chính nằm ngoài phần tử chủ.

/** Gốc hàng chính của đầu trang — ở thanh đầu (từ 600px, trong khung) hoặc tại chỗ (các trường hợp còn lại). */
export const HANG_CHINH = '.core-page-header__row';

/** Cả hai phần của đầu trang: phần tử chủ (đường dẫn, nội dung mặc định) và hàng chính (có thể ở thanh đầu). */
export const PHAN_DAU_TRANG = `:is(core-page-header, ${HANG_CHINH})`;

/** Nút trong đầu trang, cả hai phần. */
export const NUT_TRONG_DAU_TRANG = `${PHAN_DAU_TRANG} button`;

/** Nút và liên kết trong đầu trang, cả hai phần (màn danh sách: không đường dẫn, không nút quay lại). */
export const NUT_VA_LIEN_KET_TRONG_DAU_TRANG = `${PHAN_DAU_TRANG} :is(button, a)`;
