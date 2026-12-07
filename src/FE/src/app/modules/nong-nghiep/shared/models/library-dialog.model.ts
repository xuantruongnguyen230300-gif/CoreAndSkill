import type { CoreComboboxOption } from '../../../../shared/components/combobox/public-api';

/**
 * Cột phụ của hộp *Thêm từ hệ thống* — sau hai cột Mã · Tên (K10: tối đa hai cột phụ). `field` là tên trong `fields` của bản
 * mẫu theo card của tài nguyên (ví dụ `cropGroupName`); `header` là chữ đã dịch của tiêu đề cột.
 */
export interface LibraryDialogColumn {
  readonly field: string;
  readonly header: string;
  /** Giá trị trong `fields` là MÃ (nhóm vật tư, phân loại): tiền tố khoá dịch của mã, nhiều tiền tố thì lấy tiền tố đầu có câu dịch. */
  readonly i18nPrefix?: string | readonly string[];
}

/** Bộ lọc phân loại chính của hộp (nhóm, phân loại…; chỉ màn có): `param` là tên tham số của card của tài nguyên. */
export interface LibraryDialogFilter {
  readonly param: string;
  /** Tên truy cập của ô lọc, đã dịch. */
  readonly label: string;
  readonly options: readonly CoreComboboxOption[];
}
