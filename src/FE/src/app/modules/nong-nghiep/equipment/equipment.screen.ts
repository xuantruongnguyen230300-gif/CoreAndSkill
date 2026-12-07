import type { CatalogScreenDef } from '../shared/catalog/models/catalog-screen.model';
import {
  EQUIPMENT_CLASS_DEFAULT,
  EQUIPMENT_CLASS_OPTIONS,
  EQUIPMENT_UNIT_OPTIONS,
} from '../shared/catalog/models/catalog-units';
import { EQUIPMENT_IMPORT_FIELDS } from './models/equipment-import';
import { EQUIPMENT_MAX, type Equipment } from './models/equipment.model';
import { EquipmentService } from './services/equipment.service';

const k = (path: string): string => `nongNghiep.equipment.${path}`;

/**
 * Cấu hình màn Thiết bị – dụng cụ — `Design/Screens/46-nong-nghiep-danh-muc-vat-tu.md`, mục *Danh sách thiết bị – dụng cụ*.
 * Bảy ô nên Thêm / Sửa là HỘP `md` (K3). Phân loại chỉ một giá trị, chọn sẵn (TDC-BR-01); đơn vị tính mười hai giá trị
 * (TDC-BR-02). 🚧 KHÔNG có khối *Hình ảnh* (K6): card `equipment.md` §1 ghi chưa có hợp đồng tải tệp — `app-file-attachments`
 * đã có ở `shared/` để gắn lại khi đó. Không bộ lọc riêng; *Thêm từ hệ thống* không có bộ lọc (thư viện rỗng ở bản đầu).
 */
export const EQUIPMENT_SCREEN: CatalogScreenDef<Equipment> = {
  resource: 'equipment',
  i18n: 'equipment',
  menuGroupKey: 'menu.nong-nghiep-input-catalog',
  api: EquipmentService,
  formMode: 'dialog',
  dialogSize: 'md',
  defaultSort: 'code',
  lookups: [],
  columns: [
    { key: 'code', labelKey: k('column.code'), identifier: true, sortable: true, width: '12rem' },
    { key: 'name', labelKey: k('column.name'), grow: true, sortable: true, width: '18rem' },
    {
      key: 'unit',
      labelKey: k('column.unit'),
      i18nPrefix: 'nongNghiep.chung.donVi',
      sortable: true,
      width: '10rem',
    },
    { key: 'source', labelKey: 'nongNghiep.chung.nguon.nhan', kind: 'source', width: '9rem' },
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
          maxLength: EQUIPMENT_MAX.code,
        },
        {
          key: 'name',
          type: 'text',
          labelKey: k('form.field.name'),
          required: true,
          maxLength: EQUIPMENT_MAX.name,
        },
        {
          key: 'equipmentClass',
          type: 'select',
          labelKey: k('form.field.equipmentClass'),
          required: true,
          options: EQUIPMENT_CLASS_OPTIONS,
          defaultValue: EQUIPMENT_CLASS_DEFAULT,
        },
        {
          key: 'unit',
          type: 'select',
          labelKey: k('form.field.unit'),
          required: true,
          options: EQUIPMENT_UNIT_OPTIONS,
        },
        {
          key: 'description',
          type: 'textarea',
          labelKey: k('form.field.description'),
          maxLength: EQUIPMENT_MAX.description,
          counter: true,
          span: 'full',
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
    {
      labelKey: k('form.field.equipmentClass'),
      field: 'equipmentClass',
      i18nPrefix: 'nongNghiep.equipment.class',
    },
    { labelKey: k('form.field.unit'), field: 'unit', i18nPrefix: 'nongNghiep.chung.donVi' },
    { labelKey: k('form.field.description'), field: 'description', full: true, multiline: true },
  ],
  inUse: [{ param: 'PriceCount', key: k('inUse.byPrices') }],
  importFields: EQUIPMENT_IMPORT_FIELDS,
  library: {
    resource: 'equipment',
    columns: [{ field: 'unit', headerKey: k('column.unit'), i18nPrefix: 'nongNghiep.chung.donVi' }],
  },
  toFormValue: (r) => ({
    fields: {
      code: r.code,
      name: r.name,
      equipmentClass: r.equipmentClass,
      unit: r.unit,
      description: r.description,
      isActive: r.status === 'active',
    },
    rows: {},
  }),
};
