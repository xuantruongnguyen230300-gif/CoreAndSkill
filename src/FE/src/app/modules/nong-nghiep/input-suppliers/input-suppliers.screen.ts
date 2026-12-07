import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import { INPUT_SUPPLIER_MAX, type InputSupplier } from './models/input-supplier.model';
import { InputSuppliersService } from './services/input-suppliers.service';

const k = (path: string): string => `nongNghiep.inputSuppliers.${path}`;

/**
 * Cấu hình màn Doanh nghiệp vật tư đầu vào — `Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục *Danh sách doanh
 * nghiệp vật tư đầu vào*. KHUÔN RÚT GỌN: không *Nguồn dữ liệu* (không bộ lọc, không cột, không dòng ở hộp xem), không Nhập,
 * Xuất, *Thêm từ hệ thống* (card `input-suppliers.md`: không có endpoint). Sáu ô: HỘP `md` (K3). Không có ô chọn nhanh
 * "tạo ngay trong ô chọn" (P1-Q18). Nơi dùng khi xoá: thuốc, phân bón; dòng giá thêm khi ngân hàng giá có mặt (card §4).
 */
export const INPUT_SUPPLIERS_SCREEN: CatalogScreenDef<InputSupplier> = {
  resource: 'input-suppliers',
  i18n: 'inputSuppliers',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: InputSuppliersService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  hasSource: false,
  exportable: false,
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '18rem' },
    { key: 'address', labelKey: k('column.address'), sortable: true, width: '18rem' },
    { key: 'phone', labelKey: k('column.phone'), sortable: true, width: '12rem' },
    { key: 'status', labelKey: 'nongNghiep.chung.trangThai.nhan', kind: 'status', width: '10rem' },
  ],
  filters: [],
  sections: [
    {
      id: 'basic',
      fields: [
        {
          key: 'code',
          type: 'text',
          labelKey: k('form.field.code'),
          required: true,
          maxLength: INPUT_SUPPLIER_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: INPUT_SUPPLIER_MAX.name,
        },
        {
          key: 'address',
          type: 'text',
          labelKey: k('form.field.address'),
          maxLength: INPUT_SUPPLIER_MAX.address,
          span: 'full',
        },
        {
          key: 'phone',
          type: 'text',
          labelKey: k('form.field.phone'),
          maxLength: INPUT_SUPPLIER_MAX.phone,
        },
        {
          key: 'taxCode',
          type: 'text',
          labelKey: k('form.field.taxCode'),
          maxLength: INPUT_SUPPLIER_MAX.taxCode,
        },
        {
          key: 'isActive',
          type: 'checkbox',
          labelKey: 'nongNghiep.chung.trangThai.active',
          defaultValue: true,
          span: 'full',
        },
      ],
    },
  ],
  detail: [
    { labelKey: k('form.field.code'), field: 'code' },
    { labelKey: k('form.field.name'), field: 'name' },
    { labelKey: k('form.field.address'), field: 'address', full: true },
    { labelKey: k('form.field.phone'), field: 'phone' },
    { labelKey: k('form.field.taxCode'), field: 'taxCode' },
  ],
  inUse: [
    { param: 'PesticideCount', key: k('inUse.byPesticides') },
    { param: 'FertilizerCount', key: k('inUse.byFertilizers') },
    { param: 'PriceCount', key: k('inUse.byPrices') },
  ],
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      address: r.address,
      phone: r.phone,
      taxCode: r.taxCode,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
