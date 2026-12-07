/**
 * Dữ liệu giả của trang đo kính mờ ở thẻ (ADR-0171 quyết định 4). Chỉ dùng ở bản dev — cùng thư mục với trang trưng bày
 * nên cùng gỡ khỏi production qua `trung-bay.routes.production.ts` (luật F68).
 */

/** Một thẻ thường của trang đo thẻ. */
export interface TheDo {
  readonly id: number;
  readonly tieuDe: string;
  readonly phuDe: string;
  readonly doan: readonly string[];
  readonly hoatDong: boolean;
}

/** Tông ô icon của `core-stat` (`iconTone`) — đủ chín tông, để trang đo phủ cả chín nhánh nền chuyển sắc của thẻ số liệu. */
export type TongSoLieu =
  'brand' | 'accent' | 'cat-1' | 'cat-2' | 'cat-3' | 'cat-4' | 'cat-5' | 'cat-6' | 'danger';

/**
 * Một thẻ số liệu của trang đo thẻ: `core-card` KHÔNG tiêu đề, thân chỉ chứa MỘT `core-stat` (Card.md mục `core-stat` — chỉ
 * khuôn này mới là thẻ số liệu, không mang kính). Thẻ có `title` hay `coreCardKpi` là thẻ thường.
 */
export interface SoLieuDo {
  readonly id: number;
  readonly tieuDe: string;
  readonly giaTri: string;
  readonly tong: TongSoLieu;
}

/** Số thẻ thường: đủ dài để cuộn 2.000 px một chiều ở mọi bề rộng cửa sổ (40 bước 50 px, ADR-0151 quyết định 2). */
const SO_THE = 72;
const SO_SO_LIEU = 12;

const TONG: readonly TongSoLieu[] = [
  'brand',
  'accent',
  'cat-1',
  'cat-2',
  'cat-3',
  'cat-4',
  'cat-5',
  'cat-6',
  'danger',
];

const DOAN = [
  'Nội dung giả để thẻ có chiều cao thật, không mang nghĩa nghiệp vụ.',
  'Dòng thứ hai của thân thẻ, đủ dài để có thể xuống dòng ở cột hẹp.',
  'Dòng thứ ba giữ cho mọi thẻ cùng một cỡ khi phép đo cuộn.',
];

export const THE_DO: readonly TheDo[] = Array.from({ length: SO_THE }, (_, i) => ({
  id: i + 1,
  tieuDe: `Thẻ ${i + 1}`,
  phuDe: `Nhóm ${(i % 6) + 1}`,
  doan: DOAN,
  hoatDong: i % 3 !== 0,
}));

export const SO_LIEU_DO: readonly SoLieuDo[] = Array.from({ length: SO_SO_LIEU }, (_, i) => ({
  id: i + 1,
  tieuDe: `Chỉ số ${i + 1}`,
  giaTri: `${(i + 1) * 128}`,
  tong: TONG[i % TONG.length],
}));
