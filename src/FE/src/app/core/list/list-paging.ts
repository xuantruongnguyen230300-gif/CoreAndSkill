/**
 * Định nghĩa gốc: quy-uoc/fe-architecture.md §2.8 luật 9. Phân trang số của danh sách phía máy chủ: tập cỡ trang
 * giao diện được chọn và ánh xạ trạng thái store → trạng thái thân lưới. Hàm và hằng số THUẦN — `shared/` được
 * import giá trị từ đây (không inject gì, F11).
 */

/**
 * Cỡ trang giao diện được chọn (ADR-0145 quyết định 3). Hợp đồng dây nhận `pageSize` 1..200 (contracts/README.md
 * §8); trần 200 là giới hạn API cho mọi người gọi, không phải lựa chọn trên giao diện — tập này là tập con.
 */
export const CO_TRANG_CHO_PHEP = [20, 50, 100] as const;

export type CoTrang = (typeof CO_TRANG_CHO_PHEP)[number];

/** Cỡ trang mặc định — không lên URL. Cũng là giá trị mọi giá trị lạ bị kẹp về. */
export const CO_TRANG_MAC_DINH: CoTrang = 20;

/**
 * Kẹp một giá trị bất kỳ (số, chuỗi của URL, tài liệu chế độ xem) về một cỡ trang được chọn. Số nguyên thuộc
 * `CO_TRANG_CHO_PHEP` giữ nguyên; mọi thứ khác — vắng, sai dạng, ngoài tập — về `CO_TRANG_MAC_DINH`, không ném lỗi.
 */
export function kepCoTrang(giaTri: unknown): CoTrang {
  const so =
    typeof giaTri === 'number'
      ? giaTri
      : typeof giaTri === 'string' && giaTri.trim() !== ''
        ? Number(giaTri)
        : Number.NaN;
  return CO_TRANG_CHO_PHEP.find((c) => c === so) ?? CO_TRANG_MAC_DINH;
}

/** Trạng thái của `ListStateStore.state`. */
export type ListViewState = 'idle' | 'loading' | 'error' | 'empty' | 'empty-filtered';

/**
 * Trạng thái thân lưới — cùng tập giá trị với `DataGridState` của `shared/components/data-grid/`. `core/` không
 * import `shared/` (F1), nên kiểu khai lại ở đây; hai kiểu tương thích theo cấu trúc.
 */
export type ListGridState =
  'loading-first' | 'loading' | 'ready' | 'empty' | 'empty-filtered' | 'error';

/**
 * Ánh xạ `state` của store sang trạng thái thân lưới: `idle` → `ready`; `loading` khi chưa có dòng nào →
 * `loading-first` (khung xương), khi đã có dòng → `loading` (giữ dòng cũ dưới lớp phủ bận); còn lại giữ nguyên.
 */
export function gridStateOf(state: ListViewState, soDong: number): ListGridState {
  switch (state) {
    case 'idle':
      return 'ready';
    case 'loading':
      return soDong === 0 ? 'loading-first' : 'loading';
    default:
      return state;
  }
}
