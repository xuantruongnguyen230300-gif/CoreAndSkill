/**
 * Định nghĩa gốc: docs/quy-uoc/fe-api-client.md §6.3 (luật F42).
 * Endpoint xuất được phép lâu hơn lời gọi thường, nhưng phải khai bằng một hằng số có tên chứ không
 * phải bằng cách bỏ timeout đi. Màn đầu tiên có nút xuất khai hằng số này cùng lượt (§6.4 luật 6).
 * Thao tác dài hơn ngưỡng này thì BE trả mã việc (F53), không nâng hằng số.
 */
export const TIMEOUT_XUAT_FILE = 120_000;
export const TIMEOUT_MAC_DINH = 30_000;
